window.pixelBatch("5761-mono",[
function(){
const card_catalog_mono = (() => {
  // 図書の目録カード棚　1bit 12fps 48コマ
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
    const o = f < 30 ? 1 : f < 36 ? (36 - f) / 6 : f < 42 ? 0 : (f - 41) / 7;
    for (const x of [11, 52]) layer(() => { rect(x, 56, 5, 7, 0.2); rect(x, 56, 2, 7, 0.6); });
    const wood = (x, y) => (y * 1.6 + Math.sin(x * 0.35) * 2) % 3.4 < 0.7 ? 0.2 : 0.5;
    layer(() => {
      rect(9, 23, 50, 35, wood);
      rect(9, 23, 2.4, 35, 0.8);
      rect(55, 23, 4, 35, 0.15);
      rect(9, 55, 50, 3, 0.2);
    });
    layer(() => { rect(7, 20, 54, 4, 0.75); rect(7, 20, 54, 1.2, 1); });
    const drawer = (x, y) => {
      rect(x, y, 14.4, 9.4, 0);
      rect(x + 1, y + 1, 12.6, 7.6, 0.68);
      rect(x + 1, y + 1, 12.6, 1, 1);
      rect(x + 3.6, y + 2.4, 7.6, 3.2, 0);
      rect(x + 4.4, y + 3.2, 6, 1.6, 1);
      ell(x + 7.4, y + 7, 1.8, 1, 0);
    };
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (r !== 1 || c !== 1) drawer(12 + c * 15, 26 + r * 10);
    rect(27, 36, 14, 9, 0);
    const d = Math.round(o * 11);
    const fx0 = 27, fy = 36 + d;
    if (d > 0) {
      layer(() => {
        poly([[27, 37], [41, 37], [44, fy + 1], [24, fy + 1]], 0.4);
        poly([[29, 38], [39, 38], [41, fy], [27, fy]], 0.05);
      });
      for (let k = 0; k < 4; k++) {
        const wave = f < 30 ? Math.sin(TAU * f / 16 - k * 1.6) * 3 : 0;
        const up = o * (20 - k * 4 + wave);
        const y = 38 + d * (k + 1) / 5;
        const x = 29 + Math.round((k - 1.5) * o * 3);
        if (up > 1) layer(() => {
          rect(x, y - up, 11, up, k % 2 ? 0.85 : 1);
          rect(x + 1 + k * 2, y - up - 2.2, 4, 2.6, [0.2, 0.65, 0.4, 0.8][k]);
          line(x + 2, y - up + 2.4, x + 8, y - up + 2.4, 0, 0.7);
          line(x + 2, y - up + 5, x + 7, y - up + 5, 0.2, 0.6);
        });
      }
    }
    const wide = d > 3 ? 3 : 0;
    layer(() => {
      rect(fx0 - wide, fy + 1, 14 + wide * 2, 8.4, 0.72);
      rect(fx0 - wide, fy + 1, 14 + wide * 2, 1.6, 1);
      rect(30.5, fy + 2.6, 8, 3.6, 0);
      rect(31.5, fy + 3.6, 6, 1.6, 1);
      ell(34.5, fy + 7.6, 2, 1, 0);
    });
    layer(() => {
      rect(12, 14, 13, 3.2, 0.3); rect(13, 15, 11, 1, 1);
      rect(11, 17, 14, 3.2, 0.7); rect(11, 17, 14, 1, 1); rect(14, 17, 1.4, 3, 0);
    });
    layer(() => { rect(46, 14, 8, 6, 0.55); rect(46, 14, 2, 6, 0.9); rect(46, 14, 8, 1.2, 1); });
    layer(() => ell(47, 10, 3, 4, [0.1, 0.8]));
    layer(() => ell(53, 11, 3, 3.5, [0.1, 0.7]));
    layer(() => ell(50, 8, 2.5, 4.5, [0.25, 0.95]), 1.6);
    if (o === 1 && f < 30) {
      sparkle(19, 8, f % 8 < 4 ? 3 : 1.8);
      sparkle(37, 12, f % 8 < 4 ? 1.8 : 3);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return card_catalog_mono;
},
function(){
const jaljeera_mono = (() => {
  // 香辛料のジャルジーラ　1bit 12fps 48コマ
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
    layer(() => {
      ell(34, 58, 26, 5, 0.2);
      for (let x = 12; x < 58; x += 5) ell(x, 60.5, 0.9, 0.7, 1);
    });
    layer(() => {
      poly([[14, 24], [54, 24], [51, 40], [45, 55], [42, 59], [26, 59], [23, 55], [17, 40]], (x, y) => {
        const u = (x - 34) / (21 - (y - 24) * 0.3);
        return u < -0.75 ? 0.5 : u < -0.35 ? 0.92 : u < 0.25 ? 0.72 : u < 0.7 ? 0.45 : 0.22;
      });
    });
    for (let x = 18; x <= 49; x++) {
      const y = 40 + (1 - Math.pow((x - 34) / 17, 2)) * 4, y2 = 40 + (1 - Math.pow((x + 1 - 34) / 17, 2)) * 4;
      line(x, y, x + 1, y2, 0, 0.9);
      line(x, y + 1.3, x + 1, y2 + 1.3, 1, 0.8);
    }
    for (const x of [24, 34, 44]) {
      const y = 49.5 + (x === 34 ? 1.5 : 0);
      poly([[x, y - 3.4], [x + 2.6, y], [x, y + 3.4], [x - 2.6, y]], 0);
      poly([[x, y - 2], [x + 1.4, y], [x, y + 2], [x - 1.4, y]], 1);
    }
    layer(() => ell(34, 24, 21, 8, [0.3, 1]));
    ell(34, 24, 18.2, 6.2, 0);
    ell(34, 25, 17, 5, 0.3);
    ell(34, 25.5, 14, 4, 0.45);
    ell(30, 26, 8, 2, 0.6);
    layer(() => {
      ell(52, 20, 7.2, 7.2, 0.6);
      ell(52, 20, 5.6, 5.6, 1);
      for (let k = 0; k < 6; k++) line(52, 20, 52 + Math.cos(k * 1.05 + 0.3) * 5, 20 + Math.sin(k * 1.05 + 0.3) * 5, 0.2, 0.7);
      ell(52, 20, 1, 1, 0);
    });
    const sway = Math.sin(TAU * t) * 1.2;
    const leaf = (cx, cy, rx, ry, lo, x2, y2) => {
      layer(() => ell(cx, cy, rx, ry, [lo, lo + 0.6]));
      line(cx, cy, x2, y2, 0, 0.8);
    };
    layer(() => line(23, 25, 20, 14, 0.35, 1.4));
    leaf(14 + sway, 17, 6, 3.6, 0.2, 18 + sway, 17);
    leaf(20 + sway * 0.6, 11, 4, 6, 0.4, 20 + sway * 0.6, 15);
    leaf(27 + sway, 17, 5.5, 3.6, 0.15, 23 + sway, 17);
    for (let k = 0; k < 5; k++) {
      const x = [30, 39, 45, 34, 25][k], y = [25, 23, 26, 28, 27][k] + Math.sin(TAU * t * 3 + k * 1.7);
      layer(() => ell(x, y, 2.3, 2, [0.5, 1.15]), 2);
    }
    for (let k = 0; k < 4; k++) {
      const p = (t * 2 + k * 0.25) % 1;
      const x = [31, 41, 36, 46][k], y = 4 + p * p * 19;
      if (p < 0.85) {
        puff(x, y, 2.5, [0.4, 1.15]);
        fx(() => ell(x + 0.5, y + 0.5, 0.8, 0.8, 0));
      } else {
        pline(x - 3, 21, x - 4.5, 18.5, 0, 0.9); pline(x + 3, 21, x + 4.5, 18.5, 0, 0.9);
      }
    }
    for (let k = 0; k < 6; k++) {
      const p = (t * 3 + k * 0.17) % 1;
      const x = 22 + k * 5, y = 27 - Math.sin(p * Math.PI) * 3;
      if (p < 0.7) { ell(x, y, 1.2, 1.2, 1); if (p > 0.2 && p < 0.5) ell(x, y, 0.5, 0.5, 0); }
    }
    for (const [x, y, q] of [[21, 33, 0], [47, 34, 0.5], [27, 53, 0.3]]) {
      const dy = ((t * 2 + q) % 1) * 4;
      ell(x, y + dy, 1.1, 1.6, 1);
      ell(x, y + dy + 1.6, 0.9, 0.6, 0);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jaljeera_mono;
},
function(){
const straw_rocket_mono = (() => {
  // 吹いて飛ばすストローロケット　1bit 12fps 48コマ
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
    const t = (f + 30) % 48;
    const S0 = [9, 59], S1 = [15, 48], S2 = [23, 37];
    layer(() => {
      seg(S0[0], S0[1], S1[0], S1[1], 4, 4, [0.15, 0.8]);
      seg(S1[0], S1[1], S2[0], S2[1], 4, 4, [0.15, 0.8]);
      clip(() => {
        for (const q of [0.2, 0.45, 0.9]) {
          const x = S0[0] + (S2[0] - S0[0]) * q, y = S0[1] + (S2[1] - S0[1]) * q;
          line(x - 3.5, y - 2, x + 3, y + 2.4, 1, 1.2);
        }
      });
      line(S0[0] - 2, S0[1] - 1.6, S1[0] - 2.6, S1[1] - 1.4, 1, 0.8);
    });
    layer(() => ell(S2[0], S2[1], 4, 3, 0.85));
    ell(S2[0], S2[1], 2.2, 1.6, 0.05);
    if (t < 16) {
      const q = t / 15;
      const x = 9 + 14 * q, y = 59 - 22 * q;
      layer(() => ell(x, y, 5, 5, [0.6, 1.1]));
      ell(x - 1, y - 1, 2.2, 2.2, 1);
      const k = t % 4;
      pline(3 + k * 0.5, 52 - k, 5 + k * 0.5, 49 - k, 0, 1.2);
      pline(16 + k * 0.5, 62 - k, 19 + k * 0.5, 59 - k, 0, 1.2);
    }
    const P = q => bez([27, 34], [38, -8], [56, 52], q);
    const rocket = (x, y, a) => {
      layer(() => {
        xf(a, x, y);
        poly([[x - 4, y + 1], [x - 10.5, y + 10.5], [x - 3, y + 8]], 0.3);
        poly([[x + 4, y + 1], [x + 10.5, y + 10.5], [x + 3, y + 8]], 0.15);
        rect(x - 4.5, y - 5, 9.5, 14, u => 1);
        rect(x + 2, y - 5, 3, 14, 0.62);
        poly([[x - 4.8, y - 4.5], [x, y - 12.5], [x + 4.8, y - 4.5]], 0.22);
        line(x - 0.8, y - 9.5, x - 2.4, y - 6.5, 1, 0.9);
        line(x - 4, y - 4.6, x + 4, y - 4.6, 0, 0.8);
        rect(x - 4.5, y + 5, 9.5, 2.2, 0.35);
        ell(x, y - 0.5, 2.9, 2.9, 0);
        ell(x, y - 0.5, 1.8, 1.8, 0.75);
        ell(x - 0.6, y - 1.1, 0.6, 0.6, 1);
        line(x, y + 4, x, y + 11, 0.2, 1.2);
        xf(0);
      });
    };
    if (t < 16) {
      const sq = t > 11 ? (t % 2) : 0;
      rocket(28 + sq, 30, 0.62);
    } else if (t < 40) {
      const q = (t - 16) / 24;
      for (let s = q - 0.07; s > 0; s -= 0.07) {
        const p = P(s);
        fx(() => ell(p[0], p[1], 1.2, 1.2, 0));
      }
      const p = P(q), a = P(Math.max(0, q - 0.03)), b = P(Math.min(1, q + 0.03));
      const ang = Math.atan2(b[0] - a[0], a[1] - b[1]);
      rocket(Math.max(16, Math.min(52, p[0])), Math.max(15, Math.min(51, p[1])), ang);
    } else {
      rocket(48, 53, 2.2 + (t < 43 ? (t % 2) * 0.15 : 0));
      for (let k = 1; k < 24; k += 2) {
        const p = P(1 - k * 0.035);
        if (k > (t - 40) * 3) fx(() => ell(p[0], p[1], 1.2, 1.2, 0));
      }
      if (t < 44) { puff(37 - (t - 40), 60, 2.2, [0.6, 1]); puff(59 + (t - 40), 60, 2.2, [0.6, 1]); }
    }
    if (t >= 16 && t < 22) {
      const r = t - 16;
      puff(20 - r, 30 - r, 2.8 - r * 0.3, [0.6, 1]);
      puff(31 + r, 40 + r * 0.5, 2.8 - r * 0.3, [0.6, 1]);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return straw_rocket_mono;
},
function(){
const wheelchair_basket_mono = (() => {
  // 車いすバスケのシュート　1bit 12fps 48コマ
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
    const t = (f + 14) % 48;
    const throwing = t >= 8;
    const roll = f * Math.PI / 12;
    const dx = Math.round(Math.sin(TAU * f / 48));
    layer(() => { rect(56, 6, 6, 18, 0.95); rect(60, 6, 2, 18, 0.45); rect(56, 11, 1.6, 8, 0); });
    layer(() => rect(61, 22, 2.4, 40, 0.4));
    ell(34, 62, 30, 1.6, 0.4);
    const wheel = (cx, cy, rx, ry, tone) => {
      layer(() => {
        shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (d >= 1) return null;
          if (d > 0.8) return 0.1;
          if (d > 0.66) return tone;
          return null;
        });
        for (let k = 0; k < 6; k++) {
          const a = roll + k * Math.PI / 3;
          line(cx, cy, cx + Math.cos(a) * rx * 0.7, cy + Math.sin(a) * ry * 0.7, k % 3 === 0 ? 1 : 0.6, k % 3 === 0 ? 1.3 : 0.8);
        }
        ell(cx, cy, 2.8, 2.8, [0.5, 1.2]);
        ell(cx, cy, 0.9, 0.9, 0);
      }, 1.6);
    };
    wheel(32 + dx, 46, 9, 13, 0.6);
    layer(() => {
      seg(19 + dx, 43, 33 + dx, 44, 4, 3.6, [0.12, 0.5]);
      seg(33 + dx, 44, 36 + dx, 56, 3.4, 2.4, [0.1, 0.45]);
      ell(38 + dx, 57, 4.5, 2.6, [0, 0.4]);
    });
    const up = throwing && t < 40;
    layer(() => {
      seg(20 + dx, 41, 22 + dx, 30, 6, 7, [0.25, 0.65]);
      line(16 + dx, 33.5, 28 + dx, 33.5, 1, 1.4);
      line(23 + dx, 36, 23 + dx, 41, 1, 1.6);
    });
    layer(() => path(up ? [[25 + dx, 30], [33 + dx, 29], [37 + dx, 20]] : [[25 + dx, 30], [31 + dx, 34], [34 + dx, 28]], 2.4, 1.8, 0.55));
    layer(() => {
      ell(20 + dx, 19, 8, 8, [0.6, 1.05]);
      const hair = (x, y) => (x + y * 1.4) % 3.4 < 0.8 ? 0.55 : 0.1;
      ell(18.5 + dx, 15, 8.5, 5.5, hair);
      ell(14 + dx, 19, 3.5, 5, hair);
    });
    line(12 + dx, 16, 27 + dx, 16, 1, 1.8);
    ell(24 + dx, 19.5, 1.2, 1.8, 0);
    ell(23.7 + dx, 18.8, 0.4, 0.4, 1);
    ell(23.5 + dx, 23, 1.4, 0.8, 0.45);
    line(24.5 + dx, 24.5, 27 + dx, up ? 23.5 : 24.5, 0, 0.9);
    layer(() => {
      path(up ? [[21 + dx, 31], [29 + dx, 31], [33 + dx, 21]] : [[20 + dx, 31], [24 + dx, 39], [32 + dx, 30]], 2.8, 2, [0.6, 1.1]);
      ell(up ? 34 + dx : 33 + dx, up ? 19 : 29, 2.7, 2.7, [0.6, 1.1]);
      seg(20 + dx, 31, 24 + dx, up ? 31 : 35, 3.4, 3, [0.2, 0.6]);
    });
    wheel(20 + dx, 48, 13, 13, 0.92);
    layer(() => { seg(34 + dx, 55, 48 + dx, 55, 1.2, 1.2, 0.85); ell(46 + dx, 59, 2.8, 2.8, 0); ell(46 + dx, 59, 1, 1, 1); }, 1.6);
    let bx, by;
    if (!throwing) { bx = 36 + dx; by = 27; }
    else if (t < 32) { const p = bez([34, 14], [44, -6], [49.5, 18], (t - 8) / 24); bx = p[0]; by = p[1]; }
    else if (t < 40) { bx = 49.5; by = 18 + (t - 32) * 2.6; }
    else { const q = (t - 40) / 8; bx = 49.5 - q * (13.5 - dx); by = 39 - q * 12 + Math.sin(q * Math.PI) * 12; }
    layer(() => {
      ell(bx, by, 4.8, 4.8, [0.3, 1]);
      line(bx - 4.5, by, bx + 4.5, by, 0, 0.8);
      line(bx, by - 4.5, bx, by + 4.5, 0, 0.8);
    });
    layer(() => line(43, 22.5, 57, 22.5, 0.8, 2), 2);
    const sh = t >= 32 && t < 40 ? (f % 2) * 2 - 1 : 0;
    for (let k = 0; k <= 4; k++) pline(44 + k * 3, 24.5, 46 + k * 2 + sh, 31, 0, 0.7);
    pline(45, 27.5, 55, 27.5, 0, 0.7);
    pline(46 + sh, 31, 54 + sh, 31, 0, 0.8);
    if (t >= 33 && t < 39) sparkle(50, 8, t % 2 ? 4 : 2.5);
    if (throwing && t < 20) { pline(36, 11, 39, 7, 0, 1.1); pline(27, 9, 27, 5, 0, 1.1); }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wheelchair_basket_mono;
},
function(){
const gazpacho_mono = (() => {
  // 冷製トマトスープのガスパチョ　1bit 12fps 48コマ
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
      ell(34, 56, 27, 7, [0.45, 1.05]);
    });
    layer(() => {
      shape(7, 27, 61, 57, (x, y) => {
        const u = (x - 34) / 27, v = (y - 29) / 27;
        if (u * u + v * v >= 1 || y < 27) return null;
        return u < -0.72 ? 1 : u > 0.72 ? 0.72 : 0.92;
      });
    });
    shape(10, 29, 58, 52, (x, y) => {
      const u = (x - 34) / 23.5, v = (y - 29) / 23;
      if (u * u + v * v >= 1) return null;
      if (u * u + v * v > 0.9) return 0;
      return u < -0.55 ? 0.65 : u > 0.55 ? 0.15 : v > 0.75 ? 0.22 : 0.42;
    });
    layer(() => ell(34, 28, 28, 12.5, [0.6, 1.15]));
    ell(34, 28.5, 24.8, 10.2, 0);
    ell(34, 29.5, 23.4, 8.8, 0.45);
    for (let k = 0; k < 44; k++) {
      const r = 0.18 + k / 44 * 0.72;
      const a = k * 0.27 + TAU * t;
      const x = 34 + Math.cos(a) * r * 22, y = 29.5 + Math.sin(a) * r * 8;
      ell(x, y, k > 20 ? 1 : 0.6, k > 20 ? 0.8 : 0.6, 0.95);
    }
    const items = [];
    for (let k = 0; k < 3; k++) items.push({ a: TAU * (t + k / 3), r: 0.55, type: 0 });
    for (let k = 0; k < 6; k++) items.push({ a: TAU * (t + k / 6 + 0.09), r: k % 2 ? 0.8 : 0.3, type: 1 + k % 2 });
    items.sort((a, b) => Math.sin(a.a) - Math.sin(b.a));
    for (const it of items) {
      const x = 34 + Math.cos(it.a) * it.r * 22, y = 29 + Math.sin(it.a) * it.r * 8;
      layer(() => {
        if (it.type === 0) {
          poly([[x - 5, y - 2], [x, y - 5], [x + 5, y - 2], [x, y + 1]], 1);
          poly([[x - 5, y - 2], [x, y + 1], [x, y + 4], [x - 5, y + 1]], 0.8);
          poly([[x + 5, y - 2], [x, y + 1], [x, y + 4], [x + 5, y + 1]], 0.55);
        } else if (it.type === 1) {
          rect(x - 2.2, y - 2, 5, 4.2, 0.8);
          rect(x - 2.2, y + 0.8, 5, 1.4, 0.15);
          ell(x + 0.3, y - 0.8, 1, 0.7, 1);
        } else {
          rect(x - 2, y - 2, 4.4, 4.2, 0.12);
          line(x - 1.4, y - 1.4, x + 1.4, y - 1.4, 1, 0.8);
        }
      }, 2);
    }
    layer(() => ell(34, 27, 4.2, 2.8, [0.1, 0.7]));
    layer(() => ell(38, 25, 2.8, 2.2, [0.3, 0.9]), 1.6);
    line(10, 36, 14, 44, 1, 1.4); line(15, 46.5, 18, 49.5, 1, 1.2);
    if (f % 24 < 8) sparkle(13, 23, f % 24 < 4 ? 3.5 : 2);
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      const x = [17, 32, 50][k], y = 14 - p * 8;
      sparkle(x, y, 2);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gazpacho_mono;
},
function(){
const laser_engraver_mono = (() => {
  // 卓上レーザー彫刻機　1bit 12fps 48コマ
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
    const prog = Math.min(1, (f + 14) % 48 / 40);
    const hx = Math.round(34 + Math.sin(TAU * f / 16) * 13);
    for (const x of [10, 53]) layer(() => rect(x, 58, 5, 4, 0.2));
    layer(() => {
      rect(7, 47, 54, 12, 0.7);
      rect(7, 47, 54, 2, 1);
      rect(57, 49, 4, 10, 0.35);
      rect(7, 57, 54, 2, 0.4);
    });
    rect(12, 50.5, 21, 5, 0);
    rect(13, 52, Math.max(1, 19 * prog), 2, 1);
    ell(45, 53, 3.4, 3.4, 0);
    ell(45, 53, 2.4, 2.4, [0.3, 1]);
    ell(53, 53, 2.8, 2.8, 0);
    ell(53, 53, 1.8, 1.8, f % 8 < 4 ? 1 : 0.3);
    layer(() => {
      const shell = (x, y, X, Y) => (X + Y) % 5 < 2 ? 0.25 : 0.65;
      poly([[9, 47], [9, 18], [15, 11], [53, 11], [59, 18], [59, 47]], shell);
      poly([[15, 11], [53, 11], [59, 18], [9, 18]], 0.88);
      line(16, 12, 51, 12, 1, 1);
      rect(9, 18, 3.4, 29, 0.85);
      rect(55.6, 18, 3.4, 29, 0.2);
    }, 2.4);
    layer(() => rect(13, 20, 42, 26, 0.1));
    layer(() => {
      poly([[20, 34], [48, 34], [52, 45.5], [16, 45.5]], (x, y) => (y * 1.3 + Math.sin(x * 0.25) * 1.4) % 3 < 0.5 ? 0.55 : 0.92);
    });
    const star = [];
    for (let k = 0; k <= 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.45 : 1;
      star.push([34 + Math.cos(a) * r * 11, 39.8 + Math.sin(a) * r * 5.4]);
    }
    const n = prog * 10;
    if (prog >= 1) poly(star.slice(0, 10), 0.3);
    for (let k = 0; k < Math.min(10, Math.ceil(n)); k++) {
      const q = Math.min(1, n - k);
      const a = star[k], b = star[k + 1];
      line(a[0], a[1], a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, 0, 1);
    }
    layer(() => { rect(13, 23, 42, 3, 0.6); rect(13, 23, 42, 1.2, 1); });
    layer(() => {
      rect(hx - 5, 21, 11, 9, 0.55);
      rect(hx - 5, 21, 11, 2, 0.95);
      rect(hx - 2, 30, 5, 2.4, 0.8);
      rect(hx - 3, 25, 2.4, 2.4, f % 4 < 2 ? 1 : 0);
    });
    line(hx, 33, hx, 39, 1, f % 2 ? 1 : 1.4);
    const s = f % 3;
    sparkle(hx, 40, s === 0 ? 3 : 2);
    ell(hx - 4 - s, 39 - s, 0.8, 0.8, 1);
    ell(hx + 4 + s, 38 + s, 0.8, 0.8, 1);
    line(48, 28, 52, 22, 0.75, 0.8);
    line(50.5, 31, 53, 27, 0.75, 0.8);
    for (let k = 0; k < 4; k++) {
      const p = (t * 4 + k / 4) % 1;
      ell(34 + Math.sin(TAU * t * 3 - p * 2) * 9 + p * 4, 35 - p * 8, 0.8 + p * 1.2, 0.8 + p * 1.2, 0.55);
    }
    for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k / 2) % 1;
      puff(47 + p * 6 + Math.sin(p * 6), 9 - p * 4, 1.6 + p * 1.4, [0.55, 1]);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return laser_engraver_mono;
},
function(){
const sunflower_field_mono = (() => {
  // 一面のひまわり畑　1bit 12fps 48コマ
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
    const inside = (x, y) => {
      const dx = Math.max(0, 11 - x, x - 56), dy = Math.max(0, 14 - y, y - 55);
      return dx * dx + dy * dy <= 40;
    };
    still("sky", () => shape(4, 7, 63, 61, (x, y) => {
      if (!inside(x, y)) return null;
      if (y < 30) return 0.12 + (y - 7) / 42;
      return y < 34 ? 0.2 : y < 46 ? 0.34 : 0.14;
    }));
    clip(() => {
      for (const [bx, y, s] of [[10, 17, 1], [44, 13, 0.75], [30, 25, 0.5]]) {
        const x = ((bx + f) % 48) * 1.5 - 2;
        for (const [ox, oy, r] of [[-6, 1, 3.5], [0, -1, 5], [6, 1, 3.5], [1, 2, 4]]) {
          ell(x + ox * s, y + oy * s, r * s + 0.3, r * s + 0.3, (lx, ly) => ly > y + 3 * s ? null : ly > y + 1.4 * s ? 0.75 : 1);
        }
      }
      shape(4, 27, 63, 31.5, (x, y) => y >= 29 + Math.sin(x * 0.14) * 2 ? 0.08 : null);
      for (let r = 0; r < 4; r++) {
        const y = 32.5 + r * 3.1 + (r > 2 ? 1 : 0), gap = 4 + r;
        const sw = Math.sin(ph + r * 0.6) * (r > 1 ? 1 : 0.6);
        const s = 1 + r * 0.28;
        for (let x = 6 + (r % 2) * 2; x <= 61; x += gap) {
          line(x + sw, y + s, x, y + 3.6, 0.65, 0.6);
          ell(x + sw, y, s * 1.35, s * 1.15, 1);
          ell(x + sw, y + 0.1, s * 0.55, s * 0.5, 0);
        }
      }
    });
    for (const [bx, by, r, o] of [[24, 46, 7, 0.5], [46, 48, 7.5, 1], [13, 52, 7.5, 0], [57, 45, 4.5, 1.4], [34, 53, 8, 0.25]]) {
      const sw = Math.round(Math.sin(ph + o * 0.8) * 2);
      const x = bx + sw, y = by;
      layer(() => {
        seg(x, y, bx, 60, 1.3, 1.3, 0.6);
        ell(bx - 4, 58, 4, 2.2, [0.15, 0.75]);
        if (bx < 55) ell(bx + 4, 59, 4, 2.2, [0.1, 0.6]);
      });
      layer(() => {
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6 + 0.2;
          seg(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, x + Math.cos(a) * (r - 0.5), y + Math.sin(a) * (r - 0.5), 1.8, 0.7, k > 1 && k < 6 ? 0.72 : 1);
        }
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6 + 0.46;
          line(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, 0, 0.6);
        }
      });
      layer(() => ell(x, y, r * 0.52, r * 0.52, (lx, ly, X, Y) => (X + (Y >> 1) * 2) % 4 === 0 && Y % 2 === 0 ? 0.9 : ly < y - r * 0.2 ? 0.3 : 0.08), 1.5);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sunflower_field_mono;
},
function(){
const tundra_polygons_mono = (() => {
  // 凍土の多角形模様　1bit 12fps 48コマ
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

  const seeds = [];
  for (let r = -1; r <= 4; r++) for (let c = -1; c <= 6; c++) {
    seeds.push([c * 13 + (r & 1) * 6.5 + 4 + Math.sin(r * 5 + c * 3) * 1.6, r * 11 + 9 + Math.cos(r * 2 + c * 7) * 1.4]);
  }
  const cellGap = new Float32Array(D * D).fill(-1), cellId = new Uint8Array(D * D);
  function cell(x, y, i) {
    if (cellGap[i] < 0) {
      const v = 30 + (y - 30) * 1.45;
      let a = 999, b = 999, id = 0;
      for (let k = 0; k < seeds.length; k++) {
        const d = Math.hypot(x - seeds[k][0], v - seeds[k][1]);
        if (d < a) { b = a; a = d; id = k; } else if (d < b) b = d;
      }
      cellGap[i] = b - a; cellId[i] = id;
    }
    return cellGap[i];
  }
  const spots = [];
  function scene(f) {
    const ph = TAU * f / 48;
    const top = [[5, 28], [18, 13], [49, 12], [63, 27], [53, 48], [17, 49]];
    still("soil", () => {
      poly([[5, 28], [17, 49], [53, 48], [63, 27], [63, 36], [53, 58], [17, 59], [5, 37]], (x, y, X, Y) => {
        const u = y + Math.sin(x * 0.5) * 1.5;
        if (u > 54) return 0.95;
        if (u > 52) return 0.6;
        const grain = (X * 3 + Y * 7) % 17 === 0;
        return grain ? 0.9 : x < 17 ? 0.2 : x > 53 ? 0.1 : 0.32;
      });
      line(17, 49, 17, 59, 0, 0.8); line(53, 48, 53, 58, 0, 0.8);
      for (const [x, y] of [[11, 40], [24, 53], [37, 52], [46, 54], [57, 42]]) { ell(x, y, 2.2, 1.5, 0); ell(x - 0.2, y - 0.3, 1.5, 0.9, 0.8); }
    });
    const cover = 0.5 - 0.5 * Math.cos(ph + 1.6);
    const edge = -4 + cover * 70;
    if (!spots.length) {
      for (let Y = 0; Y < D; Y++) for (let X = 0; X < D; X++) {
        const x = (X + 0.5) / K - O - 0.5, y = (Y + 0.5) / K - O - 0.5;
        if (!inPoly(top, x, y)) continue;
        const i = Y * D + X;
        spots.push({ X, Y, x, y, gap: cell(x, y, i), id: cellId[i], n: (Math.floor(X / 2) * 7 + Math.floor(Y / 2) * 13) % 11, key: x + (y - 30) * 0.5 + Math.sin(y * 0.8) * 3 + Math.sin(x * 0.6) * 2 });
      }
    }
    layer(() => {
      for (const p of spots) {
        const frost = p.key < edge;
        let v;
        if (p.gap < 1.7) {
          const w = (p.x + p.y * 0.6 - f * 1.5 + 480) % 20;
          v = frost ? 0.68 : w < 3 ? 1 : w < 5 ? 0.6 : 0;
        } else if (p.gap < 3.2) v = frost ? 1 : p.n < 2 ? 0.9 : 0.68;
        else if (frost) v = p.n === 0 ? 0.72 : 0.97;
        else v = p.n === 0 ? 0.85 : p.n === 1 ? 0 : [0.36, 0.22, 0.36, 0.28][p.id % 4];
        g.t[p.Y * D + p.X] = v;
        grow(g, p.X, p.Y);
      }
    });
    for (const [x, y, o] of [[14, 27, 0], [49, 38, 2], [39, 18, 4]]) {
      const s = Math.sin(ph * 2 + o);
      layer(() => {
        line(x, y, x + s, y - 6, 0.6, 1);
        line(x + 1.6, y, x + 3 + s, y - 4.5, 0.85, 0.9);
        ell(x + s, y - 7, 2.4, 2.3, [0.75, 1.2]);
        ell(x + 3.4 + s, y - 5.4, 1.2, 1.2, 1);
      }, 2);
    }
    for (let k = 0; k < 6; k++) {
      const p = (f / 48 + k * 0.29) % 1;
      const x = 10 + k * 10 + Math.sin(p * 8 + k) * 2, y = 4 + p * 14;
      if (k % 2 === 0) sparkle(x, y, 1.6);
      else puff(x, y, 0.9, 1);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tundra_polygons_mono;
},
function(){
const revolving_lantern_mono = (() => {
  // 影が巡る走馬灯　1bit 12fps 48コマ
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
    const horse = [
      "............##....",
      "...........####...",
      "..........######..",
      "..........###.###.",
      ".##......####.....",
      "###.#########.....",
      "#.###########.....",
      "..###########.....",
      "..##########......",
      "..###....####.....",
      ".##.##...##..##...",
      ".#...##..#....##..",
      "##...#...##......."
    ];
    const boat = [
      "........#.........",
      "........##........",
      "......#.###.......",
      ".....##.####......",
      "....###.#####.....",
      "...####.######....",
      "..#####.#######...",
      "........#.........",
      "##################",
      ".################.",
      "..##############..",
      "...############...",
      ".................."
    ];
    const flick = [0, 1, 0, 0, 1, 1, 0, 1][Math.floor(f / 2) % 8];
    const sil = (u, y) => {
      const m = ((Math.floor(u) + f) % 48 + 48) % 48;
      const row = Math.floor(y - 26.5);
      if (row < 0 || row >= 13) return false;
      if (m >= 3 && m < 21) return horse[row][m - 3] === "#";
      if (m >= 27 && m < 45) return boat[row][m - 27] === "#";
      return false;
    };
    layer(() => { ell(34, 7, 3.2, 3.2, [0.4, 1.1]); ell(34, 7, 1.3, 1.3, 0); });
    layer(() => {
      rect(13, 20, 43, 29, (x, y) => {
        const d = x - 34, a = Math.abs(d);
        const u = a <= 13 ? d : Math.sign(d) * (13 + (a - 13) * 2);
        if (y >= 23 && y < 45 && sil(u + 12, y - 2)) return a > 13 ? 0.12 : 0;
        const r = Math.hypot(d * 0.8, y - 34) + (flick ? -1.5 : 0);
        if (a > 13) return d < 0 ? (r < 19 ? 0.65 : 0.5) : (r < 19 ? 0.48 : 0.34);
        return r < 10 ? 1 : r < 14 ? 0.9 : 0.76;
      });
      for (const x of [13, 20.5, 47.5, 55]) rect(x - 0.4, 20, 1.5, 29, 0);
    });
    layer(() => {
      poly([[9, 20], [18, 12], [50, 12], [59, 20], [55, 22], [13, 22]], (x) => (x * 1.0) % 4.2 < 0.9 ? 0 : 0.34);
      poly([[18, 12], [50, 12], [53, 15], [15, 15]], 0.65);
      line(18, 12, 50, 12, 1, 0.9);
      rect(27, 9, 15, 4, 0.45);
      rect(27, 9, 15, 1.3, 1);
    });
    line(12.5, 20.5, 56, 20.5, 0.9, 0.9);
    layer(() => { path([[9, 20], [6, 17], [7, 14]], 1.7, 1, [0.25, 0.95]); path([[59, 20], [62, 17], [61, 14]], 1.7, 1, [0.25, 0.95]); });
    layer(() => {
      poly([[11, 47], [57, 47], [52, 54], [16, 54]], 0.3);
      rect(11, 47, 47, 2.2, 0.72);
      line(12, 47, 56, 47, 1, 0.8);
      rect(21, 50.4, 27, 2, 0.9);
    });
    const sw = Math.sin(TAU * f / 48) * 2;
    layer(() => {
      line(34, 55, 34 + sw, 57, 0.8, 1);
      ell(34 + sw, 57.3, 2.5, 2.1, [0.5, 1.1]);
      poly([[32 + sw, 58.5], [36 + sw, 58.5], [38 + sw * 1.5, 63.5], [30 + sw * 1.5, 63.5]], (x, y) => (x - sw * 1.3) % 1.8 < 0.7 ? 0 : 0.65);
    });
    for (const [x, y] of [[6, 31], [61, 31], [7, 43], [60, 43]]) {
      const s = x < 34 ? -1 : 1;
      pline(x + s * flick, y, x - s * (2.5 - flick), y, 0, 1.4);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return revolving_lantern_mono;
},
function(){
const crumhorn_mono = (() => {
  // 鉤形の古笛クルムホルン　1bit 12fps 48コマ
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
    const closed = Math.floor((f % 48) / 6);
    const bob = Math.round(Math.sin(TAU * f / 24));
    const cx = 30, cyb = 45 + bob, R = 14;
    layer(() => {
      seg(16, 5 + bob, 16, 9 + bob, 2, 2.4, [0.5, 1.1]);
      seg(16, 9 + bob, 16, 18 + bob, 3.8, 4.4, [0.1, 0.55]);
    });
    layer(() => {
      const pts = [[16, 18 + bob], [16, cyb]];
      for (let k = 1; k <= 8; k++) {
        const a = Math.PI - k * Math.PI / 8;
        pts.push([cx + Math.cos(a) * R, cyb + Math.sin(a) * R]);
      }
      pts.push([44, 37 + bob]);
      path(pts, 4.6, 5, [0.2, 0.95]);
    });
    layer(() => seg(44, 38 + bob, 44, 32 + bob, 5.2, 6.8, [0.15, 0.85]));
    layer(() => ell(44, 32 + bob, 7, 3, [0.6, 1.1]));
    ell(44, 32 + bob, 4.8, 1.8, 0);
    for (const y of [17, 44]) layer(() => {
      rect(11, y + bob, 11, 3.2, 0.75);
      rect(11, y + bob, 3.5, 3.2, 1);
      rect(19, y + bob, 3, 3.2, 0.4);
    }, 1.8);
    layer(() => seg(28, 54 + bob, 28, 62 + bob, 1.5, 1.5, [0.5, 1.1]), 1.8);
    for (let k = 0; k < 6; k++) {
      const y = 22 + bob + k * 4;
      if (k < closed) {
        layer(() => seg(15, y, 27, y + 1, 1.9, 2.2, [0.75, 1.15]));
        ell(14.6, y - 0.4, 0.8, 0.8, 1);
      } else {
        ell(16, y, 1.9, 1.9, 1);
        ell(16, y, 1.2, 1.2, 0);
      }
    }
    if (closed > 0) layer(() => ell(29, 24 + bob + Math.min(closed, 6) * 2, 3.8, 3 + closed * 1.5, [0.55, 1.05]));
    const note = (x, y, dbl) => {
      layer(() => {
        ell(x, y, 2.1, 1.7, 0);
        line(x + 1.6, y, x + 1.6, y - 6.5, 0, 1.1);
        if (dbl) {
          ell(x + 6.4, y - 1, 2.1, 1.7, 0);
          line(x + 8, y - 1, x + 8, y - 7.5, 0, 1.1);
          line(x + 1.6, y - 6.5, x + 8, y - 7.5, 0, 2);
        } else {
          line(x + 1.6, y - 6.5, x + 4.4, y - 3.4, 0, 1.3);
        }
      }, 1);
    };
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 * 2 + k / 3) % 1;
      const x = 43 + p * 10 + Math.sin(p * 7 + k) * 3 - (k === 1 ? 7 : 0);
      note(x, 27 - p * 18, k === 2);
    }
  }

  return function(frame = 0) {
    wipe(base); wipe(post); xf(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crumhorn_mono;
}
]);
