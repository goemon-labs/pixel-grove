window.pixelBatch("3151-hi",[
function(){
const diploma_tube_hi = (() => {
  // 卒業証書筒
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const BK = R("#0b0912", "#151220", "#221e33", "#352f4d", "#4d4668", "#6a6288");
  const RED = R("#4a0814", "#7a1020", "#b81e30", "#e8454e", "#ff8a86");
  const GD = C("#8a5a12"), GM = C("#d8a02a"), GL = C("#f4c850"), GH = C("#fff4b0");
  const FOLD = R("#0b0912", "#151220", "#221e33");
  OUT = C("#07050c");
  function paper(lx, ly, x, y, u, v, seed) {
    const k = cylL(u) * 0.9 + (vn(x * 0.45 + seed, y * 0.45) - 0.5) * 0.14;
    const h = hash(x * 3 + seed, y * 5 + 1);
    if (h < 0.05) return u < 0.5 ? GL : GM;
    if (h < 0.062) return GH;
    if (h > 0.972) return GD;
    return at(BK, cl(k, 0, 0.999), x, y);
  }
  function back() {
    rect(64, 52, 100, 72, (lx, ly, x, y, u, v) => at(RED, 0.15 + 0.5 * (1 - u) + 0.3 * v, x, y));
    part(() => {
      rrect(60, 64, 104, 146, 6, (lx, ly, x, y, u, v) => {
        if (ly > 131 && ly < 133) return u < 0.5 ? GL : GM;
        if (ly >= 133 && ly < 135) return GD;
        if (ly >= 135) return at(BK, cl(cylL(u) * 0.55 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.1, 0, 0.99), x, y);
        return paper(lx, ly, x, y, u, v, 0);
      });
    });
    seg(64, 68, 64, 128, 0.7, 0.7, BK[5]);
  }
  function anim(f, t, ph) {
    const L = Math.round(11 * bump(t, 0.12, 0.62));
    part(() => {
      rrect(54, 28 - L, 110, 66 - L, 8, (lx, ly, x, y, u, v) => {
        if (ly > 54 - L && ly < 56 - L) return u < 0.5 ? GL : GM;
        if (ly >= 56 - L && ly < 58 - L) return GD;
        if (ly >= 58 - L) return at(BK, cl(cylL(u) * 0.6 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.1, 0, 0.99), x, y);
        return paper(lx, ly, x, y, u, v, 7);
      });
    });
    seg(59, 36 - L, 59, 52 - L, 0.7, 0.7, BK[5]);
    seg(63, 31 - L, 100, 31 - L, 0.7, 0.5, BK[4]);
    const gs = Math.floor(t * 4) % 4, gp = bump((t * 4) % 1, 0, 1);
    const sp = [[70, 82], [94, 108], [72, 124], [92, 92]][gs];
    if (gp > 0.45) sparkle(sp[0], sp[1], gp > 0.8 ? 4 : 3, GH, GL);
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diploma_tube_hi;
},
function(){
const school_desk_hi = (() => {
  // 学習机
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const WD = R("#5e3a16", "#80531f", "#a5732e", "#c9964a", "#e6b868", "#f8d890");
  const WS = R("#3c2410", "#5e3a16", "#80531f", "#a5732e");
  const MT = R("#2c313c", "#4e5666", "#79849a", "#a9b3c6", "#d6deec", "#f4f8ff");
  const DK = R("#1c120c", "#2c1c12", "#44301e", "#5e4228");
  const FOOT = C("#262a33");
  OUT = C("#241a1a");
  let TOP = [];
  function topWood(lx, ly, x, y, u, v) {
    const g1 = grain(x, y, 0.95, 0.035);
    return at(WD, cl(0.5 + 0.28 * (g1 - 0.5) * 2 + 0.16 * (1 - v) - 0.06 * u + (vn(x * 0.7, y * 0.7) - 0.5) * 0.08, 0, 0.999), x, y);
  }
  function pipe(x0, y0, x1, y1, r) {
    seg(x0, y0, x1, y1, r, r, (lx, ly, x, y, t, s) => at(MT, cl(0.82 - Math.abs(s + 0.38) * 0.85, 0, 0.999), x, y));
  }
  function back() {
    part(() => { pipe(46, 66, 46, 130, 3); pipe(139, 66, 139, 130, 3); });
    // 物入れ棚
    part(() => {
      grad(30, 100, 124, 124, 2, WS, "v", (lx, ly, x, y) => (grain(y, x, 0.9, 0.05) - 0.5) * 0.2);
    });
    rect(34, 104, 120, 121, (lx, ly, x, y, u, v) => at(DK, cl(0.15 + 0.6 * v + 0.25 * (1 - u), 0, 0.999), x, y));
    rect(34, 104, 120, 108, (lx, ly, x, y) => DK[0]);
    // ノートと教科書
    rrect(38, 111, 66, 121, 1, (lx, ly, x, y, u, v) => at(R("#1f4f9a", "#2f78d8", "#5aa4f4"), 0.25 + 0.5 * (1 - v), x, y));
    rect(38, 119, 66, 121, C("#f6f2e4"));
    rrect(70, 108, 88, 121, 1, (lx, ly, x, y, u, v) => at(R("#8a1c24", "#c8343c", "#f06068"), 0.3 + 0.5 * (1 - u), x, y));
    rect(70, 119, 88, 121, C("#f6f2e4"));
    rect(34, 104, 120, 105, C("#8a5a26"));
    // 手前の脚
    part(() => { pipe(29, 82, 29, 148, 3.6); pipe(122, 82, 122, 148, 3.6); pipe(29, 126, 122, 126, 2); });
    ell(29, 149, 6, 2, FOOT); ell(122, 149, 6, 2, FOOT);
    // 天板
    part(() => {
      poly([[36, 53], [151, 53], [132, 74], [17, 74]], topWood);
      grad(17, 74, 133, 82, 2, WS, "v", (lx, ly, x, y) => (grain(x, y, 0.9, 0.04) - 0.5) * 0.25);
      poly([[132, 74], [151, 53], [151, 61], [132, 82]], (lx, ly, x, y) => at(WS, 0.25 + 0.3 * vn(x * 0.4, y * 0.8), x, y));
    });
    rect(19, 74, 131, 75, WD[5]);
    seg(37, 54, 150, 54, 0.6, 0.6, WD[5]);
    pipe(137, 82, 137, 96, 1.6);
    TOP = capture(() => {
      poly([[36, 53], [151, 53], [132, 74], [17, 74]], WD[2]);
      rect(17, 74, 133, 82, WD[2]);
    });
  }
  function anim(f, t, ph) {
    shine(TOP, (x, y) => {
      const dl = x + y * 0.55 - (-20 + 230 * t);
      return Math.max(0, 1 - Math.abs(dl) / 16) * 0.55;
    });
    const a = 0.3 * Math.sin(ph);
    xf(a, 137, 96, 0, 0);
    part(() => {
      seg(137, 96, 137, 114, 1.8, 1.8, (lx, ly, x, y, tt, s) => at(MT, cl(0.85 - Math.abs(s + 0.3) * 0.8, 0, 0.999), x, y));
      seg(137, 114, 144, 122, 1.8, 1.8, (lx, ly, x, y, tt, s) => at(MT, cl(0.85 - Math.abs(s + 0.3) * 0.8, 0, 0.999), x, y));
      ell(145, 123, 4.2, 4.2, (lx, ly, x, y, nx, ny, nz) => at(MT, lightN(nx, ny, nz), x, y));
    });
    xf(0, 0, 0, 0, 0);
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_desk_hi;
},
function(){
const school_chair_hi = (() => {
  // 学習椅子
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const PW = R("#8a5a26", "#b88040", "#dca458", "#f3c87a", "#fff0b4");
  const PS = R("#6a4018", "#8a5a26", "#b88040", "#dca458");
  const MT = R("#2c313c", "#4e5666", "#79849a", "#a9b3c6", "#d6deec", "#f4f8ff");
  const MD = R("#1c2028", "#343a48", "#566074", "#7c88a0");
  const FOOT = C("#262a33");
  OUT = C("#241a1a");
  function pipe(x0, y0, x1, y1, r, ramp) {
    seg(x0, y0, x1, y1, r, r, (lx, ly, x, y, t, s) => at(ramp || MT, cl(0.82 - Math.abs(s + 0.38) * 0.85, 0, 0.999), x, y));
  }
  function ply(lx, ly, x, y, u, v) {
    return at(PW, cl(0.62 + 0.2 * (grain(x, y, 0.8, 0.04) - 0.5) * 2 + 0.2 * (1 - v) - 0.08 * u + (vn(x * 0.7, y * 0.7) - 0.5) * 0.08, 0, 0.999), x, y);
  }
  function back() {}
  function anim(f, t, ph) {
    const th = -0.085 * bump(t, 0.15, 0.7);
    xf(th, 34, 149, 0, 0);
    // 奥の脚
    part(() => { pipe(65, 75, 65, 141, 3, MD); pipe(127, 73, 127, 137, 3, MD); pipe(65, 125, 127, 121, 2, MD); });
    // 背もたれ
    part(() => {
      rrect(62, 22, 130, 66, 10, (lx, ly, x, y, u, v) => {
        const k = cl(0.5 + 0.3 * (1 - v) + 0.25 * cylL(u) - 0.25 + 0.13 * (grain(x, y, 0.8, 0.04) - 0.5) * 2, 0, 0.999);
        return at(PW, k, x, y);
      });
    });
    rect(70, 27, 122, 28, PW[4]);
    rrect(62, 56, 130, 66, 5, (lx, ly, x, y, u, v) => at(PS, 0.2 + 0.6 * (1 - v), x, y));
    pipe(75, 66, 75, 76, 2.8); pipe(119, 66, 119, 74, 2.8, MD);
    // 手前の脚
    part(() => { pipe(34, 94, 34, 149, 3.6); pipe(98, 94, 98, 149, 3.6); pipe(34, 122, 98, 122, 2.2); });
    ell(34, 150, 6, 2, FOOT); ell(98, 150, 6, 2, FOOT);
    // 座面
    part(() => {
      poly([[19, 89], [103, 89], [134, 67], [53, 67]], ply);
      grad(19, 89, 104, 98, 3, PS, "v", (lx, ly, x, y) => (grain(x, y, 0.9, 0.04) - 0.5) * 0.2);
      poly([[103, 89], [134, 67], [134, 75], [103, 98]], (lx, ly, x, y) => at(PS, 0.2 + 0.25 * vn(x * 0.5, y * 0.8), x, y));
    });
    rect(22, 89, 102, 90, PW[4]);
    seg(54, 68, 132, 68, 0.6, 0.6, PW[4]);
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_chair_hi;
},
function(){
const teacher_lectern_hi = (() => {
  // 教卓
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const WD = R("#241206", "#3a2010", "#5e3818", "#7e4e24", "#9c6a34", "#bc8a4c");
  const WL = R("#2a1608", "#46280f", "#6e4520", "#92612e");
  OUT = C("#1a0c06");
  let TOP = [];
  function vg(x, y) { return grain(y, x, 0.75, 0.05) - 0.5; }
  function back() {
    // 本体の側板
    part(() => {
      grad(22, 62, 144, 151, 3, WD, "f", (lx, ly, x, y, u, v) => vg(x, y) * 0.22 - 0.05 * v);
    });
    rect(22, 144, 144, 151, WD[0]);
    // 前板
    part(() => {
      grad(31, 72, 133, 142, 2, WL, "v", (lx, ly, x, y) => vg(x, y) * 0.32 + 0.12);
    });
    // 上段パネル
    rect(41, 79, 123, 101, (lx, ly, x, y, u, v) => at(WL, cl(0.3 + 0.5 * (1 - v) + vg(x, y) * 0.2, 0, 0.999), x, y));
    rect(41, 79, 123, 81, WD[5]); rect(41, 79, 43, 101, WD[4]);
    rect(41, 99, 123, 101, WD[1]); rect(121, 79, 123, 101, WD[2]);
    // 奥の小さな収納棚
    rect(41, 110, 123, 137, (lx, ly, x, y, u, v) => at(R("#140a04", "#24120a", "#3a2010"), 0.15 + 0.55 * v, x, y));
    rect(41, 110, 123, 113, WD[0]);
    rect(41, 122, 123, 125, WD[3]); rect(41, 122, 123, 123, WD[5]); rect(41, 124, 123, 125, WD[1]);
    rect(41, 135, 123, 138, WD[4]); rect(41, 135, 123, 136, WD[5]);
    rect(41, 110, 43, 138, WD[1]); rect(121, 110, 123, 138, WD[3]);
    rrect(76, 127, 88, 131, 1, (lx, ly, x, y, u, v) => at(R("#7a6a40", "#c8a850", "#fff0a0"), 1 - v, x, y));
    // 傾いた天板
    part(() => {
      poly([[43, 26], [120, 26], [144, 62], [19, 62]], (lx, ly, x, y, u, v) =>
        at(WD, cl(0.45 + 0.35 * (grain(x, y, 0.9, 0.04) - 0.5) * 2 + 0.2 * (1 - v) + (vn(x * 0.6, y * 0.6) - 0.5) * 0.08, 0, 0.999), x, y));
      grad(19, 62, 145, 71, 2, WL, "v", (lx, ly, x, y) => vg(x, y) * 0.2);
    });
    rect(21, 62, 143, 63, WD[5]);
    rect(21, 70, 143, 71, WD[0]);
    seg(45, 27, 118, 27, 0.6, 0.6, WD[5]);
    TOP = capture(() => { poly([[43, 26], [120, 26], [144, 62], [19, 62]], WD[2]); });
  }
  function anim(f, t, ph) {
    shine(TOP, (x, y) => {
      const dl = x * 0.9 + y * 1.4 - (-40 + 330 * t);
      return Math.max(0, 1 - Math.abs(dl) / 20) * 0.7;
    });
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teacher_lectern_hi;
},
function(){
const school_shoe_locker_hi = (() => {
  // 下駄箱
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const WD = R("#6a4020", "#946030", "#bc8848", "#dcaa66", "#f4cc88", "#fff0c4");
  const IN = R("#120b07", "#1e1410", "#33241a", "#4a3624");
  const WH = R("#aab4cc", "#cdd6e8", "#eef2fa", "#ffffff");
  const BL = R("#1c4aa8", "#2e72d8", "#5aa0f4");
  OUT = C("#2a1a10");
  let FR = [];
  const XS = [26, 66, 106], YS = [22, 53, 84, 115];
  function wood(lx, ly, x, y, u, v) {
    return at(WD, cl(0.55 + 0.24 * (grain(x, y, 0.8, 0.045) - 0.5) * 2 + 0.1 * (1 - v) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.08, 0, 0.999), x, y);
  }
  function back() {
    FR = capture(() => {
      part(() => { rrect(16, 14, 150, 148, 3, wood); });
      // 横の仕切り板
      for (let r = 0; r < 4; r++) {
        const y = YS[r] + 24;
        rect(16, y, 150, y + 7, (lx, ly, x, y2, u, v) => at(WD, cl(0.35 + 0.5 * (1 - v) + 0.2 * (grain(x, y2, 0.7, 0.04) - 0.5), 0, 0.999), x, y2));
        rect(16, y, 150, y + 1, WD[5]);
      }
      for (const x of [60, 100]) {
        rect(x, 22, x + 6, 139, (lx, ly, x2, y, u, v) => at(WD, cl(0.55 + 0.3 * (1 - u) + 0.12 * (grain(y, x2, 0.7, 0.04) - 0.5), 0, 0.999), x2, y));
        rect(x, 22, x + 1, 139, WD[5]);
      }
      rect(16, 14, 150, 16, WD[5]); rect(16, 16, 150, 18, WD[4]);
      rect(16, 20, 26, 22, WD[1]);
    }, true);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = XS[c], y = YS[r];
      rect(x, y, x + 34, y + 24, (lx, ly, x2, y2, u, v) => {
        const sh = v < 0.22 ? 0 : v < 0.38 ? 1 : 2 + (u < 0.14 ? 1 : 0);
        return at(IN, cl((sh + 0.5) / 3.6, 0, 0.999), x2, y2);
      });
      rect(x, y, x + 34, y + 2, IN[0]); rect(x, y, x + 2, y + 24, IN[0]);
    }
  }
  function front() {}
  function shoeAt(x, y, back2) {
    part(() => {
      poly([[x, y + 14], [x + 4, y + 4], [x + 13, y + 2], [x + 18, y + 8], [x + 27, y + 11], [x + 33, y + 17], [x + 33, y + 21], [x, y + 21]],
        (lx, ly, x2, y2, u, v) => at(WH, cl(1 - v * 0.9 - 0.1 * u + 0.15, 0, 0.999), x2, y2));
    }, C("#3a4258"));
    rect(x, y + 20, x + 34, y + 23, (lx, ly, x2, y2) => at(R("#7a869e", "#aab4cc", "#cdd6e8"), 0.7, x2, y2));
    rect(x + 12, y + 7, x + 17, y + 21, (lx, ly, x2, y2, u) => at(BL, 0.2 + 0.7 * (1 - u), x2, y2));
  }
  function anim(f, t, ph) {
    const oy = Math.round(5 * bump(t, 0.2, 0.7));
    shoeAt(70, 88 + oy - 3, true);
    shoeAt(66, 92 + oy, false);
    shine(FR, (x, y) => {
      const dl = x + y - (-20 + 360 * ((t + 0.1) % 1));
      return Math.max(0, 1 - Math.abs(dl) / 14) * 0.5;
    });
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_shoe_locker_hi;
},
function(){
const eraser_cleaner_hi = (() => {
  // 黒板消しクリーナー
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const WH = R("#7a849c", "#a4aec4", "#cbd2e2", "#e6ebf5", "#ffffff");
  const WS = R("#5a6480", "#8a94aa", "#b4bdd0", "#d0d7e6");
  const BLU = R("#14408c", "#1c4fa8", "#2f78d8", "#5aa4f4", "#a4d6ff");
  const BLS = R("#102c66", "#1c4fa8", "#2f78d8");
  const DK = R("#1a1720", "#2a2630", "#4a4654", "#6c6878", "#8a8698");
  const PF = R("#a8b4cc", "#d0d8e8", "#f4f8ff", "#ffffff");
  OUT = C("#1c1a2c");
  function back() {
    // コード巻き取り
    part(() => {
      rrect(125, 86, 151, 146, 11, (lx, ly, x, y, u, v) => {
        const k = cylL(u) * 0.85 + 0.1;
        if (((ly - 90) | 0) % 8 === 0 && ly > 90 && ly < 142) return at(DK, cl(k - 0.3, 0, 0.99), x, y);
        return at(DK, cl(k + (vn(x * 0.4, y * 0.4) - 0.5) * 0.1, 0, 0.999), x, y);
      });
    });
    rect(131, 90, 135, 142, (lx, ly, x, y) => at(DK, 0.78, x, y));
    rrect(140, 134, 148, 144, 2, DK[2]);
    seg(138, 87, 120, 72, 1.8, 1.8, (lx, ly, x, y, t, s) => at(DK, 0.7 - Math.abs(s) * 0.4, x, y));
    // 右側面
    part(() => {
      poly([[120, 62], [139, 43], [139, 120], [120, 139]], (lx, ly, x, y, u, v) => at(WS, cl(0.2 + 0.55 * (1 - u) + 0.15 * (1 - v), 0, 0.999), x, y));
    });
    // 本体前面
    part(() => {
      grad(19, 62, 121, 140, 4, WH, "f", (lx, ly, x, y, u, v) => 0.04 * v - 0.14 * v * v + (ly < 66 ? 0.3 : 0));
    });
    // 天面
    part(() => {
      poly([[19, 62], [120, 62], [139, 43], [38, 43]], (lx, ly, x, y, u, v) => at(BLU, cl(0.2 + 0.75 * (1 - v) * 0.9 + 0.1 * (1 - u), 0, 0.999), x, y));
    });
    seg(21, 62, 119, 62, 0.8, 0.8, BLU[1]);
    seg(40, 44, 138, 44, 0.6, 0.6, BLU[4]);
    // 吸引口
    poly([[46, 58], [103, 58], [118, 48], [60, 48]], DK[0]);
    poly([[50, 56], [101, 56], [112, 50], [63, 50]], DK[1]);
    // 前面のダイヤルと通気口
    part(() => {
      ell(43, 96, 11, 11, (lx, ly, x, y, nx, ny, nz) => at(WH, lightN(nx, ny, nz) * 0.9 + 0.08, x, y));
    }, WH[0]);
    ell(43, 96, 5, 5, (lx, ly, x, y, nx, ny, nz) => at(WS, lightN(nx, ny, nz), x, y));
    seg(43, 96, 43, 88, 0.9, 0.9, DK[1]);
    for (const y of [86, 93, 100]) { rect(67, y, 107, y + 3, WS[0]); rect(67, y + 3, 107, y + 4, WH[4]); }
    rect(67, 120, 107, 124, WS[1]); rect(67, 124, 107, 125, WH[4]);
    rrect(34, 124, 46, 133, 2, (lx, ly, x, y, u, v) => at(R("#a07818", "#ffd24a", "#fff0a0"), 1 - v * 0.9, x, y));
    rrect(50, 124, 62, 133, 2, (lx, ly, x, y, u, v) => at(R("#8a1c14", "#e84a3a", "#ff9a8a"), 1 - v * 0.9, x, y));
    rect(21, 138, 119, 139, WS[0]);
    rect(21, 63, 119, 64, WH[4]);
  }
  function anim(f, t, ph) {
    // ブラシのふるえ
    for (let x = 52; x < 106; x += 3) {
      const j = Math.round(1.4 * Math.sin(ph * 4 + x * 0.5));
      const y = 53 - Math.round((x - 52) / 54 * 7) * 0;
      const yy = Math.round(56 - (x - 52) * 0.1);
      seg(x, yy, x + j * 0.6, yy - 4, 1, 0.7, (lx, ly, xx, yy2, tt) => DK[3 - (tt > 0.5 ? 1 : 0)]);
    }
    rect(48, 56, 104, 58, DK[2]);
    // 粉煙
    for (let k = 0; k < 4; k++) {
      const u = (t * 2 + k * 0.25) % 1;
      const x = 62 + k * 13 - Math.round(u * (k * 4 - 6)) + Math.round(3 * Math.sin(u * 6 + k));
      const y = 40 - Math.round(u * 26);
      const r = u < 0.2 ? 4 : u < 0.7 ? 6 : 4;
      if (u < 0.9) puff(x, y, r, PF);
    }
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eraser_cleaner_hi;
},
function(){
const school_speaker_hi = (() => {
  // 校内放送スピーカー
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const CR = R("#9a8660", "#b8a47a", "#d8c898", "#ecdcb0", "#f8ecc8", "#fffbe8");
  const BR = R("#2a1608", "#4a2a14", "#6e4220", "#92602e", "#b48444", "#cca060");
  const MT = R("#4a4e58", "#7a7e88", "#b4b8c4", "#dcdfe8");
  const RING = R("#6ab0d8", "#8fd4f0", "#d4f4ff");
  OUT = C("#2a1a10");
  function back() {
    part(() => { rrect(62, 14, 101, 29, 3, (lx, ly, x, y, u, v) => at(MT, 1 - v * 0.8, x, y)); });
    ell(82, 20, 3, 3, BR[0]);
  }
  function anim(f, t, ph) {
    const pulse = bump(t, 0, 0.45) + bump(t, 0.5, 0.95);
    const jx = pulse > 0.3 ? ((f >> 1) & 1) : 0;
    xf(0, 0, 0, jx, 0);
    part(() => {
      grad(29, 26, 135, 138, 9, CR, "f", (lx, ly, x, y, u, v) => (v > 0.9 ? -0.15 : 0) + (u < 0.04 || v < 0.03 ? 0.2 : 0) + (vn(x * 0.3, y * 0.3) - 0.5) * 0.05);
    });
    rect(41, 38, 123, 126, (lx, ly, x, y, u, v) => {
      const cell = ((x >> 1) + (y >> 1)) & 1;
      let k = 0.52 + (cell ? 0.1 : -0.1) - 0.22 * u * u * 0.8 - 0.2 * v * v * 0.6 + (u < 0.18 && v < 0.4 ? 0.14 : 0);
      if (lx < 44 || ly < 41) k -= 0.28;
      if (lx > 119.5 || ly > 122.5) k += 0.12;
      return at(BR, cl(k + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, 0, 0.999), x, y);
    });
    for (const [x, y] of [[35, 32], [123, 32], [35, 130], [123, 130]]) ell(x + 3, y + 3, 3.2, 3.2, (lx, ly, xx, yy, nx, ny, nz) => at(MT, lightN(nx, ny, nz), xx, yy));
    xf(0, 0, 0, 0, 0);
    // 音の輪
    for (const off of [0, 0.5]) {
      const u = (t + off) % 1, r = 60 + Math.round(u * 11);
      const late = u > 0.55;
      for (let a = -42; a < 42; a += 5) {
        if (late && (Math.round(a / 5) & 1)) continue;
        const a1 = a * Math.PI / 180, a2 = (a + 4.6) * Math.PI / 180;
        for (const sx of [1, -1]) {
          const rr = Math.abs(a) < 12 && u < 0.5 ? 2 : u < 0.55 ? 1 : 0;
          seg(82 + sx * r * Math.cos(a1), 82 + r * Math.sin(a1), 82 + sx * r * Math.cos(a2), 82 + r * Math.sin(a2), 1.6, 1.6, RING[rr]);
        }
      }
    }
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_speaker_hi;
},
function(){
const school_gate_hi = (() => {
  // 校門
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const BRK = R("#5a1c12", "#6a2418", "#92382a", "#b8503c", "#d86e50", "#f09470");
  const ST = R("#6a6e7a", "#8a8e98", "#b4b8c4", "#dcdfe8", "#f4f6fa");
  const IR = R("#0e101a", "#1a1c28", "#32364a", "#505670", "#7a82a0");
  const GR = R("#1e5a2a", "#2e6a34", "#46903e", "#6cb84e", "#a8dc78");
  const GRD = R("#d4bf90", "#e8d8b0", "#f6ecc8");
  const PET = R("#ff8aac", "#ffb8cc", "#ffe0ea");
  OUT = C("#2a0e0c");
  let ST_IDX = [];
  function pillar(x0) {
    part(() => {
      rect(x0, 38, x0 + 29, 144, (lx, ly, x, y, u, v) => {
        const row = Math.floor((y - 38) / 9);
        const off = (row & 1) * 7;
        const bx = Math.floor((x - x0 + off) / 14);
        const mortar = ((y - 38) % 9 === 8) || ((x - x0 + off) % 14 === 13);
        if (mortar) return at(R("#b89c88", "#d8b8a0", "#ecd4c0"), 0.55 - 0.3 * u, x, y);
        const tint = hash(bx + row * 7, row * 13 + (x0 > 60 ? 5 : 0));
        let k = 0.5 + (tint - 0.5) * 0.4 - 0.4 * u + (u < 0.15 ? 0.2 : 0) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.18;
        if (u > 0.78) k -= 0.2;
        return at(BRK, cl(k, 0, 0.999), x, y);
      });
    });
    part(() => {
      poly([[x0 + 3, 26], [x0 + 14, 12], [x0 + 26, 26]], (lx, ly, x, y, u, v) => at(ST, cl(0.55 - 0.3 * u + 0.2 * (1 - v), 0, 0.999), x, y));
    });
    part(() => { rrect(x0 - 5, 26, x0 + 34, 38, 2, (lx, ly, x, y, u, v) => at(ST, cl(0.85 - 0.6 * v + 0.1 * (1 - u), 0, 0.999), x, y)); });
    rect(x0 - 4, 27, x0 + 33, 28, ST[4]);
    part(() => { rrect(x0 - 3, 138, x0 + 32, 148, 2, (lx, ly, x, y, u, v) => at(ST, cl(0.8 - 0.5 * v, 0, 0.999), x, y)); });
  }
  function leaf(x0, x1) {
    part(() => {
      rect(x0, 62, x1, 68, (lx, ly, x, y, u, v) => at(IR, 0.25 + 0.55 * (1 - v), x, y));
      rect(x0, 128, x1, 136, (lx, ly, x, y, u, v) => at(IR, 0.25 + 0.55 * (1 - v), x, y));
      rect(x0, 94, x1, 97, IR[2]);
      for (let x = x0 + 1; x < x1; x += 7) rect(x, 62, x + 3, 136, (lx, ly, xx, y, u) => at(IR, 0.55 - 0.3 * u, xx, y));
    });
    for (let x = x0 + 1; x < x1; x += 7) { poly([[x, 62], [x + 1.5, 56], [x + 3, 62]], IR[3]); }
  }
  function back() {
    rect(53, 34, 111, 139, (lx, ly, x, y, u, v) => at(GRD, cl(0.2 + 0.6 * v, 0, 0.999), x, y));
    rect(53, 112, 111, 139, (lx, ly, x, y, u, v) => at(R("#c8b080", "#e2d4a4", "#f2e8c0"), 0.3 + v * 0.4 + (vn(x * 0.5, y * 0.8) - 0.5) * 0.3, x, y));
    for (const x of [63, 98]) seg(x, 90, x, 120, 2.2, 2.6, (lx, ly, xx, y, t, s) => at(R("#3a1c10", "#6a3a1c", "#8a5a2c"), 0.7 - 0.4 * (s + 1) / 2, xx, y));
    for (const [cx, cy, r] of [[63, 66, 20], [97, 58, 23], [80, 87, 20], [105, 92, 16], [56, 96, 16]]) {
      ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => {
        const n = vn(x * 0.25, y * 0.25);
        return at(GR, cl(lightN(nx, ny, nz) * 0.85 + (n - 0.5) * 0.38 + 0.06, 0, 0.999), x, y);
      });
    }
    leaf(50, 70); leaf(91, 111);
    pillar(19); pillar(113);
  }
  function anim(f, t, ph) {
    for (const [off, yy] of [[0, 0], [0.45, 22]]) {
      const u = (t + off) % 1;
      const x = 38 + Math.round(u * 96), y = 52 + yy + Math.round(u * 34 + 7 * Math.sin(u * 9));
      if (u > 0.05 && u < 0.92) {
        xf(0.7 * Math.sin(u * 9), x, y, 0, 0);
        ell(x, y, 4, 2.4, (lx, ly, xx, yy2, nx, ny) => at(PET, cl(0.65 - 0.3 * nx - 0.3 * ny, 0, 0.999), xx, yy2));
        xf(0, 0, 0, 0, 0);
      }
    }
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_gate_hi;
},
function(){
const school_gym_hi = (() => {
  // 体育館
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const RF = R("#566070", "#6a7280", "#8e97a6", "#b0b9c8", "#cfd6e2", "#eceff6");
  const WL = R("#8c94a8", "#a4acbc", "#c8cfdc", "#e8ecf4", "#ffffff");
  const WN = R("#1c4274", "#2c5e92", "#4c8ac8", "#82bcec", "#bfe4ff");
  const GN = R("#1f3d30", "#315a46", "#3e7a5e", "#5ea080");
  const ST = R("#6a7280", "#8e97a6", "#b0b9c8", "#cfd6e2");
  OUT = C("#262a3a");
  let GL = [];
  function back() {
    // 屋根
    part(() => {
      shape(14, 24, 147, 75, (lx, ly, x, y) => {
        const nx = (lx - 80) / 66, ny = (ly - 74) / 50;
        if (ny > 0 || nx * nx + ny * ny > 1) return 0;
        const rib = ((x - 14) % 12) === 0;
        let k = 0.55 + 0.35 * (1 - Math.abs(ny)) * 0.4 + (1 - Math.abs(nx)) * 0.1 - (nx > 0.35 ? 0.28 * (nx - 0.35) / 0.65 : 0) - (nx < -0.5 ? 0 : 0) + 0.3 * (-ny - 0.5) * 0.4;
        k += (ly < 32 ? 0.12 : 0) + (nx < -0.1 && nx > -0.85 ? 0.1 : 0);
        if (rib) k -= 0.2; else if (((x - 14) % 12) === 1) k += 0.12;
        return at(RF, cl(k + (vn(x * 0.3, y * 0.3) - 0.5) * 0.06, 0, 0.999), x, y);
      });
    });
    rect(16, 65, 145, 74, (lx, ly, x, y, u, v) => at(ST, cl(0.75 - 0.5 * v + (u > 0.8 ? -0.15 : 0), 0, 0.999), x, y));
    rect(16, 65, 145, 66, ST[3]);
    // 外壁
    part(() => {
      rect(19, 74, 142, 142, (lx, ly, x, y, u, v) => at(WL, cl(0.72 - 0.1 * v - 0.06 * u + (vn(x * 0.3, y * 0.25) - 0.5) * 0.08, 0, 0.999), x, y));
    });
    rect(19, 74, 142, 76, WL[1]);
    rect(19, 104, 142, 106, WL[1]); rect(19, 106, 142, 107, WL[4]);
    // 窓
    GL = capture(() => {
      for (let i = 0; i < 5; i++) {
        const x0 = 26 + i * 23;
        part(() => { rect(x0, 82, x0 + 19, 100, (lx, ly, x, y, u, v) => at(WN, cl(0.2 + 0.65 * (1 - v) + 0.1 * (1 - u), 0, 0.999), x, y)); }, WL[0]);
        rect(x0 + 9, 82, x0 + 11, 100, WL[2]);
        rect(x0, 98, x0 + 19, 100, WL[1]);
      }
    }, true);
    // 入口
    part(() => {
      rect(62, 113, 98, 142, (lx, ly, x, y, u, v) => at(GN, cl(0.2 + 0.65 * (1 - v) + 0.1 * (1 - u) + (vn(x * 0.6, y * 0.6) - 0.5) * 0.1, 0, 0.999), x, y));
    });
    rect(79, 113, 81, 142, GN[0]);
    for (const x of [66, 85]) { rect(x, 118, x + 10, 132, WN[1]); rect(x, 118, x + 10, 120, WN[3]); rect(x + 1, 120, x + 3, 131, WN[4]); }
    for (const x of [75, 83]) rect(x, 130, x + 2, 136, ST[3]);
    part(() => { rect(55, 106, 107, 113, (lx, ly, x, y, u, v) => at(ST, 0.9 - 0.7 * v, x, y)); });
    rect(55, 106, 107, 107, ST[3]);
    // 基礎
    part(() => { rect(14, 142, 147, 150, (lx, ly, x, y, u, v) => at(ST, cl(0.85 - 0.5 * v, 0, 0.999), x, y)); });
    rect(14, 142, 147, 143, ST[3]);
  }
  function anim(f, t, ph) {
    shine(GL, (x, y) => {
      const dl = x + y * 1.0 - (-20 + 330 * t);
      return Math.max(0, 1 - Math.abs(dl) / 9) * 0.85;
    });
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_gym_hi;
},
function(){
const school_pool_hi = (() => {
  // 学校のプール
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), fgb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 6 * vn(x * fx, y * fx * 0.35) + 2 * vn(x * 0.05, y * 0.05)); }
  function lightN(nx, ny, nz) { return cl(0.3 + 0.4 * nz - 0.34 * nx - 0.44 * ny, 0, 1); }
  function cylL(u) { return cl(1.04 - Math.abs(u - 0.3) * 1.75, 0, 1); }
  function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
    const isF = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 - 0.5 || ly < y0 - 0.5 || ly >= y1 - 0.5) continue;
        const c = isF ? fn(lx, ly, x, y) : fn;
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, typeof c === "function" ? (lx, ly, x, y) => c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c);
  }
  function rrect(x0, y0, x1, y1, r, c) {
    const w = x1 - x0, h = y1 - y0;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (r > 0) {
        const qx = cl(lx, x0 + r - 0.5, x1 - r - 0.5), qy = cl(ly, y0 + r - 0.5, y1 - r - 0.5);
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r) return 0;
      }
      return typeof c === "function" ? c(lx, ly, x, y, (lx - x0 + 0.5) / w, (ly - y0 + 0.5) / h) : c;
    });
  }
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R2 = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R2, Math.min(y0, y1) - R2, Math.max(x0, x1) + R2 + 1, Math.max(y0, y1) + R2 + 1, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      const s = ((lx - x0) * -ddy + (ly - y0) * ddx) / (L * r);
      return typeof c === "function" ? c(lx, ly, x, y, t, cl(s, -1, 1)) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const w = e - a || 1, h = f - b || 1;
    shape(Math.floor(a), Math.floor(b), Math.ceil(e) + 1, Math.ceil(f) + 1, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(lx, ly, x, y, (lx - a) / w, (ly - b) / h) : c;
    });
  }
  // dir: v=上が明るい u=下が明るい f=左が明るい h=円柱(左上光)  fx=追加の質感関数
  function grad(x0, y0, x1, y1, r, ramp, dir, fx) {
    rrect(x0, y0, x1, y1, r, (lx, ly, x, y, u, v) => {
      let k = dir === "v" ? 1 - v : dir === "u" ? v : dir === "f" ? 1 - u : cylL(u);
      if (fx) k += fx(lx, ly, x, y, u, v) || 0;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const x0 = Math.max(1, DX0 - 1), y0 = Math.max(1, DY0 - 1), x1 = Math.min(S - 2, DX1 + 1), y1 = Math.min(S - 2, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x, c = lay[i];
        if (c) { T[i] = c; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) T[i] = typeof oc === "function" ? oc(x, y) : (oc || OUT);
      }
    }
    for (let y = Math.max(0, DY0 - 1); y <= Math.min(S - 1, DY1 + 1); y++) lay.fill(0, y * S + Math.max(0, DX0 - 1), y * S + Math.min(S - 1, DX1 + 1) + 1);
  }
  function capture(fn, keep) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    const out = [];
    for (let y = DY0; y <= DY1; y++) for (let x = DX0; x <= DX1; x++) { const i = y * S + x; if (lay[i]) { out.push(i); if (keep) T[i] = lay[i]; lay[i] = 0; } }
    return out;
  }
  function shine(idx, band) {
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], k = band(i % S, (i / S) | 0);
      if (k > 0) T[i] = mix(T[i], WHITE, Math.round(k * 4) / 4);
    }
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }
  // やわらかい湯気・粉・冷気の玉（rampは暗→明）
  function puff(cx, cy, r, ramp) {
    ell(cx, cy, r, r * 0.92, (lx, ly, x, y, nx, ny, nz) => at(ramp, cl(0.45 + 0.3 * nz - 0.2 * nx - 0.28 * ny + 0.16 * (vn(lx * 0.35, ly * 0.35) - 0.5), 0, 0.999), x, y));
  }
  let MANUAL = false;
  function blit() { for (let i = 0; i < fgb.length; i++) if (fgb[i]) g[i] = fgb[i]; }
  const WT = R("#143c88", "#1a62b8", "#2884d8", "#46a8f0", "#7cc8ff", "#c0eaff");
  const CC = R("#98a0ac", "#c0c6d0", "#e0e4ea", "#f6f8fa");
  const RDW = R("#8a1424", "#e0384a", "#ff7a86");
  const WHT = R("#9aa8c8", "#e8eef8", "#ffffff");
  OUT = C("#2a3a5a");
  function back() {
    part(() => {
      poly([[29, 24], [134, 24], [149, 132], [14, 132]], (lx, ly, x, y, u, v) => {
        let k = 0.75 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.15 - 0.1 * v;
        if (((y - 24) % 11) === 0 || ((x + (y >> 2) * 0) % 26) === 0) k -= 0.3;
        return at(CC, cl(k, 0, 0.999), x, y);
      });
      rect(14, 132, 150, 146, (lx, ly, x, y, u, v) => at(CC, cl(0.7 - 0.5 * v, 0, 0.999), x, y));
    });
    rect(14, 132, 150, 134, CC[3]);
    for (let k = 0; k < 7; k++) rect(20 + k * 21, 135, 21 + k * 21, 146, CC[0]);
    part(() => { poly([[36, 34], [127, 34], [139, 124], [24, 124]], WT[2]); }, WHT[0]);
    seg(37, 35, 126, 35, 1.2, 1.2, WHT[2]);
    seg(37, 35, 25, 123, 1.2, 1.2, CC[1]); seg(126, 35, 138, 123, 1.2, 1.2, CC[1]);
  }
  function anim(f, t, ph) {
    poly([[39, 38], [124, 38], [135, 120], [27, 120]], (lx, ly, x, y, u, v) => {
      let k = 0.25 + v * 0.5 + 0.1 * Math.sin(lx * 0.28 + ly * 0.3 - ph) + 0.1 * Math.sin(lx * 0.15 - ly * 0.55 + ph);
      const c = Math.sin(lx * 0.45 + ph) + Math.sin(ly * 0.7 - ph + lx * 0.17) + Math.sin(lx * 0.2 + ly * 0.3 + ph * 2);
      if (c > 2.25) return WT[5];
      if (c > 1.85) k += 0.22;
      return at(WT, cl(k, 0, 0.999), x, y);
    });
    // コースの底線
    for (let k = 1; k <= 3; k++) for (let y = 52; y <= 118; y += 7) {
      const l = 38 - (y - 36) * 0.12, r = 125 + (y - 36) * 0.12;
      rect(Math.round(l + (r - l) * (k - 0.5) / 3.0 * 1) - 1, y, Math.round(l + (r - l) * (k - 0.5) / 3.0) + 1, y + 3, WT[0]);
    }
    // コースロープ
    for (let k = 1; k <= 3; k++) {
      for (let y = 40; y <= 118; y += 1) {
        const l = 39 - (y - 36) * 0.15, r = 124 + (y - 36) * 0.15;
        const x = l + (r - l) * k / 4 + 2.6 * Math.sin(ph + y * 0.2 + k);
        const dy = 2.2 * Math.sin(ph + k * 1.7 + y * 0.1);
        const red = ((Math.floor((y + dy) / 6)) & 1) === 0;
        const sz = 1.6 + (y - 36) / 80 * 1.6;
        ell(x, y + dy, sz, sz * 0.9, (lx, ly, xx, yy, nx, ny, nz) => at(red ? RDW : WHT, cl(lightN(nx, ny, nz), 0, 0.999), xx, yy));
      }
    }
  }

  T = base; xf(0, 0, 0, 0, 0); back();
  const hasFront = typeof front === "function";
  if (hasFront) { T = fgb; front(); }
  T = g;
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.set(base); T = g; xf(0, 0, 0, 0, 0);
    anim(f, f / N, f / N * TAU);
    if (hasFront && !MANUAL) blit();
    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_pool_hi;
}
]);
