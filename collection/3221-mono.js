window.pixelBatch("3221-mono",[
function(){
const teardrop_mono = (() => {
  // こぼれる大粒の涙 1bit 12fps 48コマ
  const S = 156, N = 48;
  const K = 2.2, CX = 34, CY = 34, OUT = 2;
  const DX = Math.round(S / 2 - (CX + 0.5) * K), DY = Math.round(S / 2 - (CY + 0.5) * K);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN);
  const M1 = new Uint8Array(NN), M2 = new Uint8Array(NN);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 色文字 → 白さ(0=黒 1=白)
  const TONE = {
    K: 0, A: 0, B: 0, N: 0, W: 1, V: 1,
    a: 0.34, b: 0.5, c: 0.66, d: 0.8, e: 0.92, f: 1,
    g: 0.2, h: 0.3, i: 0.4, j: 0.52, k: 0.64, l: 0.76,
    m: 0.05, n: 0.13, o: 0.24, p: 0.38, q: 0.58, r: 0.86,
    s: 0.3, t: 0.5, u: 0.75, v: 0.92, X: 0.9, Y: 0.6, Z: 0.15,
    w: 0.12, x: 0.26, y: 0.46, z: 0.72,
    T: 0.6, U: 0.78, "1": 0.05, "2": 0.12, "3": 0.2, "4": 0.32, "5": 0.48,
    "6": 0.35, "7": 0.52, "8": 0.72, "9": 0.9,
    C: 0.3, D: 0.5, E: 0.7, F: 0.86, G: 1,
    H: 0.3, I: 0.5, J: 0.7, L: 0.88, M: 1,
    O: 0.1, P: 0.24, Q: 0.4, R: 0.66
  };
  const rampCache = {};
  function ramp(s) {
    return rampCache[s] || (rampCache[s] = Array.from(s, (ch) => TONE[ch]));
  }
  function rampAt(r, v) {
    const n = r.length;
    if (n === 1) return r[0];
    const p = clamp(v, 0, 1) * n - 0.5;
    if (p <= 0) return r[0];
    if (p >= n - 1) return r[n - 1];
    const i = Math.floor(p), f = p - i;
    return r[i] + (r[i + 1] - r[i]) * f;
  }
  function col(c, v) {
    if (typeof c === "number") return c;
    if (Array.isArray(c)) return rampAt(c, v);
    if (c.length === 1) return TONE[c];
    return rampAt(ramp(c), v);
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // fn(lx, ly) -> 白さ(0..1) | 色文字 | null
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - RX, cy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX, uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
        const lx = RX + ux * CA + uy * SA, ly = RY - ux * SA + uy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        const c = fn(lx, ly);
        if (c === null || c === undefined) continue;
        T[i] = typeof c === "number" ? c : TONE[c];
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const v = typeof c === "number" ? c : TONE[c];
    shape(x, y, x + w - 1, y + h - 1, () => v, over);
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  function shadeV(nx, ny, d) {
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
  }
  function ell(cx, cy, rx, ry, rp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return col(rp, shadeV(nx, ny, d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1, 0.8) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const rp = typeof c === "number" ? null : Array.isArray(c) ? c : c.length === 1 ? null : ramp(c);
    const cv = typeof c === "number" ? c : TONE[c[0]];
    const xs = [x0 - R, x0 + R, x1 - R, x1 + R], ys = [y0 - R, y0 + R, y1 - R, y1 + R];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = xs[k] - RX, cy = ys[k] - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    const rot = CA !== 1 || SA !== 0;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX;
        const lx = rot ? RX + ux * CA + uy * SA : RX + ux, ly = rot ? RY - ux * SA + uy * CA : RY + uy;
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = Math.max(0.8, r0 + (r1 - r0) * t);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        T[i] = rp ? rampAt(rp, shadeV(ox / r, oy / r, d)) : cv;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function heart(cx, cy, s, rp, over) {
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      return col(rp, 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3)));
    }, over);
  }
  function drop(cx, tipY, cy, r, sx, sy, dy, rp, pw) {
    shape(cx - r * 1.6, 0, cx + r * 1.6, 67, (lx, ly) => {
      const X = (lx - cx) / sx, Y = cy + (ly - dy - cy) / sy;
      if (Y < tipY || Y > cy + r) return null;
      const w = Y >= cy ? Math.sqrt(Math.max(0, r * r - (Y - cy) * (Y - cy))) : r * Math.pow((Y - tipY) / (cy - tipY), pw);
      if (Math.abs(X) > w || w < 0.3) return null;
      const nx = X / w;
      return col(rp, 0.55 - 0.5 * nx + 0.5 * Math.sqrt(1 - nx * nx) - 0.35 * Math.max(0, (Y - cy) / r));
    });
  }
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return 0;
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return col(lidc[ly < top + 4.5 ? 0 : 1], 0.5);
      if (lid > 0.04 && ly < lidY + 1.2) return 0;
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return 0;
      if (d < ir) {
        const t = d / ir;
        if (t > 0.88) return 0;
        return col(iris, clamp((1 - t) * 1.1 + 0.9 * ey / ir * 0.5 + 0.1, 0, 1));
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return 0.7;
      if (ly > bot - 2) return 0.7;
      return Math.abs(dx) > 0.8 ? 0.7 : 1;
    });
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const pf = Math.pow(1 - t * t, 0.7);
      const bx = cx + t * A, by = cy - B * pf + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.5, 0.9, 0);
    }
  }
  // きらめき（4点星・黒縁つき。回転や移動の影響を受けない）
  function star(cx, cy, R) {
    const sv = [CA, SA, RX, RY, TX, TY];
    xf(0, 0, 0, 0, 0);
    for (let pass = 0; pass < 2; pass++) {
      const o = pass === 0 ? R + 1.1 : R, i = pass === 0 ? R * 0.3 + 0.9 : R * 0.3, pts = [];
      for (let k = 0; k < 8; k++) {
        const an = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? i : o;
        pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]);
      }
      poly(pts, pass === 0 ? 0 : 1);
    }
    CA = sv[0]; SA = sv[1]; RX = sv[2]; RY = sv[3]; TX = sv[4]; TY = sv[5];
  }
  function sparkle(x, y, r) { star(x, y, 2 + r * 1.9); }
  function glint(x, y, big) { star(x, y, big ? 3.4 : 2.4); }
  function flush() {
    const ya = Math.max(2, by0 - OUT - 1), yb = Math.min(S - 3, by1 + OUT + 1), xa = Math.max(2, bx0 - OUT - 1), xb = Math.min(S - 3, bx1 + OUT + 1);
    // 輪郭：外側へ OUT px の黒縁
    for (let x = xa - 1; x <= xb + 1; x++) { M1[(ya - 1) * S + x] = 0; M1[(yb + 1) * S + x] = 0; }
    for (let y = ya - 1; y <= yb + 1; y++) { M1[y * S + xa - 1] = 0; M1[y * S + xb + 1] = 0; }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = T[i] >= 0 ? 1 : 0; }
    for (let p = 0; p < OUT; p++) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M2[i] = M1[i]; }
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (M1[i]) continue;
          if (M1[i - 1] || M1[i + 1] || M1[i - S] || M1[i + S] || (p === 0 && (M1[i - S - 1] || M1[i - S + 1] || M1[i + S - 1] || M1[i + S + 1]))) M2[i] = 1;
        }
      }
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = M2[i]; }
    }
    px32.fill(0);
    for (let y = ya; y <= yb; y++) {
      const ty = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, v = T[i];
        if (v < 0) { if (M1[i]) px32[i] = BLACK; continue; }
        const w = (v - 0.05) / 0.9;
        px32[i] = w > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY_ = "HIJLM";
  function scene(f) {
      xf(0, 0, 0, 0, 0);
      const K = [[0, 0, 1], [5, 0, 1.02], [10, -1, 1.16], [17, 5, 1.1], [23, 5, 1.0], [28, 0, 0.92], [32, 0, 1.05], [36, 0, 0.97], [40, 0, 1.02], [48, 0, 1]];
      let dy = 0, sy = 1;
      for (let i = 0; i < K.length - 1; i++) {
        if (f >= K[i][0] && f <= K[i + 1][0]) {
          const u = (f - K[i][0]) / (K[i + 1][0] - K[i][0]), e = u * u * (3 - 2 * u);
          dy = K[i][1] + (K[i + 1][1] - K[i][1]) * e; sy = K[i][2] + (K[i + 1][2] - K[i][2]) * e;
          break;
        }
      }
      dy = Math.round(dy);
      const sx = 1 / Math.sqrt(sy);
      drop(34, 9, 38, 17, sx, sy, dy, [0.3, 0.42, 0.56, 0.72, 0.88], 1.55);
      const hy = (v) => 38 + (v - 38) * sy + dy;
      ell(26.5, hy(38), 2.2 * sx, 6 * sy, "W", "HIJLM");
      ell(27, hy(30), 1.5 * sx, 2.2 * sy, "W", "HIJLM");
      ell(40, hy(48), 2.4 * sx, 1.2 * sy, "L", "HIJL");
      px(31, Math.round(hy(52)), "L");
    }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    xf(0, 0, 0, 0, 0);
    scene(f);
    flush();
    return canvas;
  };
})();
return teardrop_mono;
},
function(){
const sweatdrop_mono = (() => {
  // 焦りの汗しずく 1bit 12fps 48コマ
  const S = 156, N = 48;
  const K = 2.2, CX = 34, CY = 34, OUT = 2;
  const DX = Math.round(S / 2 - (CX + 0.5) * K), DY = Math.round(S / 2 - (CY + 0.5) * K);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN);
  const M1 = new Uint8Array(NN), M2 = new Uint8Array(NN);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 色文字 → 白さ(0=黒 1=白)
  const TONE = {
    K: 0, A: 0, B: 0, N: 0, W: 1, V: 1,
    a: 0.34, b: 0.5, c: 0.66, d: 0.8, e: 0.92, f: 1,
    g: 0.2, h: 0.3, i: 0.4, j: 0.52, k: 0.64, l: 0.76,
    m: 0.05, n: 0.13, o: 0.24, p: 0.38, q: 0.58, r: 0.86,
    s: 0.3, t: 0.5, u: 0.75, v: 0.92, X: 0.9, Y: 0.6, Z: 0.15,
    w: 0.12, x: 0.26, y: 0.46, z: 0.72,
    T: 0.6, U: 0.78, "1": 0.05, "2": 0.12, "3": 0.2, "4": 0.32, "5": 0.48,
    "6": 0.35, "7": 0.52, "8": 0.72, "9": 0.9,
    C: 0.3, D: 0.5, E: 0.7, F: 0.86, G: 1,
    H: 0.3, I: 0.5, J: 0.7, L: 0.88, M: 1,
    O: 0.1, P: 0.24, Q: 0.4, R: 0.66
  };
  const rampCache = {};
  function ramp(s) {
    return rampCache[s] || (rampCache[s] = Array.from(s, (ch) => TONE[ch]));
  }
  function rampAt(r, v) {
    const n = r.length;
    if (n === 1) return r[0];
    const p = clamp(v, 0, 1) * n - 0.5;
    if (p <= 0) return r[0];
    if (p >= n - 1) return r[n - 1];
    const i = Math.floor(p), f = p - i;
    return r[i] + (r[i + 1] - r[i]) * f;
  }
  function col(c, v) {
    if (typeof c === "number") return c;
    if (Array.isArray(c)) return rampAt(c, v);
    if (c.length === 1) return TONE[c];
    return rampAt(ramp(c), v);
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // fn(lx, ly) -> 白さ(0..1) | 色文字 | null
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - RX, cy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX, uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
        const lx = RX + ux * CA + uy * SA, ly = RY - ux * SA + uy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        const c = fn(lx, ly);
        if (c === null || c === undefined) continue;
        T[i] = typeof c === "number" ? c : TONE[c];
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const v = typeof c === "number" ? c : TONE[c];
    shape(x, y, x + w - 1, y + h - 1, () => v, over);
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  function shadeV(nx, ny, d) {
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
  }
  function ell(cx, cy, rx, ry, rp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return col(rp, shadeV(nx, ny, d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1, 0.8) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const rp = typeof c === "number" ? null : Array.isArray(c) ? c : c.length === 1 ? null : ramp(c);
    const cv = typeof c === "number" ? c : TONE[c[0]];
    const xs = [x0 - R, x0 + R, x1 - R, x1 + R], ys = [y0 - R, y0 + R, y1 - R, y1 + R];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = xs[k] - RX, cy = ys[k] - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    const rot = CA !== 1 || SA !== 0;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX;
        const lx = rot ? RX + ux * CA + uy * SA : RX + ux, ly = rot ? RY - ux * SA + uy * CA : RY + uy;
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = Math.max(0.8, r0 + (r1 - r0) * t);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        T[i] = rp ? rampAt(rp, shadeV(ox / r, oy / r, d)) : cv;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function heart(cx, cy, s, rp, over) {
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      return col(rp, 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3)));
    }, over);
  }
  function drop(cx, tipY, cy, r, sx, sy, dy, rp, pw) {
    shape(cx - r * 1.6, 0, cx + r * 1.6, 67, (lx, ly) => {
      const X = (lx - cx) / sx, Y = cy + (ly - dy - cy) / sy;
      if (Y < tipY || Y > cy + r) return null;
      const w = Y >= cy ? Math.sqrt(Math.max(0, r * r - (Y - cy) * (Y - cy))) : r * Math.pow((Y - tipY) / (cy - tipY), pw);
      if (Math.abs(X) > w || w < 0.3) return null;
      const nx = X / w;
      return col(rp, 0.55 - 0.5 * nx + 0.5 * Math.sqrt(1 - nx * nx) - 0.35 * Math.max(0, (Y - cy) / r));
    });
  }
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return 0;
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return col(lidc[ly < top + 4.5 ? 0 : 1], 0.5);
      if (lid > 0.04 && ly < lidY + 1.2) return 0;
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return 0;
      if (d < ir) {
        const t = d / ir;
        if (t > 0.88) return 0;
        return col(iris, clamp((1 - t) * 1.1 + 0.9 * ey / ir * 0.5 + 0.1, 0, 1));
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return 0.7;
      if (ly > bot - 2) return 0.7;
      return Math.abs(dx) > 0.8 ? 0.7 : 1;
    });
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const pf = Math.pow(1 - t * t, 0.7);
      const bx = cx + t * A, by = cy - B * pf + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.5, 0.9, 0);
    }
  }
  // きらめき（4点星・黒縁つき。回転や移動の影響を受けない）
  function star(cx, cy, R) {
    const sv = [CA, SA, RX, RY, TX, TY];
    xf(0, 0, 0, 0, 0);
    for (let pass = 0; pass < 2; pass++) {
      const o = pass === 0 ? R + 1.1 : R, i = pass === 0 ? R * 0.3 + 0.9 : R * 0.3, pts = [];
      for (let k = 0; k < 8; k++) {
        const an = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? i : o;
        pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]);
      }
      poly(pts, pass === 0 ? 0 : 1);
    }
    CA = sv[0]; SA = sv[1]; RX = sv[2]; RY = sv[3]; TX = sv[4]; TY = sv[5];
  }
  function sparkle(x, y, r) { star(x, y, 2 + r * 1.9); }
  function glint(x, y, big) { star(x, y, big ? 3.4 : 2.4); }
  function flush() {
    const ya = Math.max(2, by0 - OUT - 1), yb = Math.min(S - 3, by1 + OUT + 1), xa = Math.max(2, bx0 - OUT - 1), xb = Math.min(S - 3, bx1 + OUT + 1);
    // 輪郭：外側へ OUT px の黒縁
    for (let x = xa - 1; x <= xb + 1; x++) { M1[(ya - 1) * S + x] = 0; M1[(yb + 1) * S + x] = 0; }
    for (let y = ya - 1; y <= yb + 1; y++) { M1[y * S + xa - 1] = 0; M1[y * S + xb + 1] = 0; }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = T[i] >= 0 ? 1 : 0; }
    for (let p = 0; p < OUT; p++) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M2[i] = M1[i]; }
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (M1[i]) continue;
          if (M1[i - 1] || M1[i + 1] || M1[i - S] || M1[i + S] || (p === 0 && (M1[i - S - 1] || M1[i - S + 1] || M1[i + S - 1] || M1[i + S + 1]))) M2[i] = 1;
        }
      }
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = M2[i]; }
    }
    px32.fill(0);
    for (let y = ya; y <= yb; y++) {
      const ty = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, v = T[i];
        if (v < 0) { if (M1[i]) px32[i] = BLACK; continue; }
        const w = (v - 0.05) / 0.9;
        px32[i] = w > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY_ = "HIJLM";
  function scene(f) {
      const K = [[0, 0, 1], [6, 0, 1], [12, 1, 1.14], [20, 5, 1.16], [26, 5, 1.0], [30, 0, 0.92], [35, 0, 1.05], [40, 0, 0.98], [44, 0, 1.01], [48, 0, 1]];
      let dy = 0, sy = 1;
      for (let i = 0; i < K.length - 1; i++) {
        if (f >= K[i][0] && f <= K[i + 1][0]) {
          const u = (f - K[i][0]) / (K[i + 1][0] - K[i][0]), e = u * u * (3 - 2 * u);
          dy = K[i][1] + (K[i + 1][1] - K[i][1]) * e; sy = K[i][2] + (K[i + 1][2] - K[i][2]) * e;
          break;
        }
      }
      dy = Math.round(dy);
      xf(0.16, 34, 34, 0, 0);
      const sx = 1 / Math.sqrt(sy);
      drop(34, 9, 40, 13.5, sx, sy, dy, [0.25, 0.38, 0.52, 0.68, 0.85], 0.85);
      const hy = (v) => 40 + (v - 40) * sy + dy;
      ell(28.5, hy(38), 1.7 * sx, 7 * sy, "W", "wxyzL");
      ell(29, hy(25), 1.2 * sx, 2.4 * sy, "W", "wxyzL");
      ell(38.5, hy(49), 1.7 * sx, 1.2 * sy, "z", "wxyz");
    }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    xf(0, 0, 0, 0, 0);
    scene(f);
    flush();
    return canvas;
  };
})();
return sweatdrop_mono;
},
function(){
const ponytail_mono = (() => {
  // 揺れるポニーテール 1bit 12fps 48コマ
  const S = 156, N = 48;
  const K = 2.2, CX = 34, CY = 34, OUT = 2;
  const DX = Math.round(S / 2 - (CX + 0.5) * K), DY = Math.round(S / 2 - (CY + 0.5) * K);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN);
  const M1 = new Uint8Array(NN), M2 = new Uint8Array(NN);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 色文字 → 白さ(0=黒 1=白)
  const TONE = {
    K: 0, A: 0, B: 0, N: 0, W: 1, V: 1,
    a: 0.34, b: 0.5, c: 0.66, d: 0.8, e: 0.92, f: 1,
    g: 0.2, h: 0.3, i: 0.4, j: 0.52, k: 0.64, l: 0.76,
    m: 0.05, n: 0.13, o: 0.24, p: 0.38, q: 0.58, r: 0.86,
    s: 0.3, t: 0.5, u: 0.75, v: 0.92, X: 0.9, Y: 0.6, Z: 0.15,
    w: 0.12, x: 0.26, y: 0.46, z: 0.72,
    T: 0.6, U: 0.78, "1": 0.05, "2": 0.12, "3": 0.2, "4": 0.32, "5": 0.48,
    "6": 0.35, "7": 0.52, "8": 0.72, "9": 0.9,
    C: 0.3, D: 0.5, E: 0.7, F: 0.86, G: 1,
    H: 0.3, I: 0.5, J: 0.7, L: 0.88, M: 1,
    O: 0.1, P: 0.24, Q: 0.4, R: 0.66
  };
  const rampCache = {};
  function ramp(s) {
    return rampCache[s] || (rampCache[s] = Array.from(s, (ch) => TONE[ch]));
  }
  function rampAt(r, v) {
    const n = r.length;
    if (n === 1) return r[0];
    const p = clamp(v, 0, 1) * n - 0.5;
    if (p <= 0) return r[0];
    if (p >= n - 1) return r[n - 1];
    const i = Math.floor(p), f = p - i;
    return r[i] + (r[i + 1] - r[i]) * f;
  }
  function col(c, v) {
    if (typeof c === "number") return c;
    if (Array.isArray(c)) return rampAt(c, v);
    if (c.length === 1) return TONE[c];
    return rampAt(ramp(c), v);
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // fn(lx, ly) -> 白さ(0..1) | 色文字 | null
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - RX, cy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX, uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
        const lx = RX + ux * CA + uy * SA, ly = RY - ux * SA + uy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        const c = fn(lx, ly);
        if (c === null || c === undefined) continue;
        T[i] = typeof c === "number" ? c : TONE[c];
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const v = typeof c === "number" ? c : TONE[c];
    shape(x, y, x + w - 1, y + h - 1, () => v, over);
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  function shadeV(nx, ny, d) {
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
  }
  function ell(cx, cy, rx, ry, rp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return col(rp, shadeV(nx, ny, d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1, 0.8) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const rp = typeof c === "number" ? null : Array.isArray(c) ? c : c.length === 1 ? null : ramp(c);
    const cv = typeof c === "number" ? c : TONE[c[0]];
    const xs = [x0 - R, x0 + R, x1 - R, x1 + R], ys = [y0 - R, y0 + R, y1 - R, y1 + R];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = xs[k] - RX, cy = ys[k] - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    const rot = CA !== 1 || SA !== 0;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX;
        const lx = rot ? RX + ux * CA + uy * SA : RX + ux, ly = rot ? RY - ux * SA + uy * CA : RY + uy;
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = Math.max(0.8, r0 + (r1 - r0) * t);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        T[i] = rp ? rampAt(rp, shadeV(ox / r, oy / r, d)) : cv;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function heart(cx, cy, s, rp, over) {
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      return col(rp, 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3)));
    }, over);
  }
  function drop(cx, tipY, cy, r, sx, sy, dy, rp, pw) {
    shape(cx - r * 1.6, 0, cx + r * 1.6, 67, (lx, ly) => {
      const X = (lx - cx) / sx, Y = cy + (ly - dy - cy) / sy;
      if (Y < tipY || Y > cy + r) return null;
      const w = Y >= cy ? Math.sqrt(Math.max(0, r * r - (Y - cy) * (Y - cy))) : r * Math.pow((Y - tipY) / (cy - tipY), pw);
      if (Math.abs(X) > w || w < 0.3) return null;
      const nx = X / w;
      return col(rp, 0.55 - 0.5 * nx + 0.5 * Math.sqrt(1 - nx * nx) - 0.35 * Math.max(0, (Y - cy) / r));
    });
  }
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return 0;
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return col(lidc[ly < top + 4.5 ? 0 : 1], 0.5);
      if (lid > 0.04 && ly < lidY + 1.2) return 0;
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return 0;
      if (d < ir) {
        const t = d / ir;
        if (t > 0.88) return 0;
        return col(iris, clamp((1 - t) * 1.1 + 0.9 * ey / ir * 0.5 + 0.1, 0, 1));
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return 0.7;
      if (ly > bot - 2) return 0.7;
      return Math.abs(dx) > 0.8 ? 0.7 : 1;
    });
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const pf = Math.pow(1 - t * t, 0.7);
      const bx = cx + t * A, by = cy - B * pf + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.5, 0.9, 0);
    }
  }
  // きらめき（4点星・黒縁つき。回転や移動の影響を受けない）
  function star(cx, cy, R) {
    const sv = [CA, SA, RX, RY, TX, TY];
    xf(0, 0, 0, 0, 0);
    for (let pass = 0; pass < 2; pass++) {
      const o = pass === 0 ? R + 1.1 : R, i = pass === 0 ? R * 0.3 + 0.9 : R * 0.3, pts = [];
      for (let k = 0; k < 8; k++) {
        const an = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? i : o;
        pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]);
      }
      poly(pts, pass === 0 ? 0 : 1);
    }
    CA = sv[0]; SA = sv[1]; RX = sv[2]; RY = sv[3]; TX = sv[4]; TY = sv[5];
  }
  function sparkle(x, y, r) { star(x, y, 2 + r * 1.9); }
  function glint(x, y, big) { star(x, y, big ? 3.4 : 2.4); }
  function flush() {
    const ya = Math.max(2, by0 - OUT - 1), yb = Math.min(S - 3, by1 + OUT + 1), xa = Math.max(2, bx0 - OUT - 1), xb = Math.min(S - 3, bx1 + OUT + 1);
    // 輪郭：外側へ OUT px の黒縁
    for (let x = xa - 1; x <= xb + 1; x++) { M1[(ya - 1) * S + x] = 0; M1[(yb + 1) * S + x] = 0; }
    for (let y = ya - 1; y <= yb + 1; y++) { M1[y * S + xa - 1] = 0; M1[y * S + xb + 1] = 0; }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = T[i] >= 0 ? 1 : 0; }
    for (let p = 0; p < OUT; p++) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M2[i] = M1[i]; }
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (M1[i]) continue;
          if (M1[i - 1] || M1[i + 1] || M1[i - S] || M1[i + S] || (p === 0 && (M1[i - S - 1] || M1[i - S + 1] || M1[i + S - 1] || M1[i + S + 1]))) M2[i] = 1;
        }
      }
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = M2[i]; }
    }
    px32.fill(0);
    for (let y = ya; y <= yb; y++) {
      const ty = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, v = T[i];
        if (v < 0) { if (M1[i]) px32[i] = BLACK; continue; }
        const w = (v - 0.05) / 0.9;
        px32[i] = w > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY_ = "HIJLM";
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const HAIR = [0.2, 0.32, 0.46, 0.62, 0.8], RIB = [0.55, 0.72, 0.9];
      const P = (t) => {
        const bx = 16 + 30 * t + 5 * Math.sin(t * 2.2), by = 21 + 8 * t + 28 * t * t;
        const w = 5.5 * t * Math.sin(ph - 5 * t);
        return [bx + w * 0.55, by - w * 0.8];
      };
      const wd = (t) => 3.4 + 6.6 * Math.sin(Math.min(1, t / 0.4) * Math.PI / 2) * (1 - 0.62 * Math.pow(Math.max(0, (t - 0.4) / 0.6), 1.2));
      const T1 = 0.76, N2 = 14;
      const pts = [];
      for (let i = 0; i <= N2; i++) { const t = T1 * i / N2, p = P(t); pts.push([p[0], p[1], wd(t)]); }
      ell(12, 21, 8.5, 9.5, HAIR);
      // 先端の三つ房
      const e = P(T1), ee = P(1);
      for (const j of [-1, 0, 1]) {
        const ex = ee[0] + j * 4.2, ey = ee[1] + (j === 0 ? 3 : 0);
        seg(e[0] + j * 1.5, e[1], ex, ey, 4.8, 2.1, 0);
        seg(e[0] + j * 1.5, e[1], ex, ey, 4, 1.3, HAIR);
      }
      for (let i = 0; i < N2; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2] + 0.9, pts[i + 1][2] + 0.9, 0);
      for (let i = 0; i < N2; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], HAIR);
      // 毛筋（白い艶と黒い筋）
      for (const k of [-0.6, -0.2, 0.25, 0.62]) {
        for (let i = 1; i < N2 - 1; i++) {
          const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
          const nx = -dy / L, ny = dx / L;
          seg(a[0] + nx * k * a[2], a[1] + ny * k * a[2], b[0] + nx * k * b[2], b[1] + ny * k * b[2], 0.8, 0.8, k < -0.4 ? 1 : k < 0 ? 0.2 : k < 0.4 ? 0.62 : 0);
        }
      }
      // リボン
      const rib = (x0, y0, x1, y1, r0, r1) => { seg(x0, y0, x1, y1, r0 + 0.9, r1 + 0.9, 0); seg(x0, y0, x1, y1, r0, r1, RIB); };
      rib(17, 19, 8, 10, 3.4, 2);
      rib(17, 25, 8, 34, 3.4, 2);
      rib(19, 26, 23, 36, 2.2, 1.4);
      ell(17, 22, 5.2, 7.2, 0);
      ell(17, 22, 4.2, 6.4, RIB);
      px(16, 19, 1); px(16, 20, 1);
    }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    xf(0, 0, 0, 0, 0);
    scene(f);
    flush();
    return canvas;
  };
})();
return ponytail_mono;
},
function(){
const beatingheart_mono = (() => {
  // 鼓動するポップハート 1bit 12fps 48コマ
  const S = 156, N = 48;
  const K = 2.2, CX = 34, CY = 34, OUT = 2;
  const DX = Math.round(S / 2 - (CX + 0.5) * K), DY = Math.round(S / 2 - (CY + 0.5) * K);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN);
  const M1 = new Uint8Array(NN), M2 = new Uint8Array(NN);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 色文字 → 白さ(0=黒 1=白)
  const TONE = {
    K: 0, A: 0, B: 0, N: 0, W: 1, V: 1,
    a: 0.34, b: 0.5, c: 0.66, d: 0.8, e: 0.92, f: 1,
    g: 0.2, h: 0.3, i: 0.4, j: 0.52, k: 0.64, l: 0.76,
    m: 0.05, n: 0.13, o: 0.24, p: 0.38, q: 0.58, r: 0.86,
    s: 0.3, t: 0.5, u: 0.75, v: 0.92, X: 0.9, Y: 0.6, Z: 0.15,
    w: 0.12, x: 0.26, y: 0.46, z: 0.72,
    T: 0.6, U: 0.78, "1": 0.05, "2": 0.12, "3": 0.2, "4": 0.32, "5": 0.48,
    "6": 0.35, "7": 0.52, "8": 0.72, "9": 0.9,
    C: 0.3, D: 0.5, E: 0.7, F: 0.86, G: 1,
    H: 0.3, I: 0.5, J: 0.7, L: 0.88, M: 1,
    O: 0.1, P: 0.24, Q: 0.4, R: 0.66
  };
  const rampCache = {};
  function ramp(s) {
    return rampCache[s] || (rampCache[s] = Array.from(s, (ch) => TONE[ch]));
  }
  function rampAt(r, v) {
    const n = r.length;
    if (n === 1) return r[0];
    const p = clamp(v, 0, 1) * n - 0.5;
    if (p <= 0) return r[0];
    if (p >= n - 1) return r[n - 1];
    const i = Math.floor(p), f = p - i;
    return r[i] + (r[i + 1] - r[i]) * f;
  }
  function col(c, v) {
    if (typeof c === "number") return c;
    if (Array.isArray(c)) return rampAt(c, v);
    if (c.length === 1) return TONE[c];
    return rampAt(ramp(c), v);
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // fn(lx, ly) -> 白さ(0..1) | 色文字 | null
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - RX, cy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX, uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
        const lx = RX + ux * CA + uy * SA, ly = RY - ux * SA + uy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        const c = fn(lx, ly);
        if (c === null || c === undefined) continue;
        T[i] = typeof c === "number" ? c : TONE[c];
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const v = typeof c === "number" ? c : TONE[c];
    shape(x, y, x + w - 1, y + h - 1, () => v, over);
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  function shadeV(nx, ny, d) {
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
  }
  function ell(cx, cy, rx, ry, rp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return col(rp, shadeV(nx, ny, d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1, 0.8) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const rp = typeof c === "number" ? null : Array.isArray(c) ? c : c.length === 1 ? null : ramp(c);
    const cv = typeof c === "number" ? c : TONE[c[0]];
    const xs = [x0 - R, x0 + R, x1 - R, x1 + R], ys = [y0 - R, y0 + R, y1 - R, y1 + R];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = xs[k] - RX, cy = ys[k] - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    const rot = CA !== 1 || SA !== 0;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX;
        const lx = rot ? RX + ux * CA + uy * SA : RX + ux, ly = rot ? RY - ux * SA + uy * CA : RY + uy;
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = Math.max(0.8, r0 + (r1 - r0) * t);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        T[i] = rp ? rampAt(rp, shadeV(ox / r, oy / r, d)) : cv;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function heart(cx, cy, s, rp, over) {
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      return col(rp, 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3)));
    }, over);
  }
  function drop(cx, tipY, cy, r, sx, sy, dy, rp, pw) {
    shape(cx - r * 1.6, 0, cx + r * 1.6, 67, (lx, ly) => {
      const X = (lx - cx) / sx, Y = cy + (ly - dy - cy) / sy;
      if (Y < tipY || Y > cy + r) return null;
      const w = Y >= cy ? Math.sqrt(Math.max(0, r * r - (Y - cy) * (Y - cy))) : r * Math.pow((Y - tipY) / (cy - tipY), pw);
      if (Math.abs(X) > w || w < 0.3) return null;
      const nx = X / w;
      return col(rp, 0.55 - 0.5 * nx + 0.5 * Math.sqrt(1 - nx * nx) - 0.35 * Math.max(0, (Y - cy) / r));
    });
  }
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return 0;
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return col(lidc[ly < top + 4.5 ? 0 : 1], 0.5);
      if (lid > 0.04 && ly < lidY + 1.2) return 0;
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return 0;
      if (d < ir) {
        const t = d / ir;
        if (t > 0.88) return 0;
        return col(iris, clamp((1 - t) * 1.1 + 0.9 * ey / ir * 0.5 + 0.1, 0, 1));
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return 0.7;
      if (ly > bot - 2) return 0.7;
      return Math.abs(dx) > 0.8 ? 0.7 : 1;
    });
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const pf = Math.pow(1 - t * t, 0.7);
      const bx = cx + t * A, by = cy - B * pf + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.5, 0.9, 0);
    }
  }
  // きらめき（4点星・黒縁つき。回転や移動の影響を受けない）
  function star(cx, cy, R) {
    const sv = [CA, SA, RX, RY, TX, TY];
    xf(0, 0, 0, 0, 0);
    for (let pass = 0; pass < 2; pass++) {
      const o = pass === 0 ? R + 1.1 : R, i = pass === 0 ? R * 0.3 + 0.9 : R * 0.3, pts = [];
      for (let k = 0; k < 8; k++) {
        const an = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? i : o;
        pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]);
      }
      poly(pts, pass === 0 ? 0 : 1);
    }
    CA = sv[0]; SA = sv[1]; RX = sv[2]; RY = sv[3]; TX = sv[4]; TY = sv[5];
  }
  function sparkle(x, y, r) { star(x, y, 2 + r * 1.9); }
  function glint(x, y, big) { star(x, y, big ? 3.4 : 2.4); }
  function flush() {
    const ya = Math.max(2, by0 - OUT - 1), yb = Math.min(S - 3, by1 + OUT + 1), xa = Math.max(2, bx0 - OUT - 1), xb = Math.min(S - 3, bx1 + OUT + 1);
    // 輪郭：外側へ OUT px の黒縁
    for (let x = xa - 1; x <= xb + 1; x++) { M1[(ya - 1) * S + x] = 0; M1[(yb + 1) * S + x] = 0; }
    for (let y = ya - 1; y <= yb + 1; y++) { M1[y * S + xa - 1] = 0; M1[y * S + xb + 1] = 0; }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = T[i] >= 0 ? 1 : 0; }
    for (let p = 0; p < OUT; p++) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M2[i] = M1[i]; }
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (M1[i]) continue;
          if (M1[i - 1] || M1[i + 1] || M1[i - S] || M1[i + S] || (p === 0 && (M1[i - S - 1] || M1[i - S + 1] || M1[i + S - 1] || M1[i + S + 1]))) M2[i] = 1;
        }
      }
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = M2[i]; }
    }
    px32.fill(0);
    for (let y = ya; y <= yb; y++) {
      const ty = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, v = T[i];
        if (v < 0) { if (M1[i]) px32[i] = BLACK; continue; }
        const w = (v - 0.05) / 0.9;
        px32[i] = w > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY_ = "HIJLM";
  function scene(f) {
      const bump = (c, w) => { const d = (f - c) / w; return Math.abs(d) < 1 ? Math.pow(Math.cos(d * Math.PI / 2), 2) : 0; };
      const sc = 1 + 0.13 * bump(6, 6) + 0.08 * bump(16, 5);
      xf(0, 0, 0, 0, 0);
      // 脈動輪
      if (f >= 6 && f <= 26) {
        const t = (f - 6) / 20, s2 = 21 * (1.05 + 0.2 * t);
        shape(34 - s2 * 1.4, 34 - s2 * 1.4, 34 + s2 * 1.4, 34 + s2 * 1.4, (lx, ly) => {
          const H = (sc2) => { const x = (lx - 34) / sc2, y = -(ly - 36) / sc2 + 0.1, a = x * x + y * y - 1; return a * a * a - x * x * y * y * y; };
          if (H(s2) > 0 || H(s2 - 1.6) < 0) return null;
          return t > 0.55 && (Math.round(lx) + Math.round(ly)) % 2 ? null : "q";
        });
      }
      const s = 19.5 * sc;
      heart(34, 35, s + 0.8, "m");
      heart(34, 35, s, "mnnoopq");
      // 光沢
      seg(41, 19.5, 47, 24, 2.1, 1.2, "W");
      px(49, 28, "W"); px(50, 31, "r");
      ell(23, 27, 2, 3, "r", "opq");
    }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    xf(0, 0, 0, 0, 0);
    scene(f);
    flush();
    return canvas;
  };
})();
return beatingheart_mono;
},
function(){
const ribcage_mono = (() => {
  // あばら骨の胸郭 1bit 12fps 48コマ
  const S = 156, N = 48;
  const K = 2.2, CX = 34, CY = 34, OUT = 2;
  const DX = Math.round(S / 2 - (CX + 0.5) * K), DY = Math.round(S / 2 - (CY + 0.5) * K);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN);
  const M1 = new Uint8Array(NN), M2 = new Uint8Array(NN);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 色文字 → 白さ(0=黒 1=白)
  const TONE = {
    K: 0, A: 0, B: 0, N: 0, W: 1, V: 1,
    a: 0.34, b: 0.5, c: 0.66, d: 0.8, e: 0.92, f: 1,
    g: 0.2, h: 0.3, i: 0.4, j: 0.52, k: 0.64, l: 0.76,
    m: 0.05, n: 0.13, o: 0.24, p: 0.38, q: 0.58, r: 0.86,
    s: 0.3, t: 0.5, u: 0.75, v: 0.92, X: 0.9, Y: 0.6, Z: 0.15,
    w: 0.12, x: 0.26, y: 0.46, z: 0.72,
    T: 0.6, U: 0.78, "1": 0.05, "2": 0.12, "3": 0.2, "4": 0.32, "5": 0.48,
    "6": 0.35, "7": 0.52, "8": 0.72, "9": 0.9,
    C: 0.3, D: 0.5, E: 0.7, F: 0.86, G: 1,
    H: 0.3, I: 0.5, J: 0.7, L: 0.88, M: 1,
    O: 0.1, P: 0.24, Q: 0.4, R: 0.66
  };
  const rampCache = {};
  function ramp(s) {
    return rampCache[s] || (rampCache[s] = Array.from(s, (ch) => TONE[ch]));
  }
  function rampAt(r, v) {
    const n = r.length;
    if (n === 1) return r[0];
    const p = clamp(v, 0, 1) * n - 0.5;
    if (p <= 0) return r[0];
    if (p >= n - 1) return r[n - 1];
    const i = Math.floor(p), f = p - i;
    return r[i] + (r[i + 1] - r[i]) * f;
  }
  function col(c, v) {
    if (typeof c === "number") return c;
    if (Array.isArray(c)) return rampAt(c, v);
    if (c.length === 1) return TONE[c];
    return rampAt(ramp(c), v);
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // fn(lx, ly) -> 白さ(0..1) | 色文字 | null
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - RX, cy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX, uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
        const lx = RX + ux * CA + uy * SA, ly = RY - ux * SA + uy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        const c = fn(lx, ly);
        if (c === null || c === undefined) continue;
        T[i] = typeof c === "number" ? c : TONE[c];
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const v = typeof c === "number" ? c : TONE[c];
    shape(x, y, x + w - 1, y + h - 1, () => v, over);
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  function shadeV(nx, ny, d) {
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
  }
  function ell(cx, cy, rx, ry, rp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return col(rp, shadeV(nx, ny, d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1, 0.8) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const rp = typeof c === "number" ? null : Array.isArray(c) ? c : c.length === 1 ? null : ramp(c);
    const cv = typeof c === "number" ? c : TONE[c[0]];
    const xs = [x0 - R, x0 + R, x1 - R, x1 + R], ys = [y0 - R, y0 + R, y1 - R, y1 + R];
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = xs[k] - RX, cy = ys[k] - RY;
      const X = RX + TX + cx * CA - cy * SA, Y = RY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(DX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(DX + (e + 1) * K) + 1);
    const ya = Math.max(2, Math.floor(DY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(DY + (f + 1) * K) + 1);
    const rot = CA !== 1 || SA !== 0;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - DY) / K - 0.5 - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - DX) / K - 0.5 - RX - TX;
        const lx = rot ? RX + ux * CA + uy * SA : RX + ux, ly = rot ? RY - ux * SA + uy * CA : RY + uy;
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = Math.max(0.8, r0 + (r1 - r0) * t);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        const i = y * S + x;
        if (over && T[i] < 0) continue;
        T[i] = rp ? rampAt(rp, shadeV(ox / r, oy / r, d)) : cv;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function heart(cx, cy, s, rp, over) {
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      return col(rp, 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3)));
    }, over);
  }
  function drop(cx, tipY, cy, r, sx, sy, dy, rp, pw) {
    shape(cx - r * 1.6, 0, cx + r * 1.6, 67, (lx, ly) => {
      const X = (lx - cx) / sx, Y = cy + (ly - dy - cy) / sy;
      if (Y < tipY || Y > cy + r) return null;
      const w = Y >= cy ? Math.sqrt(Math.max(0, r * r - (Y - cy) * (Y - cy))) : r * Math.pow((Y - tipY) / (cy - tipY), pw);
      if (Math.abs(X) > w || w < 0.3) return null;
      const nx = X / w;
      return col(rp, 0.55 - 0.5 * nx + 0.5 * Math.sqrt(1 - nx * nx) - 0.35 * Math.max(0, (Y - cy) / r));
    });
  }
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return 0;
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return col(lidc[ly < top + 4.5 ? 0 : 1], 0.5);
      if (lid > 0.04 && ly < lidY + 1.2) return 0;
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return 0;
      if (d < ir) {
        const t = d / ir;
        if (t > 0.88) return 0;
        return col(iris, clamp((1 - t) * 1.1 + 0.9 * ey / ir * 0.5 + 0.1, 0, 1));
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return 0.7;
      if (ly > bot - 2) return 0.7;
      return Math.abs(dx) > 0.8 ? 0.7 : 1;
    });
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const pf = Math.pow(1 - t * t, 0.7);
      const bx = cx + t * A, by = cy - B * pf + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.5, 0.9, 0);
    }
  }
  // きらめき（4点星・黒縁つき。回転や移動の影響を受けない）
  function star(cx, cy, R) {
    const sv = [CA, SA, RX, RY, TX, TY];
    xf(0, 0, 0, 0, 0);
    for (let pass = 0; pass < 2; pass++) {
      const o = pass === 0 ? R + 1.1 : R, i = pass === 0 ? R * 0.3 + 0.9 : R * 0.3, pts = [];
      for (let k = 0; k < 8; k++) {
        const an = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? i : o;
        pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]);
      }
      poly(pts, pass === 0 ? 0 : 1);
    }
    CA = sv[0]; SA = sv[1]; RX = sv[2]; RY = sv[3]; TX = sv[4]; TY = sv[5];
  }
  function sparkle(x, y, r) { star(x, y, 2 + r * 1.9); }
  function glint(x, y, big) { star(x, y, big ? 3.4 : 2.4); }
  function flush() {
    const ya = Math.max(2, by0 - OUT - 1), yb = Math.min(S - 3, by1 + OUT + 1), xa = Math.max(2, bx0 - OUT - 1), xb = Math.min(S - 3, bx1 + OUT + 1);
    // 輪郭：外側へ OUT px の黒縁
    for (let x = xa - 1; x <= xb + 1; x++) { M1[(ya - 1) * S + x] = 0; M1[(yb + 1) * S + x] = 0; }
    for (let y = ya - 1; y <= yb + 1; y++) { M1[y * S + xa - 1] = 0; M1[y * S + xb + 1] = 0; }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = T[i] >= 0 ? 1 : 0; }
    for (let p = 0; p < OUT; p++) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M2[i] = M1[i]; }
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (M1[i]) continue;
          if (M1[i - 1] || M1[i + 1] || M1[i - S] || M1[i + S] || (p === 0 && (M1[i - S - 1] || M1[i - S + 1] || M1[i + S - 1] || M1[i + S + 1]))) M2[i] = 1;
        }
      }
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * S + x; M1[i] = M2[i]; }
    }
    px32.fill(0);
    for (let y = ya; y <= yb; y++) {
      const ty = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, v = T[i];
        if (v < 0) { if (M1[i]) px32[i] = BLACK; continue; }
        const w = (v - 0.05) / 0.9;
        px32[i] = w > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY_ = "HIJLM";
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const b = 0.5 - 0.5 * Math.cos(ph);
      const Wi = [13, 18, 21, 22, 20, 16], Hi = [6, 8, 10, 11, 11, 10];
      const up = -Math.round(b * 1.2);
      // 胸骨（先に黒縁をつけてから骨色）
      for (let i = 5; i >= 0; i--) {
        for (const dir of [-1, 1]) {
          const yi = 14 + 7.2 * i + up, W = Wi[i] * (1 + 0.11 * b), H = Hi[i];
          const q = [];
          for (let k = 0; k <= 10; k++) {
            const t = k / 10;
            q.push([34 + dir * (3 + W * Math.pow(t, 0.8)), yi + H * Math.pow(t, 1.8) - 2.5 * Math.sin(t * Math.PI), t]);
          }
          for (let k = 0; k < 10; k++) seg(q[k][0], q[k][1], q[k + 1][0], q[k + 1][1], 3.4 - 0.5 * q[k][2], 3.4 - 0.5 * q[k + 1][2], 0);
          for (let k = 0; k < 10; k++) {
            const t = q[k][2];
            seg(q[k][0], q[k][1], q[k + 1][0], q[k + 1][1], 2.5 - 0.5 * t, 2.5 - 0.5 * q[k + 1][2], t < 0.28 ? [0.8, 0.95] : [0.5, 0.7, 0.88, 1]);
          }
        }
      }
      seg(34, 14 + up, 34, 46 + up, 4.1, 3.4, 0);
      seg(34, 14 + up, 34, 46 + up, 3.2, 2.6, [0.8, 0.95]);
      ell(34, 12 + up, 7.3, 3.8, 0);
      ell(34, 12 + up, 6.5, 3, [0.55, 0.75, 0.95]);
      poly([[31, 46 + up], [37, 46 + up], [34, 55 + up]], 0);
      poly([[32, 46 + up], [36, 46 + up], [34, 53 + up]], 0.85);
      rect(33, 17 + up, 1, 26, 0.25);
    }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    xf(0, 0, 0, 0, 0);
    scene(f);
    flush();
    return canvas;
  };
})();
return ribcage_mono;
},
function(){
const spinebone_mono = (() => {
  // 連なる背骨 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 2, OY = 4, N = 48;
  // ---- 1bit toolkit (tone buffer + ordered dither + inner rim lines) ----
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  function rnd(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mkLayer() {
    return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function wipe(L) {
    L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  let cur = mkLayer();
  function use(L) { cur = L; }
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0;
  }
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  // fn(lx, ly, px, py) -> tone 0..1 | B | W | null.  o: rim(px), clip, gloss
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OX + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(1, Math.floor(OY + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.3 || lx > x1 + 0.3 || ly < y0 - 0.3 || ly > y1 + 0.3) continue;
        const i = y * S + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    const gl = o.gloss ? 4 : 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = gl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  // sphere-like shaded ellipse: tone lo (shadow) .. hi (light)
  function ell(cx, cy, rx, ry, lo, hi, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (hi === undefined || lo === hi) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(lo, hi, clamp((v + 0.6) / 1.7, 0, 1));
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    shape(x, y, x + w, y + h, c, o);
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, o);
  }
  // rounded rectangle test (design units)
  function inRR(lx, ly, x0, y0, x1, y1, r) {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  }
  // ---- frame composition ----
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  function begin() { T.fill(-1); A.fill(0); }
  // draw layer L with rotation ang about (ox,oy) and offset (tx,ty), design units
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    if (!ang) {
      const ix = Math.round(dx), iy = Math.round(dy);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy;
        if (Y < 0 || Y >= S) continue;
        for (let x = L.x0; x <= L.x1; x++) {
          const i = y * S + x, v = lt[i];
          if (v < 0) continue;
          const X = x + ix;
          if (X < 0 || X >= S) continue;
          const j = Y * S + X;
          T[j] = v; A[j] = la[i];
        }
      }
      return;
    }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        const j = Y * S + X;
        T[j] = v; A[j] = la[i];
      }
    }
  }
  // sh: null or [nx, ny, pos, halfWidth, amount] - glossy pixels get brighter inside the band
  function flush(sh) {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x;
        let v = T[i];
        if (v < 0) { px32[i] = 0; continue; }
        const at = A[i], ink = at & 3;
        if (ink === 1) { px32[i] = BLACK; continue; }
        if (ink === 2) { px32[i] = WHITE; continue; }
        if (sh && (at & 4)) {
          const d = Math.abs(x * sh[0] + y * sh[1] - sh[2]);
          if (d < sh[3]) v += sh[4] * (1 - d / sh[3]);
        }
        px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle in design coords; r = arm length in px
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // transform a design point like place(): rotate by a about (ox,oy), then shift by (tx,ty)
  function tr(x, y, a, ox, oy, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a), dx = x - ox, dy = y - oy;
    return [ox + (tx || 0) + dx * c - dy * s, oy + (ty || 0) + dx * s + dy * c];
  }
  // elliptical ring (outer rx,ry ; thickness t in design units)
  function ring(cx, cy, rx, ry, t, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return typeof c === "function" ? c(nx, ny, x, y) : c;
    }, o);
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // direct device-pixel write into a layer (ink: 0 none, 1 black, 2 white)
  function put(L, x, y, tone, ink) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    L.t[i] = tone; L.a[i] = ink || 0;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // black outline (inside the silhouette) for a whole layer, th px thick
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.8) : [0], lst = [];
    for (let y = Math.max(1, L.y0); y <= Math.min(S - 2, L.y1); y++) {
      for (let x = Math.max(1, L.x0); x <= Math.min(S - 2, L.x1); x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (const i of lst) for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (t[j] >= 0) { t[j] = 0; at[j] = 1; } }
  }


