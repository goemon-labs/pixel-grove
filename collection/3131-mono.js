window.pixelBatch("3131-mono",[
function(){
const watercolor_pan_mono = (() => {
  // 固形水彩絵の具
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
  const TN = [0.9, 0.55, 0.15, 0.35, 0.7, 0.2, 0.45, 0.8, 0.25, 0.6, 0.1, 0.95];
  const cell = (i) => [41 + (i % 4) * 25, 82 + Math.floor(i / 4) * 17];
  function bg() {
    // ふた（内側）
    ink(box(78, 38, 60, 27, 6), gy(12, 64, 0.15, 0.4), 2.8);
    ink(box(78, 39, 53, 21, 3), 0, 2.2);
    // 混色皿の凹み
    ink(ell(48, 41, 11, 8), gy(33, 49, 0.28, 0.05), 1.6);
    ink(ell(78, 41, 11, 8), gy(33, 49, 0.28, 0.05), 1.6);
    ink(ell(108, 41, 11, 8), gy(33, 49, 0.28, 0.05), 1.6);
    // 蝶番
    ink(box(78, 66, 20, 3, 1), 0.2, 1.8);
    // 本体
    ink(box(78, 100, 60, 31, 6), gy(70, 131, 0.12, 0.5), 2.8);
    ink(box(78, 98, 54, 25, 2), 0.2, 2);
    for (let i = 0; i < 12; i++) {
      const [x, y] = cell(i);
      ink(box(x, y, 10.5, 7, 1), TN[i], 1.8);
    }
  }
  function dyn(f) {
    for (let i = 0; i < 12; i++) {
      const [x, y] = cell(i);
      const k = f - 2 - i * 3;
      if (k >= 0 && k < 5) {
        white(box(x - 4, y - 2, 2 + (k % 3), 1.4));
        if (k === 2) white(box(x + 3, y + 2, 1.4, 1.4));
      }
      if (k === 2) spark(x + 7, y - 6, 7);
    }
    // 混色皿のつや
    const a = pulse(f, 10, 18, 26, 34);
    if (a > 0.3) white(box(42 + a * 4, 38, 4, 1.4));
  }
  return finish(N, bg, dyn);

})();
return watercolor_pan_mono;
},
function(){
const drawing_board_mono = (() => {
  // 画板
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
  const wood = (x, y) => 0.4 + 0.1 * Math.sin(y * 0.5 + Math.sin(x * 0.1) * 2) + (x < 40 ? 0.08 : 0);
  function bg() {}
  function dyn(f) {
    const ph = (f / N) * PI * 2;
    const a = pulse(f, 8, 16, 26, 36);
    const sw = Math.round(Math.sin(ph) * 3);
    // 青い肩ひも（背面から右へ回る）
    const sp = [[100, 34], [118 + sw, 40], [128 + sw, 60], [130 + sw, 84], [126 + sw, 108], [116 + sw, 124], [100, 132]];
    for (let i = 0; i < sp.length - 1; i++) ink(seg(sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1], 3.2), 0.7, 1.8);
    ink(box(129 + sw, 84, 6, 6, 1), 0.1, 2);
    black(box(129 + sw, 84, 1.4, 3.4));
    // 板
    ink(box(62, 82, 40, 58, 4), wood, 2.8);
    // 画用紙
    const lift = a * 6;
    ink(poly([[36, 40], [88, 40], [88 + lift * 0.4, 128 - lift], [36, 128 - lift * 0.3]]), 0, 2.2);
    // めくれた紙の裏（下辺）
    if (lift > 0.5) {
      ink(poly([[36, 128 - lift * 0.3], [88 + lift * 0.4, 128 - lift], [88 + lift * 0.4 + 1, 132 + lift * 0.2], [36, 132]]), 0.55, 1.6);
    }
    line(40, 52, 40, 114, 1);
    // クリップ二つ
    for (const cx of [48, 76]) {
      ink(box(cx, 40, 8, 6, 2), gy(34, 46, 0.1, 0.5), 2.2);
      ink(box(cx, 28, 5, 9, 3), 0, 2.2);
      black(box(cx, 28, 1.2, 5));
      black(box(cx, 42, 6, 1.2));
    }
  }
  return finish(N, bg, dyn);

})();
return drawing_board_mono;
},
function(){
const sumi_inkstick_mono = (() => {
  // 墨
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
    const a = -0.5;
    const off = Math.sin(ph) * 5 * (f < 24 ? 1 : 1);
    const L = R(78, 78, a);
    const [cx, cy] = L(off, off * 0.3);
    const hw = 58, hh = 20;
    const blk = box(cx, cy, hw, hh, 3, a);
    ink(blk, 0.9, 3);
    const T = R(cx, cy, a);
    // 上面のハイライト縁
    const p0 = T(-hw + 7, -hh + 6), p1 = T(hw - 7, -hh + 6);
    line(p0[0], p0[1], p1[0], p1[1], 2, 0);
    const q0 = T(-hw + 5, hh - 6), q1 = T(hw - 5, hh - 6);
    line(q0[0], q0[1], q1[0], q1[1], 1, 0);
    // 金色の飾り枠
    for (let k = -3; k <= 3; k++) {
      const [x, y] = T(k * 14, 0);
      ink(box(x, y, 5, 5, 0, a + PI / 4), 0, 1.6);
      black(box(x, y, 1.5, 1.5, 0, a + PI / 4));
    }
    for (let k = -3; k < 3; k++) {
      const [x, y] = T(k * 14 + 7, 0);
      white(box(x, y, 2, 2, 0, a + PI / 4));
    }
    // 角のきらり（左から右へ）
    const t = ((f % 36) / 36);
    const [gx0, gy0] = T(-hw + 12 + t * (2 * hw - 24), -hh + 6);
    if (f < 36) white(box(gx0, gy0, 5, 1.4, 0, a));
    if (f > 8 && f < 16) spark(...T(hw - 14, -hh - 8), 7);
  }
  return finish(N, bg, dyn);

})();
return sumi_inkstick_mono;
},
function(){
const bunchin_weight_mono = (() => {
  // 文鎮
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
    // 重厚な黒鉄の棒（本体）
    ink(box(78, 104, 62, 16, 5), 0.9, 3);
    // 下の影の帯
    ink(box(78, 114, 56, 3), 1, 0);
    // 側面のつや縁
    white(box(78, 94, 54, 1.4));
    white(box(24, 104, 1.4, 6));
    // つまみの軸
    ink(box(78, 80, 9, 12, 2), 0.88, 2.6);
    white(box(73, 80, 1.2, 8));
    // 丸いつまみ
    ink(ell(78, 56, 18, 18), (x, y) => 0.95 - 0.45 * Math.max(0, 1 - Math.hypot(x - 71, y - 49) / 14), 3);
    white(ell(70, 48, 4.5, 3.4, -0.7));
    line(62, 62, 64, 68, 2, 0);
  }
  function dyn(f) {
    // 左から右へゆっくり渡る斜めの白い反射光
    const body = inset(box(78, 104, 62, 16, 5), 3);
    const c = -30 + (f / N) * 260;
    ink(inter(body, bandf(1, 1, c, c + 12)), 0, 0);
    ink(inter(body, bandf(1, 1, c + 18, c + 22)), 0, 0);
    const knob = inset(ell(78, 56, 18, 18), 3);
    ink(inter(knob, bandf(1, 1, c - 60, c - 52)), 0.3, 0);
    if (f > 22 && f < 30) spark(118, 94, 7);
  }
  return finish(N, bg, dyn);

})();
return bunchin_weight_mono;
},
function(){
const hanshi_stack_mono = (() => {
  // 半紙の束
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
    // 前面（束の断面：重なる紙の層）
    ink(box(78, 108, 58, 20, 2), 0, 2.6);
    for (let k = 0; k < 6; k++) line(24, 94 + k * 4.5, 132, 94 + k * 4.5, 1, 1);
    // 影の側面
    ink(box(78, 124, 56, 2), 0.5, 0);
    // 上面
    ink(poly([[20, 90], [40, 64], [148, 64], [134, 90]]), (x, y) => 0.03 + hash(x >> 1, y >> 1) * 0.08, 2.6);
    // 紙の繊維の点々
    for (let i = 0; i < 26; i++) {
      const x = 46 + Math.floor(hash(i, 3) * 90), y = 68 + Math.floor(hash(i, 9) * 18);
      if (x < 142 - (y - 64) && x > 40 - (y - 90) * 0.8) black(box(x, y, 0.6, 0.6));
    }
  }
  function dyn(f) {
    const a = sm(Math.sin((f / N) * PI));
    const h = a * 24;
    const e1 = [134 - h * 0.1, 90 - h * 1.1];
    const e2 = [148 - h * 0.1, 64 - h * 1.0];
    const mid = [94, 64 - h * 0.3];
    const mid2 = [80, 90 - h * 0.35];
    if (h > 1) {
      // 下の紙に落ちる影
      ink(poly([mid2, e1, [134, 90], [80, 90]]), 0.55, 0);
      ink(poly([mid, e2, [148, 64], [106, 64]]), 0.35, 0);
    }
    ink(poly([[40, 64], mid, e2, e1, mid2, [20, 90]]), 0, 2.4);
    if (h > 5) line(mid2[0] + 6, mid2[1] - 3, e1[0] - 10, e1[1] - 3, 1, 1);
  }
  return finish(N, bg, dyn);

})();
return hanshi_stack_mono;
},
function(){
const fudemaki_roll_mono = (() => {
  // 筆巻き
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
    const a = pulse(f, 6, 16, 26, 38);
    // 巻かれた筒（横向き）
    const cy = 78, hh = 44;
    ink(box(74, cy, 56, hh, 12), (x, y) => 0.45 + 0.4 * ((y - cy) / hh) ** 2 + (y < cy - 20 ? -0.2 : 0), 3);
    // 竹ひご（縦の筋）
    for (let k = 0; k < 10; k++) {
      const x = 26 + k * 10;
      line(x, cy - hh + 4, x, cy + hh - 4, 1, 1);
    }
    // 白い編み糸（横の帯）
    for (const yy of [cy - 24, cy - 8, cy + 8, cy + 24]) {
      ink(box(74, yy, 54, 2, 0), 0, 1.2);
    }
    // 赤い留めひも（中央を縦に巻く）
    ink(box(70, cy, 6, hh + 3, 1), 0.72, 2.4);
    white(box(68.5, cy, 1, hh - 3));
    // 右端の巻き口（のぞく内側）
    ink(ell(130, cy, 7, hh - 3), gy(40, 116, 0.2, 0.85), 2.6);
    // 左端のほどけ
    const t = Math.round(a * 10);
    ink(poly([[24, cy - hh + 2], [14 - t * 0.4, cy - hh + 2 - t * 1.1], [10 - t * 0.5, cy - hh + 14 - t * 0.6], [22, cy - hh + 14]]), 0.2, 2.2);
    if (t > 3) {
      ink(box(26 - t * 0.3, cy - hh + 10 - t * 0.5, 3, 7 + t * 0.4, 1, -0.3), 0.7, 0);
    }
    if (a > 0.7) spark(20, 22, 6);
  }
  return finish(N, bg, dyn);

})();
return fudemaki_roll_mono;
},
function(){
const desk_underlay_mono = (() => {
  // 下敷き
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
    const bend = Math.sin(ph) * 7;
    // 板のたわみ（縦軸まわりに緩やかに反る）
    const base = box(78, 78, 40, 60, 9);
    const sheet = mk((x, y) => { const k = (y - 78) / 60; return base(x - bend * (1 - k * k), y); }, base.bb[0] - 8, base.bb[1], base.bb[2] + 8, base.bb[3]);
    // 光の帯（斜め）と細い筋を一度に塗る
    const c = -60 + (f / N) * 520;
    ink(sheet, (x, y) => {
      const u = x + y;
      if (u > c && u < c + 22) return 0;
      if (u > c + 30 && u < c + 36) return 0;
      if (u > c - 8 && u < c - 6) return 0.9;
      const m = (u + 6) % 46;
      if (m < 1.8) return 0;
      return 0.26 + (y > 120 ? 0.08 : 0);
    }, 3);
    if (f > 20 && f < 30) spark(98 + bend, 44, 8);
  }
  return finish(N, bg, dyn);

})();
return desk_underlay_mono;
},
function(){
const manuscript_sheet_mono = (() => {
  // 原稿用紙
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
    const a = pulse(f, 6, 18, 28, 40);
    const w = Math.sin(ph);
    // 紙全体（やわらかい波）
    const L = 18, Rr = 138, T = 36, Bm = 124;
    const top = [], bot = [];
    for (let i = 0; i <= 8; i++) {
      const x = L + (Rr - L) * i / 8;
      const o = Math.sin(ph + i * 0.7) * 3;
      top.push([x, T + o]);
      bot.push([x, Bm + o + (i === 8 ? -a * 8 : 0)]);
    }
    const pts = top.concat(bot.reverse());
    const sheet = poly(pts);
    ink(sheet, 0.04, 2.6);
    const inner = inset(sheet, 4);
    // 緑の縦罫線
    const wv = (x) => Math.sin(ph + ((x - L) / (Rr - L)) * 8 * 0.7) * 3;
    for (let k = 0; k < 14; k++) {
      const x = 28 + k * 7.5;
      line(x, T + 7 + wv(x), x, Bm - 5 + wv(x), 1, 1);
    }
    // マス目（横線）
    for (let k = 0; k < 8; k++) {
      const y = T + 12 + k * 10;
      for (let x = 24; x < 130; x += 8) line(x, y + wv(x), x + 4, y + wv(x + 4), 1, 1);
    }
    // 中央の折り目綴じ
    ink(box(78, T + 5 + wv(78), 52, 1.4), 0.5, 0);
    // めくれる右下の角
    const fl = Math.round(a * 16);
    if (fl > 1) {
      const e = wv(Rr);
      ink(poly([[Rr - fl * 1.2, Bm + e - a * 8 + 1], [Rr, Bm + e - fl - a * 8], [Rr - fl * 1.1, Bm + e - fl * 0.9 - a * 8 + 1]]), 0.4, 2);
    }
    if (a > 0.7) spark(30, 24, 6);
  }
  return finish(N, bg, dyn);

})();
return manuscript_sheet_mono;
},
function(){
const looseleaf_sheets_mono = (() => {
  // ルーズリーフ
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
  function sheet(cx, cy, a, front) {
    const T = R(cx, cy, a);
    const hw = 42, hh = 56;
    ink(box(cx, cy, hw, hh, 3, a), 0, 2.6);
    // 横罫線（青）
    for (let k = 0; k < 11; k++) {
      const p = T(-hw + 14, -hh + 16 + k * 8), q = T(hw - 5, -hh + 16 + k * 8);
      line(p[0], p[1], q[0], q[1], 1, 1);
    }
    // 縦の余白線
    const p = T(-hw + 24, -hh + 5), q = T(-hw + 24, hh - 5);
    line(p[0], p[1], q[0], q[1], 1, 1);
    // 綴じ穴
    for (let k = 0; k < 6; k++) {
      const [x, y] = T(-hw + 7, -hh + 12 + k * 17);
      ink(ell(x, y, 3.2, 3.2), 1, 0);
    }
  }
  function bg() {}
  function dyn(f) {
    const a = pulse(f, 6, 16, 28, 40);
    // 一番下の一枚（固定）
    sheet(70, 80, 0.0, false);
    // 中の一枚
    sheet(74 + a * 4, 80 - a * 1, a * 0.12, false);
    // 上の一枚
    sheet(78 + a * 12, 80 - a * 3, a * 0.26, true);
    if (a > 0.7) spark(24, 20, 6);
  }
  return finish(N, bg, dyn);

})();
return looseleaf_sheets_mono;
},
function(){
const scale_ruler_mono = (() => {
  // 三角スケール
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
    const a = -0.5;
    const cx = 78, cy = 78, hw = 60, hh = 17;
    const T = R(cx, cy, a);
    const yb = -2 + 9 * Math.sin(ph);          // 稜線の位置（転がり）
    const whole = box(cx, cy, hw, hh, 2, a);
    // 軸まわりに転がる二つの面
    const up = (x, y) => { const l = T.inv ? 0 : 0; return 0; };
    ink(whole, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const ly = -dx * Math.sin(a) + dy * Math.cos(a);
      return ly < yb ? 0.02 : 0.32;
    }, 3);
    // 稜線
    const p0 = T(-hw + 3, yb), p1 = T(hw - 3, yb);
    line(p0[0], p0[1], p1[0], p1[1], 2, 1);
    // 上の面の赤い溝
    const gu = (yb - hh) / 2 + 1;
    const gl = (yb + hh) / 2 - 1;
    const g0 = T(-hw + 8, gu), g1 = T(hw - 8, gu);
    ink(seg(g0[0], g0[1], g1[0], g1[1], 2.6), 0.78, 1.2);
    const h0 = T(-hw + 8, gl), h1 = T(hw - 8, gl);
    ink(seg(h0[0], h0[1], h1[0], h1[1], 2.6), 0.95, 1.2);
    // 目盛り
    for (let k = -9; k <= 9; k++) {
      const u = T(k * 6, -hh + 3), v = T(k * 6, -hh + (k % 5 === 0 ? 9 : 6));
      if (yb - (-hh) > 10) line(u[0], u[1], v[0], v[1], 1, 1);
    }
    // 角の光
    const s = pulse(f, 6, 14, 20, 28);
    if (s > 0.2) spark(...T(hw - 6 - s * 10, yb), 6 + Math.round(s * 5));
  }
  return finish(N, bg, dyn);

})();
return scale_ruler_mono;
}
]);
