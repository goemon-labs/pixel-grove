window.pixelBatch("3201-mono",[
function(){
const clenchedfist_mono = (() => {
  // 握りこぶし 1bit 12fps 48コマ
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
      const sq = 0.5 - 0.5 * Math.cos(ph);
      xf(0.05 * Math.sin(ph * 2) * (0.4 + sq), 18, 58, 0, 0);
      const dy = Math.round(sq * 2);
      ell(34, 37 + dy, 20.5, 23, SK);
      // 4本の指（上から見た握り）
      const cxs = [18.8, 28.4, 38, 47.6], tops = [15, 12, 13, 18], bots = [41, 42, 42, 40];
      for (let i = 0; i < 4; i++) {
        const t = tops[i] + dy, cx = cxs[i];
        seg(cx, t + 5, cx, bots[i] + dy, 5.4, 5.4, "A");
        seg(cx, t + 5, cx, bots[i] + dy, 4.7, 4.7, SK);
        // 関節のしわ
        rect(Math.round(cx) - 3, 27 + dy + (i === 3 ? 2 : 0), 6, 1, "A");
        rect(Math.round(cx) - 2, 28 + dy + (i === 3 ? 2 : 0), 4, 1, "b");
        // 指先の爪の跡
        rect(Math.round(cx) - 2, bots[i] - 3 + dy, 5, 1, "a");
      }
      // 親指
      seg(14, 52 + dy, 44, 45 + dy, 7, 5.6, "A");
      seg(14, 52 + dy, 44, 45 + dy, 6.2, 4.8, SK);
      rect(37, 41 + dy, 7, 1, "A");
      ell(41, 44 + dy, 2.5, 1.6, "ef");
      rect(22, 49 + dy, 10, 1, "b");
      // 手のひら側の影と艶
      ell(24, 20 + dy, 2, 1.2, "f");
      ell(34, 17 + dy, 2, 1.2, "f");
      rect(46, 52 + dy, 4, 1, "a");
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
return clenchedfist_mono;
},
function(){
const okhand_mono = (() => {
  // OKサインの手 1bit 12fps 48コマ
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
      const R = 8.4 - 1.1 * (0.5 - 0.5 * Math.cos(ph));
      xf(0, 0, 0, 0, 0);
      ell(37, 49, 20, 13, SK);
      // 立てた三本指
      const tips = [[35, 8, 4.6], [45, 12, 4.3], [54, 21, 3.8]], bases = [[34, 40], [42, 42], [50, 44]];
      for (let i = 0; i < 3; i++) {
        const sw = Math.round(1.6 * Math.sin(ph + i * 0.9));
        const tx = tips[i][0] + sw;
        seg(bases[i][0], bases[i][1], tx, tips[i][1] + 5, tips[i][2] + 1, tips[i][2] + 1, "A");
        seg(bases[i][0], bases[i][1], tx, tips[i][1] + 5, tips[i][2], tips[i][2], SK);
        const m = (a, b) => Math.round(a + (b - a) * 0.5);
        rect(m(bases[i][0], tx) - 2, m(bases[i][1], tips[i][1] + 5), 5, 1, "A");
        rect(m(bases[i][0], tx) - 1, m(bases[i][1], tips[i][1] + 5) + 1, 3, 1, "b");
      }
      // 輪（親指と人差し指）
      const cx = 19, cy = 33, tube = 4.1;
      shape(cx - 16, cy - 16, cx + 16, cy + 16, (lx, ly) => {
        const dx = lx - cx, dy = ly - cy, d = Math.sqrt(dx * dx + dy * dy);
        const e = (d - R) / tube;
        if (Math.abs(e) > 1) return null;
        const ux = dx / (d || 1), uy = dy / (d || 1);
        const nx = ux * e, ny = uy * e;
        if (Math.abs(e) > 0.82) return 0;
        return col(SK, shadeV(nx, ny, e * e));
      });
      // 指先が触れる合わせ目
      rect(Math.round(cx + R * 0.7) - 1, Math.round(cy + R * 0.7) + 1, 3, 1, "A");
      ell(37, 52, 6, 3, "cdd", "bcdef");
      rect(26, 46, 12, 1, "b", "abcdef");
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
return okhand_mono;
},
function(){
const rocksign_mono = (() => {
  // ロックサインの手 1bit 12fps 48コマ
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
      xf(0.15 * Math.sin(ph * 2), 34, 62, 0, 0);
      // 手首と手のひら
      ell(34, 57, 11.5, 8, SK);
      ell(34, 44, 19, 16, SK);
      // 立てた指（人差し指・小指）
      seg(25, 37, 20, 15, 5.8, 4.8, "A");
      seg(25, 37, 20, 15, 5, 4, SK);
      rect(20, 27, 5, 1, "A"); rect(21, 28, 3, 1, "b");
      rect(19, 19, 4, 1, "A"); rect(20, 20, 2, 1, "b");
      seg(44, 38, 51, 17, 5, 4.2, "A");
      seg(44, 38, 51, 17, 4.2, 3.4, SK);
      rect(46, 28, 4, 1, "A"); rect(47, 29, 2, 1, "b");
      // 折った中指・薬指
      seg(31, 41, 31, 29, 5.6, 5.6, "A");
      seg(31, 41, 31, 29, 4.8, 4.8, SK);
      seg(39, 42, 39, 31, 5.2, 5.2, "A");
      seg(39, 42, 39, 31, 4.4, 4.4, SK);
      rect(28, 36, 6, 1, "A"); rect(36, 37, 6, 1, "A");
      rect(29, 37, 4, 1, "b"); rect(37, 38, 4, 1, "b");
      // 親指で押さえる
      seg(14, 52, 38, 43, 6.2, 4.8, "A");
      seg(14, 52, 38, 43, 5.4, 4, SK);
      ell(37, 44, 2.4, 1.6, "ef");
      rect(34, 41, 6, 1, "A");
      rect(18, 49, 9, 1, "b");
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
return rocksign_mono;
},
function(){
const prayhands_mono = (() => {
  // 祈りの合わせ手 1bit 12fps 48コマ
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
      const dy = Math.round(1.5 * Math.sin(ph));
      xf(0.05, 38, 58, 0, dy - 3);
      const fing = (cxs, tips, r, ramp, base, line) => {
        for (let i = 0; i < 4; i++) {
          seg(cxs[i], tips[i] + r, cxs[i] - 0.4, base, r + 0.9, r + 0.9, line);
          seg(cxs[i], tips[i] + r, cxs[i] - 0.4, base, r, r, ramp);
          // 関節のしわ
          const y = Math.round(tips[i] + 16);
          rect(Math.round(cxs[i]) - 2, y, 4, 1, "A");
        }
      };
      // 奥の手
      ell(30, 50, 11.5, 12, "abbccd");
      fing([20, 26, 32, 38], [21, 15, 13, 17], 3.5, "abbcd", 44, "A");
      // 手前の手
      ell(42, 50, 11.5, 12, SK);
      fing([31.5, 37.5, 43.5, 49.5], [20, 13, 12, 16], 3.6, "bcdeef", 44, "A");
      // 手前の親指
      seg(34, 54, 41, 38, 3.8, 3.3, "A");
      seg(34, 54, 41, 38, 3.1, 2.6, SK);
      rect(39, 44, 4, 1, "A");
      // 手首
      ell(30, 61, 8, 3.5, "abbc");
      ell(42, 61, 8, 3.5, "bcde");
      if (f >= 22 && f <= 33) {
        const r = [1, 2, 3, 3, 2, 2, 3, 3, 2, 2, 1, 1][f - 22];
        sparkle(41, 6, Math.min(r, 2), "W", "v");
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
return prayhands_mono;
},
function(){
const fingerheart_mono = (() => {
  // 指ハート 1bit 12fps 48コマ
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
      const rub = Math.sin(ph * 2);
      const pop = Math.max(0, Math.sin(ph));
      xf(0, 0, 0, 0, 0);
      // 握った手
      ell(34, 51, 19.5, 11, SK);
      for (let i = 0; i < 3; i++) {
        seg(19 + i * 9.5, 52, 19 + i * 9.5, 44, 4.4, 4.4, "A");
        seg(19 + i * 9.5, 52, 19 + i * 9.5, 44, 3.7, 3.7, SK);
      }
      rect(18, 57, 33, 1, "a");
      // 人差し指（右から左上へ）
      const tx1 = 27 + Math.round(1.5 * rub), tx2 = 40 - Math.round(1.5 * rub);
      seg(45, 46, tx1, 31, 5.4, 4.2, "A");
      seg(45, 46, tx1, 31, 4.6, 3.4, SK);
      // 親指（左から右上へ）
      seg(21, 50, tx2, 31, 6, 4.4, "A");
      seg(21, 50, tx2, 31, 5.2, 3.6, SK);
      rect(35, 36, 5, 1, "A");
      ell(tx2, 33, 2, 1.4, "ef");
      ell(tx1 - 1, 33, 1.7, 1.2, "ef");
      // 赤いハート
      const s = 8.4 + pop * 1.8;
      const hy = 19 - pop * 2.5 + 3 * (1 - pop);
      heart(33.5, hy, s, [0.08, 0.16, 0.28, 0.42, 0.6]);
      ell(29.6, hy - 2.6, 1.7, 2.8, "W", true);
      px(32, hy - 5.5, "W");
      if (pop > 0.45) sparkle(25, 9, pop > 0.8 ? 2 : 1);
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
return fingerheart_mono;
},
function(){
const pinkypromise_mono = (() => {
  // 指切りげんまん 1bit 12fps 48コマ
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
      const dy = Math.round(2 * Math.sin(ph * 2));
      xf(0.03 * Math.sin(ph * 2), 34, 46, 0, dy - 1);
      const fist = (cx, py, dir) => {
        ell(cx, py - 9.5, 10.5, 14.5, SK);
        for (let i = 1; i <= 3; i++) {
          const y = py - 6.5 * i;
          seg(cx - dir * 2, y, cx + dir * 6, y, 3.4, 3.4, 'A');
          seg(cx - dir * 2, y, cx + dir * 6, y, 2.7, 2.7, SK);
          rect(cx - dir * 4 - 1, y - 1, 2, 1, 'f');
        }
        rect(cx - 5, py + 4, 11, 1, 'a');
      };
      const thumb = (x, y0, y1, tilt) => {
        seg(x, y0, x + tilt, y1, 4.8, 4.2, 'A');
        seg(x, y0, x + tilt, y1, 4, 3.4, SK);
        rect(x + tilt - 2, Math.round((y0 + y1) / 2) + 1, 5, 1, 'A');
      };
      fist(52, 54, -1);
      thumb(52, 34, 20, 1);
      fist(15, 47, 1);
      thumb(15, 27, 14, -1);
      seg(48, 54, 30, 54, 3.6, 3.6, 'A'); seg(48, 54, 30, 54, 2.9, 2.9, 'bcdef');
      seg(22, 47, 38, 47, 3.6, 3.6, 'A'); seg(22, 47, 38, 47, 2.9, 2.9, 'cdeff');
      seg(38, 47, 38, 56, 3.6, 3.6, 'A'); seg(38, 47, 38, 56, 2.9, 2.9, 'cdeff');
      seg(30, 54, 30, 44, 3.6, 3.6, 'A'); seg(30, 54, 30, 44, 2.9, 2.9, 'bcdef');
      rect(37, 51, 3, 1, 'a');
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
return pinkypromise_mono;
},
function(){
const fingersnap_mono = (() => {
  // 指パッチン 1bit 12fps 48コマ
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
      const a = f < 16 ? 0 : f < 19 ? (f - 16) / 3 : f < 28 ? 1 - (f - 19) / 9 : 0;
      const shake = f < 16 ? Math.round(0.7 * Math.sin(ph * 4)) : 0;
      xf(0, 0, 0, 0, 0);
      ell(34, 51, 21, 12, SK);
      // 折りたたんだ三本指
      const cs = [[52, 48, 3.6], [45.5, 46, 3.9], [38.5, 44.5, 4.2]];
      for (const c of cs) {
        seg(c[0], c[1] - 1, c[0] + 1, 55, c[2] + 0.8, c[2] + 0.8, "A");
        seg(c[0], c[1] - 1, c[0] + 1, 55, c[2], c[2], SK);
        rect(Math.round(c[0]) - 2, c[1] + 3, 5, 1, "A");
        px(c[0] - 1, c[1] - 2, "f");
      }
      // 中指（上でつまみ → 下へ打ち下ろし）
      const mx = 33 + 7 * a, my = 22 + 22 * a;
      seg(34, 46, mx, my + 5, 5.2, 4.4, "A");
      seg(34, 46, mx, my + 5, 4.4, 3.6, SK);
      ell(mx, my + 5, 3.4, 3.2, "cdef");
      rect(33, Math.round(36 - 2 * a), 4, 1, "A");
      // 親指
      seg(19, 54, 27 + shake, 26, 6, 4.2, "A");
      seg(19, 54, 27 + shake, 26, 5.2, 3.4, SK);
      ell(26 + shake, 28, 2.6, 2.2, "ef");
      rect(21, 41, 5, 1, "A");
      rect(18, 58, 18, 1, "a");
      // 火花
      if (f >= 18 && f <= 30) {
        const d = (f - 18) * 0.55;
        const pts = [[-1.1, -1.5], [0.2, -1.8], [1.4, -1.4], [-1.7, -0.5], [1.8, -0.4]];
        for (let i = 0; i < pts.length; i++) {
          const x = Math.round(31 + pts[i][0] * d * 1.4), y = Math.round(23 + pts[i][1] * d * 1.4);
          if (d > 1.4) glint(x, y, d < 4);
        }
        if (f <= 23) sparkle(31, 23, 2, "W", "X");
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
return fingersnap_mono;
},
function(){
const fistbump_mono = (() => {
  // グータッチの拳 1bit 12fps 48コマ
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
      const o = 3.6 * Math.pow(0.5 - 0.5 * Math.cos(ph), 0.8);
      const fist = (cx, dir, ramp, line, hi) => {
        ell(cx, 41, 11.5, 16, ramp);
        for (let i = 0; i < 4; i++) {
          const y = 32 + 6.2 * i;
          seg(cx - dir * 1, y, cx + dir * 9, y, 3.5, 3.5, line);
          seg(cx - dir * 1, y, cx + dir * 9, y, 2.8, 2.8, ramp);
          px(cx + dir * 7, y - 1, hi);
          px(cx + dir * 6, y - 1, hi);
        }
        // 親指
        seg(cx - dir * 7, 24, cx + dir * 5, 23, 4.2, 3.6, line);
        seg(cx - dir * 7, 24, cx + dir * 5, 23, 3.4, 2.8, ramp);
      };
      xf(0, 0, 0, o, 0);
      fist(20, 1, SK, "A", "f");
      xf(0, 0, 0, -o, 0);
      fist(48, -1, DK, "B", "l");
      xf(0, 0, 0, 0, 0);
      if (f >= 21 && f <= 28) {
        const L = [3, 4, 5, 6, 6, 5, 4, 3][f - 21];
        const cx = 34, cy = 37;
        const dirs = [[0, -1], [0, 1], [0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]];
        for (const d of dirs) {
          const r0 = 14, r1 = 14 + L * 1.2;
          seg(cx + d[0] * r0, cy + d[1] * r0 * 1.15, cx + d[0] * r1, cy + d[1] * r1 * 1.15, 2.1, 1.3, 0);
          seg(cx + d[0] * r0, cy + d[1] * r0 * 1.15, cx + d[0] * r1, cy + d[1] * r1 * 1.15, 1.2, 0.8, 1);
        }
        if (f >= 22 && f <= 27) sparkle(cx, cy - 4, 2);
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
return fistbump_mono;
},
function(){
const handheart_mono = (() => {
  // 両手のハート 1bit 12fps 48コマ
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
      const pul = 0.5 - 0.5 * Math.cos(ph * 2);
      const cx = 34, cy = 31, s = 24 - 0.8 * pul;
      xf(0, 0, 0, 0, 0);
      const H = (x, y) => { const a = x * x + y * y - 1; return a * a * a - x * x * y * y * y; };
      const kin = 0.5 + 0.07 * pul;
      const rays = [0.32, 0.66, 1.0, 1.36, 1.8];
      shape(cx - s * 1.3, cy - s * 1.4, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
        const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
        if (H(x, y) > 0) return null;
        if (H(x / kin, (y - 0.1) / kin + 0.1) < 0) return null;
        let lo = 0.2, hi = 1.2;
        for (let i = 0; i < 6; i++) {
          const m = (lo + hi) / 2;
          if (H(x / m, (y - 0.1) / m + 0.1) < 0) hi = m; else lo = m;
        }
        const q = Math.min(1, Math.max(0, (hi - kin) / (1 - kin)));
        // 指の境目（放射状）
        const dx = lx - cx, dy = ly - (cy + 3), r = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dy < 6 && q > 0.08 && q < 0.92) {
          const th = Math.abs(Math.atan2(dx, -dy));
          for (const R of rays) if (Math.abs(th - R) * r < 0.62) return "a";
        }
        const v = Math.sin(Math.PI * q) * 0.8 + 0.22 - 0.22 * x + 0.2 * y;
        const k = Math.floor(v * 6);
        return SK[k < 0 ? 0 : k > 5 ? 5 : k];
      });
      // 親指（下の合わせ目）
      seg(cx - 5, cy + 23, cx - 0.5, cy + 12, 3.5, 3, "A");
      seg(cx + 5, cy + 23, cx + 0.5, cy + 12, 3.5, 3, "A");
      seg(cx - 5, cy + 23, cx - 1, cy + 13, 2.8, 2.3, SK);
      seg(cx + 5, cy + 23, cx + 1, cy + 13, 2.8, 2.3, SK);
      ell(cx - 12, cy - 9, 2.6, 1.2, "f", "abcde");
      ell(cx + 11, cy - 10, 1.8, 1, "f", "abcde");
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
return handheart_mono;
},
function(){
const crossedfinger_mono = (() => {
  // 幸運のクロス指 1bit 12fps 48コマ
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
      const sw = Math.round(1.3 * Math.sin(ph * 2));
      xf(0, 0, 0, 0, 0);
      ell(34, 57, 12, 5.5, SK);
      ell(34, 48, 18, 13, SK);
      seg(42, 48, 42, 38, 4.6, 4.6, "A"); seg(42, 48, 42, 38, 3.9, 3.9, SK);
      seg(49, 50, 49, 43, 4.2, 4.2, "A"); seg(49, 50, 49, 43, 3.5, 3.5, SK);
      rect(39, 43, 6, 1, "A"); rect(46, 46, 6, 1, "A");
      rect(40, 44, 4, 1, "b"); rect(47, 47, 4, 1, "b");
      // 人差し指（左下 → 右上）
      seg(25, 44, 38 + sw, 15, 5.2, 4.2, "A");
      seg(25, 44, 38 + sw, 15, 4.4, 3.4, SK);
      rect(30, 32, 5, 1, "A"); rect(31, 33, 3, 1, "b");
      // 中指（右下 → 左上）を上に重ねて交差
      seg(37, 44, 27 - sw, 13, 5.4, 4.3, "A");
      seg(37, 44, 27 - sw, 13, 4.6, 3.5, SK);
      rect(30, 29, 5, 1, "A"); rect(31, 30, 3, 1, "b");
      // 親指
      seg(15, 54, 33, 47, 6, 4.8, "A");
      seg(15, 54, 33, 47, 5.2, 4, SK);
      ell(31, 48, 2.4, 1.5, "ef");
      rect(12, 57, 6, 1, "a");
      const k = (f + 40) % 48;
      if (k >= 8 && k < 32) {
        const r = [1, 1, 2, 2, 3, 3, 3, 3, 3, 3, 2, 2, 1, 1, 1, 1][Math.min(15, Math.floor((k - 8) * 16 / 24))];
        sparkle(39, 7, r, "X", "v");
        glint(39, 7, "W");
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
return crossedfinger_mono;
}
]);
