window.pixelBatch("3211-mono",[
function(){
const callmehand_mono = (() => {
  // シャカサインの手 1bit 12fps 48コマ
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
      xf(0.17 * Math.sin(ph * 2), 34, 62, 0, -1);
      ell(34, 58, 11, 6, SK);
      seg(24, 49, 14, 37, 6, 4.8, "A");
      seg(24, 49, 14, 37, 5.2, 4, SK);
      rect(13, 42, 5, 1, "A");
      seg(45, 45, 55, 31, 5.2, 4.2, "A");
      seg(45, 45, 55, 31, 4.4, 3.4, SK);
      rect(49, 38, 5, 1, "A"); rect(50, 39, 3, 1, "b");
      ell(34, 46, 17.5, 14, SK);
      const xs = [27, 34, 41], tops = [27, 23, 26];
      for (let i = 0; i < 3; i++) {
        seg(xs[i], tops[i] + 5, xs[i], 46, 5.2, 5.2, "A");
        seg(xs[i], tops[i] + 5, xs[i], 46, 4.5, 4.5, SK);
        rect(xs[i] - 3, 36, 6, 1, "A"); rect(xs[i] - 2, 37, 4, 1, "b");
        rect(xs[i] - 2, tops[i] + 2, 2, 1, "f");
      }
      rect(24, 52, 16, 1, "a");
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
return callmehand_mono;
},
function(){
const highfive_mono = (() => {
  // ハイタッチの両手 1bit 12fps 48コマ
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
      const b = Math.pow(0.5 - 0.5 * Math.cos(ph), 1.4);
      const hand = (cx, dir, ramp) => {
        xf(-dir * 0.15, cx, 58, dir * 1.5 * (1 - b), 0);
        ell(cx, 56, 7.5, 5, ramp);
        ell(cx, 45, 11.5, 12, ramp);
        const fx = [-8.2, -2.8, 2.8, 8.2], fl = [15, 20, 19, 14], bs = [38, 35, 35, 38];
        for (let i = 0; i < 4; i++) {
          const x = cx + fx[i], tip = bs[i] - fl[i];
          seg(x, bs[i], x, tip + 3.4, 3.9, 3.4, "A");
          seg(x, bs[i], x, tip + 3.4, 3.2, 2.7, ramp);
          rect(Math.round(x) - 2, Math.round(bs[i] - fl[i] * 0.45), 4, 1, "A");
          px(x - 1, tip + 2, "f");
        }
        seg(cx + dir * 9, 49, cx + dir * 14.5, 38, 4.6, 3.8, "A");
        seg(cx + dir * 9, 49, cx + dir * 14.5, 38, 3.8, 3, ramp);
        rect(cx - 6, 53, 10, 1, "a");
      };
      hand(21, -1, SK);
      xf(0, 0, 0, 0, 0);
      hand(47, 1, "bcdeef");
      xf(0, 0, 0, 0, 0);
      if (f >= 21 && f <= 30) {
        const r = [1, 2, 3, 3, 3, 2, 2, 1, 1, 1][f - 21];
        const d = f - 21;
        sparkle(34, 5, r, "X", "v");
        glint(24 - d, 8 + d, "X"); glint(44 + d, 8 + d, "X"); glint(27 - d, 4 + d, "u"); glint(41 + d, 4 + d, "u");
      }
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
return highfive_mono;
},
function(){
const muscleflex_mono = (() => {
  // 力こぶの腕 1bit 12fps 48コマ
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
      const fl = 0.5 - 0.5 * Math.cos(ph);
      xf(0, 0, 0, 0, 0);
      // 上腕
      seg(55, 48, 22, 47, 8, 9.2, "A");
      seg(55, 48, 22, 47, 7.2, 8.4, SK);
      // 力こぶ
      const bx = 43, by = 40 - 1.6 * fl, rx = 12.5 + 2 * fl, ry = 9 + 3 * fl;
            ell(bx, by, rx, ry, SK);
      seg(bx - rx * 0.78, by + ry * 0.2, bx - rx * 0.52, by + ry * 0.78, 0.8, 0.8, 0);
      ell(bx - 6, by + ry * 0.5, 5, 2, "a", "bcde");
      // 前腕
      seg(19, 47, 19, 28, 8.8, 7, "A");
      seg(19, 47, 19, 28, 8, 6.2, SK);
      rect(11, 40, 4, 1, "A");
      ell(16, 48, 7, 7, "bcdd", "bcdef");
      // こぶし
      const fy = 20 + fl;
      ell(20, fy, 10.4 - 0.7 * fl, 9.9 - 0.7 * fl, "A");
      ell(20, fy, 9.6 - 0.7 * fl, 9.1 - 0.7 * fl, SK);
      for (let i = 0; i < 3; i++) {
        const x = 14.5 + i * 5.5;
        seg(x, fy - 4, x, fy + 3, 2.8, 2.8, "A");
        seg(x, fy - 4, x, fy + 3, 2.2, 2.2, SK);
      }
      rect(13, fy + 5, 14, 1, "a");
      // 力こぶのハイライト
      ell(bx - 3, by - ry * 0.62, 4.2 + fl, 1.7, "f");
      px(bx - 6, by - ry * 0.3, "e");
      if (fl > 0.8) sparkle(bx + 4, by - ry - 3, 2, "W", "W");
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
return muscleflex_mono;
},
function(){
const blueeye_mono = (() => {
  // きらめく青い目 1bit 12fps 48コマ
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
      const lid = f >= 20 && f <= 27 ? [0.2, 0.55, 0.9, 1, 0.9, 0.55, 0.2, 0][f - 20] : 0;
      xf(0, 0, 0, 0, 0);
      const cx = 34, cy = 36, A = 24, B = 17;
      const ox = Math.round(1.6 * Math.sin(ph)), oy = 1;
      eye(cx, cy, A, B, lid, "OHIJL", 13, 5.6, ox, oy, "cd");
      lashes(cx, cy, A, B, [-0.97, -0.82, -0.62, -0.4, -0.15, 0.1, 0.35, 0.6, 0.82], 0.7, 5);
      seg(cx - A, cy + 1, cx - A - 2, cy + 4, 1.2, 0.6, "K");
      if (lid < 0.5) {
        ell(cx + ox - 5, cy + oy - 5, 3.6, 3.2, "W", "OHIJL");
        ell(cx + ox + 5.5, cy + oy + 4.5, 1.7, 1.5, "W", "OHIJL");
        ell(cx + ox + 1, cy + oy + 8, 4, 1, "M", "OHIJL");
      }
      const k = (f + 24) % 48;
      if (k >= 12 && k < 22) {
        const r = [1, 2, 3, 3, 2, 2, 1, 1, 1, 1][k - 12];
        sparkle(cx + ox - 11, cy - 11, r, "W", "W");
      }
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
return blueeye_mono;
},
function(){
const winkeye_mono = (() => {
  // ウィンクする両目 1bit 12fps 48コマ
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
      const lidR = f >= 14 && f <= 27 ? [1, 0.7, 0.35, 0.05, 0, 0, 0, 0, 0, 0, 0.05, 0.35, 0.7, 1][f - 14] : 1;
      xf(0, 0, 0, 0, 0);
      const cy = 35, A = 12, B = 15;
      const ox = Math.round(Math.sin(ph)), oy = 1;
      const ts = [-0.95, -0.7, -0.45, -0.1, 0.3, 0.7];
      eye(20, cy, A, B, 0, "12345", 9.5, 4.6, ox, oy, "cd");
      lashes(20, cy, A, B, ts, 0.6, 4);
      ell(20 + ox - 4, cy + oy - 4.5, 2.8, 2.8, "W", "12345");
      ell(20 + ox + 4, cy + oy + 3.5, 1.3, 1.3, "W", "12345");
      if (lidR > 0.96) {
        for (let i = 0; i <= 24; i++) {
          const dx = (i - 12) / 12;
          const x = 36 + i, y = cy + 4 - 8 * (1 - dx * dx);
          seg(x, y, x, y, 1.5, 1.5, "K");
        }
        seg(36, cy + 4, 34, cy + 1, 1, 0.6, "K");
        seg(60, cy + 4, 62, cy + 1, 1, 0.6, "K");
        seg(40, cy - 2, 38, cy - 6, 1.1, 0.6, "K");
        seg(48, cy - 4, 48, cy - 8, 1.1, 0.6, "K");
        seg(56, cy - 2, 58, cy - 6, 1.1, 0.6, "K");
      } else {
        eye(48, cy, A, B, lidR, "12345", 9.5, 4.6, -ox, oy, "cd");
        lashes(48, cy, A, B, ts, 0.6, 4);
        if (lidR < 0.5) {
          ell(48 - ox - 4, cy + oy - 4.5, 2.8, 2.8, "W", "12345");
          ell(48 - ox + 4, cy + oy + 3.5, 1.3, 1.3, "W", "12345");
        }
      }
      if (f >= 30 && f <= 40) {
        const r = [1, 2, 3, 3, 2, 2, 1, 1, 1, 1, 1][f - 30];
        sparkle(25, 15, r, "W", "W");
      }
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
return winkeye_mono;
},
function(){
const starryeyes_mono = (() => {
  // 星が輝く両目 1bit 12fps 48コマ
  const S = 156, N = 48;
  const K = 2.1, CX = 34, CY = 34, OUT = 2;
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
      const pul = 0.5 - 0.5 * Math.cos(ph * 2);
      xf(0, 0, 0, 0, 0);
      const cy = 36, A = 12, B = 15;
      for (const cx of [20, 48]) {
        eye(cx, cy, A, B, 0, [0.2, 0.32, 0.46, 0.62], 11, 0, 0, 1, "cd");
        const R = 7.2 + 2.8 * pul, r = R * 0.34, c = cx, d = cy + 1;
        const pts = [];
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r : R;
          pts.push([c + Math.cos(a) * rr, d + Math.sin(a) * rr]);
        }
        poly(pts, (lx, ly) => {
          const q = Math.sqrt((lx - c) * (lx - c) + (ly - d) * (ly - d)) / R;
          return q < 0.28 ? "W" : q < 0.6 ? "X" : "u";
        });
        ell(cx - 6, cy - 5, 2.5, 2.3, "W", "NOPQ");
        ell(cx + 6, cy + 5.5, 1.3, 1.2, "R", "NOPQ");
        ell(cx, cy + 9, 5, 1, "R", "NOPQ");
      }
      lashes(20, cy, A, B, [-0.95, -0.7, -0.45, -0.1, 0.3, 0.7], 0.6, 4);
      lashes(48, cy, A, B, [-0.7, -0.3, 0.1, 0.45, 0.7, 0.95], 0.6, 4);
      const k = f % 24;
      if (k >= 4 && k < 12) {
        const r = [1, 2, 2, 3, 3, 2, 1, 1][k - 4];
        sparkle(f < 24 ? 11 : 57, 15, r, "W", "W");
      }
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
return starryeyes_mono;
},
function(){
const tongueout_mono = (() => {
  // あっかんべーの舌 1bit 12fps 48コマ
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
      const ext = f < 18 ? 1 : f < 26 ? 1 - (f - 18) / 8 * 0.95 : f < 32 ? 0.05 + (f - 26) / 6 * 0.95 : 1;
      const sway = f < 18 || f >= 32 ? Math.round(1.6 * Math.sin(ph * 3)) : 0;
      xf(0, 0, 0, 0, 0);
      const cx = 34, cy = 27;
      // 唇
      ell(cx, cy, 25, 17, "mnnoop");
      // 口の中
      ell(cx, cy + 1, 20, 12.5, "mmmn");
      // 上の歯
      shape(cx - 20, cy - 12, cx + 20, cy - 3, (lx, ly) => {
        const nx = (lx - cx) / 20, ny = (ly - cy - 1) / 12.5;
        if (nx * nx + ny * ny >= 1 || ly > cy - 4.5) return null;
        const sep = Math.floor(lx - cx + 20.5) % 7 === 0;
        return sep || ly > cy - 5.8 ? 0 : 1;
      }, "mn");
      // 唇のつや
      ell(cx - 11, cy - 13, 5, 1.3, "r", "opq");
      ell(cx + 9, cy + 14, 8, 1, "p", "nop");
      // 舌
      const tip = Math.round(32 + 26 * ext);
      const w = 9.6;
      const tongue = (g) => {
        shape(cx - 13 + sway, cy + 2, cx + 13 + sway, 62, (lx, ly) => {
          if (ly > tip + g) return null;
          const u = (ly - (cy + 2)) / Math.max(1, tip - cy - 2);
          const bx = cx + sway * Math.pow(Math.max(0, u), 1.5);
          const dx = lx - bx;
          const cap = Math.max(0, (ly - (tip - w)) / w);
          const hw = w * Math.sqrt(Math.max(0, 1 - cap * cap)) * 1.02 + g;
          if (Math.abs(dx) > hw) return null;
          if (g) return 0;
          if (Math.abs(dx) < 0.7 && ly > cy + 6 && ly < tip - 3) return 0;
          const nx = dx / Math.max(hw, 1), v = -0.5 * nx + 0.7 * Math.sqrt(1 - nx * nx) + 0.12 * (1 - u) - 0.2 * Math.max(0, u - 0.8);
          return col([0.38, 0.52, 0.68, 0.86], v);
        });
      };
      tongue(1);
      tongue(0);
      // 舌の艶
      if (ext > 0.5) ell(cx - 4 + sway, tip - 8, 1.6, 2.6, "W", true);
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
return tongueout_mono;
},
function(){
const curlymustache_mono = (() => {
  // 立派なカイゼルひげ 1bit 12fps 48コマ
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
      const HAIR = [0.14, 0.25, 0.38, 0.55, 0.75];
      const tw = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);
      xf(0, 0, 0, 0, 0);
      const P = [[0, 38, 8.2], [8, 40.5, 8], [16, 42, 6.8], [22.5, 40, 5.4], [26.5, 35, 4.4], [28, 29, 3.8], [25.5, 23.5, 3.2], [21.5, 22, 2.6], [19.5, 25.5, 1.9]];
      const pts = (dir) => P.map((p, i) => [34 + dir * (p[0] - (i >= 4 ? tw * (i - 3) * 0.3 : 0)) * 0.9, p[1] - (i >= 3 ? tw * (i - 2) * 0.6 : 0), p[2]]);
      for (const dir of [-1, 1]) {
        const q = pts(dir);
        for (let i = 0; i < q.length - 1; i++) seg(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], q[i][2], q[i + 1][2], HAIR);
      }
      ell(34, 36, 8, 6.5, HAIR);
      for (const dir of [-1, 1]) {
        const q = pts(dir);
        for (let i = 0; i < q.length - 1; i++) {
          const a = q[i], b = q[i + 1];
          seg(a[0], a[1] - a[2] * 0.5, b[0], b[1] - b[2] * 0.5, 0.9, 0.7, 0.96);
          seg(a[0] + dir * 1, a[1] - a[2] * 0.1, b[0] + dir * 1, b[1] - b[2] * 0.1, 0.9, 0.7, 0.6);
          seg(a[0], a[1] + a[2] * 0.4, b[0], b[1] + b[2] * 0.4, 0.9, 0.7, 0);
        }
      }
      px(34, 44, 0); px(34, 45, 0);
      px(30, 33, 1); px(31, 32, 1); px(38, 33, 1); px(37, 32, 1);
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
return curlymustache_mono;
},
function(){
const longbeard_mono = (() => {
  // ふさふさの白ひげ 1bit 12fps 48コマ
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
      xf(0, 0, 0, 0, 0);
      const xs = [-19, -10.5, 0, 10.5, 19], ys = [46, 57, 62, 57, 46], r0 = [6.5, 7.5, 8.5, 7.5, 6.5], amp = [2.2, 3.2, 4, 3.2, 2.2];
      ell(34, 17, 24, 11, "TUUVV");
      const order = [0, 4, 1, 3, 2];
      for (const i of order) {
        const x0 = 34 + xs[i], sw = amp[i] * Math.sin(ph - 0.9 * i);
        const x1 = x0 + sw + (i - 2) * 1.2, x2 = x0 + sw * 1.8;
        const m = (y0, y1) => (y0 + y1) / 2;
        seg(x0, 20, x1, m(20, ys[i]), r0[i], r0[i] * 0.8, "TUVWW");
        seg(x1, m(20, ys[i]), x2, ys[i], r0[i] * 0.8, 1.3, "TUVWW");
        // 毛筋
        for (const k of [-0.5, 0, 0.5]) {
          seg(x0 + k * r0[i] * 0.9, 21, x1 + k * r0[i] * 0.6, m(20, ys[i]), 0.5, 0.5, k < 0 ? 1 : 0.3);
          seg(x1 + k * r0[i] * 0.6, m(20, ys[i]), x2 + k * 0.5, ys[i] - 3, 0.5, 0.4, k < 0 ? 1 : 0.12);
        }
      }
      ell(22, 13, 5, 1.6, "W", "TUUVV");
      ell(46, 15, 4, 1.4, "V", "TUUVV");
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
return longbeard_mono;
},
function(){
const catmouth_mono = (() => {
  // にっこり猫口 1bit 12fps 48コマ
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
      const s = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.8);
      xf(0, 0, 0, 0, 0);
      const bowl = (x0, x1) => {
        const q = [];
        for (let i = 0; i <= 20; i++) {
          const th = Math.PI * i / 20, sn = Math.sin(th);
          q.push([x0 + (x1 - x0) * (1 - Math.cos(th)) / 2, 29 + (14 + 3 * s) * sn - 5 * s * (1 - sn)]);
        }
        return q;
      };
      if (s > 0.35) {
        const ty = 44 + 3 * s;
        poly([[14.5, ty - 3], [21.5, ty - 3], [18, ty + 4 + 2 * s]], "W");
        px(16, ty - 1, "V"); px(18, ty + 3, "U");
      }
      const L = bowl(9, 34), R = bowl(34, 59);
      for (const q of [L, R]) {
        for (let i = 0; i < q.length - 1; i++) seg(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], 2.7, 2.7, [0.3, 0.46, 0.66, 0.88]);
      }
      seg(34, 22, 34, 29.5, 2.2, 2.4, [0.3, 0.46, 0.66, 0.88]);
      for (const q of [L, R]) {
        for (let i = 6; i < 12; i++) px(Math.round(q[i][0]) - 1, Math.round(q[i][1]) - 1, "9");
      }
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
return catmouth_mono;
}
]);
