window.pixelBatch("3071-mono",[
function(){
const haori_jacket_mono = (() => {
  // 羽織 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 0, OY = 0, N = 48;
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


const Lsl = mkLayer(), Lsr = mkLayer(), Lb = mkLayer(), Lc = mkLayer();
function sleeve(Lx, px, py, sd) {
  use(Lx);
  const x0 = sd < 0 ? px - 14 : px - 1, x1 = sd < 0 ? px + 1 : px + 14;
  shape(x0, py - 2, x1, py + 38, (lx, ly) => {
    const t = (lx - x0) / (x1 - x0), yy = ly - py;
    if (yy > 35.5) return null;
    const cr = Math.max(0, 2.6 - Math.min(t, 1 - t) * 14);
    if (yy > 33 && cr > 0 && yy - 33 > 3 - cr) return null;
    if (yy > 32.6) return B;
    let v = 0.3 + 0.08 * Math.sin(lx * 0.8 + (sd < 0 ? 0 : 2)) - 0.18 * ((sd < 0 ? (1 - t) : t) - 0.5) * -1 - 0.06 * yy / 36;
    if ((Math.floor(lx * 1.2) + Math.floor(ly * 1.2)) % 4 === 0) v += 0.08;
    return clamp(v, 0.06, 0.6);
  }, { rim: 3 });
}
sleeve(Lsl, 22.5, 14, -1);
sleeve(Lsr, 45.5, 14, 1);
use(Lb);
shape(18, 8, 50, 62, (lx, ly) => {
  if (ly < 9 || ly > 59.5) return null;
  const t = (lx - 21) / 26;
  if (t < 0 || t > 1) return null;
  if (ly < 13 && Math.abs(lx - 34) < 6) return null;
  if (ly > 56.5) return B;
  let v = 0.3 + 0.08 * Math.sin(lx * 0.75) - 0.12 * (t - 0.5) - 0.06 * (ly - 9) / 50;
  if ((Math.floor(lx * 1.2) + Math.floor(ly * 1.2)) % 4 === 0) v += 0.08;
  return clamp(v, 0.06, 0.6);
}, { rim: 3 });
// 襟（折り返しの裏地）
shape(26, 7, 42, 61, (lx, ly) => {
  const d = Math.abs(lx - 34);
  if (ly < 9 || ly > 59.5) return null;
  if (d < 1.5) return ly > 14 ? B : null;
  if (d > 5.7 + (ly < 14 ? (14 - ly) * 0.6 : 0)) return null;
  if (ly > 56.5) return B;
  return 0.78 - 0.1 * (lx < 34 ? 1 : -1) * (d / 6) + 0.08 * Math.sin(ly * 0.4);
}, { rim: 3 });
ell(34, 9.5, 8.6, 2.5, 0.65, 0.9, { rim: 3 });

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
const open = 0.09 * (0.5 - 0.5 * Math.cos(ph));
place(Lsl, -open, 22.5, 14, 0, 0);
place(Lsr, open, 45.5, 14, 0, 0);
place(Lb, 0, 0, 0, 0, 0);
wipe(Lc); use(Lc);
const sw = Math.sin(ph);
const lx0 = 29.6, rx0 = 38.4, cy = 27;
seg(lx0, cy, 34, cy + 3.4, 1.3, 1.3, B);
seg(34, cy + 3.4, rx0, cy, 1.3, 1.3, B);
seg(lx0, cy + 1, lx0 - 1 + sw * 0.9, cy + 9, 1.1, 1.1, B);
seg(rx0, cy + 1, rx0 + 1 + sw * 0.9, cy + 9, 1.1, 1.1, B);
seg(lx0, cy, 34, cy + 3.4, 0.55, 0.55, W);
seg(34, cy + 3.4, rx0, cy, 0.55, 0.55, W);
seg(lx0, cy + 1, lx0 - 1 + sw * 0.9, cy + 9, 0.4, 0.4, W);
seg(rx0, cy + 1, rx0 + 1 + sw * 0.9, cy + 9, 0.4, 0.4, W);
ell(lx0, cy, 2.7, 2.7, W, W, { rim: 3 });
ell(rx0, cy, 2.7, 2.7, W, W, { rim: 3 });
ell(lx0, cy, 1.0, 1.0, B, B);
ell(rx0, cy, 1.0, 1.0, B, B);
ell(lx0 - 1 + sw * 0.9, cy + 10.4, 1.9, 2.5, W, W, { rim: 3 });
ell(rx0 + 1 + sw * 0.9, cy + 10.4, 1.9, 2.5, W, W, { rim: 3 });
place(Lc, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return haori_jacket_mono;
},
function(){
const zori_sandals_mono = (() => {
  // 草履 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 0, OY = 0, N = 48;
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
function zori(cx, cy, lift, u) {
  const Wd = 9.4, H = 22;
  const warp = ly => lift * Math.max(0, Math.min(1, ((cy + 4) - ly) / 22));
  // 底
  shape(cx - Wd - 1, cy - H - 6, cx + Wd + 1, cy + H + 6, (lx, ly) => {
    const nx = (lx - cx) / Wd, ny = (ly - 3.2 - cy) / H;
    if (Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.8) >= 1) return null;
    return 0.3 - 0.1 * nx;
  }, { rim: 3 });
  // 畳表
  shape(cx - Wd - 1, cy - H - 6, cx + Wd + 1, cy + H + 6, (lx, ly) => {
    const y0 = ly + warp(ly);
    const nx = (lx - cx) / Wd, ny = (y0 - cy) / H;
    const m = Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.8);
    if (m >= 1) return null;
    if (m > 0.8) return 0.35 - 0.1 * nx;
    let v = 0.86 - 0.14 * nx - 0.1 * ny;
    if ((Math.floor(y0) & 1) === 0) v -= 0.14;
    if (((Math.floor(lx) + (Math.floor(y0 / 2) & 1) * 2) & 3) === 0) v -= 0.12;
    return v;
  }, { rim: 3 });
  // 鼻緒
  const ty = cy - 10 - warp(cy - 10), sy = cy + 2 - warp(cy + 2);
  const s = (u * 1.4) % 1;
  seg(cx, ty, cx - 8, sy, 2.2, 2.1, (lx, ly, x, y, t) => Math.abs(t - s) < 0.16 ? 0.85 : 0.25 + 0.1 * Math.sin(t * 6), { rim: 3 });
  seg(cx, ty, cx + 8, sy, 2.2, 2.1, (lx, ly, x, y, t) => Math.abs(t - s) < 0.16 ? 0.85 : 0.25 - 0.1 * Math.sin(t * 6), { rim: 3 });
  ell(cx, ty, 2.9, 2.5, 0.3, 0.7, { rim: 3 });
  ell(cx - 8, sy, 1.2, 1.2, B, B);
  ell(cx + 8, sy, 1.2, 1.2, B, B);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
const lift = 3.4 * (0.5 - 0.5 * Math.cos(2 * Math.PI * u));
wipe(L); use(L);
zori(20, 34, 0, u);
zori(46, 33, lift, (u + 0.3) % 1);
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return zori_sandals_mono;
},
function(){
const tabi_socks_mono = (() => {
  // 足袋 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 0, OY = 0, N = 48;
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
const sx = (nx, ny, p) => Math.pow(Math.abs(nx), p) + Math.pow(Math.abs(ny), p);
function tabi(ox, oy, dk, tt, ph) {
  xf(0, 0, 0, ox, oy);
  shape(8, 8, 58, 58, (lx, ly) => {
    const a1 = sx((lx - 21) / 8.8, (ly - 24) / 14.5, 3), a2 = sx((lx - 33) / 22, (ly - 44.5) / 9, 2.4);
    if (a1 >= 1 && a2 >= 1) return null;
    const nx = (lx - 28) / 18, ny = (ly - 34) / 22;
    let v = 1.0 - 0.18 * nx - 0.12 * Math.max(0, ny) - dk;
    if (ly > 52.6) return B;
    if (ly > 51) v -= 0.25;
    if (ly < 9.6) return B;
    if (ly < 13) v -= 0.18;
    return clamp(v, 0.2, 1);
  }, { rim: 3 });
  xf(0.1 * tt, 42, 45, ox, oy);
  ell(51.6, 42.4, 7.4, 5.6, 0.8 - dk, 1.0 - dk * 0.5, { rim: 3 });
  ell(50.6, 48.4, 7.8, 4.4, 0.7 - dk, 0.95 - dk * 0.5, { rim: 3 });
  xf(0, 0, 0, ox, oy);
  seg(43, 45.6, 57.5, 45.8, 0.6, 0.6, B, { clip: true });
  seg(14.4, 10.6, 14.4, 40, 0.5, 0.5, B, { clip: true });
  for (let k = 0; k < 3; k++) {
    const gy = 14 + k * 6.6;
    const b = Math.max(0, Math.sin(ph - k * 1.1));
    rect(15.6, Math.round(gy), 4.2, 4.2, B, { rim: 1 });
    rect(16.8, Math.round(gy) + 1.2, 1.8, 1.8, b > 0.8 ? W : 0.8);
  }
  xf(0, 0, 0, 0, 0);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
wipe(L); use(L);
tabi(4, -2, 0.28, Math.sin(ph - 0.7), ph + 2.0);
tabi(-7, 6, 0, Math.sin(ph), ph);
place(L, 0, 0, 0, 0, 0);
flush(null);
for (let k = 0; k < 3; k++) {
  const b = Math.sin(ph - k * 1.1);
  if (b > 0.93) spark(-7 + 17.7, 6 + 16 + k * 6.6 + 0.4, 5);
}

    return present();
  };
})();
return tabi_socks_mono;
},
function(){
const obi_bow_mono = (() => {
  // 結び帯 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 0, OY = 0, N = 48;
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
function hana(lx, ly) {
  const j = Math.floor(ly / 6.4), i = Math.floor((lx + (j & 1) * 4.5) / 9);
  const cx = i * 9 - (j & 1) * 4.5 + 4.5, cy = j * 6.4 + 3.2;
  const dx = Math.abs(lx - cx), dy = Math.abs(ly - cy);
  return dx / 3.4 + dy / 2.7 < 1 || (dx < 0.7 && dy < 4.6) || (dy < 0.7 && dx < 5.2);
}
function fill(lx, ly, v, s0) {
  const sh = Math.abs((lx * 0.7 - ly * 0.5) - s0) < 3.4 ? 0.3 : 0;
  if (hana(lx, ly)) return W;
  return clamp(0.12 + v * 0.35 + sh * 0.7, 0.06, 0.8);
}
function wing(sd, ang, s0) {
  xf(ang, 34, 30, 0, 0);
  shape(6, 8, 62, 52, (lx, ly) => {
    const d = (Math.abs(lx - 34) - 5) / 22;
    if (d < 0 || d > 1) return null;
    const h = 9 + 7.5 * d;
    const cy = 28 + 1.5 * d;
    const ny = (ly - cy) / h;
    const m = Math.pow(Math.abs(ny), 2.4) + Math.pow(d, 5);
    if (m >= 1) return null;
    let v = 0.5 + 0.35 * (1 - Math.abs(ny)) - 0.2 * ny;
    if (Math.abs(ly - (cy + 2.5 - 2 * d)) < 0.6 && d < 0.8) return B;
    if (d < 0.22) v -= 0.18;
    if (m > 0.86) v -= 0.16;
    return fill(lx, ly, v, s0);
  }, { rim: 3 });
  xf(0, 0, 0, 0, 0);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N, ph = f * 2 * Math.PI / N;
const s0 = -30 + 80 * u;
wipe(L); use(L);
for (const sd of [-1, 1]) {
  const w = 1.8 * Math.sin(ph + (sd < 0 ? 0.4 : 2.0));
  shape(18, 38, 52, 64, (lx, ly) => {
    const k = (ly - 40) / 21;
    const cx = 34 + sd * (3.2 + 2.6 * k) + w * k;
    const half = 5.6;
    const lim = 61 + 1.6 * sd * (lx - cx) / half * -1;
    if (ly < 40 || ly > lim || Math.abs(lx - cx) > half) return null;
    const v = 0.5 + 0.3 * (1 - Math.abs(lx - cx) / half) - 0.1 * k;
    return fill(lx, ly, v, s0);
  }, { rim: 3 });
}
wing(-1, 0.06 * Math.sin(ph), s0);
wing(1, -0.06 * Math.sin(ph), s0);
// 中央の結び目
shape(28, 13, 40, 46, (lx, ly) => {
  const t = (lx - 28) / 12;
  let v = 0.84 - Math.abs(t - 0.32) * 1.3;
  if (ly < 17) v -= 0.12;
  if (ly > 42) v -= 0.15;
  if (ly >= 25 && ly < 30) return ((Math.floor(lx) + Math.floor(ly)) & 1) ? 0.9 : 0.6;
  return clamp(0.3 + v * 0.4, 0.1, 0.8);
}, { rim: 3 });
rect(29, 24, 10, 1.2, B, { clip: true }); rect(29, 30, 10, 1.2, B, { clip: true });
place(L, 0, 0, 0, 0, 0);
flush(null);
if (Math.sin(ph * 2) > 0.9) spark(34, 27, 5);

    return present();
  };
})();
return obi_bow_mono;
},
function(){
const kasa_hat_mono = (() => {
  // 菅笠 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 0, OY = 0, N = 48;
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


const Lh = mkLayer(), Lc = mkLayer();
use(Lh);
shape(4, 6, 64, 48, (lx, ly) => {
  if (ly < 9) return null;
  const nx = (lx - 34) / 28;
  if (nx < -1 || nx > 1) return null;
  const bot = 36 + 7.6 * Math.sqrt(1 - nx * nx);
  if (ly > bot) return null;
  const hw = 28 * Math.pow(Math.min(1, (ly - 9) / 27), 1.12);
  if (Math.abs(lx - 34) > hw + 0.4) return null;
  const q = (ly - 9) / (bot - 9);
  const ring = Math.floor(q * 15);
  const u = hw > 1 ? (lx - 34) / hw : 0;
  const cell = (u * 7.5 + (ring & 1) * 0.5);
  const fr = cell - Math.floor(cell);
  const fq = q * 15 - ring;
  if (bot - ly < 2.4) return 0.18 + 0.1 * u;
  if (fq < 0.16) return B;
  let v = 0.8 - 0.28 * u - 0.12 * q + ((ring & 1) ? 0.05 : -0.03);
  if (fr < 0.1) v -= 0.3;
  return clamp(v, 0.2, 1);
}, { rim: 3 });
ell(34, 11, 3, 2.4, 0.2, 0.6, { rim: 3 });

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
const ta = 0.07 * Math.sin(ph);
place(Lh, ta, 34, 34, 0, 0);
const A = tr(13.5, 39, ta, 34, 34, 0, 0), Bp = tr(54.5, 39, ta, 34, 34, 0, 0);
wipe(Lc); use(Lc);
const sag = 18 + 1.6 * Math.sin(ph * 2), shift = 3 * Math.sin(ph - 0.9);
const pts = [];
for (let k = 0; k <= 10; k++) {
  const t = k / 10;
  pts.push([A[0] + (Bp[0] - A[0]) * t + shift * Math.sin(Math.PI * t), A[1] + (Bp[1] - A[1]) * t + sag * 4 * t * (1 - t)]);
}
for (let k = 1; k < pts.length; k++) seg(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 1.8, 1.8, B);
for (let k = 1; k < pts.length; k++) seg(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 0.85, 0.85, 0.55);
const m = pts[5];
seg(m[0] - 1, m[1] + 2, m[0] - 3 + shift * 0.3, m[1] + 6.5, 1.6, 1.3, B);
seg(m[0] + 1, m[1] + 2, m[0] + 3 + shift * 0.3, m[1] + 6.5, 1.6, 1.3, B);
seg(m[0] - 1, m[1] + 2, m[0] - 3 + shift * 0.3, m[1] + 6.5, 0.7, 0.5, 0.55);
seg(m[0] + 1, m[1] + 2, m[0] + 3 + shift * 0.3, m[1] + 6.5, 0.7, 0.5, 0.55);
ell(m[0], m[1] + 0.5, 3, 2.4, 0.25, 0.6, { rim: 3 });
place(Lc, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return kasa_hat_mono;
},
function(){
const tenugui_towel_mono = (() => {
  // 手ぬぐい 1bit 12fps 48コマ
  const S = 156, K = 2.5, OX = -7, OY = -7, N = 48;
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


const D = mkLayer();

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    begin();

wipe(D); use(D);
const A = (y) => { const t = clamp((y - 24) / 36, 0, 1); return 6.5 * t * t * (3 - 2 * t); };
const ox = (y) => A(y) * Math.sin(y * 0.17 - ph);
const W0 = 17, W1 = 49;
shape(0, 8, 68, 61, (lx, ly) => {
  const o = ox(ly), u = lx - o;
  if (u < W0 || u > W1) return null;
  if (ly > 58.5 && ((Math.floor(u * 2.2) * 5 + Math.floor(ly * 2.5) * 3) % 4 === 0)) return null;
  const slope = ox(ly + 2) - ox(ly - 2);
  // 影の深さ（波の傾き）
  const sh = clamp(0.5 + slope * 0.28, 0, 1);
  const cu = u - W0, cv = ly - 8;
  const px = ((cu % 11) + 11) % 11, py = ((cv % 11) + 11) % 11;
  const d1 = Math.abs(px - py) * 0.7071, d2 = Math.abs(px + py - 11) * 0.7071;
  const d3 = Math.abs(px - 5.5), d4 = Math.abs(py - 5.5);
  const d5 = Math.abs(Math.abs(px - 5.5) + Math.abs(py - 5.5) - 5.5) * 0.7071;
  const line = Math.min(d1, d2, d5) < 0.36 || (Math.min(d3, d4) < 0.3 && Math.abs(px - 5.5) + Math.abs(py - 5.5) < 5.5);
  if (line) return B;
  // 葉脈の内側にドットの藍染め地
  const cell = (Math.abs(px - 5.5) + Math.abs(py - 5.5) < 2.2);
  return clamp(0.99 - sh * 0.3 - (cell ? 0.12 : 0), 0, 1);
}, { rim: 3, gloss: true });
// 上辺の縫い目
shape(0, 8, 68, 9.6, (lx, ly) => (Math.abs(lx - ox(ly) - 33) <= 16.3 ? B : null));
place(D, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return tenugui_towel_mono;
},
function(){
const inro_case_mono = (() => {
  // 印籠 1bit 12fps 48コマ
  const S = 156, K = 2.5, OX = -7, OY = -7, N = 48;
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


const Lb = mkLayer(), D = mkLayer();
use(Lb);
{
  const CY = 41, RY = 18.5, RX = 15;
  shape(0, 22, 68, 62, (lx, ly) => {
    const ny = (ly - CY) / RY;
    if (Math.abs(ny) > 1) return null;
    const hw = RX * Math.sqrt(1 - ny * ny) + 0.4, dx = lx - 34;
    if (Math.abs(dx) > hw) return null;
    for (const by of [31, 41, 51]) {
      if (Math.abs(ly - by) < 0.55) return W;
      if (Math.abs(ly - by - 1.3) < 0.5 || Math.abs(ly - by + 1.3) < 0.5) return B;
    }
    const nx = dx / hw;
    return nx < -0.62 ? 0.38 : nx < -0.3 ? 0.18 : 0;
  }, { rim: 3, gloss: true });
  const tuft = (cx, cy, s) => {
    for (let a = -2; a <= 2; a++) {
      const ang = -Math.PI / 2 + a * 0.5;
      seg(cx, cy, cx + Math.cos(ang) * s, cy + Math.sin(ang) * s, 0.65, 0.4, W, { clip: true });
    }
    ell(cx, cy, 1.4, 1.4, W, { clip: true });
  };
  seg(25, 57, 30, 49, 1.1, 0.9, W, { clip: true });
  seg(30, 49, 38, 44, 0.9, 0.7, W, { clip: true });
  seg(38, 44, 43, 38, 0.7, 0.5, W, { clip: true });
  seg(30, 49, 26, 44, 0.6, 0.4, W, { clip: true });
  seg(38, 44, 43, 50, 0.6, 0.4, W, { clip: true });
  tuft(26, 42, 6); tuft(43, 37, 6); tuft(44, 51, 5); tuft(33, 56, 4); tuft(33, 46, 5);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    begin();

const sway = (y) => 3 * Math.sin(ph) * Math.max(0, 24 - y) / 22;
wipe(D); use(D);
const run = (pts, r) => pts.forEach((p, i) => ell(p[0] + sway(p[1]), p[1], r, r, i % 2 ? 1 : 0.5, i % 2 ? 1 : 0.5, { rim: 2 }));
const arc = [];
for (let k = 0; k <= 22; k++) { const t = Math.PI * k / 22; arc.push([34 - 8 * Math.cos(t), 12.5 - 7.5 * Math.sin(t)]); }
const Lr = [], Rr = [];
for (let y = 12; y <= 22; y++) { const t = (y - 12) / 10; Lr.push([26 + 7 * t, y]); Rr.push([42 - 7 * t, y]); }
run(arc, 1.9); run(Lr, 1.9); run(Rr, 1.9);
ell(34 + sway(22), 24.5, 4.6, 4.4, 0.5, 1, { rim: 3 });
seg(32.4 + sway(22), 22.8, 36 + sway(22), 22.4, 0.5, 0.5, W);
place(Lb, 0, 0, 0, 0, 0);
place(D, 0, 0, 0, 0, 0);
flush([0.7, 0.75, -40 + 300 * f / 40, 13, 1.05]);

    return present();
  };
})();
return inro_case_mono;
},
function(){
const goshuin_book_mono = (() => {
  // 御朱印帳 1bit 12fps 48コマ
  const S = 156, K = 2.5, OX = -7, OY = -7, N = 48;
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


const Lp = mkLayer(), D = mkLayer();
const FL = [[24, 10, 0.2], [18, 19, 1], [27, 27, 0.5], [21, 35, 0], [12, 44, 0.8], [26, 44, 0.3], [19, 52, 0.9], [8, 53, 0.4]];
use(Lp);
// 蛇腹のページ
shape(14, 9, 53, 61, (lx, ly) => {
  const bx = Math.floor((lx - 14) / 6.5), fx = (lx - 14) - bx * 6.5;
  if (lx > 14 && fx < 0.55) return B;
  if (lx > 50) return (Math.floor(ly * 1.2) % 2 === 0) ? B : W;
  if (ly < 9.8 && (bx & 1)) return B;
  return (bx & 1) ? (fx < 3 ? 1 : 0.8) : (fx < 3 ? 0.8 : 1);
}, { rim: 3 });
// 背表紙
shape(9, 8, 15, 62, (lx, ly) => {
  for (let y = 12; y < 60; y += 8) if (Math.abs(ly - y) < 0.7) return W;
  return lx < 11 ? 0.55 : 0.3;
}, { rim: 3 });

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    begin();

const o = 0.5 - 0.5 * Math.cos(ph);
const w = 32 - 14 * o, k = (32 - w) * 0.13;
wipe(D); use(D);
poly([[14, 8], [14 + w, 8 + k], [14 + w, 61 - k], [14, 61]], (lx, ly, x, y) => {
  const u = (lx - 14) / w, U = u * 32, V = ly - 8;
  if (u > 0.94) return B;
  // 題箋
  if (U >= 6 && U <= 14.5 && V >= 5 && V <= 34) {
    if (U < 6.9 || U > 13.6 || V < 5.9 || V > 33.1) return B;
    if (V > 28 && V < 31.5 && U > 8.4 && U < 12) return B;
    if (V > 9 && V < 24 && Math.abs(U - 10.2) < 0.45) return 0.3;
    return W;
  }
  for (const c of FL) {
    const dx = U - c[0], dy = V - c[1] + 1;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 4.8) continue;
    const ang = Math.atan2(dy, dx) - c[2];
    const thr = 1.7 + 2.6 * (0.5 + 0.5 * Math.cos(5 * ang));
    if (d < 1.1) return B;
    if (d < thr) return W;
    if (d < thr + 0.55) return B;
  }
  return 0.55;
}, { rim: 3 });
place(Lp, 0, 0, 0, 0, 0);
place(D, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return goshuin_book_mono;
},
function(){
const andon_lamp_mono = (() => {
  // 行灯 1bit 12fps 48コマ
  const S = 156, K = 2.5, OX = -7, OY = -7, N = 48;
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


const Ls = mkLayer(), D = mkLayer();
const X0 = 21, X1 = 47, Y0 = 17, Y1 = 46;
use(Ls);
// 下の枠・引き出し・脚
rect(X0 - 4, Y1 + 1, X1 - X0 + 9, 3, 0.35, { rim: 3 });
rect(X0 - 2, Y1 + 4, X1 - X0 + 5, 9, (lx, ly) => (lx < X0 + 4 || lx > X1 - 4) ? 0.3 : 0.5, { rim: 3 });
rect(X0 + 5, Y1 + 6.5, X1 - X0 - 9, 5, 0.22, { rim: 2 });
ell(34, Y1 + 9, 2.6, 1.4, W, W, { rim: 2 });
rect(X0 - 2, Y1 + 12, 5, 2.5, B);
rect(X1 - 2, Y1 + 12, 5, 2.5, B);
// 柱
rect(X0 - 2, Y0 - 3, 4, Y1 - Y0 + 7, 0.28, { rim: 3 });
rect(X1 - 2, Y0 - 3, 4, Y1 - Y0 + 7, 0.28, { rim: 3 });
// 上枠と屋根
rect(X0 - 4, Y0 - 3, X1 - X0 + 9, 3, 0.4, { rim: 3 });
poly([[X0 - 6, Y0 - 3], [X1 + 6, Y0 - 3], [X1 + 1, 8.5], [X0 - 1, 8.5]], (lx, ly) => 0.5 - 0.3 * (ly - 8.5) / (Y0 - 11.5), { rim: 3 });
rect(X0 - 2.5, 7, X1 - X0 + 5, 2.5, 0.65, { rim: 3 });

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    begin();

const fl = Math.sin(ph * 2 + 0.5) * 0.5 + Math.sin(ph * 3) * 0.3;
const pulse = 0.5 + 0.5 * Math.sin(ph);
wipe(D); use(D);
// 和紙の面（中心ほど白く光る）
const R = 24 + pulse * 5 + fl * 2;
shape(X0, Y0, X1, Y1, (lx, ly) => {
  const dx = lx - 34, dy = (ly - 33) * 0.9, d = Math.sqrt(dx * dx + dy * dy);
  if (lx < X0 + 0.9 || lx > X1 - 0.9) return B;
  const t = clamp(1 - d / R, 0, 1);
  return 0.22 + 0.85 * Math.pow(t, 0.9);
});
// 障子の桟
for (const y of [24.5, 32, 39.5]) rect(X0, y, X1 - X0, 0.7, B);
rect(33.3, Y0, 1.4, Y1 - Y0, B);
// ろうそく
rect(31.8, 41, 4.4, 5.5, W, { rim: 3 });
rect(32.2, 41.3, 1, 5, 0.6);
// 炎
const h = 11 + Math.round(fl * 2 + pulse), sw = fl * 1.8;
poly([[30.4, 40], [30.2, 37], [31.6, 34 - h * 0.3], [34 + sw * 1.4, 40 - h], [36.4 + sw * 0.8, 34 - h * 0.3], [37.8, 37], [37.6, 40]], W, { rim: 3 });
poly([[32.9, 40], [34 + sw * 0.4, 39 - h * 0.35], [35.1, 40]], 0.3);
place(Ls, 0, 0, 0, 0, 0);
place(D, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return andon_lamp_mono;
},
function(){
const fusuma_doors_mono = (() => {
  // 襖 1bit 12fps 48コマ
  const S = 156, K = 2.5, OX = -7, OY = -7, N = 48;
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


const Lb = mkLayer(), Lf = mkLayer(), D0 = mkLayer();
const TOP = 8, BOT = 60, L = 8, PW = 26;
const mkPanel = (Lx, x0, pine) => {
  use(Lx);
  const x1 = x0 + PW;
  shape(x0, TOP, x1, BOT, (lx, ly) => {
    const lu = lx - x0, w = PW, lv = ly - TOP;
    if (lu < 3 || lu > w - 3 || lv < 3 || lv > BOT - TOP - 3) return B;
    if (lu < 3.7 || lu > w - 3.7 || lv < 3.7 || lv > BOT - TOP - 3.7) return W;
    const wv = ly + 2.2 * Math.sin(lx * 0.22) + 1.4 * Math.sin(lx * 0.5 + 1);
    if ((wv > 21 && wv < 26) || (wv > 38 && wv < 44)) return W;
    if (wv > 31 && wv < 33) return 0.9;
    return 0.8;
  }, { rim: 3 });
  const pad = (cx, cy, rx) => {
    ell(cx, cy, rx, 2, 0.2, 0.4, { rim: 2, clip: true });
    ell(cx - rx * 0.5, cy - 1.6, rx * 0.6, 1.6, 0.2, 0.4, { rim: 2, clip: true });
    ell(cx + rx * 0.5, cy - 1.6, rx * 0.6, 1.6, 0.2, 0.4, { rim: 2, clip: true });
  };
  if (pine) {
    seg(13, 58, 15, 42, 2.3, 2, 0.15, { rim: 2, clip: true });
    seg(15, 42, 19, 30, 2, 1.3, 0.15, { rim: 2, clip: true });
    seg(17, 38, 27, 34, 1.3, 0.8, 0.15, { rim: 2, clip: true });
    seg(16, 44, 9, 39, 1.2, 0.7, 0.15, { rim: 2, clip: true });
    pad(19, 28, 7); pad(27, 33, 5); pad(11, 37, 5); pad(20, 38, 4);
  } else {
    seg(47, 58, 47, 44, 0.9, 0.8, 0.15, { clip: true });
    pad(47, 42, 6); pad(54, 50, 4);
  }
  const hx = pine ? x1 - 7.5 : x0 + 7.5;
  ell(hx, 36, 3.2, 3.2, B, B, { clip: true });
  ell(hx, 36, 2.1, 2.1, W, { clip: true });
  ell(hx, 36, 1, 1, B, B, { clip: true });
};
mkPanel(Lb, L, true);
mkPanel(Lf, L + 25, false);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    begin();

const s = 0.5 - 0.5 * Math.cos(ph);
const d = 11.5 * Math.min(1, s * 1.35);
// 奥の暗い空間
wipe(D0);
use(D0);
shape(L + 3.5, TOP + 3.5, L + 25 + PW - 3.5, BOT - 3.5, (lx, ly) => ((Math.floor(lx * 2) + Math.floor(ly * 2)) % 9 === 0 ? 0.55 : 0.04), {});
place(D0, 0, 0, 0, 0, 0);
place(Lb, 0, 0, 0, 0, 0);
place(Lf, 0, 0, 0, -d, 0);
flush(null);

    return present();
  };
})();
return fusuma_doors_mono;
}
]);