const L = mkLayer();

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const ph = f * Math.PI * 2 / N;
const env = Math.pow(Math.sin(ph / 2), 2);
const n = 7, pts = [];
for (let i = 0; i < n; i++) pts.push([34 + 5.5 * env * Math.sin(2 * ph - i * 0.95), 8.5 + i * 7.4]);
// 椎間板
for (let i = 0; i < n - 1; i++) {
  const a = pts[i], b = pts[i + 1];
  ell((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 4.6, 2.4, 0.2, 0.35, { rim: 2 });
}
// 尾骨
const e = pts[n - 1];
poly([[e[0] - 5, e[1] + 3], [e[0] + 5, e[1] + 3], [e[0] + 2, e[1] + 9.5], [e[0] - 2, e[1] + 9.5]], (lx, ly) => lx < e[0] - 1 ? 0.95 : lx < e[0] + 2 ? 0.7 : 0.45, { rim: 3 });
for (let i = 0; i < n; i++) {
  const [cx, cy] = pts[i];
  const w = 5.8 + i * 0.5;
  ell(cx - w - 1.5, cy - 0.5, 3.4, 1.6, 0.5, 0.95, { rim: 2 });
  ell(cx + w + 1.5, cy - 0.5, 3.4, 1.6, 0.5, 0.95, { rim: 2 });
  ell(cx, cy, w, 3.1, 0.42, 1.0, { rim: 2 });
  rect(cx - 0.9, cy - 0.1, 1.8, 1.2, B);
  rect(cx - w * 0.55, cy - 2, 1.8, 0.9, W);
}
place(L, 0);
flush(null);

    return present();
  };
})();
return spinebone_mono;
},
function(){
const skeletonhand_mono = (() => {
  // ガイコツの手 1bit 12fps 48コマ
  const S = 156, K = 2.22, OX = -9, OY = -3, N = 48;
  // ---- 1bit toolkit (tone buffer + ordered dither + inner rim lines) ----
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  function rnd(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mkLayer() {
    return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function wipe(L) {
    L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  let cur = mkLayer();
  function use(L) { cur = L; }
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0;
  }
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  // fn(lx, ly, px, py) -> tone 0..1 | B | W | null.  o: rim(px), clip, gloss
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OX + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(1, Math.floor(OY + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.3 || lx > x1 + 0.3 || ly < y0 - 0.3 || ly > y1 + 0.3) continue;
        const i = y * S + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    const gl = o.gloss ? 4 : 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = gl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  // sphere-like shaded ellipse: tone lo (shadow) .. hi (light)
  function ell(cx, cy, rx, ry, lo, hi, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (hi === undefined || lo === hi) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(lo, hi, clamp((v + 0.6) / 1.7, 0, 1));
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    shape(x, y, x + w, y + h, c, o);
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, o);
  }
  // rounded rectangle test (design units)
  function inRR(lx, ly, x0, y0, x1, y1, r) {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  }
  // ---- frame composition ----
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  function begin() { T.fill(-1); A.fill(0); }
  // draw layer L with rotation ang about (ox,oy) and offset (tx,ty), design units
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    if (!ang) {
      const ix = Math.round(dx), iy = Math.round(dy);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy;
        if (Y < 0 || Y >= S) continue;
        for (let x = L.x0; x <= L.x1; x++) {
          const i = y * S + x, v = lt[i];
          if (v < 0) continue;
          const X = x + ix;
          if (X < 0 || X >= S) continue;
          const j = Y * S + X;
          T[j] = v; A[j] = la[i];
        }
      }
      return;
    }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        const j = Y * S + X;
        T[j] = v; A[j] = la[i];
      }
    }
  }
  // sh: null or [nx, ny, pos, halfWidth, amount] - glossy pixels get brighter inside the band
  function flush(sh) {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x;
        let v = T[i];
        if (v < 0) { px32[i] = 0; continue; }
        const at = A[i], ink = at & 3;
        if (ink === 1) { px32[i] = BLACK; continue; }
        if (ink === 2) { px32[i] = WHITE; continue; }
        if (sh && (at & 4)) {
          const d = Math.abs(x * sh[0] + y * sh[1] - sh[2]);
          if (d < sh[3]) v += sh[4] * (1 - d / sh[3]);
        }
        px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle in design coords; r = arm length in px
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // transform a design point like place(): rotate by a about (ox,oy), then shift by (tx,ty)
  function tr(x, y, a, ox, oy, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a), dx = x - ox, dy = y - oy;
    return [ox + (tx || 0) + dx * c - dy * s, oy + (ty || 0) + dx * s + dy * c];
  }
  // elliptical ring (outer rx,ry ; thickness t in design units)
  function ring(cx, cy, rx, ry, t, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return typeof c === "function" ? c(nx, ny, x, y) : c;
    }, o);
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // direct device-pixel write into a layer (ink: 0 none, 1 black, 2 white)
  function put(L, x, y, tone, ink) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    L.t[i] = tone; L.a[i] = ink || 0;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // black outline (inside the silhouette) for a whole layer, th px thick
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.8) : [0], lst = [];
    for (let y = Math.max(1, L.y0); y <= Math.min(S - 2, L.y1); y++) {
      for (let x = Math.max(1, L.x0); x <= Math.min(S - 2, L.x1); x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (const i of lst) for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (t[j] >= 0) { t[j] = 0; at[j] = 1; } }
  }


