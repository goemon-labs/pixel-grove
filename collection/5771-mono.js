window.pixelBatch("5771-mono",[
function(){
const butter_dish_mono = (() => {
  // ふた付きバターケース　1bit 12fps 48コマ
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
    const t = (f + 20) % 48;
    const ease = q => q * q * (3 - 2 * q);
    const up = t < 4 ? 0 : t < 14 ? ease((t - 4) / 10) : t < 38 ? 1 : t < 46 ? 1 - ease((t - 38) / 8) : 0;
    const ly = Math.round(-17 * up);
    layer(() => ell(34, 51, 28, 11, [0.3, 1]));
    layer(() => { ell(34, 49, 28, 10, [0.6, 1.2]); });
    ell(34, 49.3, 23.4, 7.8, 0.35);
    ell(34, 50, 22.4, 6.8, 0.92);
    const scooped = t >= 22 && t < 46;
    layer(() => {
      poly([[18, 38], [24, 33], [50, 33], [45, 38]], 1);
      poly([[45, 38], [50, 33], [50, 46], [45, 52]], 0.32);
      rect(18, 38, 28, 15, (x, y) => y > 49.5 ? 0.45 : 0.72);
      rect(18, 38, 2, 15, 1);
      line(18, 38, 45, 38, 0, 0.8);
      line(45, 38, 45, 52, 0, 0.8);
      line(45, 38, 50, 33, 0, 0.8);
      if (scooped) {
        ell(39, 35.5, 7, 2.5, 0.2);
        ell(38, 36.3, 5.4, 1.6, 0.72);
      }
    });
    line(22, 42, 30, 42, 1, 1);
    layer(() => {
      const y = ly;
      poly([[11, 47 + y], [11, 33 + y], [14, 28 + y], [20, 25 + y], [48, 25 + y], [54, 28 + y], [57, 33 + y], [57, 47 + y]], (x) => {
        const u = (x - 34) / 23;
        return u < -0.55 ? 1 : u < 0.45 ? 0.96 : u < 0.75 ? 0.78 : 0.55;
      });
      rect(11, 44 + y, 47, 3, 0.7);
      line(12, 43.6 + y, 56, 43.6 + y, 0, 0.6);
      rect(11, 46 + y, 47, 1.2, 0.35);
      for (let x = 14; x <= 54; x += 8) {
        poly([[x + 1.6, 37.6 + y], [x + 3.8, 40 + y], [x + 1.6, 42.4 + y], [x - 0.6, 40 + y]], 0.12);
        ell(x + 1.6, 40 + y, 0.7, 0.7, 1);
      }
      line(16, 31 + y, 16, 36 + y, 0.6, 0.8);
    });
    layer(() => ell(34, 23.5 + ly, 7, 3.6, [0.4, 1.15]));
    let kx = 52, ky = 52;
    if (t >= 14 && t < 22) { const q = (t - 14) / 8; kx = 52 - q * 14; ky = 52 - ease(q) * 16; }
    else if (t >= 22 && t < 31) { const q = Math.min(1, (t - 22) / 6); kx = 38 + q * 3; ky = 36 - ease(q) * 3; }
    else if (t >= 31 && t < 38) { const q = (t - 31) / 7; kx = 41 + q * 11; ky = 33 + q * 19; }
    layer(() => {
      poly([[kx - 3.5, ky - 1], [kx, ky - 3.4], [kx + 8.5, ky - 4.4], [kx + 8.5, ky + 1], [kx, ky + 2.4]], 0.45);
      line(kx - 1, ky - 2.2, kx + 7, ky - 3.2, 1, 0.9);
    });
    layer(() => seg(kx + 9, ky - 2, kx + 12, ky - 3, 2.6, 2.8, [0, 0.55]));
    if (scooped && t < 35) {
      layer(() => { ell(kx, ky - 3, 4.2, 3.2, [0.6, 1.1]); line(kx - 1, ky - 3, kx + 2.4, ky - 4, 0.2, 0.8); });
    }
    if (up === 1) {
      const k = f % 8 < 4 ? 3 : 1.8;
      sparkle(10, 33, k);
      sparkle(59, 36, 4.8 - k);
    } else if (up === 0) {
      sparkle(21, 14, f % 4 < 2 ? 3 : 1.8);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return butter_dish_mono;
},
function(){
const sonic_cone_mono = (() => {
  // 音速突破の円錐雲　1bit 12fps 48コマ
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
    const t = f / 48;
    const jit = f % 4 < 2 ? 0 : 1;
    for (let k = 0; k < 2; k++) {
      const p = (t * 4 + k / 2) % 1;
      const x = 26 - p * 18, rx = 3.5 + p * 1.5, ry = 12 + p * 13;
      const tone = p < 0.4 ? 1 : p < 0.7 ? 0.75 : 0.45;
      layer(() => shape(x - rx - 0.5, 34 - ry - 1.5, x + rx + 0.5, 34 + ry + 1.5, (lx, ly) => {
        const d = Math.hypot((lx - x) / rx, (ly - 34) / ry);
        return d < 1.08 && d > (p < 0.5 ? 0.55 : 0.7) && lx <= x + 1 ? tone : null;
      }), 1.8);
    }
    layer(() => {
      poly([[56, 34], [37, 9], [32, 14], [31, 24], [32, 34], [31, 44], [32, 54], [37, 59]], (x, y) => {
        const s = (y - 34) / (3 + (56 - x) * 0.85);
        const stripe = Math.sin((y - 34) * 0.9 / Math.max(0.3, (56 - x) / 14) + 1) > 0.75;
        const v = s < -0.45 ? 1 : s < 0.1 ? 0.94 : s < 0.6 ? 0.78 : 0.6;
        return stripe ? v - 0.34 : v;
      });
      for (let k = 0; k < 7; k++) {
        const y = 11 + k * 7.6, x = 36 - Math.sin(k / 6 * Math.PI) * 4 + ((k + jit) % 2);
        ell(x, y, 3.6 + ((k + jit) % 2), 3.6, k < 3 ? [0.7, 1.2] : k < 5 ? [0.55, 1.1] : [0.4, 0.95]);
      }
    });
    ell(35, 34, 3.6, 17, [0.45, 0.9]);
    ell(35.5, 34, 2.1, 11, 0.3);
    layer(() => {
      poly([[30, 31], [34, 22], [42, 30]], 0.35);
      poly([[30, 37], [34, 46], [42, 38]], 0.15);
      poly([[18, 30.5], [44, 29], [63.5, 34], [44, 39.5], [18, 37.5]], 0.72);
      poly([[18, 31.5], [44, 30.5], [62, 34], [20, 34]], 1);
      poly([[20, 35], [62, 34], [44, 38.5], [20, 37]], 0.35);
    }, 2.6);
    ell(47, 32.6, 5.2, 1.8, 0);
    line(44, 32, 48, 32, 1, 0.6);
    line(32, 34.5, 56, 34.5, 0, 0.7);
    sparkle(61, 34, 4 - jit * 1.5);
    pline(52, 27 - jit, 62, 31, 0, 1);
    pline(52, 41 + jit, 62, 37, 0, 1);
    const L = 6 + (f % 3) * 2;
    layer(() => {
      poly([[18, 31.5], [17 - L, 34], [18, 36.5]], 1);
      line(17, 34, 19 - L, 34, 0.5, 0.8);
    }, 2);
    for (let k = 0; k < 4; k++) {
      const x = 60 - ((f * 4 + k * 13) % 52);
      const y = [8, 60, 14, 55][k];
      pline(Math.max(3, x - 7), y, Math.max(4, x), y, 0, 1.1);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sonic_cone_mono;
},
function(){
const moonbow_mono = (() => {
  // 夜の白い月虹　1bit 12fps 48コマ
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
    const t = f / 48;
    const inside = (x, y) => {
      const dx = Math.max(0, 12 - x, x - 55), dy = Math.max(0, 16 - y, y - 53);
      return dx * dx + dy * dy <= 66;
    };
    shape(4, 7, 63, 61, (x, y) => inside(x, y) ? (y < 24 ? 0 : y < 34 ? (y - 24) / 100 : 0.1) : null);
    const glow = TAU * t * 2;
    clip(() => {
      for (const [x, y, o] of [[30, 11, 0], [44, 9, 3], [55, 17, 1], [39, 18, 5], [9, 30, 2], [58, 29, 4]]) {
        const b = (f + o * 4) % 24;
        ell(x, y, 0.6, 0.6, 1);
        if (b < 8) { line(x - 1.6, y, x + 1.6, y, 1, 0.6); line(x, y - 1.6, x, y + 1.6, 1, 0.6); }
      }
      ell(18, 19, 10.4, 10.4, 0.28);
      ell(18, 19, 8.4, 8.4, [0.82, 1.2]);
      for (const [x, y, r] of [[15.5, 17, 1.8], [21, 21.5, 2.1], [17, 23, 1.3]]) ell(x, y, r, r, 0.65);
      shape(4, 20, 63, 55, (x, y) => {
        const r = Math.hypot(x - 36, (y - 53) * 1.04);
        if (r > 30 || r < 20) return null;
        const a = Math.atan2(53 - y, x - 36);
        const wave = Math.sin(a * 6 - glow) > 0.3;
        if (r > 28.5) return 0.25;
        if (r > 27) return wave ? 0.8 : 0.55;
        if (r > 25.5) return wave ? 1 : 0.8;
        if (r > 24) return 1;
        if (r > 22.5) return wave ? 0.85 : 0.68;
        if (r > 21.5) return wave ? 0.55 : 0.35;
        return 0.2;
      });
      poly([[4, 42], [11, 39], [14, 44], [15, 61], [4, 61]], 0);
      line(4, 42, 11, 39, 0.75, 0.9); line(11, 39, 14, 44, 0.75, 0.9);
      poly([[63, 36], [54, 35], [52, 40], [50, 61], [63, 61]], (x, y, X, Y) => (X * 3 + Y * 5) % 11 === 0 ? 0.6 : 0);
      line(54, 35, 63, 36, 1, 1);
      line(52, 40, 50, 55, 0.55, 0.8);
      rect(54, 36.5, 6, 19, (x, y) => {
        const k = (y - f * 2 + Math.floor(x) * 5 + 960) % 12;
        return k < 4 ? 1 : k < 7 ? 0.7 : 0.3;
      });
      rect(4, 55, 59, 7, (x, y) => {
        const row = Math.floor((y - 55) / 1.5) % 2;
        const w = (x + (row ? f : -f) + 480) % 12;
        return row && w < 4 ? 0.8 : 0.08;
      });
    });
    for (let k = 0; k < 9; k++) {
      const x = 10 + ((k * 6 + t * 48) % 48);
      const y = 54 + Math.sin(TAU * t + k * 2) * 1.5 - (k % 3);
      const r = 3 + (k % 3);
      clip(() => ell(x, y, r, r, (lx, ly) => ly < y - r * 0.3 ? 1 : ly < y + r * 0.4 ? 0.75 : 0.45));
    }
    for (let k = 0; k < 8; k++) {
      const p = (t * 2 + k * 0.31) % 1;
      clip(() => ell(12 + k * 6 + Math.sin(p * 6 + k) * 2, 50 - p * 10, 0.8, 0.8, p < 0.5 ? 1 : 0.6));
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return moonbow_mono;
},
function(){
const adze_mono = (() => {
  // 木をはつる手斧ちょうな　1bit 12fps 48コマ
  const S16 = 74;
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
    const t = f % 24;
    const lift = t < 3 ? 0.1 * t : t < 16 ? 0.2 + 0.55 * Math.sin((t - 3) / 13 * Math.PI / 2) : t < 20 ? 0.75 : 0.75 * (1 - (t - 19) / 5);
    const hit = t < 3;
    const sink = t < 2 ? 1 : 0;
    layer(() => {
      rect(8, 45 + sink, 46, 16, (x, y) => {
        const v = y - 45 - sink;
        return v < 4 ? 0.62 : v < 9 ? 0.45 : v < 12.5 ? 0.3 : 0.15;
      });
      ell(9, 53 + sink, 4, 8, 0.3);
      for (const [x, y, w] of [[14, 55, 8], [28, 58, 10], [42, 54, 7], [20, 60, 6], [30, 51, 9]]) {
        line(x, y + sink - 1, x + w, y + sink - 1, 0, 0.8); line(x + 1, y + sink - 2.2, x + w - 1, y + sink - 2.2, 0.85, 0.6);
      }
    });
    layer(() => {
      poly([[10, 45 + sink], [13, 41 + sink], [53, 41 + sink], [53, 47 + sink], [10, 47 + sink]], 0.95);
      for (let x = 14; x < 50; x += 7) {
        line(x, 45 + sink, x + 2.4, 42.6 + sink, 0.2, 0.7); line(x + 2.4, 42.6 + sink, x + 5, 45 + sink, 0.2, 0.7);
        line(x + 2, 46.4 + sink, x + 3.5, 45 + sink, 0.5, 0.6); line(x + 3.5, 45 + sink, x + 5, 46.4 + sink, 0.5, 0.6);
      }
    });
    layer(() => {
      ell(54, 52 + sink, 7, 10.5, 0.15);
      ell(54, 52 + sink, 5.6, 9, 0.95);
      ell(54, 52 + sink, 4, 6.6, 0.4);
      ell(54, 52 + sink, 2.8, 4.8, 0.95);
      ell(54, 52 + sink, 1.3, 2.2, 0.15);
    });
    layer(() => {
      xf(lift, 54, 19);
      path(curve([55, 19], [30, 7], [24, 31], 8), 2.9, 2.7, [0.12, 0.8]);
      seg(56, 20, 50, 16.5, 3.4, 3.2, [0.05, 0.6]);
      xf(0);
    });
    layer(() => {
      xf(lift, 54, 19);
      poly([[18, 27], [30, 27], [30, 33], [27, 34], [28, 42], [13, 42], [19, 34], [18, 32]], 0.5);
      poly([[19, 28], [29, 28], [29, 30], [19, 30]], 0.85);
      poly([[20, 34], [26, 34], [26, 39], [17, 39]], 0.75);
      poly([[16, 39], [27, 39], [28, 42], [13, 42]], 1);
      line(15, 42, 26, 42, 1, 1);
      rect(23, 28, 3, 6, 0.15);
      line(20, 31.5, 29, 31.5, 0, 0.9);
      xf(0);
    });
    if (t < 12) {
      const q = t / 11;
      const chip = (x, y, a) => {
        const c = Math.cos(a) * 3, s = Math.sin(a) * 3;
        layer(() => {
          seg(x - c, y - s, x, y - 1.2, 1.4, 1.4, 1);
          seg(x, y - 1.2, x + c, y + s, 1.4, 0.9, 0.8);
        });
      };
      chip(17 - q * 9, 38 - Math.sin(q * 2.4) * 16 + q * 9, q * 5);
      chip(31 + q * 7, 37 - Math.sin(q * 2.6) * 11 + q * 6, -q * 6 + 1);
      chip(14 - q * 4, 41 - Math.sin(q * 2.8) * 7 + q * 14, q * 3 + 2);
    }
    if (hit) {
      pline(9, 39, 5, 36, 0, 1.3);
      pline(10, 35, 8, 31, 0, 1.3);
      pline(30, 39, 34, 36, 0, 1.3);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return adze_mono;
},
function(){
const sea_spider_mono = (() => {
  // 脚ばかりのウミグモ　1bit 12fps 48コマ
  const S16 = 76;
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
    const cy = 34 + Math.round(Math.sin(ph));
    const order = [0, 4, 2, 6, 1, 5, 3, 7];
    const legs = [];
    const angles = [-2.75, -2.05, -1.1, -0.38, 0.38, 1.1, 2.05, 2.75];
    for (let i = 0; i < 8; i++) {
      const a = angles[i];
      const s = Math.cos(a) < 0 ? -1 : 1;
      const q = ph + order[i] * TAU / 8;
      const swing = Math.sin(q) * 0.12;
      const bend = (Math.sin(a) < 0 ? -1 : 1) * s;
      const lift = Math.max(0, Math.cos(q));
      const root = [34 + s * 3, cy + (i % 4 - 1.5) * 2.2 * (s < 0 ? -1 : 1)];
      const p = (r, ang) => [34 + Math.cos(ang) * r, cy + Math.sin(ang) * r];
      legs.push({ root, k1: p(15 - lift, a + swing - 0.2 * bend), k2: p(25 - lift * 2, a + swing + 0.04 * bend), tip: p(27 - lift * 3, a + swing + 0.3 * bend) });
    }
    for (const l of legs) {
      layer(() => {
        path([l.root, l.k1], 2.4, 1.9, [0.3, 1.05]);
        path([l.k1, l.k2], 1.8, 1.5, [0.3, 1.05]);
        path([l.k2, l.tip], 1.3, 0.8, [0.25, 0.9]);
      });
      for (const j of [l.k1, l.k2]) layer(() => ell(j[0], j[1], 2.3, 2.3, [0.55, 1.2]), 1.8);
    }
    layer(() => {
      seg(34, cy - 5, 34, cy + 6, 4, 3, [0.25, 0.95]);
      ell(34, cy - 1, 4.8, 4, [0.35, 1.1]);
      ell(34, cy + 4, 4, 3, [0.3, 1]);
    });
    layer(() => {
      seg(34, cy - 6, 34, cy - 13, 2.6, 2, [0.4, 1.1]);
      ell(34, cy - 13.5, 2.5, 2.3, [0, 0.55]);
    });
    layer(() => ell(34, cy - 5, 4.8, 3.6, [0.55, 1.15]));
    for (const x of [31.8, 36.2]) { ell(x, cy - 5, 1.3, 1.5, 0); ell(x - 0.3, cy - 5.5, 0.45, 0.45, 1); }
    line(31, cy + 1, 37, cy + 1, 0, 0.7);
    line(31.5, cy + 4.5, 36.5, cy + 4.5, 0, 0.7);
    for (let k = 0; k < 5; k++) {
      const p = (f / 48 + k * 0.23) % 1;
      const x = [9, 58, 23, 46, 34][k] + Math.sin(p * 8) * 1.5, y = [30, 40, 62, 12, 64][k] - p * 14;
      puff(x, y, 1.2, 1);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sea_spider_mono;
},
function(){
const double_slit_mono = (() => {
  // 二重スリットの干渉縞　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const rail = make(() => {
    part(() => {
      rect(5, 56, 58, 6, (x, y) => (y < 57.5 ? 0.95 : 0.5));
      for (let x = 9; x < 60; x += 6) rect(x, 58, 1.2, 3, 0);
    });
    part(() => { rect(7, 46, 4, 10, cylX(7, 4, 0.2, 0.95)); });
    part(() => {
      rect(4, 29, 11, 11, cylY(29, 11, 0.05, 0.95));
      rect(15, 31, 3, 7, cylY(31, 7, 0.1, 0.6));
      rect(6, 29, 2, 11, 0);
    });
  });
  const plate = make(() => {
    part(() => {
      rect(23, 10, 6, 47, (x, y) => (x < 24 ? 0.6 : 0.2));
      for (const y of [25, 39]) { rect(22.5, y - 0.5, 7, 5, 0); rect(23, y + 0.5, 6, 3, 1); }
    }, 2);
  });
  function scene(f) {
    const t = (f + 34) % N;
    stamp(rail);
    stamp(plate);
    part(() => { ell(9, 32.5, 1.4, 1.4, f % 8 < 4 ? 1 : 0); });
    part(() => {
      poly([[46.5, 10], [62, 6], [62, 56], [46.5, 56]], 0.3);
      poly([[48.5, 11], [61, 8], [61, 55], [48.5, 55]], (x, y) => {
        const off = Math.abs(y - 33), k = Math.floor((off + 3) / 6), phase = (off + 3) % 6;
        if (t <= 4 + k * 7) return 0.08;
        if (phase < 1.1 || phase > 4.9) return 0.08;
        const peak = 1 - k * 0.2;
        return phase < 1.9 || phase > 4.1 ? peak * 0.5 : peak;
      });
    }, 2);
    part(() => { rect(52, 56, 6, 3, 0.6); });
  }
  function fx(f) {
    // red beam: pulsing dashes into the slit plate
    wisp([[18.5, 34], [22, 34]], 1.5);
    for (let x = 19; x <= 22; x++) if ((x + 48 - f) % 4 < 2) stroke([[x, 34], [x, 34]], 0.8, BLACK);
    for (const sy of [27, 41]) {
      const shift = (f * 7 / 12) % 7;
      for (let r = 3 + shift; r < 20; r += 7) {
        const p = [];
        for (let a = -1.15; a <= 1.16; a += 2.3 / 14) {
          const x = 29 + r * Math.cos(a), y = sy + r * Math.sin(a);
          if (x < 44.5 && y > 8 && y < 55) p.push([x, y]);
          else if (p.length) { stroke(p, r < 12 ? 1.4 : 1, BLACK); p.length = 0; }
        }
        if (p.length > 1) stroke(p, r < 12 ? 1.4 : 1, BLACK);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return double_slit_mono;
},
function(){
const waistcoat_vest_mono = (() => {
  // 仕立てのいいジレ　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const vest = make(() => {
    part(() => {
      poly([[16, 8], [27, 5], [34, 9], [41, 5], [52, 8], [50, 22], [57, 30], [55, 59], [13, 59], [11, 30], [18, 22]], (x) => (x < 22 ? 0.3 : 0.14));
      poly([[28, 8], [40, 8], [34, 28]], (x, y) => ((x + y) % 4 < 1.2 ? 0.55 : 0.1));
    });
    // tweed front panels with herringbone weave
    const tweed = (base) => (x, y) => {
      const s = ((Math.floor(x / 4) % 2 ? x + y : y - x) % 3 + 3) % 3;
      return s < 0.9 ? base - 0.3 : base + 0.06;
    };
    part(() => {
      poly([[18, 8], [27, 6], [34, 30], [35, 54], [31, 63], [23, 56], [15, 57], [14, 32], [21, 23]],
        (x, y) => tweed(x < 19 ? 0.92 : x < 29 ? 0.78 : 0.62)(x, y));
    }, 2);
    part(() => {
      poly([[50, 8], [41, 6], [34, 30], [33, 54], [37, 63], [45, 56], [53, 57], [54, 32], [47, 23]],
        (x, y) => tweed(x > 49 ? 0.5 : x > 38 ? 0.68 : 0.85)(x, y));
    }, 2);
    part(() => { poly([[27, 6], [30, 9], [34, 30], [29, 24], [24, 20], [27, 17], [23, 9]], (x) => (x < 27 ? 1 : 0.9)); }, 2);
    part(() => { poly([[41, 6], [38, 9], [34, 30], [39, 24], [44, 20], [41, 17], [45, 9]], (x) => (x > 42 ? 0.5 : 0.7)); }, 2);
    for (const [x, y] of [[18, 43], [41, 43]]) {
      line(x, y, x + 9, y - 1, 0, 2); line(x, y + 1.5, x + 9, y + 0.5, 1, 3); line(x, y + 2.8, x + 9, y + 1.8, 0, 2);
    }
    line(19, 30, 26, 29, 0, 2); line(19, 31.4, 26, 30.4, 1, 2);
  });
  function scene(f) {
    const ph = f * TAU / N;
    stamp(vest);
    const done = Math.floor(f / 8);
    for (let k = 0; k < 4; k++) {
      const y = 33 + k * 6;
      if (k < done) part(() => { ell(35, y, 2.4, 2.4, [0.3, 1]); ell(35, y, 0.6, 0.6, 0); }, 2);
      else { line(32.5, y, 37, y, 0, 3); ell(38, y, 0.9, 0.9, 0.3); }
    }
    const sway = Math.sin(ph * 2) * 1.6;
    const pts = [];
    for (let k = 0; k <= 11; k++) {
      const u = k / 11;
      pts.push([35 + 11 * u + Math.sin(u * Math.PI) * sway, 39 + 4 * u + Math.sin(u * Math.PI) * 10]);
    }
    part(() => { path(pts, 0, 5); }, 0);
    pts.forEach((q, k) => { ell(q[0], q[1], k % 2 ? 0.85 : 0.6, k % 2 ? 0.85 : 0.6, 1); });
    part(() => { ell(46 + sway * 0.3, 44.5, 2.2, 2.2, [0.2, 1]); }, 2);
  }
  function fx(f) {
    const done = Math.floor(f / 8);
    for (let k = 0; k < 4 && k < done; k++) if (f - (k + 1) * 8 < 3) spark(37, 32 + k * 6, 6);
    const sway = Math.sin(f * TAU / N * 2) * 1.6;
    const u = ((f * 2) % 23) / 22;
    if (f % 24 < 12) spark(35 + 11 * u + Math.sin(u * Math.PI) * sway, 39 + 4 * u + Math.sin(u * Math.PI) * 10, 5);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waistcoat_vest_mono;
},
function(){
const aquarium_filter_mono = (() => {
  // 水槽のろ過フィルター　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const gravel = make(() => {
    part(() => {
      rect(6, 55, 56, 5, 0.2);
      for (let k = 0; k < 16; k++) part(() => { ell(8 + k * 3.5, 55.5 + (k * 3) % 3, 2.3, 1.9, [[0.1, 0.6], [0.4, 1], [0.7, 1], [0, 0.4]][k % 4]); });
    });
  });
  const rim = make(() => {
    part(() => { rect(5, 22, 33, 3, cylY(22, 3, 0.2, 1)); }, 2);
    part(() => { rect(5, 59.5, 58, 3.5, cylY(59.5, 3.5, 0, 0.55)); });
    part(() => {
      rect(38, 6, 23, 23, (x, y) => (x < 40 || y < 8 ? 0.55 : 0.16));
      rect(40, 8.5, 19, 1.4, 0.95);
      rect(41, 13, 1.6, 13, 0.7);
      for (let y = 15; y < 26; y += 3) { rect(46, y, 12, 1.3, 0); rect(46, y + 1.3, 12, 0.7, 0.6); }
    }, 2);
    part(() => { rect(37, 3.5, 24, 4.5, (x, y) => (y < 5 ? 1 : 0.55)); });
    part(() => { rect(53, 29, 5, 24, cylX(53, 5, 0, 0.6)); rect(54, 46, 3, 1.2, 0); rect(54, 49, 3, 1.2, 0); });
    part(() => { poly([[38.5, 19], [33, 20], [33, 23], [38.5, 23.5]], 0.45); });
  });
  function scene(f) {
    const ph = f * TAU / N, surf = 29;
    part(() => {
      shape(6, 24, 61, 58, (x, y) => {
        const s = surf + Math.sin(x * 0.5 + ph * 4) * 0.8;
        if (y < s) return 1;
        if (y < s + 1.1) return 0;
        if (y < 38) return 0.7;
        if (y < 45) return 0.56;
        if (y < 51) return 0.44;
        return 0.3;
      });
      for (let y = 33; y < 51; y += 1) { rect(8.5, y, 1.2, 1, 1); if (y < 42) rect(11, y, 0.8, 1, 1); }
    });
    stamp(gravel);
    for (const [bx, h, tone, off] of [[17, 19, 0.14, 0], [12, 13, 0.4, 2], [22, 11, 0.28, 4]]) {
      part(() => {
        const l = [], r = [], mid = [];
        for (let k = 0; k <= 8; k++) {
          const u = k / 8, x = bx + Math.sin(ph * 2 + u * 3 + off) * 3 * u;
          const w = 2.6 * (1 - u) + 0.3, y = 56 - h * u;
          l.push([x - w, y]); r.unshift([x + w, y]); mid.push([x, y]);
        }
        poly(l.concat(r), tone);
        path(mid.slice(0, 7), 0.9, 1.6);
      }, 2);
    }
    stamp(rim);
    part(() => { rect(54.5, 11, 3.5, 2.5, f % 24 < 12 ? 1 : 0.3); });
    // waterfall
    part(() => {
      const l = [], r = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, x = 34 - 5 * Math.sqrt(u), y = 21 + u * 11;
        l.push([x - 3.2, y]); r.unshift([x + 3.2, y]);
      }
      poly(l.concat(r), (x, y) => {
        const u = clamp((y - 21) / 11, 0, 1), k = x - (34 - 5 * Math.sqrt(u));
        const stripe = ((y - f * 2 / 1 + Math.round(k / 1.5) * 3) % 8 + 8) % 8;
        return Math.abs(k) > 2.5 ? 1 : stripe < 5 ? 1 : 0.25;
      });
    }, 2);
    ell(29, surf + 4, 6.5, 2.2, (x, y) => (y > surf + 4.5 ? 0.65 : 1));
    for (let k = 0; k < 9; k++) {
      const t = ((f * (k % 2 ? 1 : 2) + k * 11) % 24) / 24;
      const x = 29 + (k % 3 - 1) * 6 + t * (k - 4) * 1.6 + Math.sin(ph * 4 + k) * 1.2;
      const y = 49 - t * 13;
      const r = k % 3 === 0 ? 1.7 : 1.1;
      ell(x, y, r, r, 0); ell(x, y, r - 0.6, r - 0.6, 1);
    }
  }
  function fx(f) {
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 7) % 12, dir = (k - 3) * 1.1;
      if (t < 9) bead(29 + dir * (1 + t * 0.25), 32 - Math.sin(t / 12 * Math.PI) * 6, 1.1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aquarium_filter_mono;
},
function(){
const letter_rack_mono = (() => {
  // 仕切りのレターラック　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  function envelope(x, y, w, h, tone, deco, seal, lean) {
    part(() => {
      poly([[x + lean, y], [x + w + lean, y], [x + w, y + h], [x, y + h]], (X, Y) => {
        if (X < x + 1.6 + lean * (y + h - Y) / h) return 1;
        if (deco === 1) return ((X + Y) % 3.2 < 1.1) ? tone - 0.35 : tone;
        if (deco === 2) return (Math.floor(X) % 3 === 0 && Math.floor(Y) % 3 === 0) ? 0 : tone;
        return tone;
      });
      path([[x + lean, y + 1], [x + w / 2 + lean * 0.7, y + h * 0.3], [x + w + lean - 1, y + 1]], 0, 2);
      if (seal) { ell(x + w / 2 + lean * 0.7, y + h * 0.32, 2.2, 2.2, 0); ell(x + w / 2 + lean * 0.7 - 0.4, y + h * 0.32 - 0.4, 0.8, 0.8, 1); }
      rect(x + w - 5 + lean * 0.9, y + 2.5, 3.4, 4, 0);
      rect(x + w - 4.3 + lean * 0.9, y + 3.3, 2, 2.4, 0.7);
    }, 2);
  }
  const wood = (base) => (x, y) => ((x + Math.sin(y * 1.3) * 3) % 9 < 1.2 ? base - 0.3 : base);
  const front = make(() => {
    part(() => { rect(8, 45, 52, 4, (x, y) => (y < 46 ? 0.85 : 0.4)); }, 2);
    part(() => {
      poly([[7, 48], [61, 48], [60, 60], [8, 60]], (x, y) => {
        if (y < 50) return 0.95;
        if (y > 57) return 0.25;
        return wood(0.55)(x, y);
      });
    }, 2);
    part(() => { ell(34, 54, 5, 3, [0.3, 1]); rect(30.5, 53, 7, 2.2, 0); rect(31.5, 53.6, 5, 1, 1); }, 2);
    for (const x of [5, 59]) part(() => { poly([[x, 36], [x + 2, 33], [x + 4, 36], [x + 4, 61], [x, 61]], (X) => (X < x + 1.2 ? 0.95 : X < x + 2.8 ? 0.6 : 0.2)); }, 2);
    part(() => { rect(5, 60, 58, 3, (x, y) => (y < 61 ? 0.7 : 0.15)); }, 2);
  });
  function scene(f) {
    let dy = 0, tilt = 0;
    const t = (f + 6) % N;
    if (t < 10) dy = -16 + Math.round(Math.sin(t / 10 * Math.PI) * -1);
    else if (t < 17) dy = -16 + 16 * Math.pow((t - 10) / 7, 2);
    else if (t < 34) { const u = t - 17; tilt = Math.sin(u * 1.1) * 4 * Math.max(0, 1 - u / 16); dy = u < 2 ? 1 : 0; }
    else if (t >= 38) dy = -16 * (t - 38) / 10;
    part(() => { rect(8, 34, 53, 22, (x, y) => (y < 36 ? 0.55 : wood(0.3)(x, y))); });
    envelope(11, 19, 18, 30, 0.92, 0, true, -2);
    envelope(42, 22, 15, 28, 0.55, 2, false, 3);
    part(() => { rect(9, 40, 50, 5, (x, y) => (y < 41.5 ? 0.8 : 0.35)); }, 2);
    envelope(18, 24, 17, 28, 0.7, 1, true, 0);
    envelope(31, 25 + dy, 18, 28, 0.97, 0, true, tilt);
    stamp(front);
  }
  function fx(f) {
    const t = (f + 6) % N;
    if (t >= 17 && t < 23) { spark(52, 22, t < 20 ? 7 : 5); spark(28, 16, 4); }
    if (t >= 13 && t < 17) { wisp([[29, 12], [29, 18]], 0.6); wisp([[52, 12], [52, 19]], 0.6); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return letter_rack_mono;
},
function(){
const omikuji_rack_mono = (() => {
  // おみくじ結び所　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const frameSp = make(() => {
    for (const x of [8, 54]) {
      part(() => { rect(x, 12, 6, 47, (X, Y) => ((Y + Math.sin(X * 2) * 2) % 11 < 1 ? 0.15 : cylX(x, 6, 0.1, 0.75)(X))); });
      part(() => { rect(x - 2, 58, 10, 5, (X, Y) => (Y < 59.5 ? 0.95 : 0.4)); }, 2);
    }
    part(() => { rect(7, 14, 55, 4, cylY(14, 4, 0.15, 0.85)); }, 2);
    part(() => {
      poly([[12, 6], [56, 6], [61, 12], [7, 12]], (x, y) => (y < 7 ? 0.9 : x % 5 < 1.2 ? 0 : y > 10 ? 0.2 : 0.4));
    }, 2);
    part(() => { rect(14, 3.5, 40, 3, cylY(3.5, 3, 0, 0.7)); }, 2);
    for (const ry of [24, 39]) {
      const p = [];
      for (let x = 13; x <= 54; x += 4.1) p.push([x, ry + 0.5 + Math.sin((x - 13) / 41 * Math.PI) * 2]);
      part(() => { path(p, (x) => (x % 2.4 < 1.2 ? 0.2 : 0.8), 3.5); });
    }
    part(() => { ell(20, 60.5, 4, 2, [0.2, 1]); }, 2);
    part(() => { ell(46, 60.5, 3, 2, [0.2, 1]); }, 2);
  });
  function paper(f, x, y, k, squash) {
    const sw = Math.sin(f * TAU / N * 2 + k * 1.7) * 1.3;
    const hw = squash === undefined ? 1.2 : squash / 2;
    const long = k % 3;
    part(() => {
      poly([[x - hw - 0.5, y + 1], [x + 0.4, y + 1], [x - 0.6 + sw, y + 9.5 - long], [x - 2.4 - hw + sw, y + 8.5 - long]], 0.82);
    });
    part(() => {
      poly([[x + 0.6, y + 1], [x + 1.5 + hw, y + 1], [x + 2.6 + hw + sw, y + 7.5 + long], [x + 0.6 + sw, y + 8.5 + long]], 1);
    });
    part(() => {
      rect(x - hw - 0.3, y - 1.2, hw * 2 + 1.6, 3, 1);
      ell(x + 0.4, y - 1.6, 1, 1, 1);
      line(x - hw, y + 0.6, x + hw + 0.8, y - 0.4, 0.3, 1.6);
    });
  }
  function scene(f) {
    stamp(frameSp);
    const spots = [[17, 25, 0], [26, 26, 1], [34, 27, 2], [42, 26, 4], [50, 25, 6],
      [17, 40, 7], [25, 41, 8], [43, 41, 11], [50, 40, 13]];
    for (const s of spots) paper(f, s[0], s[1], s[2]);
    const t = (f + 20) % N;
    if (t < 20) {
      const u = t / 20;
      paper(f, 34, 48 - 6 * u, 10, Math.abs(Math.cos(u * Math.PI * 3)) * 2.4);
    } else paper(f, 34, 42, 10);
  }
  function fx(f) {
    const t = (f + 20) % N;
    if (t > 3 && t < 20) spark(27 + t / 20 * 14, 52 - t / 20 * 6, 4);
    else if (t >= 20 && t < 26) spark(39, 39, t < 23 ? 7 : 5);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return omikuji_rack_mono;
}
]);
