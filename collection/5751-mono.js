window.pixelBatch("5751-mono",[
function(){
const stamina_bolt_mono = (() => {
  // 稲妻の行動力表示　1bit 12fps 48コマ
  const S16 = 68;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const hop = [0, -2, -3, -2, 0, 0, -1, 0];
    let cells = 5, partial = 0, by = 0, lost = false;
    if (f >= 12 && f < 24) { cells = 4; lost = f < 18; }
    else if (f >= 24 && f < 40) { cells = 4; partial = Math.floor((f - 23) / 2); }
    if (f >= 40 || f < 8) by = hop[f % 8];
    const full = cells === 5;
    layer(() => {
      poly([[37, 5 + by], [19, 29 + by], [31, 29 + by], [24, 45 + by], [49, 19 + by], [36, 19 + by], [46, 5 + by]], 0.45);
      poly([[38, 7 + by], [22, 27 + by], [34, 27 + by], [29, 37 + by], [44, 21 + by], [32, 21 + by], [42, 7 + by]], (x, y) => x + (y - by) * 0.6 < 47 ? 1 : 0.82);
    });
    line(37, 9 + by, 27, 23 + by, 1, 1.6);
    line(33, 29 + by, 28, 40 + by, 0.8, 0.8);
    const gy = 49 + (full ? Math.round(by / 2) : 0);
    layer(() => {
      rect(6, gy, 56, 13, 0.7);
      rect(7, gy, 54, 1.4, 1);
      rect(7, gy + 11.5, 54, 1.5, 0.3);
      rect(8, gy + 2, 52, 9, 0);
    });
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 10.1;
      rect(x, gy + 3, 9, 7, (lx, ly, X, Y) => (X + Y) % 6 === 0 ? 1 : 0);
      const w = k < cells ? 9 : k === cells ? Math.min(9, partial) : 0;
      if (w > 0) {
        rect(x, gy + 3, w, 7, 1);
        rect(x, gy + 7.5, w, 2.5, 0.55);
        rect(x + w - 1, gy + 3, 1, 7, 0.55);
      }
      if (lost && k === 4) rect(x, gy + 3, 9, 7, f % 2 ? 1 : 0.5);
    }
    if (lost) {
      const d = f - 12;
      puff(52 + d, gy - 3 - d, 1.8);
      puff(57 - d * 0.3, gy - 4 - d * 1.3, 1.3);
    }
    const tw = Math.floor(f / 4) % 3;
    if (full) {
      sparkle(13, 16 + tw * 2, tw === 1 ? 4 : 2.5);
      sparkle(55, 30 - tw * 2, tw === 2 ? 4 : 2.5);
      sparkle(54, 9 + tw, 1.8);
    } else {
      sparkle(14, 36, 1.8 + (tw === 0));
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stamina_bolt_mono;
},
function(){
const sauna_hut_mono = (() => {
  // 湖畔の薪サウナ小屋　1bit 12fps 48コマ
  const S16 = 68;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / 48;
    layer(() => {
      ell(34, 57, 29, 6, (x, y) => y < 56 ? 0.3 : 0.45);
      for (let k = 0; k < 6; k++) {
        const x = 9 + k * 9 + 2 * Math.sin(TAU * t * 2 + k);
        line(x, 58 + (k % 2) * 2.5, x + 4.5, 58 + (k % 2) * 2.5, 1, 0.9);
      }
    });
    for (const x of [14, 30, 46, 56]) { rect(x, 52, 3.4, 9, 0); rect(x, 52, 1.2, 9, 0.7); }
    layer(() => {
      rect(7, 49, 55, 5, 0.75);
      rect(7, 49, 55, 1.2, 1);
      rect(7, 53, 55, 1, 0.35);
      for (let x = 14; x < 62; x += 7) line(x, 49.5, x, 53, 0, 0.6);
    });
    layer(() => {
      rect(39, 12, 7, 14, (x, y) => (y + (Math.floor((x - 39) / 3.5) % 2) * 1.5) % 3.4 < 0.8 ? 0 : x < 41.5 ? 0.85 : 0.55);
      rect(38, 10.5, 9, 3, 0.8);
    });
    layer(() => {
      poly([[13, 49], [13, 29], [30, 17], [48, 29], [48, 49]], (x, y) => {
        const u = (x - 13) % 5;
        return u < 1.1 ? 0 : u < 2 ? 0.55 : 0.18;
      });
    });
    layer(() => {
      const roof = (x, y) => (y * 1.2 + x * 0.25) % 3 < 0.8 ? 0.25 : 0.8;
      path([[8, 31], [30, 16]], 2.8, 2.8, roof);
      path([[30, 16], [53, 31]], 2.8, 2.8, (x, y) => (y * 1.2 - x * 0.25 + 60) % 3 < 0.8 ? 0.1 : 0.55);
      line(8, 29.4, 30, 14.4, 1, 1);
      line(30, 14.4, 53, 29.4, 1, 1);
    }, 2.4);
    layer(() => ell(23, 37, 7, 7, [0.5, 1]));
    ell(23, 37, 5.2, 5.2, 0);
    ell(23, 37, 4.1, 4.1, 1);
    line(23, 33, 23, 41, 0, 1);
    line(19, 37, 27, 37, 0, 1);
    layer(() => {
      rect(34, 32, 11, 17, (x) => (x - 34) % 3.6 < 0.8 ? 0.2 : 0.65);
      rect(34, 35.5, 11, 1.4, 0);
      rect(34, 44, 11, 1.4, 0);
      rect(36, 39, 1.8, 3, 0);
    });
    rect(45, 33, 2.6, 16, 1);
    rect(44.4, 33, 0.8, 16, 0);
    layer(() => {
      rect(52, 43, 6, 6, (x) => (x - 52) % 2 < 0.6 ? 0.4 : 0.85);
      rect(52, 45, 6, 1, 0);
    });
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      puff(43 + p * 13 + Math.sin(p * 7) * 1.5, 9 - p * 4, 2 + Math.sin(p * Math.PI) * 2.2, [0.6, 1]);
    }
    for (let k = 0; k < 3; k++) {
      const p = (t * 3 + k / 3) % 1;
      puff(48 + p * 8, 46 - p * 14 + Math.sin(p * 9 + k) * 1.2, 1 + Math.sin(p * Math.PI) * 1.8);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sauna_hut_mono;
},
function(){
const bandolier_mono = (() => {
  // 斜め掛けの弾帯　1bit 12fps 48コマ
  const S16 = 68;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = TAU * f / 48;
    const sway = Math.sin(ph) * 3;
    const A = [13, 11], B = [30 - sway, 40 + sway], C = [56, 55];
    const at = q => bez(A, B, C, q);
    const dir = q => {
      const p = at(q - 0.02), r = at(q + 0.02), dx = r[0] - p[0], dy = r[1] - p[1], l = Math.hypot(dx, dy);
      return [dx / l, dy / l];
    };
    layer(() => path(curve(A, B, C, 14), 5.8, 5.8, (x, y, X, Y) => (X * 3 + Y * 7) % 11 === 0 ? 0.7 : 0.22));
    const lit = Math.floor(f / 4) % 8;
    for (let k = 0; k < 7; k++) {
      const q = 0.13 + k * 0.123;
      const p = at(q), d = dir(q), n = [d[1], -d[0]];
      const P = s => [p[0] + n[0] * s, p[1] + n[1] * s];
      const on = k === lit;
      layer(() => {
        const a = P(-7), b = P(5), c = P(7.5), e = P(10);
        seg(a[0], a[1], b[0], b[1], 2.4, 2.4, on ? [0.8, 1.2] : [0.25, 1.05]);
        seg(b[0], b[1], c[0], c[1], 1.8, 1.6, on ? [0.7, 1] : [0.1, 0.65]);
        seg(c[0], c[1], e[0], e[1], 1.6, 0.5, on ? [0.7, 1] : [0.1, 0.65]);
        const r = P(-7.8), s = P(-6.6);
        seg(r[0], r[1], s[0], s[1], 2.8, 2.8, [0.4, 1]);
        const m = P(4.6);
        line(m[0] - d[0] * 2.2, m[1] - d[1] * 2.2, m[0] + d[0] * 2.2, m[1] + d[1] * 2.2, 0, 0.8);
      });
      layer(() => {
        const l0 = P(-1.5), l1 = P(1.5);
        seg(l0[0] - d[0] * 3, l0[1] - d[1] * 3, l0[0] + d[0] * 3, l0[1] + d[1] * 3, 1.4, 1.4, 0.3);
        dot2(l0, l1);
      });
      if (on) { const s = P(3); sparkle(s[0], s[1], 3); }
    }
    const e = at(0.02), z = at(0.98);
    layer(() => {
      ell(e[0], e[1], 6.8, 6.8, [0.35, 1.1]);
      ell(e[0], e[1], 3.4, 3.4, 0);
      rect(e[0] - 1, e[1] - 6, 2, 8, 1);
      rect(e[0] + 1, e[1] - 6, 0.8, 8, 0);
    });
    layer(() => { ell(z[0], z[1], 5.2, 5.2, [0.2, 1]); ell(z[0], z[1], 2.2, 2.2, 0); });
  }
  function dot2(a, b) {
    ell(a[0], a[1], 0.6, 0.6, 1);
    ell(b[0], b[1], 0.6, 0.6, 1);
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bandolier_mono;
},
function(){
const tatzelwurm_mono = (() => {
  // アルプスの猫頭蛇竜　1bit 12fps 48コマ
  const S16 = 70;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = TAU * f / 48;
    const rise = Math.round(2.5 + 2.5 * Math.cos(ph));
    const hy = 23 - rise;
    const hiss = f < 16 || f >= 44;
    const scales = (lo, hi) => (x, y) => {
      const row = Math.floor(y / 2.8), u = ((x + (row & 1) * 1.8) % 3.6 + 3.6) % 3.6 - 1.8, v = y - row * 2.8;
      return v + u * u * 0.45 > 2.3 ? 0.05 : v < 1.1 ? hi : lo;
    };
    const wag = Math.sin(ph * 2) * 2;
    layer(() => path(curve([50, 56], [66, 50], [58 + wag, 40], 6), 5.5, 1.2, scales(0.45, 0.8)));
    still("coil", () => path([[53, 54], [54, 46], [51, 39], [45, 36], [38, 38], [34, 44], [34, 48]].reverse(), 6, 6, scales(0.45, 0.8)));
    layer(() => {
      path(curve([36, 46], [22, 44], [23, hy + 9], 7), 6, 6, scales(0.5, 0.85));
      path(curve([33, 47], [21, 45], [21, hy + 10], 7), 2.6, 2.8, (x, y) => (y % 2.6 + 2.6) % 2.6 < 0.7 ? 0.2 : 1);
    });
    layer(() => {
      poly([[11, hy - 3], [11, hy - 15.5], [20, hy - 8]], 0.7);
      poly([[25, hy - 8], [34, hy - 15.5], [34, hy - 2]], 0.45);
      poly([[13, hy - 6], [13, hy - 11.5], [17, hy - 8]], 0.15);
      poly([[28, hy - 8], [32, hy - 11.5], [32, hy - 6]], 0.15);
      ell(22.5, hy, 12, 10, [0.55, 0.95]);
      ell(11.5, hy + 3, 3, 3.5, 0.8);
      ell(33.5, hy + 3, 3, 3.5, 0.6);
    });
    for (const x of [19, 22.5, 26]) line(x, hy - 9, x, hy - (x === 22.5 ? 5 : 7), 0, 1.3);
    ell(22.5, hy + 4.8, 6.8, 4.6, 1);
    for (const ex of [17, 28]) {
      ell(ex, hy - 1, 3.8, 3.3, 0);
      ell(ex, hy - 1, 2.7, 2.3, 1);
      ell(ex, hy - 0.9, 0.9, 2.3, 0);
      ell(ex - 1, hy - 2, 0.6, 0.6, 1);
    }
    line(12.5, hy - 6.5, 20, hy - 3.8, 0, 1.2);
    line(32.5, hy - 6.5, 25, hy - 3.8, 0, 1.2);
    poly([[20.5, hy + 1.6], [24.5, hy + 1.6], [22.5, hy + 4]], 0);
    if (hiss) {
      ell(22.5, hy + 6.8, 4.2, 3.4, 0);
      ell(22.5, hy + 8.4, 2.2, 1.4, 0.55);
      poly([[19.6, hy + 4], [21.6, hy + 4.4], [20.5, hy + 7.4]], 1);
      poly([[25.4, hy + 4], [23.4, hy + 4.4], [24.5, hy + 7.4]], 1);
      const k = Math.floor(f / 2) % 2;
      pline(8 - k, hy + 9, 4 - k, hy + 11, 0, 1.1);
      pline(9 - k, hy + 13, 6 - k, hy + 16, 0, 1.1);
      pline(37 + k, hy + 9, 41 + k, hy + 11, 0, 1.1);
    } else {
      line(22.5, hy + 4, 22.5, hy + 5.5, 0, 0.8);
      line(20, hy + 6.5, 22.5, hy + 5.5, 0, 0.8);
      line(22.5, hy + 5.5, 25, hy + 6.5, 0, 0.8);
    }
    for (const s of [-1, 1]) {
      pline(22.5 + s * 8, hy + 3, 22.5 + s * 16, hy + 1, 0, 0.7);
      pline(22.5 + s * 8, hy + 5, 22.5 + s * 15, hy + 6.5, 0, 0.7);
    }
    for (const [sx, ex] of [[21, 13], [27, 36]]) {
      layer(() => {
        seg(sx, hy + 15, ex, hy + 19, 3, 2.6, [0.3, 0.8]);
        ell(ex, hy + 20.5, 3.8, 3.1, [0.65, 1]);
        for (const d of [-1.3, 1.3]) line(ex + d, hy + 21, ex + d, hy + 23.5, 0, 0.7);
      });
    }
    still("rock", () => {
      poly([[6, 62], [9, 54], [19, 50], [28, 53], [34, 49], [46, 52], [55, 50], [61, 57], [62, 62]], (x, y, X, Y) => (X * 5 + Y * 3) % 13 === 0 ? 0 : 0.42);
      poly([[9, 55], [19, 51], [27, 54], [20, 57]], 0.92);
      poly([[34, 50], [45, 53], [40, 57], [30, 54]], 0.75);
      poly([[55, 51], [60, 57], [53, 56]], 0.75);
      poly([[20, 57], [27, 54], [30, 61], [22, 61]], 0.15);
      poly([[45, 54], [53, 56], [50, 61], [42, 61]], 0.15);
      line(27, 54, 30, 61, 0, 0.8);
      line(45, 53, 40, 57, 0, 0.8);
    }, 2.4);
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tatzelwurm_mono;
},
function(){
const locksmith_mono = (() => {
  // 鍵開けの錠前師　1bit 12fps 48コマ
  const S16 = 68;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const open = f >= 28;
    const lift = !open ? 0 : f === 28 ? 3 : f === 29 ? 6 : f < 44 ? 5 : Math.max(0, 5 - (f - 43));
    const jig = f < 26 ? Math.round(Math.sin(f * Math.PI / 3)) : 0;
    ell(34, 60, 29, 3, 0.45);
    layer(() => path([[42, 33], [42, 20 - lift], [45, 15 - lift], [50, 13 - lift], [55, 15 - lift], [57, 20 - lift], [57, open ? 27 - lift : 33]], 2.8, 2.8, [0.25, 1.1]));
    layer(() => {
      poly([[37, 29], [62, 29], [62, 52], [57, 59], [42, 59], [37, 52]], 0.4);
      poly([[39, 31], [60, 31], [60, 50], [55, 56], [44, 56], [39, 50]], (x, y) => x + y < 90 ? 0.95 : 0.72);
      rect(39, 31, 21, 2, 1);
    });
    for (const [x, y] of [[43, 36], [55.5, 36], [44.5, 52.5], [54, 52.5]]) { ell(x, y, 1.4, 1.4, 0); ell(x - 0.3, y - 0.3, 0.5, 0.5, 1); }
    ell(49.5, 42, 4.6, 4.6, 0);
    poly([[48, 43], [51, 43], [53, 51], [46, 51]], 0);
    layer(() => {
      seg(16, 49, 28, 49, 4.5, 4, [0.12, 0.45]);
      seg(28, 49, 27, 57, 4, 3.2, [0.1, 0.4]);
      seg(16, 50, 10, 57, 4.5, 3, [0.1, 0.35]);
      ell(30, 58, 5, 3, [0, 0.35]);
      ell(10, 58, 5, 3, [0, 0.35]);
    });
    layer(() => {
      seg(16, 47, 24, 36, 7, 7.5, [0.35, 0.8]);
      poly([[20, 37], [29, 36], [28, 49], [18, 50]], (x, y, X, Y) => (X + Y) % 7 === 0 ? 0.3 : 0.92);
      rect(20, 45, 8, 1.2, 0);
    });
    const sw = Math.sin(TAU * f / 16) * 1.5;
    layer(() => { ell(16, 48, 3.8, 3.8, 1); ell(16, 48, 2, 2, 0); });
    layer(() => {
      for (const [dx, len] of [[-3, 6], [0, 8], [3, 7]]) {
        line(16 + dx * 0.5, 51, 16 + dx + sw, 51 + len, 1, 1.4);
        rect(16.5 + dx + sw, 49.5 + len, 2.4, 1.6, 1);
      }
    });
    layer(() => {
      ell(28, 28, 10, 9.5, [0.6, 0.98]);
      ell(26, 22, 11, 6, 0.1);
      ell(19.5, 27, 4, 6, 0.1);
      ell(27, 19, 9, 4.5, (x, y) => y < 17 ? 0.6 : 0.35);
      rect(27, 20, 14, 3, 0.25);
    });
    line(28, 20, 39, 20, 1, 0.8);
    layer(() => ell(25, 30, 2.8, 3, 0.85), 1.5);
    ell(25, 30, 0.8, 1.2, 0);
    if (open) {
      line(31, 28, 32.5, 27, 0); line(32.5, 27, 34.5, 28, 0);
    } else {
      ell(33, 28, 1.2, 1.8, 0); ell(32.7, 27.4, 0.5, 0.5, 1);
    }
    line(31, 25, 35.5, 24 + (open ? 0 : 1), 0, 1.2);
    ell(29.5, 32, 2, 1, 0.45);
    line(34, 34, 36, open ? 33 : 34.5, 0);
    layer(() => {
      path([[22, 37], [29, 45], [38, 45 + jig]], 3.8, 2.8, [0.35, 0.85]);
      ell(39, 45 + jig, 3, 2.8, [0.6, 1]);
    });
    layer(() => {
      line(41, 44 + jig, 49, 43, 1, 1);
      line(41, 48 - jig, 46, 48, 0.75, 1);
      line(46, 48, 49, 46, 0.75, 1);
    }, 1.6);
    if (!open && f % 8 < 4) {
      pline(33, 14, 32, 10, 0, 1.1); pline(38, 15, 40, 12, 0, 1.1);
    }
    if (open && f < 40) {
      const r = f % 4 < 2 ? 3.5 : 2.2;
      sparkle(60, 10, r);
      sparkle(33, 10, 5.5 - r);
      pline(62.5, 22, 65, 20, 0, 1.1);
      pline(62.5, 27, 65.5, 27, 0, 1.1);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return locksmith_mono;
},
function(){
const storage_full_mono = (() => {
  // 保存容量の不足　1bit 12fps 48コマ
  const S16 = 70;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 30) % 48;
    const level = Math.min(1, 0.12 + t / 30);
    const over = t >= 27;
    const hot = level > 0.72;
    const shake = over && t < 42 ? (f % 2) : 0;
    const doc = (x, y, a) => {
      layer(() => {
        xf(a, x, y);
        poly([[x - 4.5, y - 5.5], [x + 2, y - 5.5], [x + 4.5, y - 3], [x + 4.5, y + 5.5], [x - 4.5, y + 5.5]], 1);
        poly([[x + 1.6, y - 5.5], [x + 4.5, y - 2.6], [x + 1.6, y - 2.6]], 0.4);
        line(x - 2.5, y - 2, x + 0.5, y - 2, 0, 1);
        line(x - 2.5, y + 0.6, x + 2.5, y + 0.6, 0, 0.8);
        line(x - 2.5, y + 3, x + 2.5, y + 3, 0, 0.8);
        xf(0);
      });
    };
    if (over) {
      const p = (t - 27) / 21;
      doc(24 - p * 14, 18 - Math.sin(p * 2.6) * 9 + p * p * 30, -p * 4);
    }
    layer(() => {
      poly([[14 + shake, 28], [20 + shake, 21], [51 + shake, 21], [45 + shake, 28]], 0.95);
      poly([[45 + shake, 28], [51 + shake, 21], [51 + shake, 53], [45 + shake, 61]], 0.3);
      rect(14 + shake, 28, 32, 34, 0.68);
      rect(14 + shake, 28, 32, 2, 1);
      rect(14 + shake, 28, 2, 34, 0.9);
      rect(14 + shake, 59, 32, 3, 0.4);
      line(45 + shake, 28, 45 + shake, 61, 0, 0.8);
    });
    rect(21 + shake, 23, 23, 3, 0);
    layer(() => rect(18 + shake, 32, 19, 26, 0));
    const h = 24 * level;
    rect(19 + shake, 57 - h, 17, h, (x, y, X, Y) => {
      if (hot) return (X + Y) % 6 < 3 ? 1 : 0.35;
      return level > 0.45 ? 0.75 : (Y % 4 === 0 ? 0.3 : 0.9);
    });
    rect(19 + shake, 57 - h, 17, 1.6, 1);
    for (let y = 37; y < 57; y += 5) { rect(19 + shake, y - 0.4, 5.5, 1.8, 0); rect(19 + shake, y, 5, 1, 1); }
    for (let k = 0; k < 3; k++) {
      rect(39.5 + shake, 46 + k * 4, 4, 2.6, 0);
      rect(40 + shake, 46.4 + k * 4, 3, 1.6, k === 0 && hot && f % 4 < 2 ? 1 : k === 1 ? 0.8 : 0.15);
    }
    if (over) {
      const p = ((t - 30 + 48) % 48) / 18;
      if (p < 1) doc(36 + p * 20, 17 - Math.sin(p * 2.4) * 8 + p * p * 36, p * 4);
      doc(30 + shake, 17 - (t % 4 < 2 ? 2 : 0), 0.3);
    } else if (t < 22) {
      doc(30, 9 + (t % 11), 0);
    }
    const lit = over && t % 6 < 4;
    layer(() => {
      poly([[53, 22.5], [65, 43.5], [41, 43.5]], 0);
      poly([[53, 25.5], [62.4, 42], [43.6, 42]], lit ? 1 : hot ? 0.8 : 0.45);
      line(53, 30.5, 53, 35.5, 0, 2.6);
      ell(53, 39, 1.5, 1.5, 0);
    }, 2.5);
    if (lit) {
      pline(53, 19, 53, 15, 0, 1.3);
      pline(61, 25, 64, 22, 0, 1.3);
      pline(45, 25, 42, 22, 0, 1.3);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return storage_full_mono;
},
function(){
const yeti_crab_mono = (() => {
  // 毛深い雪男ガニ　1bit 12fps 48コマ
  const S16 = 70;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = TAU * f / 48;
    layer(() => {
      poly([[5, 62], [9, 52], [8, 45], [13, 46], [14, 53], [21, 57], [47, 57], [54, 52], [55, 41], [61, 42], [60, 51], [63, 62]], (x, y, X, Y) => (X * 3 + Y * 5) % 9 === 0 ? 0.8 : 0.14);
      poly([[9, 52], [8, 46], [11, 47], [13, 58], [9, 60]], 0.55);
      poly([[55, 42], [58, 43], [57, 55], [53, 58]], 0.55);
      rect(22, 58, 20, 2, 0.5);
      rect(8.5, 45, 4, 1.4, 1);
      rect(55.5, 41, 5, 1.4, 1);
    });
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const m = Math.sin(ph * 2 + k * 2 + s) * 1.2;
        const kx = 34 + s * (16 + k * 1.5), ky = 40 + k * 5 + m;
        layer(() => path([[34 + s * 8, 41 + k * 3], [kx, ky], [34 + s * (19 - k), 50 + k * 4]], 2.1, 1.2, [0.55, 1.1]));
      }
    }
    for (const s of [-1, 1]) {
      const w = Math.sin(ph + (s > 0 ? Math.PI : 0));
      const sh = [34 + s * 9, 38];
      const el = [34 + s * (22 + w), 34 - w * 2];
      const wr = [34 + s * (18 - w * 2), 19 - w * 4];
      layer(() => path([sh, el], 3.5, 3.5, [0.5, 1.05]));
      const fur = (x, y, X, Y) => (X * 2 + Y + ((Y >> 2) & 1) * 3) % 6 < 2 ? 0.3 : 0.85;
      layer(() => {
        path([el, wr], 4.2, 5, fur);
        ell(wr[0], wr[1], 5.5, 6, fur);
        const o = 1 + (Math.sin(ph * 2 + s) > 0 ? 2 : 0);
        path([[wr[0] - 3, wr[1] - 3], [wr[0] - 4 - o * 0.5, wr[1] - 9], [wr[0] - 1, wr[1] - 12]], 2.4, 0.9, [0.6, 1.1]);
        path([[wr[0] + 3, wr[1] - 3], [wr[0] + 4 + o * 0.5, wr[1] - 9], [wr[0] + 1, wr[1] - 12]], 2.4, 0.9, [0.45, 1]);
        for (let k = 0; k <= 10; k += 1) {
          const q = k / 10;
          const x = el[0] + (wr[0] - el[0]) * q, y = el[1] + (wr[1] - el[1]) * q;
          const j = Math.sin(k * 2.3 + ph * 3);
          line(x + s * 3, y, x + s * (6 + j), y + 3, k % 2 ? 1 : 0.7, 0.9);
          if (k % 3 === 0) line(x - s * 2, y, x - s * 5, y + 3, 1, 0.8);
        }
      });
    }
    layer(() => {
      ell(34, 43, 12.5, 11, [0.45, 1.15]);
      ell(34, 34, 7, 6, [0.7, 1.1]);
    });
    line(25, 43, 34, 47, 0, 0.8);
    line(34, 47, 43, 43, 0, 0.8);
    line(28, 51, 40, 51, 0, 0.7);
    for (const [x, y] of [[26, 46], [30, 49], [38, 49], [42, 46], [34, 52]]) line(x, y, x, y + 2.4, 0.2, 0.8);
    for (const x of [30.5, 37.5]) { ell(x, 34, 1.7, 2.1, 0); ell(x - 0.4, 33.2, 0.6, 0.6, 1); }
    line(32.5, 38, 34, 39, 0, 0.7); line(34, 39, 35.5, 38, 0, 0.7);
    for (let k = 0; k < 7; k++) {
      const p = (f / 48 * (1 + k % 2) + k * 0.37) % 1;
      const bx = (k % 2 ? 58 : 10) + Math.sin(p * 9 + k) * 2 + (k === 4 ? 24 : 0);
      const by = k === 4 ? 22 - p * 18 : 42 - p * 36;
      const r = 1.2 + (k % 3) * 0.6;
      puff(bx, by, r, 1);
      fx(() => ell(bx + 0.3, by + 0.3, r * 0.45, r * 0.45, 0.45));
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yeti_crab_mono;
},
function(){
const vascular_stent_mono = (() => {
  // 血管を広げる網の筒　1bit 12fps 48コマ
  const S16 = 70;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 30) % 48;
    const o = t < 6 ? 0 : t < 22 ? (t - 6) / 16 : t < 42 ? 1 : (48 - t) / 6;
    const e = o * o * (3 - 2 * o);
    const cy = 34;
    const half = x => {
      const d = Math.abs(x - 34);
      const k = d < 13 ? 1 : d > 22 ? 0 : 0.5 + 0.5 * Math.cos((d - 13) / 9 * Math.PI);
      return 14 + (6 + 12 * e - 14) * k;
    };
    layer(() => shape(6, 8, 61, 60, (x, y) => {
      const h = half(x), d = Math.abs(y - cy);
      if (x < 5.5 || x > 61.5 || d > h + 5.5) return null;
      if (d > h + 3.6) return y < cy ? 0.9 : 0.55;
      if (d > h + 0.6) return ((x + (y < cy ? 0 : 3)) % 5 < 1.2) ? 0.15 : 0.5;
      if (d > h - 0.6) return 0.8;
      return 0.04 + 0.16 * (d / h) * (d / h);
    }));
    for (const x of [7, 60]) {
      const h = half(x);
      layer(() => { ell(x, cy, 3.8, h + 5.5, [0.35, 0.95]); ell(x, cy, 2.1, h + 0.5, 0.05); });
    }
    const r = half(34) - 0.8;
    for (let k = 0; k < 3; k++) {
      const x = 19 + k * 10, m = x + 5, x2 = x + 10;
      for (const [a, b] of [[-1, 0], [0, 1]]) {
        const ya = cy + a * r, yb = cy + b * r, ym = (ya + yb) / 2;
        line(x, ym, m, ya, 1, 0.9); line(m, ya, x2, ym, 0.9, 0.9);
        line(x, ym, m, yb, 0.9, 0.9); line(m, yb, x2, ym, 0.8, 0.9);
      }
    }
    line(19, cy - r, 49, cy - r, 1, 1.2);
    line(19, cy + r, 49, cy + r, 0.75, 1.2);
    for (let k = 0; k < 5; k++) {
      const x = 11 + ((k * 48 / 5 + f * (k % 2 ? 2 : 1)) % 48);
      const lane = [-0.45, 0.4, -0.05, -0.5, 0.45][k];
      const y = cy + lane * (half(x) - 2);
      layer(() => { ell(x, y, 4.2, 3.4, [0.5, 1.15]); ell(x + 0.3, y + 0.2, 1.9, 1.3, 0.35); }, 2);
    }
    if (o > 0 && o < 1) {
      const d = f % 4 < 2 ? 0 : 1;
      for (const x of [27, 41]) {
        for (const [y, s] of [[3.5 - d, -1], [64.5 + d, 1]]) {
          pline(x, y - s * 4, x, y, 0, 1.2); pline(x - 2.4, y - s * 2.4, x, y, 0, 1.2); pline(x + 2.4, y - s * 2.4, x, y, 0, 1.2);
        }
      }
    } else if (o === 1) {
      sparkle(22, cy - r + 1, f % 8 < 4 ? 3 : 1.8);
      sparkle(46, cy + r - 1, f % 8 < 4 ? 1.8 : 3);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return vascular_stent_mono;
},
function(){
const belly_button_mono = (() => {
  // まんまるおへそ　1bit 12fps 48コマ
  const S16 = 68;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const wob = f >= 10 && f < 34 ? Math.sin((f - 10) * Math.PI / 4) * (1 - (f - 10) / 24) : 0;
    const breath = Math.sin(TAU * f / 48) * 0.6;
    const rx = 23 + wob * 2.2 + breath, ry = 22 - wob * 2 - breath * 0.5;
    const cy = 35 + Math.round(wob);
    const poke = f < 10 ? (f < 4 ? (f + 1) / 4 : f < 7 ? 1 : (10 - f) / 4) : 0;
    const dent = f < 4 ? 0 : f < 18 ? 1 - (f - 4) / 14 : 0;
    const skin = (x, y) => {
      const nx = (x - 30) / 30, ny = (y - 33) / 30, d = nx * nx + ny * ny;
      return 0.98 - d * 0.55 - (x > 38 ? (x - 38) * 0.012 : 0);
    };
    layer(() => {
      poly([[17, 12], [49, 12], [47, 24], [53, 55], [13, 55], [19, 24]], skin);
      ell(33, cy + 2, rx - 2, ry - 3, skin);
    });
    line(19, 22, 17, 33, 0, 0.8); line(47, 22, 49, 33, 0, 1);
    layer(() => {
      poly([[11, 52], [22, 54], [33, 55], [45, 54], [55, 52], [53, 62], [13, 62]], (x, y, X, Y) => (X + Y * 2) % 5 === 0 ? 0.6 : 0.16);
      poly([[11, 52], [22, 54], [33, 55], [45, 54], [55, 52], [55, 55], [33, 58], [11, 55]], 0.55);
      line(14, 60.5, 52, 60.5, 0.85, 0.8);
    });
    layer(() => { ell(33, 58, 2.5, 2.5, [0.5, 1.2]); }, 1.6);
    layer(() => {
      poly([[14, 6], [52, 6], [57, 17], [48, 19], [33, 17 + Math.round(wob)], [18, 19], [9, 17]], (x) => (x + 1) % 7 < 2.6 ? 0.3 : 0.75);
      rect(12, 13.6, 43, 2.4, 1);
      line(12, 16.4, 55, 16.4, 0, 0.6);
    });
    const ny = cy + 3 + Math.round(wob);
    ell(33, ny, 5, 4.2, 0.72);
    ell(33, ny + 0.4, 3.2, 2.8, 0.25);
    ell(33, ny, 2, 1.7, 0);
    line(29.5, ny - 3.5, 33, ny - 4.6, 0, 0.9); line(33, ny - 4.6, 36.5, ny - 3.5, 0, 0.9);
    line(31, ny + 5.4, 35, ny + 5.4, 1, 1);
    ell(22, cy - 6, 3.2, 4.6, 1);
    if (dent > 0) {
      ell(46, cy + 6, 4 * dent + 0.8, 3.2 * dent + 0.8, 0.3);
      ell(46.6, cy + 6.6, 3 * dent, 2.4 * dent, 0.65);
    }
    if (f < 12 || f >= 44) {
      const k = f >= 44 ? (f - 44) / 6 : f < 7 ? poke || 0.5 : Math.max(0, (12 - f) / 6);
      const tx = 56 - k * 9, ty = cy + 14 - k * 7;
      layer(() => {
        seg(tx, ty, 59, cy + 17, 3, 3.8, [0.55, 1.1]);
        ell(59, cy + 19, 4.5, 4.5, [0.45, 1]);
      }, 2.6);
      ell(tx - 0.6, ty - 0.6, 1.2, 1, 1);
    }
    if (f >= 10 && f < 30 && f % 4 < 3) {
      pline(7, cy - 4, 4.5, cy - 1, 0, 1.2); pline(4.5, cy - 1, 7, cy + 2, 0, 1.2);
      pline(60, cy - 4, 62.5, cy - 1, 0, 1.2); pline(62.5, cy - 1, 60, cy + 2, 0, 1.2);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return belly_button_mono;
},
function(){
const blindfold_tag_mono = (() => {
  // 目隠し鬼　1bit 12fps 48コマ
  const S16 = 72;
  const D = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const K = D / (S16 + 2), O = (S16 - 66) / 2;
  const mk = () => ({ t: new Float32Array(D * D).fill(-1), x0: D, y0: D, x1: -1, y1: -1 });
  const base = mk(), post = mk(), pool = [];
  const rim = new Uint8Array(D * D);
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, onTop = false;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x, y) {
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // 設計座標(68px基準)の形を実ピクセルへ。fn(lx, ly, X, Y) は濃度 0黒〜1白 か null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor((a + O) * K) - 1), xb = Math.min(D - 2, Math.ceil((e + O + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + O) * K) - 1), yb = Math.min(D - 2, Math.ceil((f + O + 1) * K) + 1);
    const IK = 1 / K, SX = O + 0.5 + OX + TX, t = g.t;
    let mx = D, my = D, Mx = -1, My = -1;
    for (let Y = ya; Y <= yb; Y++) {
      const sy = (Y + 0.5) * IK - O - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * D + X;
        if (onTop && t[i] < 0) continue;
        const dx = (X + 0.5) * IK - SX, dy = sy;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < mx) mx = X; if (X > Mx) Mx = X;
        if (Y < my) my = Y; My = Y;
      }
    }
    if (Mx >= 0) { grow(g, mx, my); grow(g, Mx, My); }
  }
  const tone = t => typeof t === "function" ? t : () => t;
  // 濃度が [影, 光] の配列なら立体陰影
  function ell(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t), val = ball ? null : tone(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.35) / 1.3;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const ball = Array.isArray(t), val = ball ? null : tone(t), A = 1 / (L * L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let u = ((lx - x0) * ddx + (ly - y0) * ddy) * A;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (!ball) return val(lx, ly, X, Y);
      const v = (qx * nx + qy * ny) / r * 0.65 + 0.5;
      return t[0] + (t[1] - t[0]) * Math.max(0, Math.min(1, v));
    });
  }
  function path(pts, r0, r1, t) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, t);
  }
  function bez(a, b, c, q) {
    const u = 1 - q;
    return [u * u * a[0] + 2 * u * q * b[0] + q * q * c[0], u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const val = tone(t);
    shape(a, b, e, f, (lx, ly, X, Y) => inPoly(p, lx, ly) ? val(lx, ly, X, Y) : null);
  }
  function rect(x, y, w, h, t) {
    const val = tone(t);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
      lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? val(lx, ly, X, Y) : null);
  }
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 0.9) / 2;
    seg(x0, y0, x1, y1, r, r, t);
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { onTop = true; fn(); onTop = false; }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) o.push(dy * D + dx);
    return (discs[r] = o);
  }
  // L の輪郭に黒線をつけて dst へ重ねる。all なら透明部分にも線を出す
  function merge(L, dst, th, all, lightOnly) {
    if (L.x1 < 0) return;
    const t = L.t, d = dst.t, off = disc(th);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] < 0 || (lightOnly && t[i] < 0.3)) continue;
      if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || d[j] === 0 || (!all && d[j] < 0)) continue;
        const X = j % D, Y = (j - X) / D;
        if (X < 1 || Y < 1 || X > D - 2 || Y > D - 2) continue;
        d[j] = 0; if (all) grow(dst, X, Y);
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * D + x;
      if (t[i] >= 0) { d[i] = t[i]; grow(dst, x, y); }
    }
  }
  function layer(fn, th) {
    const L = pool.pop() || mk(), prev = g;
    g = L; fn(); g = prev;
    merge(L, g, th || 2, false, false);
    wipe(L); pool.push(L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const stills = {};
  function still(key, fn, th) {
    let L = stills[key];
    if (!L) { L = stills[key] = mk(); const prev = g; g = L; fn(); g = prev; }
    merge(L, g, th || 2, false, false);
  }
  // 主線の後に重ねる効果（明るい部分には黒フチが付く）
  function fx(fn) { const prev = g; g = post; fn(); g = prev; }
  function pline(x0, y0, x1, y1, t, w) { fx(() => line(x0, y0, x1, y1, t || 0, w)); }
  function puff(cx, cy, r, t) { fx(() => ell(cx, cy, r, r, t === undefined ? 1 : t)); }
  function sparkle(x, y, r, t) {
    const c = t === undefined ? 1 : t;
    fx(() => {
      seg(x - r - 0.5, y, x, y, 0.3, 0.9, c); seg(x + r + 0.5, y, x, y, 0.3, 0.9, c);
      seg(x, y - r - 0.5, x, y, 0.3, 0.9, c); seg(x, y + r + 0.5, x, y, 0.3, 0.9, c);
    });
  }
  function flush() {
    const t = base.t, off = disc(2.5);
    rim.fill(0);
    const lo = Math.max(1, base.y0) * D, hi = Math.min(D - 2, base.y1) * D + D;
    for (let i = lo; i < hi; i++) {
      if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - D] >= 0 && t[i + D] >= 0)) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (t[j] >= 0 || rim[j]) continue;
        const X = j % D, Y = (j - X) / D;
        if (X > 0 && Y > 0 && X < D - 1 && Y < D - 1) rim[j] = 1;
      }
    }
    for (let i = 0; i < D * D; i++) if (rim[i]) { t[i] = 0; grow(base, i % D, (i / D) | 0); }
    merge(post, base, 2, true, true);
    for (let i = 0; i < D * D; i++) {
      const v = t[i];
      px[i] = v < 0 ? 0 : v > BAYER[((i / D) & 3) * 4 + (i % D & 3)] ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = TAU * f / 24;
    const step = Math.sin(ph);
    const bob = Math.abs(step) > 0.7 ? 0 : -1;
    const lean = Math.round(Math.sin(TAU * f / 48) * 2);
    const x0 = 26 + lean;
    ell(x0 + 2, 61, 18, 2.5, 0.45);
    layer(() => {
      path([[x0 + 3, 36 + bob], [x0 + 16, 36 + bob - step * 2], [x0 + 24, 34 + bob - step * 3]], 3, 2.4, 0.55);
      ell(x0 + 26, 34 + bob - step * 3, 3, 3, [0.4, 0.8]);
      seg(x0, 46 + bob, x0 - 6 * step, 58 - Math.max(0, -step) * 3, 3.5, 2.6, 0.18);
      ell(x0 - 6 * step + 2, 59 - Math.max(0, -step) * 3, 4.5, 2.5, 0.05);
    });
    layer(() => {
      seg(x0, 46 + bob, x0 + 6 * step, 58 - Math.max(0, step) * 3, 3.8, 2.8, [0.15, 0.55]);
      ell(x0 + 6 * step + 2, 59 - Math.max(0, step) * 3, 4.8, 2.7, [0, 0.45]);
    });
    layer(() => {
      seg(x0, 35 + bob, x0, 45 + bob, 6.5, 7, (x, y) => (y - bob + 40) % 4.2 < 1.8 ? 0.2 : 0.97);
    });
    const fl = Math.round(Math.sin(ph * 2) * 2);
    layer(() => {
      path([[x0 - 10, 21 + bob], [x0 - 15, 23 + bob + fl], [x0 - 19, 22 + bob - fl]], 2.6, 1.4, [0, 0.45]);
      path([[x0 - 10, 22 + bob], [x0 - 13, 29 + bob - fl], [x0 - 17, 31 + bob + fl]], 2.4, 1.2, [0, 0.35]);
    });
    layer(() => {
      ell(x0 + 1, 21 + bob, 12, 12, [0.65, 1.05]);
      const hair = (x, y) => (x * 0.8 + y * 1.3) % 3.6 < 0.8 ? 0.65 : 0.18;
      ell(x0 - 1, 14 + bob, 13, 8, hair);
      ell(x0 - 8, 22 + bob, 5.5, 9, hair);
      poly([[x0 + 2, 9 + bob], [x0 + 13, 14 + bob], [x0 + 12, 19 + bob], [x0 + 6, 15 + bob]], hair);
      path([[x0 - 1, 8 + bob], [x0 + 3, 4 + bob], [x0 + 7, 6 + bob]], 1.6, 0.8, 0.3);
    });
    layer(() => ell(x0 - 2, 26.5 + bob, 2.8, 3, 0.8), 1.5);
    layer(() => {
      rect(x0 - 11, 18 + bob, 25, 6, 0.08);
      line(x0 - 9, 19 + bob, x0 + 13, 19 + bob, 1, 0.9);
      ell(x0 - 10, 21 + bob, 3, 3.4, [0, 0.55]);
    }, 2.2);
    line(x0 + 3, 21.8 + bob, x0 + 11, 21 + bob, 0.7, 0.7);
    ell(x0 + 6, 27.5 + bob, 2, 1.2, 0.45);
    ell(x0 + 10, 29 + bob, 1.8, f % 24 < 12 ? 2 : 1, 0);
    const hy = 37 + bob + step * 3;
    layer(() => {
      path([[x0, 36 + bob], [x0 + 11, 41 + bob + step], [x0 + 20, hy + 2]], 3.6, 2.6, [0.45, 0.9]);
      seg(x0 + 17, hy + 2, x0 + 23, hy + 1, 2.4, 2.4, [0.7, 1.1]);
      ell(x0 + 24, hy + 1, 3.4, 3.4, [0.7, 1.1]);
      seg(x0 + 24, hy - 1, x0 + 27, hy - 4, 1.2, 1, 0.95);
      seg(x0 + 25, hy + 1, x0 + 29, hy, 1.2, 1, 0.95);
    });
    const clap = (x, y, p) => {
      const gap = p < 4 ? 3 - p : 1;
      for (const s of [-1, 1]) {
        layer(() => {
          const hx = x + s * (gap + 1.5);
          seg(hx + s * 0.8, y + 2, hx - s * 0.6, y - 1.5, 1.9, 1.7, 0.95);
          line(hx - s * 0.6, y - 1.5, hx - s * 1, y - 4, 0.95, 1.6);
          line(hx + s * 1.2, y + 0.5, hx + s * 2.4, y - 1.2, 0.95, 1.2);
          seg(hx + s * 1, y + 3, hx + s * 2, y + 4.6, 1.5, 1.7, 0.2);
        }, 2);
      }
      if (p >= 3 && p < 8) {
        pline(x, y - 5.5, x, y - 8.5, 0, 1.2);
        pline(x - 4, y - 5, x - 5.5, y - 7.5, 0, 1.2);
        pline(x + 4, y - 5, x + 5.5, y - 7.5, 0, 1.2);
      }
    };
    clap(55.5, 14, (f + 2) % 12);
    clap(54.5, 54, (f + 8) % 12);
    clap(9.5, 47, (f + 5) % 12);
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return blindfold_tag_mono;
}
]);