const L = mkLayer();
const fingers = [
  { x: 46, y: 49, th: 0.95, L: [8, 6.5, 5.5], r: 1.9, s: -1, k: 0 },
  { x: 41, y: 38, th: 0.2, L: [9.5, 7.5, 6], r: 1.7, s: -1, k: 1 },
  { x: 35.5, y: 36.5, th: 0.02, L: [11, 8.5, 7], r: 1.8, s: -1, k: 2 },
  { x: 30, y: 37, th: -0.16, L: [10, 8, 6.5], r: 1.7, s: 1, k: 3 },
  { x: 24.5, y: 40, th: -0.36, L: [8, 6, 5], r: 1.6, s: 1, k: 4 }
];
const bend = [0.8, 1.2, 0.95];

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
xf(0.06 * Math.sin(ph), 34, 56, 0, 0);
const bone = (lx, ly, X, Y, u) => 0.86;
// 前腕の骨
seg(30, 55, 29.5, 60.5, 2.3, 2.7, bone, { rim: 3 });
seg(39, 55, 39.5, 60.5, 2.1, 2.5, bone, { rim: 3 });
for (const fg of fingers) {
  const x = (((t - 0.07 * fg.k) % 1) + 1) % 1;
  const c = x < 0.5 ? Math.pow(Math.sin(x * 2 * Math.PI), 0.7) * 0.9 : 0;
  let a = fg.th, px = fg.x, py = fg.y;
  const jn = [];
  for (let i = 0; i < 3; i++) {
    a += fg.s * c * bend[i];
    const nx = px + fg.L[i] * Math.sin(a), ny = py - fg.L[i] * Math.cos(a);
    const r = fg.r * (1 - i * 0.1);
    seg(px, py, nx, ny, r * 1.35, r * 1.2, (lx, ly, X, Y, u) => 0.82 + 0.12 * u, { rim: 2 });
    jn.push([nx, ny, r]);
    px = nx; py = ny;
  }
  jn.forEach((j, i) => { if (i < 2) ell(j[0], j[1], j[2] * 1.35 + 0.9, j[2] * 1.35 + 0.9, 0.55, 1.0, { rim: 2 }); else ell(j[0], j[1], j[2] * 1.35 + 0.3, j[2] * 1.35 + 0.3, 0.6, 1.0, { rim: 2 }); });
}
// てのひら（中手骨）
shape(21, 40, 48, 54, (lx, ly) => (inRR(lx, ly, 21, 40, 48, 54, 5) ? clamp(0.9 - 0.014 * (lx - 21) - 0.01 * (ly - 40), 0.5, 1) : null), { rim: 3 });
for (const x of [27, 32, 38, 43]) rect(x, 44, 1, 7, B, { clip: true });
// 手根骨
ell(26, 55, 3.4, 2.4, 0.5, 1.0, { rim: 3 });
ell(34.5, 55.5, 3.8, 2.6, 0.5, 1.0, { rim: 3 });
ell(43, 55, 3.4, 2.4, 0.5, 1.0, { rim: 3 });
rect(23, 42, 2, 2, W);
place(L, 0);
flush(null);

    return present();
  };
})();
return skeletonhand_mono;
},
function(){
const barefootprint_mono = (() => {
  // 裸足の足跡 1bit 12fps 48コマ
  const S = 156, K = 2.38, OX = -3, OY = 3, N = 48;
  // ---- 1bit toolkit (tone buffer + ordered dither + inner rim lines) ----
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  function rnd(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mkLayer() {
    return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function wipe(L) {
    L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  let cur = mkLayer();
  function use(L) { cur = L; }
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0;
  }
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  // fn(lx, ly, px, py) -> tone 0..1 | B | W | null.  o: rim(px), clip, gloss
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OX + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(1, Math.floor(OY + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.3 || lx > x1 + 0.3 || ly < y0 - 0.3 || ly > y1 + 0.3) continue;
        const i = y * S + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    const gl = o.gloss ? 4 : 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = gl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  // sphere-like shaded ellipse: tone lo (shadow) .. hi (light)
  function ell(cx, cy, rx, ry, lo, hi, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (hi === undefined || lo === hi) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(lo, hi, clamp((v + 0.6) / 1.7, 0, 1));
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    shape(x, y, x + w, y + h, c, o);
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, o);
  }
  // rounded rectangle test (design units)
  function inRR(lx, ly, x0, y0, x1, y1, r) {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  }
  // ---- frame composition ----
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  function begin() { T.fill(-1); A.fill(0); }
  // draw layer L with rotation ang about (ox,oy) and offset (tx,ty), design units
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    if (!ang) {
      const ix = Math.round(dx), iy = Math.round(dy);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy;
        if (Y < 0 || Y >= S) continue;
        for (let x = L.x0; x <= L.x1; x++) {
          const i = y * S + x, v = lt[i];
          if (v < 0) continue;
          const X = x + ix;
          if (X < 0 || X >= S) continue;
          const j = Y * S + X;
          T[j] = v; A[j] = la[i];
        }
      }
      return;
    }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        const j = Y * S + X;
        T[j] = v; A[j] = la[i];
      }
    }
  }
  // sh: null or [nx, ny, pos, halfWidth, amount] - glossy pixels get brighter inside the band
  function flush(sh) {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x;
        let v = T[i];
        if (v < 0) { px32[i] = 0; continue; }
        const at = A[i], ink = at & 3;
        if (ink === 1) { px32[i] = BLACK; continue; }
        if (ink === 2) { px32[i] = WHITE; continue; }
        if (sh && (at & 4)) {
          const d = Math.abs(x * sh[0] + y * sh[1] - sh[2]);
          if (d < sh[3]) v += sh[4] * (1 - d / sh[3]);
        }
        px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle in design coords; r = arm length in px
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // transform a design point like place(): rotate by a about (ox,oy), then shift by (tx,ty)
  function tr(x, y, a, ox, oy, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a), dx = x - ox, dy = y - oy;
    return [ox + (tx || 0) + dx * c - dy * s, oy + (ty || 0) + dx * s + dy * c];
  }
  // elliptical ring (outer rx,ry ; thickness t in design units)
  function ring(cx, cy, rx, ry, t, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return typeof c === "function" ? c(nx, ny, x, y) : c;
    }, o);
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // direct device-pixel write into a layer (ink: 0 none, 1 black, 2 white)
  function put(L, x, y, tone, ink) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    L.t[i] = tone; L.a[i] = ink || 0;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // black outline (inside the silhouette) for a whole layer, th px thick
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.8) : [0], lst = [];
    for (let y = Math.max(1, L.y0); y <= Math.min(S - 2, L.y1); y++) {
      for (let x = Math.max(1, L.x0); x <= Math.min(S - 2, L.x1); x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (const i of lst) for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (t[j] >= 0) { t[j] = 0; at[j] = 1; } }
  }


