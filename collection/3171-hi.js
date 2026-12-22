window.pixelBatch("3171-hi",[
function(){
const spork_utensil_hi = (() => {
  // 先割れスプーン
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
  const SV = R("#4a5670", "#6a7894", "#8492ac", "#aebccf", "#d0dcea", "#eef4fb", "#ffffff");
  OUT = C("#1a2236");
  function back() {}
  function anim(f, t, ph) {
    const a = -0.75 - 0.14 * bump(t, 0.12, 0.62);
    xf(a, 14, 79, 14, 74);
    part(() => {
      seg(14, 79, 86, 79, 5.2, 8.6, (lx, ly, x, y, tt, s) => {
        let k = 0.85 - Math.abs(s + 0.42) * 0.8 + (s < -0.7 ? 0.1 : 0);
        if (tt > 0.15 && tt < 0.45 && s < -0.25 && s > -0.6) k += 0.2;
        return at(SV, cl(k, 0, 0.999), x, y);
      });
      ell(106, 79, 25, 20, (lx, ly, x, y, nx, ny, nz) => at(SV, cl(lightN(nx, ny, nz) * 0.8 + 0.1, 0, 0.999), x, y));
      for (let k = 0; k < 4; k++) {
        const y0 = 60 + k * 10;
        rrect(120, y0, 160, y0 + 7, 3, (lx, ly, x, y, u, v) => at(SV, cl(0.85 - 0.55 * v - 0.2 * u * (1 - v) + (lx > 150 ? 0.1 : 0), 0, 0.999), x, y));
      }
    });
    // くぼみ
    ell(104, 80, 17, 13, (lx, ly, x, y, nx, ny, nz) => at(SV, cl(0.55 - 0.3 * nz + 0.45 * (nx + ny) * 0.5 + 0.35 * Math.max(0, nx * 0.7 + ny * 0.7) * nz + (nx + ny > 0.3 ? 0.2 : 0), 0, 0.999), x, y));
    seg(88, 73, 98, 68, 1.4, 1.4, SV[6]);
    xf(0, 0, 0, 0, 0);
    const gp = bump(t, 0.3, 0.75);
    if (gp > 0.5) sparkle(128, 36, 5, SV[6], SV[5]);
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
return spork_utensil_hi;
},
function(){
const kyushoku_can_hi = (() => {
  // 給食の食缶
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
  const ST = R("#3e4860", "#566178", "#7a88a2", "#a2b0c6", "#c6d2e2", "#e8eff8", "#ffffff");
  const DK = R("#2c3448", "#48526c", "#6a7692");
  const SM = R("#a8c8e8", "#d8ecfa", "#ffffff");
  OUT = C("#1a2034");
  function steel(x, y, u, sweep) {
    let v = 1 - Math.abs(u - 0.28) * 1.55 + (hash(x, 3) - 0.5) * 0.06 + (vn(x * 0.9, y * 0.04) - 0.5) * 0.08;
    if (Math.abs(x - sweep) < 4) v += 0.45; else if (Math.abs(x - sweep) < 8) v += 0.15;
    return v;
  }
  function back() {}
  function anim(f, t, ph) {
    const sweep = 24 + 120 * t;
    for (const sx of [-1, 1]) {
      const cx = sx < 0 ? 26 : 138;
      part(() => { ell(cx, 96, 12, 16, (lx, ly, x, y, nx, ny, nz) => ((lx - cx) / 5.4) * ((lx - cx) / 5.4) + ((ly - 96) / 8.4) * ((ly - 96) / 8.4) < 1 ? 0 : at(DK, cl(0.5 + 0.4 * nz - 0.3 * ny, 0, 0.999), x, y)); });
    }
    part(() => {
      rect(34, 62, 130, 142, (lx, ly, x, y, u, v) => {
        let k = steel(x, y, u, sweep);
        if (ly >= 96 && ly < 98) k -= 0.4; else if (ly >= 98 && ly < 100) k += 0.2;
        if (ly >= 125 && ly < 127) k -= 0.4; else if (ly >= 127 && ly < 129) k += 0.2;
        if (ly > 134) k -= 0.15 + (ly - 134) * 0.05;
        return at(ST, cl(k, 0, 0.999), x, y);
      });
    });
    rrect(38, 138, 126, 144, 2, (lx, ly, x, y, u, v) => at(ST, 0.55 - 0.4 * v, x, y));
    // 留め具
    for (const x of [53, 98]) {
      part(() => { rrect(x, 60, x + 10, 86, 3, (lx, ly, xx, y, u, v) => at(DK, cl(0.85 - 0.6 * u, 0, 0.999), xx, y)); });
      rect(x + 2, 76, x + 7, 83, ST[5]);
      rect(x, 60, x + 10, 64, DK[2]);
    }
    // ふた
    part(() => {
      shape(31, 29, 133, 75, (lx, ly, x, y) => {
        const nx = (lx - 82) / 50, ny = (ly - 67) / 38;
        if (ly > 67 || nx * nx + ny * ny > 1) return 0;
        let v = 0.72 - 0.45 * nx - 0.5 * (ly - 29) / 38 + 0.12 + (vn(x * 0.8, y * 0.08) - 0.5) * 0.08;
        if (Math.abs(lx - sweep) < 4) v += 0.4;
        return at(ST, cl(v, 0, 0.999), x, y);
      });
      rrect(31, 65, 133, 74, 3, (lx, ly, x, y, u, v) => at(ST, cl(0.8 - 0.55 * v, 0, 0.999), x, y));
      rrect(72, 26, 92, 36, 4, (lx, ly, x, y, u, v) => at(ST, cl(0.95 - 0.55 * v, 0, 0.999), x, y));
    });
    rect(33, 65, 131, 66, ST[6]);
    rect(34, 73, 130, 74, DK[0]);
    // 湯気
    for (const [a0, b0, x0] of [[0.02, 0.42, 72], [0.5, 0.9, 96]]) {
      const u = (t - a0) / (b0 - a0);
      if (u < 0 || u > 1) continue;
      const y = 66 - Math.round(u * 40), r = 5 + Math.round(u * 6);
      const x = x0 + Math.round(5 * Math.sin(u * 5));
      puff(x, y, r, SM); puff(x - 8, y + 7, Math.max(3, r - 3), SM);
      if (u > 0.3) puff(x + 8, y + 9, 3, SM);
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
return kyushoku_can_hi;
},
function(){
const soft_men_hi = (() => {
  // ソフト麺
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
  const BW = R("#9ea8be", "#c4cce0", "#e4eaf6", "#f8faff", "#ffffff");
  const BL = R("#1c4aa8", "#2c62c0", "#5a8ee8");
  const NO = R("#9a8458", "#c8b480", "#e8d8b0", "#f6ecc8", "#fffbe8");
  const SC = R("#5a1c0c", "#8a1408", "#b8240e", "#e0481e", "#ff7a3c");
  const SM = R("#b8d0ec", "#e0ecfa", "#ffffff");
  OUT = C("#2a3050");
  function bowl(cx, cy, rx, h, band) {
    part(() => {
      shape(cx - rx - 1, cy, cx + rx + 2, cy + h + 1, (lx, ly, x, y) => {
        const nx = (lx - cx) / rx, ny = (ly - cy) / h;
        if (ly < cy || nx * nx + ny * ny > 1) return 0;
        const v = 0.85 - nx * 0.45 - ny * 0.15;
        if (ly > cy + band && ly < cy + band + 6) return at(BL, cl(0.6 - nx * 0.4, 0, 0.999), x, y);
        return at(BW, cl(v, 0, 0.999), x, y);
      });
      rrect(cx - rx * 0.55, cy + h - 4, cx + rx * 0.55, cy + h + 5, 3, (lx, ly, x, y, u, v) => at(BW, cl(0.7 - 0.45 * v, 0, 0.999), x, y));
    });
  }
  function back() {
    bowl(58, 104, 41, 40, 10);
    // 麺の山
    part(() => {
      shape(18, 60, 98, 106, (lx, ly, x, y) => {
        const nx = (lx - 58) / 36, ny = (ly - 104) / 38;
        if (ly > 104 || nx * nx + ny * ny > 1) return 0;
        const w = ly + 5 * Math.sin(lx * 0.21) + 3 * Math.sin(lx * 0.06 + 1) + Math.abs(lx - 58) * 0.22;
        const band = ((w / 5) % 1 + 1) % 1;
        let v = 0.78 - nx * 0.3 - (ly - 62) * 0.006 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08;
        if (band < 0.22) v -= 0.32; else if (band > 0.72) v += 0.14;
        return at(NO, cl(v, 0, 0.999), x, y);
      });
    });
    // 縁
    for (let x = 18; x <= 98; x++) {
      const nx = (x - 58) / 40, yy = 104 + Math.round(11 * Math.sqrt(Math.max(0, 1 - nx * nx)));
      for (let k = 0; k < 3; k++) { dot(x, yy - k, BW[3 + (k > 0 ? 1 : 0) - (k === 2 ? 0 : 0)]); }
      dot(x, yy + 1, BW[0]);
    }
    bowl(122, 111, 29, 35, 8);
    ell(122, 111, 29, 10, (lx, ly, x, y, nx, ny) => at(BW, cl(0.92 - 0.3 * ny, 0, 0.999), x, y));
    ell(122, 111.5, 24, 7.6, (lx, ly, x, y, nx, ny) => {
      const h = hash(Math.floor(x / 3), Math.floor(y / 2));
      let v = 0.5 - 0.25 * ny - 0.2 * nx + (vn(x * 0.3, y * 0.4) - 0.5) * 0.3;
      if (h > 0.9) return C("#5a1c0c");
      if (h < 0.07) return C("#ff9a28");
      if (h > 0.84 && h <= 0.9) return C("#58b04a");
      return at(SC, cl(v, 0, 0.999), x, y);
    });
    rect(120, 106, 128, 108, C("#fff0e0"));
  }
  function anim(f, t, ph) {
    const sh = bump(t, 0.2, 0.7);
    if (sh > 0.3) for (let k = 0; k < 5; k++) rect(44 + k * 5, 74 - (k & 1) * 2, 47 + k * 5, 76 - (k & 1) * 2, NO[4]);
    for (const [bx, off] of [[44, 0], [70, 0.5], [118, 0.25], [134, 0.75]]) {
      const u = (t + off) % 1;
      const baseY = bx > 100 ? 98 : 64;
      const y = baseY - Math.round(u * 48), x = bx + Math.round(5 * Math.sin(u * 6.5 + bx));
      const r = u < 0.25 ? 3 : 5;
      if (u < 0.92) puff(x, y, r + (u > 0.35 && u < 0.8 ? 2 : 0), SM);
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
return soft_men_hi;
},
function(){
const frozen_mikan_hi = (() => {
  // 冷凍みかん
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
  const OR = R("#8a3406", "#b8480a", "#e0680f", "#fc8a20", "#ffa83c", "#ffc668");
  const FR = R("#bcdcf4", "#e4f4ff", "#ffffff");
  const CD = R("#6aa8dc", "#8ec0ea", "#bcdcf4");
  const ST = R("#4a2c10", "#6a4a1c", "#8a6a2c");
  const LF = R("#2a6a2a", "#3e8a3a", "#68b850");
  OUT = C("#4a1a04");
  function back() {
    part(() => {
      ell(82, 92, 62, 55, (lx, ly, x, y, nx, ny, nz) => {
        let v = lightN(nx, ny, nz) * 0.95 + 0.06;
        const pit = vn(x * 0.55, y * 0.55);
        if (pit > 0.72) v -= 0.1;
        v += (vn(x * 0.12, y * 0.12) - 0.5) * 0.12;
        const lit = -0.5 * nx - 0.5 * ny, d = nx * nx + ny * ny;
        const dens = 0.14 + 0.38 * Math.max(0, lit + 0.3) + 0.35 * d * d;
        const h = hash(x, y);
        if (h < dens * 0.45) return FR[2];
        if (h < dens * 0.8) return FR[1];
        if (h < dens) return FR[0];
        return at(OR, cl(v, 0, 0.999), x, y);
      });
    });
    for (const [x, y] of [[50, 66], [68, 54], [108, 76], [58, 112], [114, 114], [88, 130], [92, 58], [42, 92], [124, 96]]) {
      rect(x, y, x + 4, y + 4, FR[2]); dot(x - 1, y + 1, FR[1]); dot(x + 4, y + 2, FR[1]); dot(x + 2, y - 1, FR[1]); dot(x + 2, y + 5, FR[0]);
    }
    part(() => {
      ell(82, 38, 8, 5.5, (lx, ly, x, y, nx, ny, nz) => at(ST, lightN(nx, ny, nz), x, y));
      poly([[86, 36], [102, 28], [97, 40]], (lx, ly, x, y, u) => at(LF, 0.8 - 0.5 * u, x, y));
    });
    dot(80, 36, ST[2]); dot(81, 36, ST[2]);
  }
  function anim(f, t, ph) {
    for (const [off, bx] of [[0, 32], [0.5, 132]]) {
      const u = (t + off) % 1;
      const y = 62 - Math.round(u * 36), x = bx + Math.round(6 * Math.sin(u * 6.28));
      const r = u < 0.2 ? 4 : u < 0.8 ? 6 : 4;
      if (u < 0.92) { puff(x, y, r + 2, CD); puff(x, y, r, FR); dot(x - 2, y - 2, WHITE); }
    }
    const gs = Math.floor(t * 3) % 3, gp = bump((t * 3) % 1, 0, 1);
    const sp = [[54, 74], [106, 82], [76, 118]][gs];
    if (gp > 0.4) sparkle(sp[0], sp[1], gp > 0.75 ? 5 : 3, WHITE, FR[1]);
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
return frozen_mikan_hi;
},
function(){
const chopstick_case_hi = (() => {
  // お箸ケース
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
  const BL = R("#1e3a62", "#30568a", "#3e6ea4", "#6a9ccc", "#94c2e8", "#bcdcf6", "#e6f4ff");
  const WD = R("#4a2808", "#6a3c10", "#b8782a", "#d89c48", "#f2c270", "#fae0a0");
  OUT = C("#122240");
  function plastic(lx, ly, x, y, u, v, hi) {
    let k = 0.82 - 0.55 * v + 0.12 * (1 - u) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.04;
    return at(BL, cl(k, 0, 0.999), x, y);
  }
  function stick(x0, y0, x1, y1, r0, r1) {
    part(() => {
      seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, tt, s) => {
        const k = 0.85 - Math.abs(s + 0.35) * 0.7 - tt * 0.12 + (grain(x, y, 2.2, 0.06) - 0.5) * 0.14;
        return at(WD, cl(k + 0.05, 0.05, 0.999), x, y);
      });
    }, WD[0]);
  }
  function back() {
    part(() => {
      rrect(29, 91, 130, 125, 8, plastic);
      rrect(29, 74, 130, 99, 6, (lx, ly, x, y, u, v) => at(BL, cl(0.3 + 0.2 * (1 - v), 0, 0.999), x, y));
    });
    rect(32, 75, 126, 77, BL[4]);
    stick(41, 84, 142, 82, 5, 2.2);
    stick(41, 94, 139, 91, 5, 2.2);
    part(() => {
      rrect(29, 101, 130, 125, 8, plastic);
    });
    rect(34, 104, 124, 106, BL[6]); rect(34, 106, 124, 107, BL[5]);
    rect(32, 120, 127, 122, BL[2]);
  }
  function anim(f, t, ph) {
    const open = bump(t, 0.12, 0.7);
    const L = 29 - Math.round(17 * open);
    part(() => {
      rrect(L, 62, L + 86, 101, 8, (lx, ly, x, y, u, v) => {
        if (ly > 88 && ly < 91) return BL[2];
        let k = 0.92 - 0.55 * v + 0.1 * (1 - u) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.04;
        if (ly > 91) k -= 0.2;
        if (ly > 69 && ly < 84 && ((lx - L) % 6) < 1.5 && lx > L + 7 && lx < L + 79) k -= 0.18;
        return at(BL, cl(k, 0, 0.999), x, y);
      });
    });
    rect(L + 6, 65, L + 80, 67, BL[6]);
    rect(L + 6, 67, L + 80, 68, BL[5]);
    const gp = bump(t, 0.4, 0.9);
    if (gp > 0.5) sparkle(L + 76, 66, 4, WHITE, BL[6]);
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
return chopstick_case_hi;
},
function(){
const skeleton_model_hi = (() => {
  // 人体骨格模型　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const base = layer(), skull = layer(), armL = layer(), armR = layer();
  const dk = hex("#2c2440"), dk2 = hex("#443a5c");
  const WH = pal("#14121c #2a2838 #4a4860 #7a7898 #b0b0c8");
  const mx = (x) => 164 - x;
  // 支柱と足
  const metal = (t, s, x, y) => pick(SIL, clamp(0.82 - Math.abs(s - 0.25) * 0.75, 0, 0.999), x, y);
  cap(base, 82, 24, 82, 130, 2.6, metal);
  ell(base, 82, 25, 5, 3, (nx, ny, x, y, d) => (d > 0.45 ? SIL[2] : 0));
  const legB = (ex, ey) => { cap(base, 82, 129, ex, ey, 3, metal); ell(base, ex, ey + 3, 5, 5, sph(WH)); ell(base, ex, ey + 3, 2, 2, () => SIL[4]); };
  legB(46, 137); legB(118, 137); legB(82, 139);
  ell(base, 82, 128, 8, 4, sph(SIL));
  // 骨盤
  ell(base, 82, 106, 15, 8, sph(BONE));
  ell(base, 82, 107, 5, 4, () => dk);
  ell(base, 69, 101, 8, 9, sph(BONE)); ell(base, mx(69), 101, 8, 9, sph(BONE));
  ell(base, 82, 108, 4, 3, () => dk);
  // 脚
  const bn = (t, s, x, y) => pick(BONE, clamp(0.95 - Math.abs(s - 0.3) * 0.7, 0, 0.999), x, y);
  for (const f of [(x) => x, mx]) {
    cap(base, f(74), 108, f(70), 127, 3.8, bn, 2.9);
    cap(base, f(70), 128, f(69), 136, 2.8, bn, 2.4);
    ell(base, f(70), 128, 4.6, 4.4, sph(BONE));
    rbox(base, f(f === mx ? 76 : 61), 135, f(f === mx ? 61 : 76), 141, 2, (u, v, x, y) => pick(BONE, 0.85 - v * 0.5, x, y));
  }
  // 背骨と胸郭
  ell(base, 82, 80, 21, 19, (nx, ny, x, y) => (ny < 0.4 ? dk : ny < 0.8 ? dk2 : dk));
  cap(base, 82, 62, 82, 106, 3.4, (t, s, x, y) => ((y % 4 === 0) ? BONE[1] : pick(BONE, clamp(0.7 - Math.abs(s - 0.2) * 0.5, 0, 0.999), x, y)));
  const wd = [12, 16, 19, 20, 19, 17, 14];
  for (let i = 0; i < 7; i++) {
    const y0 = 68 + i * 4.6, w = wd[i];
    for (const sg of [-1, 1]) {
      const A = [82 + sg * 3, y0], B = [82 + sg * w * 0.7, y0 + 1.5], C = [82 + sg * w, y0 + 6.5];
      const rb = (t, s, x, y) => pick(BONE, clamp(0.95 - Math.abs(s + 0.25) * 0.5 - (sg < 0 ? 0 : 0.1), 0, 0.999), x, y);
      cap(base, A[0], A[1], B[0], B[1], 1.6, rb);
      cap(base, B[0], B[1], C[0], C[1], 1.6, rb);
    }
  }
  cap(base, 82, 66, 82, 91, 2.4, (t, s, x, y) => pick(BONE, clamp(1 - Math.abs(s - 0.2) * 0.8, 0, 0.999), x, y));
  cap(base, 82, 64, 64, 62, 2, bn); cap(base, 82, 64, 100, 62, 2, bn);
  cap(base, 82, 56, 82, 66, 3.4, bn);
  // 頭蓋骨
  ell(skull, 82, 41, 16, 15, sph(BONE));
  ell(skull, 82, 53, 11, 8, sph(BONE));
  ell(skull, 74, 44, 6, 6.5, () => BONE[1]); ell(skull, 90, 44, 6, 6.5, () => BONE[1]);
  ell(skull, 74, 44, 4.6, 5.2, (nx, ny) => (ny < -0.2 && nx < 0 ? dk2 : dk)); ell(skull, 90, 44, 4.6, 5.2, (nx, ny) => (ny < -0.2 && nx < 0 ? dk2 : dk));
  poly(skull, [[80, 49], [84, 49], [86, 55], [78, 55]], () => dk);
  rbox(skull, 72, 57, 92, 62, 1, (u, v, x, y) => (v > 0.8 ? BONE[2] : BONE[5]));
  rbox(skull, 74, 62, 90, 68, 2, (u, v, x, y) => (v < 0.2 ? dk2 : pick(BONE, 0.9 - v * 0.7, x, y)));
  for (let x = 74; x < 92; x += 2) { skull[59 * S + x] = BONE[2]; skull[65 * S + x] = BONE[1]; }
  // 腕
  const mkArm = (L, f) => {
    const sh = (v) => f(v);
    cap(L, f(64), 63, f(58), 83, 3.3, bn, 2.7);
    ell(L, f(58), 84, 3.8, 3.8, sph(BONE));
    cap(L, f(58), 85, f(55), 103, 2.5, bn, 2);
    ell(L, f(55), 107, 3.6, 4.6, sph(BONE));
    for (let k = -1; k <= 1; k++) cap(L, f(55) + k * 1.6, 109, f(55) + k * 1.9, 114, 0.8, (t, s, x, y) => BONE[3 + (k === 0 ? 1 : 0)]);
    ell(L, f(64), 63, 4.5, 4.5, sph(BONE));
  };
  mkArm(armL, (x) => x); mkArm(armR, mx);
  outline(armL, INK); outline(armR, INK); outline(skull, INK); outline(base, INK);
  return run((t, o) => {
    o.set(base);
    const sa = 0.05 * sn(t, 6);
    rot(o, skull, 82, 68, sa, Math.round(sn(t, 6, 0.25)), 0);
    rot(o, armL, 64, 63, 0.06 * sn(t, 6, 0.15), 0, 0);
    rot(o, armR, 100, 63, -0.06 * sn(t, 6, 0.4), 0, 0);
    const pos = 30 + t * 2.7;
    retouch(o, 58, 64, 106, 104, (x, y, c) => {
      const d = Math.abs(x + y * 0.7 - pos);
      return d < 4 && (c & 255) > 150 ? mix(c, WHITE, 0.6 * (1 - d / 4)) : 0;
    });
  });
})();
return skeleton_model_hi;
},
function(){
const torso_model_hi = (() => {
  // 人体模型　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const base = layer();
  const SK = pal("#6e3a2e #a35d46 #d68a68 #f2ae88 #ffcfae #ffe6d2");
  const GR = pal("#2a2a3c #46465e #6a6a88 #9494b0 #c4c4d8");
  const LUNG = pal("#143a86 #2160c8 #4a96ee #8ccaff #d0ecff");
  const HRT = pal("#4a0c1c #861428 #c8243a #ee4a50 #ff8a84");
  const LIV = pal("#4a1c12 #7e3220 #b4503a #dc7a58");
  const STO = pal("#8a4a10 #c8801c #f2b030 #ffd86a");
  const INT = pal("#a03a58 #d0627e #f08aa0 #ffb4c4");
  const CAV = pal("#240a16 #3e1424 #5e2034");
  const skin = (x, y, u, v) => pick(SK, clamp(0.78 - u * 0.5 + (1 - v) * 0.12 + (hash(x >> 1, y >> 1) > 0.97 ? -0.06 : 0), 0, 0.999), x, y, 0.35);
  // 台座
  ell(base, 82, 139, 34, 7, (nx, ny, x, y) => pick(GR, clamp(0.8 - nx * 0.35 - ny * 0.35, 0, 0.999), x, y));
  rbox(base, 72, 124, 92, 138, 3, (u, v, x, y) => pick(GR, clamp(0.9 - u * 0.6, 0, 0.999), x, y));
  // 腕の付け根
  cap(base, 46, 70, 38, 96, 7.5, (t, s, x, y) => pick(SK, clamp(0.85 - (s + 0.5) * 0.35, 0, 0.999), x, y), 6.5);
  cap(base, 118, 70, 126, 96, 7.5, (t, s, x, y) => pick(SK, clamp(0.7 - (s + 0.5) * 0.35, 0, 0.999), x, y), 6.5);
  // 胴体
  poly(base, [[50, 62], [62, 54], [102, 54], [114, 62], [112, 96], [106, 126], [58, 126], [52, 96]], (x, y, u, v) => skin(x, y, u, v));
  ell(base, 50, 68, 10, 10, sph(SK)); ell(base, 114, 68, 10, 10, sph(SK, -0.2, -0.55));
  rbox(base, 73, 44, 91, 60, 3, (u, v, x, y) => pick(SK, clamp(0.7 - u * 0.5, 0, 0.999), x, y));
  // 頭
  ell(base, 67, 35, 3, 5, sph(SK)); ell(base, 97, 35, 3, 5, sph(SK));
  ell(base, 82, 32, 15, 18, sph(SK));
  ell(base, 82, 40, 3, 4, sph(SK));
  ell(base, 75, 33, 2.4, 1.5, () => SK[1]); ell(base, 89, 33, 2.4, 1.5, () => SK[1]);
  rect(base, 79, 47, 6, 1, SK[1]);
  // 断面の窓
  rbox(base, 59, 62, 105, 118, 9, (u, v, x, y) => SK[1]);
  rbox(base, 61, 64, 103, 116, 8, (u, v, x, y) => pick(CAV, clamp(0.2 + v * 0.7 + (u < 0.15 ? 0.0 : 0), 0, 0.999), x, y, 0.2));
  outline(base, INK);
  const mk = (fn) => { const L = layer(); fn(L); outline(L, INK, 0.7); return L; };
  const lungL = mk((L) => { ell(L, 73, 80, 9, 13, (nx, ny, x, y) => pick(LUNG, clamp(0.55 + (-nx * 0.3 - ny * 0.35) + 0.4 * Math.sqrt(1 - nx * nx - ny * ny) - 0.25, 0, 0.999), x, y)); for (let i = 0; i < 4; i++) line(L, 74, 70 + i * 5, 70, 74 + i * 5, LUNG[1]); });
  const lungR = mk((L) => { ell(L, 91, 80, 9, 13, sph(LUNG)); for (let i = 0; i < 4; i++) line(L, 90, 70 + i * 5, 94, 74 + i * 5, LUNG[1]); });
  const heart = mk((L) => {
    poly(L, [[77, 86], [89, 86], [84, 99], [82, 99]], (x, y) => pick(HRT, 0.35 + (x - 77) / -40, x, y));
    ell(L, 83, 84, 8, 8, sph(HRT));
    cap(L, 83, 78, 83, 70, 2.2, (t, s, x, y) => pick(HRT, 0.8 - Math.abs(s) * 0.4, x, y));
    ell(L, 77, 82, 2, 2.5, () => HRT[4]);
  });
  const liver = mk((L) => { ell(L, 75, 101, 11, 5.5, sph(LIV)); });
  const stom = mk((L) => { ell(L, 93, 98, 8, 6, sph(STO)); });
  const gut = mk((L) => { for (let i = 0; i < 5; i++) ell(L, 71 + i * 6, 108 + (i & 1), 5, 4, sph(INT)); });
  const orgs = [[liver, 40, 75, 101], [stom, 28, 93, 98], [gut, 34, 82, 108], [lungL, 14, 73, 80], [lungR, 20, 91, 80], [heart, 6, 83, 86]];
  return run((t, o) => {
    o.set(base);
    for (const [L, a, cx, cy] of orgs) {
      const p = sm(pls(t, a, a + 5, a + 8, a + 20));
      rot(o, L, cx, cy, 0, 0, -Math.round(p * 2), 1 + 0.1 * p, 1 + 0.1 * p);
    }
  });
})();
return torso_model_hi;
},
function(){
const lab_tripod_hi = (() => {
  // 実験用三脚と金網　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const base = layer();
  const IRON = pal("#0c0b14 #1c1b2a #2e2e44 #46486a #6a6e96 #9a9ec8");
  const CER = pal("#8e90aa #b8bad0 #dcdcec #f4f4fc #ffffff");
  const CX = 82, CY = 56;
  const ironC = (t, s, x, y) => pick(IRON, clamp(0.78 - Math.abs(s - 0.3) * 0.8, 0, 0.999), x, y);
  // 輪
  ell(base, 82, 84, 38, 12, (nx, ny, x, y, d) => (d < 0.7 ? 0 : pick(IRON, clamp(0.8 - ny * 0.4 - nx * 0.2, 0, 0.999), x, y)));
  // 脚
  const foot = (x, y) => ell(base, x, y, 6, 2.5, (nx, ny, X, Y) => pick(IRON, 0.5 - ny * 0.2, X, Y));
  cap(base, 50, 88, 35, 139, 3.4, ironC, 2.8); foot(35, 141);
  cap(base, 114, 88, 129, 139, 3.4, ironC, 2.8); foot(129, 141);
  cap(base, 82, 96, 82, 143, 3.6, ironC, 3); foot(82, 145);
  // 金網
  poly(base, [[26, CY], [82, 27], [138, CY], [82, 85]], (x, y) => {
    const A = (x - CX) / 56, B = (y - CY) / 29;
    const e = Math.abs(A) + Math.abs(B);
    if (e > 0.93) return pick(IRON, clamp(0.55 + (e > 0.96 ? 0 : 0.2) - B * 0.3, 0, 0.999), x, y);
    const g1 = ((A + B) * 7.5) % 1, g2 = ((A - B) * 7.5) % 1;
    const f1 = g1 < 0 ? g1 + 1 : g1, f2 = g2 < 0 ? g2 + 1 : g2;
    const wire = f1 < 0.22 || f2 < 0.22;
    const lit = 0.62 - A * 0.12 - B * 0.14;
    if (wire) return pick(SIL, clamp(lit + (f1 < 0.22 && f2 < 0.22 ? 0.15 : 0), 0, 0.999), x, y, 0.3);
    return pick(SIL, clamp(lit - 0.3, 0, 0.999), x, y, 0.3);
  });
  // 耐熱円
  ell(base, CX, CY, 18, 9, (nx, ny, x, y, d) => {
    if (d > 0.82) return pick(CER, clamp(0.55 - ny * 0.35 - nx * 0.25, 0, 0.999), x, y, 0.3);
    const sp = hash(x, y) > 0.93 ? -0.18 : 0;
    return pick(CER, clamp(0.88 - ny * 0.15 - nx * 0.12 + sp, 0, 0.999), x, y, 0.3);
  });
  outline(base, INK);
  return run((t, o) => {
    o.set(base);
    const k = sm(pls(t, 6, 26, 36, 56));
    if (k <= 0) return;
    const warm = hex("#ff9a3c"), warm2 = hex("#ffc880");
    retouch(o, 50, 40, 114, 74, (x, y, c) => {
      const d = Math.sqrt(((x - CX) / 30) ** 2 + ((y - CY) / 15) ** 2);
      if (d >= 1) return 0;
      const f = k * Math.pow(1 - d, 0.8);
      return mix(c, d < 0.55 ? warm2 : warm, clamp(f * (d < 0.6 ? 0.85 : 0.6), 0, 0.9));
    });
  });
})();
return lab_tripod_hi;
},
function(){
const litmus_paper_hi = (() => {
  // リトマス試験紙　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const th = 0.14, ex = Math.sin(th), ey = -Math.cos(th), px = Math.cos(th), py = Math.sin(th);
  const OX = 76, OY = 117, LEN = 100, HW = 11;
  const PB = pal("#2c60b8 #4382d6 #5f9ee8 #82baf6 #a8d4ff");
  const PK = pal("#b02660 #d44882 #ee6e9c #ff94b8 #ffc0d6");
  const bl = layer(), pk = layer();
  const idx = [], uu = [], vv = [];
  for (let y = 8; y < 142; y++) for (let x = 20; x < 120; x++) {
    const rx = x + 0.5 - OX, ry = y + 0.5 - OY;
    const v = rx * ex + ry * ey, u = rx * px + ry * py;
    const cx2 = Math.max(Math.abs(u) - (HW - 2), 0), cy2 = Math.max(-v, v - LEN, 0) + 0;
    if (Math.abs(u) > HW || v < 0 || v > LEN) continue;
    if (Math.abs(u) > HW - 2 && (v < 1.5 || v > LEN - 1.5)) continue;
    const i = y * S + x;
    idx.push(i); uu.push(u); vv.push(v);
    const fib = noise(x * 0.5, y * 0.12) * 0.5 + noise(x * 0.9, y * 0.25) * 0.5;
    const edge = Math.abs(u) > HW - 1.4 || v < 1.4 || v > LEN - 1.4;
    const lit = 0.62 - u / 40 + (fib - 0.5) * 0.35;
    if (edge) {
      bl[i] = u < -HW + 1.6 ? PB[3] : PB[0]; pk[i] = u < -HW + 1.6 ? PK[3] : PK[0];
      if (v > LEN - 1.4) { bl[i] = PB[1]; pk[i] = PK[1]; }
    } else {
      bl[i] = pick(PB, clamp(lit, 0, 0.999), x, y, 0.3);
      pk[i] = pick(PK, clamp(lit + 0.05, 0, 0.999), x, y, 0.3);
    }
  }
  const DR = pal("#1d4f9a #3a86d4 #7cc8f8 #c4eeff #ffffff");
  return run((t, o) => {
    o.set(bl);
    const rise = sm(pls(t, 6, 26, 36, 54));
    const H = 36 * rise;
    if (rise > 0) {
      for (let k = 0; k < idx.length; k++) {
        const top = H + 2.4 * Math.sin(uu[k] * 0.5 + 1) * rise + (uu[k] > 3 ? 1 : 0);
        if (vv[k] < top) o[idx[k]] = top - vv[k] < 1.3 ? PK[1] : pk[idx[k]];
      }
    }
    // 水滴
    const ds = 1 - 0.72 * rise;
    const cx = OX - 11 * ds * ex - 2, cy = OY + 11 * ds * (-ey) ;
    const rx = 7 * ds + 0.5, ry = 9 * ds + 0.5;
    ell(o, cx, cy + 1, rx + 1, ry + 1, () => DR[0]);
    poly(o, [[cx - 2 * ds - 1, cy - 8 * ds], [cx + 2 * ds + 1, cy - 8 * ds], [cx + 1, OY - 2], [cx - 1, OY - 2]], () => DR[0]);
    ell(o, cx, cy + 1, rx, ry, (nx, ny, x, y) => pick(DR, clamp(0.5 - nx * 0.25 - ny * 0.3 + 0.35 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), 0, 0.999), x, y, 0.3));
    ell(o, cx - rx * 0.35, cy - ry * 0.3, Math.max(1, rx * 0.25), Math.max(1, ry * 0.3), () => DR[4]);
  });
})();
return litmus_paper_hi;
},
function(){
const bulb_circuit_hi = (() => {
  // 豆電球の回路　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = (s) => s.split(" ").map(hex);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)] / 16;
  function pick(r, v, x, y, d = 0.5) {
    const n = r.length;
    const i = Math.floor(v * n + (bay(x, y) - 0.5) * d);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb2 = (b >> 16) & 255;
    return (0xff000000 | (((ab + (bb2 - ab) * k) | 0) << 16) | (((ag + (bg - ag) * k) | 0) << 8) | ((ar + (br - ar) * k) | 0)) >>> 0;
  }
  const INK = hex("#1c1226");
  const WHITE = hex("#ffffff");
  const SIL = pal("#2b3148 #4a5270 #6f7a9a #98a4c0 #c3cde0 #e8eef9 #ffffff");
  const GOLD = pal("#4a2a0c #7a4a12 #b57a18 #e0a526 #f7c940 #ffe27a #fff6bf");
  const WOOD = pal("#2e1608 #4d2810 #6f3d1a #915428 #b46f38 #d28f52 #eab27a");
  const RED = pal("#3a0a18 #6e1226 #a3182e #d1263a #ee4a48 #ff7a68 #ffb0a0");
  const BLU = pal("#0e1f4a #17327a #2150b0 #3478dd #5aa0f5 #8cc8ff #c8e8ff");
  const BONE = pal("#5a5470 #8a8498 #b8b4c8 #dad6e4 #f0eef6 #ffffff");
  const GRN = pal("#0f3a24 #1b6a3a #2c9a4c #4cc868 #86e890 #c8f8b8");
  const layer = () => new Uint32Array(S * S);
  function paint(L, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c) L[y * S + x] = c; }
  }
  function ell(L, cx, cy, rx, ry, fn) {
    paint(L, cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? fn(nx, ny, x, y, d) : 0;
    });
  }
  function rbox(L, x0, y0, x1, y1, r, fn) {
    paint(L, x0, y0, x1, y1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const qx = Math.max(x0 + r - px, px - (x1 - r), 0), qy = Math.max(y0 + r - py, py - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r) return 0;
      return fn((px - x0) / (x1 - x0), (py - y0) / (y1 - y0), x, y);
    });
  }
  function poly(L, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = pts.length;
    paint(L, x0, y0, x1 + 1, y1 + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      return ins ? fn(x, y, (px - x0) / (x1 - x0 || 1), (py - y0) / (y1 - y0 || 1)) : 0;
    });
  }
  // capsule: fn(t along 0..1, s across -1..1, x, y)
  function cap(L, ax, ay, bx, by, r, fn, r2) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    const m = Math.max(r, r2 || 0) + 1;
    paint(L, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m + 1, Math.max(ay, by) + m + 1, (x, y) => {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const t = clamp((px * dx + py * dy) / l2, 0, 1);
      const rr = r2 === undefined ? r : r + (r2 - r) * t;
      const qx = px - t * dx, qy = py - t * dy;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d > rr) return 0;
      const sg = (px * dy - py * dx) / len >= 0 ? 1 : -1;
      return fn(t, (sg * d) / rr, x, y);
    });
  }
  function rect(L, x, y, w, h, c) { paint(L, x, y, x + w, y + h, () => c); }
  function line(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < S && y0 < S) L[y0 * S + x0] = c;
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  const sph = (r, lx = -0.45, ly = -0.55) => (nx, ny, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pick(r, clamp((lx * nx + ly * ny + 0.7 * nz + 0.2) / 1.1, 0, 0.999), x, y);
  };
  const cyl = (u) => clamp(1.05 - Math.abs(u - 0.33) * 1.55, 0, 0.999);
  function outline(L, ink = INK, k = 0.78) {
    const src = L.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (src[i]) continue;
      let n = 0;
      if (x > 0 && src[i - 1]) n = src[i - 1];
      else if (x < S - 1 && src[i + 1]) n = src[i + 1];
      else if (y > 0 && src[i - S]) n = src[i - S];
      else if (y < S - 1 && src[i + S]) n = src[i + S];
      if (n) L[i] = mix(n, ink, k);
    }
  }
  function bb(L) {
    if (L.bb) return L.bb;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (L[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (L.bb = { x0, y0, x1, y1 });
  }
  function over(D, L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const b = bb(L);
    for (let y = b.y0; y <= b.y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = b.x0; x <= b.x1; x++) {
        const c = L[y * S + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < S) D[ty * S + tx] = c;
      }
    }
  }
  function rot(D, L, px, py, a, dx = 0, dy = 0, sx = 1, sy = 1) {
    const b = bb(L);
    if (b.x1 < 0) return;
    const c = Math.cos(a), s = Math.sin(a);
    let X0 = S, Y0 = S, X1 = -1, Y1 = -1;
    for (let k = 0; k < 4; k++) {
      const vx = ((k & 1 ? b.x1 + 1 : b.x0) - px) * sx, vy = ((k & 2 ? b.y1 + 1 : b.y0) - py) * sy;
      const X = px + dx + c * vx - s * vy, Y = py + dy + s * vx + c * vy;
      if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
    }
    X0 = Math.max(0, Math.floor(X0) - 1); Y0 = Math.max(0, Math.floor(Y0) - 1);
    X1 = Math.min(S - 1, Math.ceil(X1) + 1); Y1 = Math.min(S - 1, Math.ceil(Y1) + 1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const rx = X + 0.5 - px - dx, ry = Y + 0.5 - py - dy;
      const ix = Math.floor(px + (c * rx + s * ry) / sx), iy = Math.floor(py + (-s * rx + c * ry) / sy);
      if (ix < b.x0 || ix > b.x1 || iy < b.y0 || iy > b.y1) continue;
      const col = L[iy * S + ix];
      if (col) D[Y * S + X] = col;
    }
  }
  function rotPt(px, py, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), vx = x - px, vy = y - py;
    return [px + c * vx - s * vy, py + s * vx + c * vy];
  }
  function retouch(D, x0, y0, x1, y1, fn) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x, c = D[i];
      if (c) { const r = fn(x, y, c); if (r) D[i] = r; }
    }
  }
  function star(D, x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < S && py < S) D[py * S + px] = c; };
    put(x, y, c1);
    for (let i = 1; i <= r; i++) { const c = i === r ? c2 : c1; put(x + i, y, c); put(x - i, y, c); put(x, y + i, c); put(x, y - i, c); }
  }
  const pls = (t, a, b, c, d) => (t <= a || t >= d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : (d - t) / (d - c));
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const sn = (t, n, ph = 0) => Math.sin((t / 60 * n + ph) * Math.PI * 2);
  function run(fn) {
    return function (frame = 0) {
      const t = (((frame | 0) % 60) + 60) % 60;
      data.fill(0);
      fn(t, data);
      ctx.putImageData(frameData, 0, 0);
      return canvas;
    };
  }
  const base = layer(), glass = layer(), fil = layer();
  const BG = pal("#4a5a7c #7a90b4 #aac4e0 #d8eafa #ffffff");
  const PLS = pal("#0e0c18 #1c1a2c #2e2c46 #46446a #6a6894");
  const BRS = pal("#5a3a10 #94621a #c89430 #eec458 #fff0a0");
  const REDW = pal("#5a0c18 #a01c2c #d83a44 #ff7a70");
  const BLW = pal("#12286c #2150b0 #3c80e8 #8cc0ff");
  const GX = 46, GY = 58, GR_ = 19;
  const wire = (L, pts, R) => { for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.6, (t, s, x, y) => pick(R, clamp(0.85 - Math.abs(s + 0.2) * 0.8, 0, 0.999), x, y)); };
  // 導線（青：下を回り込む）
  wire(base, [[104, 120], [104, 134], [46, 134], [46, 112]], BLW);
  // ソケット
  rbox(base, 30, 100, 62, 114, 4, (u, v, x, y) => pick(PLS, clamp(0.8 - u * 0.4 - v * 0.3, 0, 0.999), x, y));
  rbox(base, 36, 84, 56, 102, 2, (u, v, x, y) => (Math.floor((y - 84) / 3) % 2 === 0 ? pick(BRS, clamp(0.9 - u * 0.7, 0, 0.999), x, y) : pick(BRS, clamp(0.5 - u * 0.5, 0, 0.999), x, y)));
  // 電池ホルダー
  rbox(base, 68, 90, 146, 124, 6, (u, v, x, y) => pick(PLS, clamp(0.78 - v * 0.55 - u * 0.1, 0, 0.999), x, y));
  rbox(base, 72, 96, 140, 118, 4, (u, v, x, y) => pick(PLS, 0.12 + v * 0.1, x, y));
  rbox(base, 76, 98, 122, 116, 7, (u, v, x, y) => (u > 0.78 ? pick(GOLD, clamp(0.95 - Math.abs(v - 0.3) * 1.5, 0, 0.999), x, y) : pick(RED, clamp(1.05 - Math.abs(v - 0.3) * 1.6, 0, 0.999), x, y)));
  rbox(base, 122, 103, 138, 111, 2, (u, v, x, y) => pick(SIL, clamp(0.95 - Math.abs(v - 0.3) * 1.3, 0, 0.999), x, y));
  rect(base, 98, 98, 3, 18, GOLD[4]); rect(base, 98, 98, 1, 18, GOLD[5]);
  rect(base, 90, 98, 2, 18, RED[1]);
  // 赤い導線
  wire(base, [[68, 106], [64, 106]], REDW);
  cap(base, 64, 106, 60, 110, 2.6, (t, s, x, y) => REDW[2]);
  outline(base, INK);
  // 豆電球（ガラス）
  poly(glass, [[39, 70], [53, 70], [56, 84], [36, 84]], (x, y, u, v) => pick(BG, clamp(0.85 - u * 0.5, 0, 0.999), x, y));
  ell(glass, GX, GY, GR_, GR_ + 1, (nx, ny, x, y, d) => pick(BG, clamp(0.5 + (-nx * 0.35 - ny * 0.4) + 0.4 * Math.sqrt(1 - d) - 0.2, 0, 0.999), x, y, 0.35));
  ell(glass, GX - 8, GY - 9, 3, 5, () => BG[4]);
  rect(glass, GX + 9, GY - 6, 2, 3, BG[3]);
  outline(glass, INK, 0.65);
  // フィラメント
  line(fil, 42, 82, 42, 64, hex("#6a5a48")); line(fil, 50, 82, 50, 64, hex("#6a5a48"));
  for (let i = 0; i < 8; i++) line(fil, 42 + (i & 1) * 8, 60 + (i >> 1) * 1, 42 + ((i + 1) & 1) * 8, 60 + (i >> 1) * 1, hex("#8a7a5a"));
  rect(fil, 42, 58, 9, 3, hex("#b0a080"));
  return run((t, o) => {
    o.set(base);
    over(o, glass);
    over(o, fil);
    const k = sm(pls(t, 8, 18, 38, 48));
    if (k > 0) {
      const warm = hex("#ffd24a"), hot = hex("#fff6c0");
      retouch(o, GX - 19, GY - 20, GX + 20, GY + 22, (x, y, c) => {
        const d = Math.sqrt((x - GX) ** 2 + (y - GY + 2) ** 2) / 20;
        if (d >= 1.0 || y > 80) return 0;
        const f = k * (1 - d * 0.55);
        return mix(c, d < 0.35 ? hot : warm, clamp(f * 0.9, 0, 0.92));
      });
      // フィラメント発光
      for (let x = 42; x < 51; x++) for (let y = 58; y < 62; y++) o[y * S + x] = k > 0.5 ? hot : warm;
      // 光のにじみ（点描）
      for (let y = 22; y < 96; y++) for (let x = 10; x < 84; x++) {
        const i = y * S + x;
        if (o[i]) continue;
        const d = Math.sqrt((x - GX) ** 2 + (y - GY) ** 2);
        if (d < 21 || d > 34) continue;
        if (bay(x, y) < k * (1 - (d - 21) / 13) * 0.8) o[i] = d < 26 ? hot : warm;
      }
      if (k > 0.7) star(o, GX - 14, GY - 24, 3, hot, warm);
    }
  });
})();
return bulb_circuit_hi;
}
]);
