window.pixelBatch("3161-hi",[
function(){
const school_rooftop_hi = (() => {
  // 学校の屋上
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
  const SKY = R("#2c7ad8", "#4a9af0", "#78baf8", "#a8d8ff", "#d4eeff");
  const CLD = R("#9fb4d4", "#c4d4ea", "#e8f0fa", "#ffffff");
  const BLD = R("#7a8aa8", "#98a8c4", "#b4c2d8");
  const GRD = R("#4a5468", "#6a7488", "#8a94a8", "#aab4c4");
  const MT = R("#3a4458", "#5a6478", "#8a94a8", "#c8d0dc", "#f4f8ff");
  MANUAL = true;
  OUT = C("#2a3550");
  const X0 = 12, X1 = 150, Y0 = 12, Y1 = 150;
  function inRR(x, y) {
    const qx = cl(x, X0 + 17, X1 - 17), qy = cl(y, Y0 + 17, Y1 - 17);
    return (x - qx) * (x - qx) + (y - qy) * (y - qy) <= 17 * 17 + 1;
  }
  function back() {
    rect(X0, Y0, X1 + 1, Y1 + 1, (lx, ly, x, y, u, v) => inRR(x, y) ? at(SKY, cl(1 - v * 0.95, 0, 0.999), x, y) : 0);
  }
  function front() {
    const blds = [[14, 96, 20, 34], [32, 86, 17, 44], [51, 100, 22, 30], [75, 91, 17, 39], [94, 103, 20, 27], [116, 88, 20, 42], [138, 98, 14, 32]];
    for (const [x, y, w, h] of blds) {
      rect(x, y, x + w, y + h, (lx, ly, xx, yy, u, v) => {
        if (!inRR(xx, yy)) return 0;
        if (((xx - x) % 7) > 2 && ((yy - y) % 7) > 2 && ly > y + 3 && hash(Math.floor((xx - x) / 7) + x, Math.floor((yy - y) / 7)) > 0.4) return BLD[2];
        return at(BLD, cl(0.55 - 0.3 * v + (vn(xx * 0.3, yy * 0.3) - 0.5) * 0.1, 0, 0.999), xx, yy);
      });
    }
    rect(X0, 128, X1 + 1, Y1 + 1, (lx, ly, x, y, u, v) => {
      if (!inRR(x, y)) return 0;
      let k = 0.55 - 0.45 * v + (vn(x * 0.25, y * 0.5) - 0.5) * 0.1;
      if (ly < 130) k = 0.95;
      if (ly >= 139 && ly < 141) k = 0.1;
      return at(GRD, cl(k, 0, 0.999), x, y);
    });
  }
  function cloud(cx, cy, k) {
    const ps = [[0, 0, 31, 22], [-26, 12, 22, 17], [29, 12, 24, 17], [-7, -19, 22, 17], [14, -12, 19, 14], [0, 17, 41, 12]];
    for (const [dx, dy, rx, ry] of ps) {
      ell(cx + dx * k, cy + dy * k, rx * k, ry * k, (lx, ly, x, y, nx, ny, nz) => inRR(x, y) ? at(CLD, cl(0.48 + 0.3 * nz - 0.25 * nx - 0.32 * ny + 0.12 * (vn(x * 0.12, y * 0.12) - 0.5), 0, 0.999), x, y) : 0);
    }
  }
  function anim(f, t, ph) {
    for (const [bx, by, kk] of [[0, 68, 1.35], [80, 30, 0.6]]) {
      for (const sh of [-164, 0, 164]) cloud(Math.round(bx + 164 * t) + sh, by, kk);
    }
    blit();
    // 金網
    const sweep = -40 + 290 * t;
    rect(20, 27, 143, 140, (lx, ly, x, y) => {
      const u = (x + y) % 13, w = (((x - y) % 13) + 13) % 13;
      if (u < 2 || w < 2) {
        const dl = x + y * 0.8 - sweep;
        let k = (u < 2 && w < 2) ? 3 : (u === 0 || w === 0) ? 1 : 2;
        if (Math.abs(dl) < 6) k = 4; else if (Math.abs(dl) < 14) k = Math.max(k, 3);
        return MT[k];
      }
      return 0;
    });
    // 枠と支柱
    part(() => {
      rrect(14, 14, 149, 26, 3, (lx, ly, x, y, u, v) => at(MT, cl(0.95 - 0.7 * v, 0, 0.999), x, y));
      rrect(14, 136, 149, 148, 3, (lx, ly, x, y, u, v) => at(MT, cl(0.95 - 0.7 * v, 0, 0.999), x, y));
      for (const x of [16, 78, 141]) rrect(x, 14, x + 7, 148, 2, (lx, ly, xx, y, u) => at(MT, cl(1 - Math.abs(u - 0.3) * 1.8, 0, 0.999), xx, y));
    });
    rect(16, 15, 148, 16, MT[4]);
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
return school_rooftop_hi;
},
function(){
const classroom_window_hi = (() => {
  // 教室の窓辺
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
  const WD = R("#5e3a16", "#8a5a26", "#b88040", "#dca458", "#f3c87a", "#fff0b4");
  const SKY = R("#3a96e8", "#6ab4f4", "#a4d6ff", "#d4ecff");
  const CLD = R("#cfdcf0", "#eef4ff", "#ffffff");
  const CT = R("#8090b8", "#a8b8d8", "#cfdcf0", "#eef4ff", "#ffffff");
  const RL = R("#7a828e", "#b4bcc8", "#dde2ea");
  OUT = C("#2a1a12");
  function wg(x, y) { return (grain(x, y, 0.85, 0.04) - 0.5) * 0.3; }
  function back() {
    part(() => { grad(19, 14, 143, 149, 8, WD, "v", (lx, ly, x, y) => wg(x, y) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.06); });
    rect(31, 26, 131, 128, (lx, ly, x, y, u, v) => at(SKY, cl(1 - v * 0.85 + 0.1, 0, 0.999), x, y));
    for (const [cx, cy, r] of [[58, 58, 13], [72, 53, 15], [89, 60, 12], [74, 66, 12], [112, 91, 10], [122, 89, 7]])
      ell(cx, cy, r, r * 0.7, (lx, ly, x, y, nx, ny, nz) => at(CLD, cl(0.5 + 0.4 * nz - 0.2 * ny, 0, 0.999), x, y));
    for (let k = 0; k < 3; k++) seg(102 + k * 10, 30, 83 + k * 10, 50, 1.4, 1.4, SKY[3]);
    // 桟
    rect(74, 26, 82, 128, (lx, ly, x, y, u, v) => at(WD, cl(0.85 - 0.5 * u + wg(y, x) * 0.5, 0, 0.999), x, y));
    rect(31, 74, 131, 80, (lx, ly, x, y, u, v) => at(WD, cl(0.95 - 0.7 * v + wg(x, y) * 0.5, 0, 0.999), x, y));
    rect(74, 26, 75, 128, WD[5]); rect(31, 74, 131, 75, WD[5]);
    rect(31, 26, 131, 29, WD[0]); rect(31, 26, 34, 128, WD[1]);
    // カーテンレール
    part(() => { rrect(24, 19, 138, 25, 2, (lx, ly, x, y, u, v) => at(RL, 1 - v * 0.9, x, y)); });
  }
  function front() {
    part(() => { rrect(14, 132, 149, 148, 2, (lx, ly, x, y, u, v) => at(WD, cl(0.9 - 0.65 * v + wg(x, y) * 0.5, 0, 0.999), x, y)); });
    rect(16, 133, 147, 134, WD[5]);
    for (let x = 34; x < 128; x += 17) rect(x, 18, x + 4, 28, RL[0]);
    for (let x = 34; x < 128; x += 17) rect(x, 18, x + 2, 28, RL[2]);
  }
  function curtain(side, amp, ph2) {
    const x0 = side < 0 ? 29 : 135;
    part(() => {
      shape(x0 - 52, 24, x0 + 53, 134, (lx, ly, x, y) => {
        const u = (ly - 24) / 110;
        const bulge = amp * 2.4 * Math.sin(Math.PI * Math.pow(u, 0.9)) * (0.35 + 0.65 * u);
        const wid = (4 + 4 * u * (1 - u * 0.3)) * 2.4 + bulge;
        const d = side < 0 ? lx - x0 : x0 - lx;
        if (d < 0 || d > wid) return 0;
        const v = 0.5 + 0.5 * Math.sin(d * 0.46 + 1.8 * Math.sin(ph2 + ly * 0.05));
        const edge = (wid - d) / wid;
        let k = 0.3 + v * 0.55 + (1 - u) * 0.1;
        if (edge < 0.16) k = Math.min(k, 0.45) - 0.05;
        return at(CT, cl(k, 0, 0.999), x, y);
      });
    });
  }
  function anim(f, t, ph) {
    curtain(-1, 8 + 3.5 * Math.sin(ph), ph);
    curtain(1, 4.5 + 2 * Math.sin(ph + 2), ph + 2);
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
return classroom_window_hi;
},
function(){
const student_bag_hi = (() => {
  // 学生鞄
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
  const NV = R("#0a1230", "#101c3c", "#1a2c5c", "#2a4486", "#3e62b0", "#6e92d8");
  const MT = R("#3e444e", "#5e6672", "#8a94a2", "#b4bcc8", "#dce2ea");
  const ST = R("#a87a0a", "#ffc82c", "#fff08a", "#fffbd0");
  const STD = R("#7a5408", "#b88410", "#e0a818");
  OUT = C("#0a0f22");
  function nylon(x, y) { return (((x * 3 + y) % 7) === 0 ? -0.05 : 0) + (((x + y * 3) % 9) === 0 ? 0.03 : 0) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.06; }
  function handle(cx, a) {
    xf(a, cx, 74, 0, 0);
    part(() => {
      rrect(cx - 17, 15, cx + 17, 92, 17, (lx, ly, x, y, u, v) => {
        const hx = (lx - cx) / 9.5, hy = (ly - 52) / 28;
        const ex = Math.max(Math.abs(lx - cx) - 0, 0);
        if (Math.abs(lx - cx) < 9.5 && ly > 24 && ly < 82 && (hx * hx < 1) && (ly < 40 ? (hx * hx + ((ly - 40) / 15) * ((ly - 40) / 15) < 1) : true)) return 0;
        const k = 0.5 + 0.4 * (1 - Math.abs(u - 0.3) * 1.6) + (((x + y) % 5) === 0 ? 0.08 : 0);
        return at(MT, cl(k - 0.2, 0, 0.999), x, y);
      });
    });
    xf(0, 0, 0, 0, 0);
  }
  function back() {}
  function anim(f, t, ph) {
    handle(46, 0.06 * Math.sin(ph));
    handle(91, 0.06 * Math.sin(ph + 0.8));
    part(() => {
      grad(14, 70, 121, 140, 12, NV, "v", (lx, ly, x, y, u, v) => nylon(x, y) + 0.1 * (1 - u) - 0.2 + (v > 0.9 ? -0.12 : 0));
    });
    // 上部のファスナー帯
    rrect(14, 70, 121, 82, 10, (lx, ly, x, y, u, v) => at(NV, cl(0.72 - 0.32 * v + 0.15 * (1 - u), 0, 0.999), x, y));
    rect(26, 80, 110, 81, MT[3]);
    rect(26, 81, 110, 83, NV[0]);
    for (let x = 28; x < 110; x += 3) rect(x, 80, x + 1, 82, MT[1]);
    // 前ポケット
    part(() => {
      grad(26, 96, 108, 130, 7, NV, "v", (lx, ly, x, y, u, v) => nylon(x, y) + 0.1 * (1 - u) - 0.25);
    }, NV[0]);
    rect(30, 98, 104, 100, NV[4]);
    seg(33, 111, 101, 111, 1, 1, MT[2]);
    rect(64, 108, 72, 116, MT[4]); rect(64, 108, 66, 116, MT[3]);
    rect(22, 134, 112, 136, NV[0]);
    // 星のチャーム
    const sw = 0.5 * Math.sin(ph);
    xf(sw, 118, 91, 0, 0);
    seg(118, 88, 118, 108, 1.2, 1.2, (lx, ly, x, y, tt, s) => at(MT, 0.5 + 0.4 * (1 - Math.abs(s)), x, y));
    part(() => {
      const pts = [];
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k & 1 ? 6.2 : 14; pts.push([118 + r * Math.cos(a), 119 + r * Math.sin(a)]); }
      poly(pts, (lx, ly, x, y, u, v) => at(ST, cl(0.55 + 0.35 * (1 - u) + 0.3 * (1 - v) - 0.35 * u * v, 0, 0.999), x, y));
    }, STD[0]);
    sparkle(113, 114, 2, ST[3], ST[2]);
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
return student_bag_hi;
},
function(){
const indoor_shoes_hi = (() => {
  // 上履き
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
  const CV = R("#8a96b4", "#b4bfd6", "#d8e0ee", "#f0f4fa", "#ffffff");
  const BL = R("#102c78", "#1c4aa8", "#2e72d8", "#5aa0f4", "#a8d0ff");
  const SO = R("#7a869e", "#a4aec4", "#c4ccdc", "#e4e9f2");
  const TOE = R("#aab4cc", "#d8e0ee", "#f4f8ff", "#ffffff");
  OUT = C("#2a3350");
  const K = 2.4;
  function shoe(ox, oy, ang) {
    const P = (x, y) => [ox + x * K, oy + y * K];
    xf(ang, ox + 3 * K, oy + 24 * K, 0, 0);
    part(() => {
      poly([[1, 12], [3, 4], [11, 3], [15, 9], [22, 12], [31, 14], [38, 19], [41, 23], [41, 27], [1, 27]].map(p => P(p[0], p[1])), (lx, ly, x, y, u, v) => {
        const weave = (((x >> 1) + (y >> 1)) & 1) ? -0.03 : 0.03;
        return at(CV, cl(1.0 - v * 0.75 + 0.1 * (1 - u) + weave + (vn(x * 0.4, y * 0.4) - 0.5) * 0.06, 0, 0.999), x, y);
      });
    });
    // 靴底
    rrect(ox, oy + 24 * K, ox + 41 * K, oy + 28 * K, 3, (lx, ly, x, y, u, v) => {
      if (v < 0.25) return SO[3];
      if (v > 0.82 && ((x >> 2) & 1)) return SO[0];
      return at(SO, cl(0.85 - 0.6 * v, 0, 0.999), x, y);
    });
    // つま先ゴム
    ell(ox + 35 * K, oy + 21 * K, 8 * K, 6.5 * K, (lx, ly, x, y, nx, ny, nz) => at(TOE, lightN(nx, ny, nz) * 0.9 + 0.1, x, y));
    // 甲バンド
    poly([[16, 8], [23, 11], [23, 25], [17, 25]].map(p => P(p[0], p[1])), (lx, ly, x, y, u, v) => {
      const rib = ((Math.floor(y / 3)) & 1) ? 0.05 : -0.05;
      return at(BL, cl(0.55 + 0.3 * (1 - u) * (1 - v) + rib + 0.2 * (1 - v) - 0.15, 0, 0.999), x, y);
    });
    // かかと帯と履き口
    rect(ox + 1 * K, oy + 18 * K, ox + 5 * K, oy + 23 * K, (lx, ly, x, y, u, v) => at(BL, 0.35 + 0.4 * (1 - v), x, y));
    seg(ox + 3 * K, oy + 4 * K, ox + 11 * K, oy + 3 * K, 1.4, 1.4, SO[1]);
    seg(ox + 11 * K, oy + 3 * K, ox + 15 * K, oy + 9 * K, 1.4, 1.4, SO[1]);
    seg(ox + 3 * K, oy + 3.2 * K, ox + 11 * K, oy + 2.2 * K, 0.8, 0.8, SO[3]);
    xf(0, 0, 0, 0, 0);
  }
  function back() {}
  function anim(f, t, ph) {
    shoe(41, 29, 0);
    shoe(17, 82, -0.2 * bump(t, 0.15, 0.55));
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
return indoor_shoes_hi;
},
function(){
const gakuran_uniform_hi = (() => {
  // 学ラン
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
  const BK = R("#05050a", "#0c0c14", "#16161f", "#222230", "#34344a", "#505068");
  const GD = R("#6a4a08", "#a47810", "#d8a424", "#ffd24a", "#fff2a0");
  const WH = R("#a8b0c8", "#d4dcec", "#f4f6fa", "#ffffff");
  OUT = C("#020206");
  function wool(x, y) { return (((x + y) % 3) === 0 ? 0.03 : 0) + (vn(x * 0.45, y * 0.45) - 0.5) * 0.07; }
  function back() {}
  function anim(f, t, ph) {
    const sw = Math.round(3 * Math.sin(ph));
    const arm = 0.05 * Math.sin(ph + 0.6);
    for (const sd of [-1, 1]) {
      xf(sd * arm, sd < 0 ? 43 : 120, 40, 0, 0);
      part(() => {
        poly(sd < 0 ? [[43, 36], [31, 46], [24, 74], [22, 132], [38, 137], [43, 106], [50, 70]] : [[120, 36], [132, 46], [139, 74], [142, 132], [125, 137], [120, 106], [113, 70]],
          (lx, ly, x, y, u, v) => {
            const d = sd < 0 ? u : 1 - u;
            return at(BK, cl(0.55 - 0.45 * d + (d < 0.1 ? 0.2 : 0) + wool(x, y) + (v > 0.3 && v < 0.34 ? 0.05 : 0), 0, 0.999), x, y);
          });
      });
      rect(sd < 0 ? 22 : 125, 124, sd < 0 ? 38 : 142, 127, BK[0]);
      ell(sd < 0 ? 28 : 139, 130, 2.6, 2.6, (lx, ly, x, y, nx, ny, nz) => at(GD, lightN(nx, ny, nz), x, y));
      xf(0, 0, 0, 0, 0);
    }
    part(() => {
      poly([[43, 34], [120, 34], [125, 86], [130 + sw, 144], [34 + sw, 144], [38, 86]], (lx, ly, x, y, u, v) => {
        let k = 0.5 - 0.1 * u + (u < 0.12 ? 0.22 : u < 0.3 ? 0.1 : 0) + wool(x, y) - (u > 0.8 ? 0.2 : 0);
        k -= 0.2 * Math.max(0, (v - 0.8) / 0.2);
        return at(BK, cl(k, 0, 0.999), x, y);
      });
    });
    // 合わせ
    rect(79, 34, 84, 144, BK[0]);
    rect(76, 34, 78, 144, BK[3]);
    seg(48, 38, 70, 34, 2.2, 2.2, (lx, ly, x, y, tt) => BK[4]);
    seg(114, 38, 92, 34, 2.2, 2.2, (lx, ly, x, y, tt) => BK[3]);
    // 詰襟
    part(() => {
      poly([[58, 14], [106, 14], [113, 34], [50, 34]], (lx, ly, x, y, u, v) => at(BK, cl(0.45 + 0.3 * (1 - v) - 0.1 * u, 0, 0.999), x, y));
    });
    poly([[61, 14], [103, 14], [105, 20], [59, 20]], (lx, ly, x, y, u, v) => at(WH, 0.55 + 0.4 * (1 - v), x, y));
    rect(60, 20, 104, 22, BK[0]);
    rect(52, 31, 112, 33, BK[0]);
    // ポケットの蓋
    for (const sd of [-1, 1]) {
      const px = 80 + sd * 27;
      rect(px - 11, 118, px + 11, 123, BK[3]);
      rect(px - 11, 123, px + 11, 125, BK[0]);
      rect(px - 11, 118, px + 11, 119, BK[5]);
    }
    // 金ボタン（上から順に光る）
    for (let k = 0; k < 5; k++) {
      const by = 50 + k * 19;
      const act = bump(t, 0.05 + k * 0.15, 0.3 + k * 0.15);
      ell(80 + (k * 0), by, 6.6, 6.6, (lx, ly, x, y, nx, ny, nz) => {
        let v = lightN(nx, ny, nz) * 0.85 + 0.12 + (act > 0.5 ? 0.18 : 0);
        const r = Math.sqrt(nx * nx + ny * ny);
        if (r > 0.55 && r < 0.68) v -= 0.12;
        return at(GD, cl(v, 0, 0.999), x, y);
      });
      dot(77, by - 3, GD[4]); dot(78, by - 3, GD[4]);
      if (act > 0.7) sparkle(88, by - 7, 3, GD[4], GD[3]);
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
return gakuran_uniform_hi;
},
function(){
const gym_uniform_hi = (() => {
  // 体操服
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
  const WH = R("#8a94b4", "#b4bfd8", "#d6def0", "#eef2fa", "#ffffff");
  const NV = R("#0c1236", "#16225a", "#22368a", "#3a56b8", "#5a78d0");
  const LS = R("#a8b4e0", "#d0d8f4");
  OUT = C("#161c3c");
  function back() {}
  function anim(f, t, ph) {
    const sw = Math.round(3 * Math.sin(ph)), sw2 = Math.round(3 * Math.sin(ph + 1.3));
    const shineP = -30 + 250 * t;
    const white = (lx, ly, x, y, u, v) => {
      const dl = lx + ly * 0.7 - shineP;
      let k = 0.62 + 0.18 * Math.sin(lx * 0.12 + 0.8) - 0.18 * v * v + 0.05 * Math.sin(ly * 0.3 + lx * 0.1) + (((x + y) & 3) === 0 ? 0.03 : 0) + (vn(x * 0.3, y * 0.3) - 0.5) * 0.05;
      if (Math.abs(dl) < 5) k = 1; else if (Math.abs(dl) < 12) k += 0.14;
      return at(WH, cl(k, 0, 0.999), x, y);
    };
    // 半ズボン
    part(() => {
      poly([[43, 96], [120, 96], [125 + sw2, 139], [89 + sw2, 139], [82, 118], [74 + sw2, 139], [38 + sw2, 139]], (lx, ly, x, y, u, v) => {
        const d = Math.abs(lx - 82) / 41;
        let k = 0.45 + 0.25 * (1 - Math.abs(d - 0.4) * 1.6) - 0.12 * v + (((x * 2 + y) % 6) === 0 ? 0.03 : 0) + (vn(x * 0.4, y * 0.4) - 0.5) * 0.06;
        return at(NV, cl(k, 0, 0.999), x, y);
      });
      grad(43, 91, 121, 101, 3, NV, "v", () => 0.05);
    });
    rect(72, 91, 90, 98, NV[0]); rect(78, 99, 83, 108, LS[0]); rect(78, 99, 80, 108, LS[1]);
    seg(48, 104, 42 + sw2, 134, 1.2, 1.2, LS[0]); seg(116, 104, 123 + sw2, 134, 1.2, 1.2, LS[0]);
    // シャツ
    part(() => {
      poly([[50, 22], [113, 22], [125, 31], [127, 91], [122 + sw, 96], [41 + sw, 96], [36, 91], [38, 31]], white);
    });
    // 袖
    for (const sd of [-1, 1]) {
      part(() => {
        poly(sd < 0 ? [[41, 26], [24, 36], [17, 65], [36, 67], [43, 48]] : [[122, 26], [139, 36], [146, 65], [127, 67], [120, 48]], white);
        poly(sd < 0 ? [[17, 58], [37, 60], [36, 67], [17, 65]] : [[146, 58], [126, 60], [127, 67], [146, 65]], (lx, ly, x, y, u, v) => at(NV, cl(0.55 + 0.3 * (1 - v), 0, 0.999), x, y));
      });
      seg(sd < 0 ? 19 : 144, 55, sd < 0 ? 38 : 125, 57, 1, 1, LS[0]);
    }
    // 衿
    part(() => { ell(82, 25, 28, 12, (lx, ly, x, y, nx, ny, nz) => at(NV, cl(0.4 + 0.3 * nz - 0.2 * ny, 0, 0.999), x, y)); });
    ell(82, 27, 21, 8, (lx, ly, x, y, nx, ny, nz) => at(WH, cl(0.5 + 0.35 * nz + (ny < -0.3 ? -0.2 : 0.1), 0, 0.999), x, y));
    ell(82, 24, 20, 5.5, (lx, ly, x, y, nx, ny, nz) => at(WH, 0.35 + 0.2 * nz, x, y));
    seg(58, 33, 106, 33, 1, 1, NV[3]);
    rect(41 + sw, 93, 123 + sw, 95, WH[1]);
    seg(63, 50, 61 + sw / 2, 86, 0.9, 0.9, WH[1]); seg(101, 50, 104 + sw / 2, 86, 0.9, 0.9, WH[1]);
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
return gym_uniform_hi;
},
function(){
const red_white_cap_hi = (() => {
  // 紅白帽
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
  const RD = R("#6e0e1c", "#a41428", "#d42438", "#f04456", "#ff8a90");
  const RB = R("#4a0814", "#6e0e1c", "#a41428", "#c81c30");
  const WH = R("#98a0b8", "#c4cadc", "#e4e8f4", "#f8faff", "#ffffff");
  const WB = R("#6a7290", "#98a0b8", "#c4cadc");
  OUT = C("#2a0c18");
  function back() {}
  function anim(f, t, ph) {
    const u = t < 0.1 ? 0 : t > 0.82 ? 1 : (t - 0.1) / 0.72;
    const s = u * u * (3 - 2 * u);
    const sy = Math.cos(s * Math.PI * 2);
    const lift = Math.round(22 * Math.sin(Math.PI * s));
    const cy = 102 - lift;
    const sgn = sy >= 0 ? 1 : -1;
    const ay = Math.max(0.14, Math.abs(sy));
    const front = sy >= 0;
    const D = front ? RD : WH, Dd = front ? RB : WB;
    const H = 52, RX = 58;
    // あごゴム
    for (const sd of [-1, 1]) seg(82 + sd * 52, cy + 14 * sgn * ay, 82 + sd * 44, cy + 14 * sgn * ay + 26 * sgn, 1.8, 1.6, (lx, ly, x, y, tt, ss) => at(WH, 0.9 - Math.abs(ss) * 0.4, x, y));
    part(() => {
      shape(20, cy - 60, 146, cy + 60, (lx, ly, x, y) => {
        const nx = (lx - 82) / RX, ny = ((ly - cy) * sgn) / (H * ay);
        if (ny > 0.12 || ny < -1) return 0;
        const d = nx * nx + ny * ny;
        if (d > 1) return 0;
        const v = -0.5 * nx - 0.45 * ny + 0.58 * Math.sqrt(Math.max(0, 1 - d)) + 0.02 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.06;
        return at(D, cl(v + 0.05, 0, 0.999), x, y);
      });
      shape(24, cy - 20, 150, cy + 60, (lx, ly, x, y) => {
        const nx = (lx - 90) / 56, ny = ((ly - cy) * sgn - 13 * ay) / (7 * ay * 2.7 + 5);
        if (nx * nx + ny * ny > 1) return 0;
        const v = 0.6 - 0.35 * ny - 0.25 * nx;
        return at(Dd, cl(v, 0, 0.999), x, y);
      });
    });
    // 縫い目
    for (const a of [-1.05, -0.5, 0.5, 1.05]) {
      for (let k = 0; k < 22; k++) {
        const ph1 = (k / 22) * 1.45;
        const X = Math.sin(ph1) * Math.sin(a), Y = -Math.cos(ph1);
        dot(82 + RX * X, cy + sgn * Y * H * ay, front ? RB[1] : WB[1]);
        dot(82 + RX * X + 1, cy + sgn * Y * H * ay, front ? RB[0] : WB[0]);
      }
    }
    ell(82, cy - sgn * H * ay + sgn * 2, 4.4, 3.6 * ay + 1, (lx, ly, x, y, nx, ny, nz) => at(D, cl(lightN(nx, ny, nz) + 0.1, 0, 0.999), x, y));
    if (front) seg(26, cy, 138, cy, 1.1, 1.1, RB[0]);
    else { ell(82, cy, 54, 10 * ay + 1, (lx, ly, x, y, nx, ny, nz) => at(WH, cl(0.7 - 0.25 * ny + 0.15 * nz, 0, 0.999), x, y)); seg(26, cy, 138, cy, 1.1, 1.1, WB[1]); }
    if (Math.abs(sy) > 0.5) sparkle(62, cy - sgn * 30 * ay, 3, WH[4], front ? RD[4] : WH[3]);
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
return red_white_cap_hi;
},
function(){
const school_teacher_hi = (() => {
  // 学校の先生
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
  const NV = R("#0a1230", "#101a48", "#1c2c6c", "#2c448e", "#4468b8", "#6e92dc");
  const SK = R("#c47a5a", "#e6a888", "#f6c8a8", "#ffe0c8");
  const HR = R("#2a1a0c", "#4a2e18", "#6a4426", "#8e6236", "#b88650");
  const WH = R("#a8b0c8", "#d4dcec", "#f6f8ff");
  const WOOD = R("#7a4a1a", "#b8803a", "#d4a050", "#f0c878");
  const DK = R("#16161e", "#2a2a3a", "#3c3c4c");
  OUT = C("#150d18");
  function back() {}
  function fab(x, y) { return (((x + y) & 3) === 0 ? 0.02 : 0) + (vn(x * 0.4, y * 0.4) - 0.5) * 0.05; }
  function anim(f, t, ph) {
    const br = Math.round(2 * Math.sin(ph));
    const tap = bump(t, 0.1, 0.28) + bump(t, 0.34, 0.52);
    const ang = 0.16 * tap;
    const blink = t > 0.72 && t < 0.76;
    // 脚
    part(() => { rect(60, 127, 104, 149, (lx, ly, x, y, u, v) => at(DK, 0.3 + 0.5 * (1 - u), x, y)); });
    rect(82, 132, 84, 149, DK[0]);
    ell(70, 148, 12, 4, (lx, ly, x, y, nx, ny, nz) => at(DK, lightN(nx, ny, nz), x, y)); ell(94, 148, 12, 4, (lx, ly, x, y, nx, ny, nz) => at(DK, lightN(nx, ny, nz), x, y));
    // 左腕
    part(() => {
      poly([[53, 79], [41, 86], [34, 122], [48, 127], [58, 101]], (lx, ly, x, y, u, v) => at(NV, cl(0.55 - 0.35 * u + fab(x, y), 0, 0.999), x, y));
      ell(41, 130, 7.5, 7.5, (lx, ly, x, y, nx, ny, nz) => at(SK, lightN(nx, ny, nz), x, y));
    });
    // 身体
    part(() => {
      grad(50, 74, 113, 130 + br, 7, NV, "f", (lx, ly, x, y, u, v) => 0.1 * v * 0 - 0.1 + fab(x, y) - 0.2 * Math.max(0, u - 0.7));
    });
    poly([[70, 74], [94, 74], [82, 104]], (lx, ly, x, y, u, v) => at(WH, 0.55 + 0.4 * (1 - v), x, y));
    poly([[70, 74], [75, 74], [82, 91]], (lx, ly, x, y) => WH[0]);
    poly([[78, 79], [86, 79], [88, 100], [82, 106], [76, 100]], (lx, ly, x, y, u, v) => at(R("#1c4aa8", "#2e72d8", "#5aa0f4", "#a8d0ff"), 0.3 + 0.5 * (1 - u), x, y));
    seg(70, 77, 82, 104, 1.6, 1.6, NV[1]); seg(94, 77, 82, 104, 1.6, 1.6, NV[2]);
    rect(81, 104, 84, 126 + br, NV[0]);
    ell(79, 112, 2.2, 2.2, (lx, ly, x, y, nx, ny, nz) => at(R("#a07818", "#e8c070", "#fff0a0"), lightN(nx, ny, nz), x, y));
    ell(79, 124, 2.2, 2.2, (lx, ly, x, y, nx, ny, nz) => at(R("#a07818", "#e8c070", "#fff0a0"), lightN(nx, ny, nz), x, y));
    // 指示棒を持つ右腕
    xf(ang, 122, 96, 0, 0);
    part(() => { seg(115, 96, 148, 54, 2.2, 1.6, (lx, ly, x, y, tt, s) => at(WOOD, cl(0.8 - Math.abs(s + 0.2) * 0.6 - tt * 0.1, 0, 0.999), x, y)); });
    xf(0, 0, 0, 0, 0);
    part(() => {
      poly([[110, 79], [125, 86], [132, 110], [120, 118], [106, 98]], (lx, ly, x, y, u, v) => at(NV, cl(0.55 - 0.35 * u + fab(x, y), 0, 0.999), x, y));
      ell(126, 108, 7.5, 7.5, (lx, ly, x, y, nx, ny, nz) => at(SK, lightN(nx, ny, nz), x, y));
    });
    xf(ang, 122, 96, 0, 0);
    ell(126, 96, 6.4, 6.4, (lx, ly, x, y, nx, ny, nz) => at(SK, lightN(nx, ny, nz), x, y));
    seg(124, 91, 131, 98, 2.2, 2.2, SK[1]);
    xf(0, 0, 0, 0, 0);
    // 首と頭
    part(() => { rect(72, 66, 92, 80, (lx, ly, x, y, u) => at(SK, 0.55 - 0.3 * u, x, y)); });
    part(() => {
      ell(82, 46, 34, 31, (lx, ly, x, y, nx, ny, nz) => at(SK, cl(lightN(nx, ny, nz) * 0.7 + 0.35 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.04, 0, 0.999), x, y));
      ell(50, 53, 5, 7, (lx, ly, x, y, nx, ny, nz) => at(SK, 0.45, x, y)); ell(114, 53, 5, 7, (lx, ly, x, y, nx, ny, nz) => at(SK, 0.35, x, y));
    });
    // 髪
    part(() => {
      poly([[48, 50], [46, 33], [58, 17], [82, 12], [108, 17], [118, 33], [115, 50], [108, 36], [92, 29], [72, 26], [58, 33]], (lx, ly, x, y, u, v) => {
        let k = 0.2 + 0.65 * (1 - v) + (((x * 2 + y) % 7) === 0 ? 0.06 : 0) + (vn(x * 0.25, y * 0.5) - 0.5) * 0.15;
        if (ly < 24 && lx > 60 && lx < 92) k += 0.22 * (1 - Math.abs(lx - 74) / 16);
        return at(HR, cl(k, 0, 0.999), x, y);
      });
    }, OUT);
    seg(63, 20, 86, 15, 1.8, 1.4, HR[4]);
    // 目
    for (const ex of [67, 96]) {
      if (blink) seg(ex - 7, 53, ex + 7, 53, 1.1, 1.1, HR[1]);
      else {
        ell(ex, 53, 7.6, 8.2, WH[2]);
        ell(ex + 1.4, 54.5, 4.6, 5.6, (lx, ly, x, y, nx, ny, nz) => at(R("#1a0e08", "#3a2414", "#6a4426"), cl(0.3 + 0.35 * nz - 0.3 * ny, 0, 0.999), x, y));
        ell(ex + 1.4, 55, 2.2, 3, DK[0]);
        dot(ex - 1, 51, WH[2]); dot(ex, 51, WH[2]); dot(ex - 1, 52, WH[2]); dot(ex + 3, 58, WH[1]);
      }
    }
    // 眼鏡
    for (const ex of [67, 96]) {
      for (let a = 0; a < 44; a++) { const aa = a * Math.PI / 22; ell(ex + 11.8 * Math.cos(aa), 53 + 11.8 * Math.sin(aa), 1, 1, DK[1]); }
    }
    seg(78, 52, 85, 52, 1, 1, DK[1]); seg(55, 52, 50, 53, 1, 1, DK[1]); seg(108, 52, 114, 53, 1, 1, DK[1]);
    if (bump(t, 0.55, 0.7) > 0.4) { seg(60, 44, 63, 41, 1, 1, WH[2]); seg(89, 44, 92, 41, 1, 1, WH[2]); }
    ell(57, 65, 5.6, 3.4, (lx, ly, x, y, nx, ny) => at(R("#f09080", "#ff9a8a", "#ffb4a4"), 0.5 - 0.3 * ny, x, y));
    ell(107, 65, 5.6, 3.4, (lx, ly, x, y, nx, ny) => at(R("#f09080", "#ff9a8a", "#ffb4a4"), 0.5 - 0.3 * ny, x, y));
    // 口
    seg(73, 71, 78, 76, 1.1, 1.1, R("#7a4a1a")[0]); seg(78, 76, 86, 76, 1.1, 1.1, R("#7a4a1a")[0]); seg(86, 76, 91, 71, 1.1, 1.1, R("#7a4a1a")[0]);
    seg(76, 72, 88, 72, 0.9, 0.9, SK[1]);
    dot(82, 62, SK[1]); dot(83, 62, SK[1]);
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
return school_teacher_hi;
},
function(){
const kyushoku_tray_hi = (() => {
  // 給食のトレイ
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
  const AL = R("#6a7284", "#9aa2b4", "#c4cad8", "#e4e8f2", "#ffffff");
  const BR = R("#4a2808", "#7a4410", "#a86a1c", "#d49436", "#f4c25a", "#ffe8a0");
  const BW = R("#9aa4c0", "#c8d0e4", "#e8ecf6", "#f8faff", "#ffffff");
  const MK = R("#7a86b0", "#b8c4e0", "#e4eaf6", "#f6f8ff");
  const BL = R("#1c4aa8", "#3a6ec8", "#78a8f0");
  const ST = R("#e8d8a8", "#fff0c8", "#fff8e8", "#ffffff");
  const STM = R("#c4d0e4", "#e8eef8", "#ffffff");
  OUT = C("#2a2e46");
  function back() {
    part(() => {
      poly([[29, 82], [134, 82], [146, 130], [17, 130]], (lx, ly, x, y, u, v) => at(AL, cl(0.8 - 0.1 * v + (vn(x * 0.5, y * 0.12) - 0.5) * 0.12, 0, 0.999), x, y));
      rrect(17, 130, 147, 142, 3, (lx, ly, x, y, u, v) => at(AL, cl(0.8 - 0.65 * v, 0, 0.999), x, y));
    });
    poly([[38, 89], [125, 89], [134, 122], [29, 122]], (lx, ly, x, y, u, v) => at(AL, cl(0.55 - 0.3 * v + 0.15 * (1 - u) + (vn(x * 0.4, y * 0.15) - 0.5) * 0.14, 0, 0.999), x, y));
    seg(38, 89, 125, 89, 1, 1, AL[0]); seg(38, 89, 29, 122, 1, 1, AL[0]);
    seg(29, 122, 134, 122, 1, 1, AL[4]); seg(125, 89, 134, 122, 1, 1, AL[3]);
    rect(17, 131, 146, 133, AL[4]);
    // コッペパン
    part(() => {
      ell(50, 101, 29, 18, (lx, ly, x, y, nx, ny, nz) => at(BR, cl(lightN(nx, ny, nz) * 0.95 + 0.05 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.14, 0, 0.999), x, y));
    });
    seg(28, 99, 68, 92, 1.6, 1.6, (lx, ly, x, y) => BR[2]);
    seg(27, 100, 69, 94, 1, 1, BR[5]);
    // 牛乳パック
    part(() => {
      rect(113, 67, 139, 110, (lx, ly, x, y, u, v) => at(MK, cl(0.95 - 0.55 * u, 0, 0.999), x, y));
      poly([[113, 67], [139, 67], [134, 53], [118, 53]], (lx, ly, x, y, u, v) => at(MK, cl(0.95 - 0.3 * v - 0.3 * u, 0, 0.999), x, y));
      rect(120, 46, 132, 53, (lx, ly, x, y, u) => at(MK, 0.8 - 0.3 * u, x, y));
    });
    rect(113, 82, 139, 98, (lx, ly, x, y, u, v) => at(BL, cl(0.8 - 0.5 * u - 0.3 * v, 0, 0.999), x, y));
    ell(125, 90, 5, 5, MK[3]);
    rect(113, 67, 139, 69, MK[2]);
    // シチューの器
    part(() => {
      shape(74, 98, 126, 131, (lx, ly, x, y) => {
        const nx = (lx - 100) / 26, ny = (ly - 98) / 31;
        if (ly < 98 || nx * nx + ny * ny > 1) return 0;
        const b = ly > 108 && ly < 113;
        if (b) return at(BL, 0.7 - 0.3 * nx, x, y);
        return at(BW, cl(0.85 - 0.45 * nx - 0.12 * ny, 0, 0.999), x, y);
      });
      ell(100, 98, 26, 10, (lx, ly, x, y, nx, ny) => at(BW, cl(0.9 - 0.3 * ny, 0, 0.999), x, y));
    });
    ell(100, 99, 22, 7.5, (lx, ly, x, y, nx, ny) => at(ST, cl(0.8 - 0.3 * ny - 0.25 * nx + (vn(x * 0.4, y * 0.4) - 0.5) * 0.3, 0, 0.999), x, y));
    for (const [x, y, c] of [[92, 99, "#e87a20"], [102, 101, "#58b04a"], [97, 97, "#e87a20"], [108, 99, "#58b04a"], [88, 102, "#58b04a"], [105, 96, "#e87a20"]]) { rect(x, y, x + 3, y + 3, C(c)); }
  }
  function anim(f, t, ph) {
    for (const k of [0, 1, 2]) {
      const u = (t + k / 3) % 1;
      const x = 90 + k * 10 + Math.round(5 * Math.sin(u * 6.28 + k * 2));
      const y = 90 - Math.round(u * 54);
      const r = u < 0.2 ? 4 : u < 0.8 ? 6 : 4;
      if (u < 0.92) puff(x, y, r, STM);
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
return kyushoku_tray_hi;
},
function(){
const agepan_bread_hi = (() => {
  // きなこ揚げパン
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
  const BR = R("#4a2808", "#6a3a10", "#94581c", "#bc7e2c", "#dca448", "#f4c870");
  const KN = R("#c89a58", "#e8c288", "#f8dca8", "#fff0b4");
  const PW = C("#ffffff"), PL = C("#fff0b4"), PE = C("#f4c870");
  OUT = C("#2e1606");
  function back() {
    for (const [x, y, c] of [[24, 140, 0], [32, 146, 1], [128, 144, 0], [136, 140, 1], [76, 147, 1], [100, 148, 0], [48, 148, 1]]) {
      rect(x, y, x + 3, y + 2, KN[1 + c]);
    }
  }
  function anim(f, t, ph) {
    const sq = Math.sin(ph);
    const by = Math.round(-3.5 * (0.5 + 0.5 * sq));
    const rx = 69 + 1.8 * sq, ry = 31 - 1.8 * sq;
    xf(-0.32, 82, 82, 0, by);
    part(() => {
      ell(82, 82, rx, ry, (lx, ly, x, y, nx, ny, nz) => {
        const v = cl(lightN(nx, ny, nz) * 0.95 + 0.1 + (vn(x * 0.25, y * 0.25) - 0.5) * 0.2, 0, 0.999);
        const h = hash(x * 3 + 1, y * 3 + 2), h2 = hash(x, y);
        if (h < 0.17 * (0.6 + v)) return at(KN, cl(0.4 + 0.6 * v + (h < 0.05 ? 0.3 : 0), 0, 0.999), x, y);
        if (h2 > 0.95) return BR[1];
        return at(BR, v, x, y);
      });
    });
    // 切れ目
    seg(26, 82, 138, 71, 2.6, 2.6, (lx, ly, x, y, tt, s) => at(BR, cl(0.12 + 0.2 * (s + 1), 0, 0.999), x, y));
    seg(27, 79, 136, 68, 1, 1, BR[4]);
    xf(0, 0, 0, 0, 0);
    // きなこのきらめき
    const gs = Math.floor(t * 3) % 3, gp = bump((t * 3) % 1, 0, 1);
    const sp = [[52, 76], [92, 58], [116, 90]][gs];
    if (gp > 0.3) sparkle(sp[0], sp[1] + by, gp > 0.7 ? 4 : 3, PW, PL);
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
return agepan_bread_hi;
}
]);