const L = mkLayer();
const lev = (u) => { u = ((u % N) + N) % N; return u < 4 ? 0 : u < 8 ? 1 : u < 22 ? 2 : u < 27 ? 1 : 0; };
const TONES = [[0.74, 0.92], [0.5, 0.72], [0.22, 0.5]];

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
function foot(cx, ty, m, lv) {
  const [lo, hi] = TONES[lv];
  const X = (dx) => cx + m * dx;
  const blobs = [[6.4, 5.4, 3.1, 3.3], [2.0, 3.2, 2.5, 2.8], [-1.6, 4.0, 2.2, 2.5], [-4.8, 5.8, 2.0, 2.3], [-7.4, 8.2, 1.8, 2.0]];
  for (const b of blobs) ell(X(b[0]), ty + b[1], b[2], b[3], lo, hi, { rim: 2 });
  ell(X(0), ty + 14, 7.6, 5.6, lo, hi, { rim: 2 });
  ell(X(-2), ty + 19.5, 4.6, 4.6, lo, hi, { rim: 2 });
  ell(X(-1), ty + 24.5, 5.2, 4.4, lo, hi, { rim: 2 });
}
const l0 = lev(f), r0 = lev(f - 8);
foot(22, 6, 1, l0);
foot(45, 29, -1, r0);
// 砂粒
const gr = (pts, lv) => { if (lv === 2) for (const q of pts) rect(q[0], q[1], 1.4, 1.4, B, { clip: true }); };
gr([[19, 22], [24, 30], [21, 35], [17, 28], [26, 20]], l0);
gr([[40, 46], [46, 52], [43, 56], [48, 44], [39, 38]], r0);
place(L, 0);
flush(null);

    return present();
  };
})();
return barefootprint_mono;
},
function(){
const handprint_mono = (() => {
  // 鮮やかな手形 1bit 12fps 48コマ
  const S = 156, K = 2.15, OX = 6, OY = 5, N = 48;
  // ---- 1bit toolkit (tone buffer + ordered dither + inner rim lines) ----
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  function rnd(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mkLayer() {
    return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function wipe(L) {
    L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  let cur = mkLayer();
  function use(L) { cur = L; }
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0;
  }
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  // fn(lx, ly, px, py) -> tone 0..1 | B | W | null.  o: rim(px), clip, gloss
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OX + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(1, Math.floor(OY + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.3 || lx > x1 + 0.3 || ly < y0 - 0.3 || ly > y1 + 0.3) continue;
        const i = y * S + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    const gl = o.gloss ? 4 : 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = gl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  // sphere-like shaded ellipse: tone lo (shadow) .. hi (light)
  function ell(cx, cy, rx, ry, lo, hi, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (hi === undefined || lo === hi) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(lo, hi, clamp((v + 0.6) / 1.7, 0, 1));
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    shape(x, y, x + w, y + h, c, o);
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, o);
  }
  // rounded rectangle test (design units)
  function inRR(lx, ly, x0, y0, x1, y1, r) {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  }
  // ---- frame composition ----
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  function begin() { T.fill(-1); A.fill(0); }
  // draw layer L with rotation ang about (ox,oy) and offset (tx,ty), design units
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    if (!ang) {
      const ix = Math.round(dx), iy = Math.round(dy);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy;
        if (Y < 0 || Y >= S) continue;
        for (let x = L.x0; x <= L.x1; x++) {
          const i = y * S + x, v = lt[i];
          if (v < 0) continue;
          const X = x + ix;
          if (X < 0 || X >= S) continue;
          const j = Y * S + X;
          T[j] = v; A[j] = la[i];
        }
      }
      return;
    }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        const j = Y * S + X;
        T[j] = v; A[j] = la[i];
      }
    }
  }
  // sh: null or [nx, ny, pos, halfWidth, amount] - glossy pixels get brighter inside the band
  function flush(sh) {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x;
        let v = T[i];
        if (v < 0) { px32[i] = 0; continue; }
        const at = A[i], ink = at & 3;
        if (ink === 1) { px32[i] = BLACK; continue; }
        if (ink === 2) { px32[i] = WHITE; continue; }
        if (sh && (at & 4)) {
          const d = Math.abs(x * sh[0] + y * sh[1] - sh[2]);
          if (d < sh[3]) v += sh[4] * (1 - d / sh[3]);
        }
        px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle in design coords; r = arm length in px
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // transform a design point like place(): rotate by a about (ox,oy), then shift by (tx,ty)
  function tr(x, y, a, ox, oy, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a), dx = x - ox, dy = y - oy;
    return [ox + (tx || 0) + dx * c - dy * s, oy + (ty || 0) + dx * s + dy * c];
  }
  // elliptical ring (outer rx,ry ; thickness t in design units)
  function ring(cx, cy, rx, ry, t, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return typeof c === "function" ? c(nx, ny, x, y) : c;
    }, o);
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // direct device-pixel write into a layer (ink: 0 none, 1 black, 2 white)
  function put(L, x, y, tone, ink) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    L.t[i] = tone; L.a[i] = ink || 0;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // black outline (inside the silhouette) for a whole layer, th px thick
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.8) : [0], lst = [];
    for (let y = Math.max(1, L.y0); y <= Math.min(S - 2, L.y1); y++) {
      for (let x = Math.max(1, L.x0); x <= Math.min(S - 2, L.x1); x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (const i of lst) for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (t[j] >= 0) { t[j] = 0; at[j] = 1; } }
  }


const L = mkLayer();
const bump = (u, w) => { const d = Math.abs(((u + 100.5) % 1) - 0.5); return d < w ? Math.cos(d / w * Math.PI / 2) : 0; };
const dotp = (x, y, r) => {
  const X = Math.round(OX + x * K), Y = Math.round(OY + y * K);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) mark(X + i, Y + j, BLACK);
  if (r >= 2) mark(X - 1, Y - 1, WHITE);
};

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N;
const k = bump(t, 0.2);
const s = 0.93 + 0.1 * k;
const P = (x, y) => [34 + (x - 34) * s, 38 + (y - 38) * s];
const R = (v) => v * s;
const fingers = [[[24, 45], [8, 38], 4.4], [[28, 33], [23, 13], 3.9], [[34, 31], [34, 9], 4.0], [[40, 33], [45, 13], 3.9], [[46, 38], [56, 24], 3.4]];
const pc = P(34, 43);
const tone = (lx, ly) => clamp(0.58 - 0.006 * (ly - 30) + 0.004 * (34 - lx), 0.3, 0.7);
ell(pc[0], pc[1], R(13.5), R(12), 0.45, 0.62);
for (const fg of fingers) {
  const a = P(fg[0][0], fg[0][1]), b = P(fg[1][0], fg[1][1]);
  seg(a[0], a[1], b[0], b[1], R(fg[2]), R(fg[2] * 0.92), (lx, ly) => tone(lx, ly));
}
rimAll(L, 4);
// 指の付け根のしわと艶
const cr = [[27, 38, 31, 41], [35, 36, 35, 40], [42, 38, 38, 41]];
for (const c of cr) { const a = P(c[0], c[1]), b = P(c[2], c[3]); seg(a[0], a[1], b[0], b[1], 0.6, 0.6, B, { clip: true }); }
const h = P(26, 46); ell(h[0], h[1], R(1.6), R(3.4), 0.97, 0.97, { clip: true });
const h2 = P(30, 17); ell(h2[0], h2[1], R(1.1), R(3), 0.97, 0.97, { clip: true });
const h3 = P(34, 15); ell(h3[0], h3[1], R(1.0), R(3), 0.97, 0.97, { clip: true });
place(L, 0);
flush(null);
// しぶき
const sp = [[12, 12, 0], [56, 10, 0.02], [60, 40, 0.04], [8, 58, 0.03], [50, 58, 0.01], [18, 62, 0.05], [62, 54, 0.06]];
for (const q of sp) {
  const kk = bump(t - 0.03 - q[2], 0.24);
  if (kk > 0.25) dotp(q[0], q[1], kk > 0.6 ? 3 : 2);
}

    return present();
  };
})();
return handprint_mono;
},
function(){
const angervein_mono = (() => {
  // ぴくぴく怒りマーク 1bit 12fps 48コマ
  const S = 156, K = 2.47, OX = -5, OY = -7, N = 48;
  // ---- 1bit toolkit (tone buffer + ordered dither + inner rim lines) ----
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  function rnd(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mkLayer() {
    return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function wipe(L) {
    L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  let cur = mkLayer();
  function use(L) { cur = L; }
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0;
  }
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  // fn(lx, ly, px, py) -> tone 0..1 | B | W | null.  o: rim(px), clip, gloss
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OX + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(1, Math.floor(OY + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.3 || lx > x1 + 0.3 || ly < y0 - 0.3 || ly > y1 + 0.3) continue;
        const i = y * S + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    const gl = o.gloss ? 4 : 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = gl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  // sphere-like shaded ellipse: tone lo (shadow) .. hi (light)
  function ell(cx, cy, rx, ry, lo, hi, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (hi === undefined || lo === hi) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(lo, hi, clamp((v + 0.6) / 1.7, 0, 1));
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    shape(x, y, x + w, y + h, c, o);
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, o);
  }
  // rounded rectangle test (design units)
  function inRR(lx, ly, x0, y0, x1, y1, r) {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  }
  // ---- frame composition ----
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  function begin() { T.fill(-1); A.fill(0); }
  // draw layer L with rotation ang about (ox,oy) and offset (tx,ty), design units
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    if (!ang) {
      const ix = Math.round(dx), iy = Math.round(dy);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy;
        if (Y < 0 || Y >= S) continue;
        for (let x = L.x0; x <= L.x1; x++) {
          const i = y * S + x, v = lt[i];
          if (v < 0) continue;
          const X = x + ix;
          if (X < 0 || X >= S) continue;
          const j = Y * S + X;
          T[j] = v; A[j] = la[i];
        }
      }
      return;
    }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        const j = Y * S + X;
        T[j] = v; A[j] = la[i];
      }
    }
  }
  // sh: null or [nx, ny, pos, halfWidth, amount] - glossy pixels get brighter inside the band
  function flush(sh) {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x;
        let v = T[i];
        if (v < 0) { px32[i] = 0; continue; }
        const at = A[i], ink = at & 3;
        if (ink === 1) { px32[i] = BLACK; continue; }
        if (ink === 2) { px32[i] = WHITE; continue; }
        if (sh && (at & 4)) {
          const d = Math.abs(x * sh[0] + y * sh[1] - sh[2]);
          if (d < sh[3]) v += sh[4] * (1 - d / sh[3]);
        }
        px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle in design coords; r = arm length in px
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // transform a design point like place(): rotate by a about (ox,oy), then shift by (tx,ty)
  function tr(x, y, a, ox, oy, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a), dx = x - ox, dy = y - oy;
    return [ox + (tx || 0) + dx * c - dy * s, oy + (ty || 0) + dx * s + dy * c];
  }
  // elliptical ring (outer rx,ry ; thickness t in design units)
  function ring(cx, cy, rx, ry, t, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return typeof c === "function" ? c(nx, ny, x, y) : c;
    }, o);
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // direct device-pixel write into a layer (ink: 0 none, 1 black, 2 white)
  function put(L, x, y, tone, ink) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    L.t[i] = tone; L.a[i] = ink || 0;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // black outline (inside the silhouette) for a whole layer, th px thick
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.8) : [0], lst = [];
    for (let y = Math.max(1, L.y0); y <= Math.min(S - 2, L.y1); y++) {
      for (let x = Math.max(1, L.x0); x <= Math.min(S - 2, L.x1); x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (const i of lst) for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (t[j] >= 0) { t[j] = 0; at[j] = 1; } }
  }


const L = mkLayer();

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N;
const bump = (u, w) => { const d = Math.abs(((u + 100.5) % 1) - 0.5); return d < w ? Math.pow(Math.cos(d / w * Math.PI / 2), 1.5) : 0; };
const k = Math.max(bump(t - 0.16, 0.12), bump(t - 0.42, 0.12));
const s = 1 + 0.14 * k;
const cx = 34 + (k > 0.3 ? (f % 2 ? 1 : -1) : 0), cy = 34;
const R = 24 * s, T = 11.5 * s;
const psi0 = 0.3, span = Math.PI / 2 - 2 * psi0;
shape(cx - R - 2, cy - R - 2, cx + R + 2, cy + R + 2, (lx, ly) => {
  const dx = lx - cx, dy = ly - cy, r = Math.sqrt(dx * dx + dy * dy);
  if (r > R) return null;
  let a = Math.atan2(dy, dx); a = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
  const u = (a - psi0) / span;
  if (u < 0 || u > 1) return null;
  const th = T * Math.pow(Math.sin(u * Math.PI), 0.3);
  if (r < R - th) return null;
  const q = (r - (R - th)) / th;
  return r < R - T * 0.5 ? 0.78 - 0.1 * q : 0.2 + 0.12 * q;
}, { rim: 4 });
// 内側の艶
shape(cx - R, cy - R, cx + R, cy + R, (lx, ly) => {
  const dx = lx - cx, dy = ly - cy, r = Math.sqrt(dx * dx + dy * dy);
  let a = Math.atan2(dy, dx); a = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
  const u = (a - psi0) / span;
  return (r < R - T * 0.9 && r > R - T * 1.3 && u > 0.2 && u < 0.8 && ((u * 20) | 0) % 2 === 0) ? 0.95 : null;
}, { clip: true });
place(L, 0);
flush(null);

    return present();
  };
})();
return angervein_mono;
}
]);
