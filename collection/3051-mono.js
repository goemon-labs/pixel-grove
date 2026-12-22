window.pixelBatch("3051-mono",[
function(){
const shakuhachi_flute_mono = (() => {
  // 尺八 1bit 12fps 48コマ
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


const La = mkLayer();
use(La);
const NODES = [22, 32, 43, 53];
// 竹の筒
shape(20, 6, 48, 62, (lx, ly) => {
  if (ly < 9 || ly > 56) return null;
  let hw = 5.5 + (ly - 8) * 0.04, nd = 9;
  for (const n of NODES) nd = Math.min(nd, Math.abs(ly - n));
  if (nd < 2) hw += 0.7;
  const t = (lx - (34 - hw)) / (2 * hw);
  if (t < 0 || t > 1) return null;
  let v = 0.3 + (1 - Math.abs(t - 0.33) * 1.75) * 0.55;
  if (rnd(Math.floor(lx * 1.5), Math.floor(ly / 4)) > 0.88) v -= 0.14;
  if (t > 0.18 && t < 0.3 && ((Math.floor(ly) % 9) > 2)) v += 0.18;
  for (const n of NODES) {
    const dy = ly - n;
    if (dy > -1.5 && dy < -0.3) return B;
    if (dy >= -0.3 && dy < 1.0) return 0.82;
    if (dy >= 1.0 && dy < 1.9) v -= 0.22;
  }
  return v;
}, { rim: 3 });
// 根元の丸み
ell(35, 54, 10.5, 6.6, 0.18, 0.72, { rim: 3, gloss: true });
ell(37.6, 58.6, 5.2, 1.9, B, B);
rect(29, 50, 3, 1.2, 0.1, { clip: true });
seg(27, 52.6, 31, 56.4, 0.5, 0.5, B, { clip: true });
seg(40, 49.4, 43, 53, 0.5, 0.5, B, { clip: true });
// 指穴
for (const hy of [16.5, 27, 37.5, 48]) {
  ell(34.7, hy, 2.9, 2.4, B, B);
  ell(34.4, hy + 0.5, 1.5, 1.0, 0.0, 0.0);
  ell(33.7, hy - 0.5, 0.9, 0.6, W, W);
}
// 歌口
ell(34, 9.6, 6.4, 3.3, 0.5, 0.98, { rim: 3 });
ell(34.4, 9.9, 4.3, 1.9, B, B);
poly([[28.6, 8.4], [32.4, 9.4], [30.2, 12.4], [28.2, 11.4]], W, { rim: 1 });

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * Math.PI * 2 / N;
const ang = 0.07 * Math.sin(ph);
place(La, ang, 34, 58, 0, 0);
flush([0.6, 0.8, 18 + 45 * f / N * 2 - 20, 14, 0.25]);
{
  const q = tr(30, 7, ang, 34, 58, 0, 0);
  spark(q[0], q[1] - 1, Math.max(0, Math.round(1.5 + 3.5 * (0.5 + 0.5 * Math.sin(ph)))));
}

    return present();
  };
})();
return shakuhachi_flute_mono;
},
function(){
const biwa_lute_mono = (() => {
  // 琵琶 1bit 12fps 48コマ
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


const Lb = mkLayer(), Ld = mkLayer();
const PROF = [[19, 2], [22, 7], [28, 10.5], [36, 13.5], [46, 16.5], [54, 16], [60, 12], [63, 6], [64.5, 0]];
function rxp(y, k) {
  for (let i = 1; i < PROF.length; i++) {
    if (y <= PROF[i][0]) {
      const a = PROF[i - 1], b = PROF[i];
      return (a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0])) - k;
    }
  }
  return -1;
}
const sm = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
use(Lb);
xf(0.72, 34, 38, -2, -1);
// 曲がった頭部と棹
seg(34, 13, 34, 8.5, 3.3, 3.3, 0.22, { rim: 3 });
seg(34, 8.5, 25, 6.8, 2.9, 2.6, (lx, ly) => 0.2 + Math.max(0, 0.45 - Math.abs(ly - 7.2) * 0.2), { rim: 3 });
ell(27, 10.6, 1.0, 1.0, W, W); ell(30, 11.6, 1.0, 1.0, W, W);
shape(30, 11, 38, 34, (lx, ly) => 0.2 + (1 - Math.abs((lx - 30) / 8 - 0.33) * 1.7) * 0.35, { rim: 3 });
for (const fy of [18, 23, 28]) {
  rect(29, fy, 10, 2, 0.9, { rim: 2 });
  rect(29, fy + 2, 10, 1, B);
}
// 胴
shape(14, 18, 54, 66, (lx, ly) => {
  const r = rxp(ly, 0);
  if (r <= 0) return null;
  const nx = (lx - 34) / r;
  if (nx < -1 || nx > 1) return null;
  return 0.05 + 0.4 * clamp(0.5 + 0.55 * (-0.45 * nx * 0.95 - 0.55 * (ly - 44) / 24 + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx))), 0, 1);
}, { rim: 3 });
// 腹板
shape(14, 18, 54, 66, (lx, ly) => {
  const r = rxp(ly, 2.8);
  if (r <= 0 || ly < 24) return null;
  const nx = (lx - 34) / r;
  if (nx < -1 || nx > 1) return null;
  const grain = (Math.floor(lx * 1.3) % 3 === 0) ? -0.13 : 0;
  return 0.58 + 0.28 * (0.5 - 0.5 * nx) + grain + (rnd(lx * 3, ly * 3) > 0.93 ? -0.12 : 0);
}, { rim: 2 });
// 半月の音穴
poly([[24, 38], [27.5, 36], [29, 39], [28, 44], [25, 45], [26.6, 41]], B);
poly([[44, 38], [40.5, 36], [39, 39], [40, 44], [43, 45], [41.4, 41]], B);
// 撥皮
rect(27, 54.5, 14, 4.2, W, { rim: 2 });
rect(29, 56, 10, 1, 0.2);
xf(0, 0, 0, 0, 0);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
wipe(Ld); use(Ld);
xf(0.72, 34, 38, -2, -1);
// 弦
const t0 = 14 / N;
const amp = u > t0 ? 2.8 * Math.exp(-(u - t0) * 7.5) : 0;
for (let k = 0; k < 4; k++) {
  const sx = 31.2 + k * 1.2, ex = 29.8 + k * 2.8;
  const off = amp * Math.sin((f - 14) * (2.3 + k * 0.35) + k) * (k % 2 ? -1 : 1);
  const mx = (sx + ex) / 2 + off;
  seg(sx, 20, mx, 40, 0.8, 0.8, B);
  seg(mx, 40, ex, 56, 0.8, 0.8, B);
}
for (let k = 0; k < 4; k++) {
  const sx = 31.2 + k * 1.2, ex = 29.8 + k * 2.8;
  const off = amp * Math.sin((f - 14) * (2.3 + k * 0.35) + k) * (k % 2 ? -1 : 1);
  const mx = (sx + ex) / 2 + off;
  seg(sx, 20, mx, 40, 0.38, 0.38, W);
  seg(mx, 40, ex, 56, 0.38, 0.38, W);
}
// 撥
const ss = u < 0.08 ? 0 : u < 0.3 ? sm((u - 0.08) / 0.22) : 1;
const rr = u < 0.3 ? 0 : u < 0.46 ? sm((u - 0.3) / 0.16) : 1;
const px = 47 - 20 * ss * (1 - rr), py = 44 + 3 * ss * (1 - rr) - 11 * Math.sin(Math.PI * rr) * (u >= 0.3 ? 1 : 0);
poly([[px - 4, py + 1], [px + 3, py - 7], [px + 11, py - 8], [px + 14, py - 1], [px + 12, py + 7], [px + 4, py + 8]],
  (lx, ly) => 0.82 + 0.16 * ((lx - px) / 14) - (ly > py + 4 ? 0.12 : 0), { rim: 3 });
seg(px + 4, py + 1, px + 12, py + 3, 0.5, 0.5, B, { clip: true });
seg(px - 3, py + 0.5, px + 3, py - 3, 0.5, 0.5, 0.3, { clip: true });
xf(0, 0, 0, 0, 0);
place(Lb, 0, 0, 0, 0, 0);
place(Ld, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return biwa_lute_mono;
},
function(){
const akabeko_toy_mono = (() => {
  // 赤べこ 1bit 12fps 48コマ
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


const Lbk = mkLayer(), Ltl = mkLayer(), Lbd = mkLayer(), Lnk = mkLayer(), Lhd = mkLayer();
function spot(cx, cy, r) {
  ell(cx, cy, r, r, W, W, { rim: 2 });
  ell(cx + 0.2, cy + 0.2, r * 0.52, r * 0.52, B, B);
}
use(Lbk);
shape(21, 43, 26, 58, (lx) => 0.1 + 0.3 * (1 - Math.abs((lx - 21) / 5 - 0.35)), { rim: 3 });
rect(21, 56, 6, 3, B);
shape(38, 43, 43, 58, (lx) => 0.1 + 0.3 * (1 - Math.abs((lx - 38) / 5 - 0.35)), { rim: 3 });
rect(38, 56, 6, 3, B);
use(Ltl);
seg(14, 36, 9, 31, 1.5, 1.2, B);
ell(7, 28.5, 2.6, 3.4, 0.2, 0.5, { rim: 3 });
use(Lbd);
ell(30, 38, 18, 12, 0.2, 0.62, { rim: 3, gloss: true });
shape(14, 44, 20, 58, (lx) => 0.2 + 0.35 * (1 - Math.abs((lx - 14) / 6 - 0.35)), { rim: 3 });
rect(14, 56, 7, 3, B);
shape(32, 44, 38, 58, (lx) => 0.2 + 0.35 * (1 - Math.abs((lx - 32) / 6 - 0.35)), { rim: 3 });
rect(32, 56, 7, 3, B);
rect(14, 52, 7, 1, W); rect(32, 52, 7, 1, W);
spot(22, 35, 3.8); spot(32, 42, 3.5); spot(25, 46, 2.5); spot(33, 31.5, 2.6);
ell(19, 30, 1.6, 3.6, 0.95, 0.95, { clip: true });
use(Lnk);
seg(37, 37, 45, 32, 6.5, 5.5, (lx, ly) => 0.22 + 0.25 * clamp((37 - lx) * 0.05 + 0.5, 0, 1), { rim: 3 });
use(Lhd);
ell(43.5, 27.5, 3.6, 2.4, 0.2, 0.5, { rim: 3 });
seg(48, 26, 46, 19.5, 2.3, 1.3, W, { rim: 2 });
seg(53, 25.5, 56, 19.5, 2.1, 1.2, W, { rim: 2 });
ell(50, 33, 9, 8.2, 0.2, 0.68, { rim: 3, gloss: true });
ell(58, 37, 4.4, 3.6, 0.45, 0.8, { rim: 3 });
ell(60.4, 36.3, 1.5, 1.3, B, B);
ell(57.6, 40.2, 0.9, 0.7, B, B);
ell(53, 31, 2.9, 3.1, W, W, { rim: 2 });
ell(53.5, 31.4, 1.5, 1.8, B, B);
seg(50.2, 27.6, 55.8, 26.8, 0.8, 0.8, B);
spot(48, 27.6, 1.9);
ell(48.2, 38.8, 2.4, 1.4, 0.82, 0.82, { clip: true });

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
const th = 0.3 * (0.5 - 0.5 * Math.cos(2 * ph));
place(Lbk, 0, 0, 0, 0, 0);
place(Ltl, 0.18 * Math.sin(ph), 14, 36, 0, 0);
place(Lbd, 0, 0, 0, 0, 0);
place(Lnk, 0, 0, 0, 0, 0);
place(Lhd, th, 43, 33, 0, 0);
flush(null);

    return present();
  };
})();
return akabeko_toy_mono;
},
function(){
const kokeshi_doll_mono = (() => {
  // こけし 1bit 12fps 48コマ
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


const Lk = mkLayer(), Lf = mkLayer();
const hwAt = ly => 6.6 + 1.7 * Math.sin(Math.PI * Math.min(1, (ly - 27) / 38));
use(Lk);
rect(31, 25, 7, 5, 0.85, { rim: 2 });
shape(24, 27, 44, 64, (lx, ly) => {
  if (ly < 28 || ly > 62) return null;
  const hw = hwAt(ly);
  const t = (lx - (34 - hw)) / (2 * hw);
  if (t < 0 || t > 1) return null;
  let v = 0.6 + (1 - Math.abs(t - 0.32) * 1.7) * 0.4;
  if (ly < 31) return 0.3 + 0.1 * (1 - t);
  if (ly >= 47 && ly < 48) return B;
  if (ly >= 48 && ly < 51.5) return 0.35 + 0.1 * (1 - t) + (((Math.floor(lx) + Math.floor(ly)) & 1) ? 0.25 : 0);
  if (ly >= 51.5 && ly < 52.5) return B;
  if (ly >= 57.5 && ly < 60) return 0.3 + 0.1 * (1 - t);
  return v - (rnd(lx * 2, ly * 2) > 0.95 ? 0.15 : 0);
}, { rim: 3 });
ell(34, 62, hwAt(62), 1.9, 0.5, 0.8, { clip: true });
rect(26, 62, 17, 0.9, B);
// 髪
ell(34, 16, 12, 11.5, 0.05, 0.3, { rim: 3, gloss: true });
// 顔
ell(34, 19.5, 9.2, 8.4, 0.9, 1.0, { rim: 3 });
ell(24.6, 20.5, 3.4, 7, 0.05, 0.3, { rim: 2 });
ell(43.4, 20.5, 3.4, 7, 0.05, 0.3, { rim: 2 });
shape(22, 6, 46, 20, (lx, ly) => {
  const nx = (lx - 34) / 12, ny = (ly - 16) / 11.5;
  if (nx * nx + ny * ny >= 1) return null;
  if (ly > 15.2 + 1.3 * Math.cos((lx - 34) * 0.95) + Math.abs(lx - 34) * 0.2) return null;
  return 0.08 + 0.25 * clamp(0.5 - 0.5 * nx - 0.3 * ny, 0, 1);
}, { rim: 3 });
ell(30.5, 9, 1.8, 1.2, 0.9, 0.9, { clip: true });
// 顔のパーツ
seg(28, 20.8, 31.6, 20.8, 0.7, 0.7, B);
seg(36.4, 20.8, 40, 20.8, 0.7, 0.7, B);
ell(34, 22.8, 0.7, 0.5, 0.2, 0.2);
seg(32.6, 25.4, 35.4, 25.4, 0.8, 0.8, B);
ell(28.4, 23.8, 1.8, 1.1, 0.45, 0.45);
ell(39.6, 23.8, 1.8, 1.1, 0.45, 0.45);
// 葉
seg(27.5, 43.5, 30.5, 40.5, 1.3, 0.8, B);
seg(40.5, 43.5, 37.5, 40.5, 1.3, 0.8, B);
seg(28, 34, 31, 36.5, 1.1, 0.7, B);
seg(40, 34, 37, 36.5, 1.1, 0.7, B);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
const ang = 0.075 * Math.sin(ph);
place(Lk, ang, 34, 62, 0, 0);
wipe(Lf); use(Lf);
const act = Math.floor(f / 4) % 10;
for (let k = 0; k < 10; k++) {
  const an = k * Math.PI / 5;
  ell(34 + Math.cos(an) * 3.9, 39 + Math.sin(an) * 3.9, 2.5, 2.5, k === act ? 1 : 0.4, k === act ? 1 : 0.55, { rim: 2 });
}
ell(34, 39, 2.5, 2.5, W, W, { rim: 2 });
ell(34, 39, 1.1, 1.1, B, B);
place(Lf, ang, 34, 62, 0, 0);
flush([0.7, 0.7, -20 + 240 * f / N, 14, 0.25]);

    return present();
  };
})();
return kokeshi_doll_mono;
},
function(){
const temari_ball_mono = (() => {
  // 手毬 1bit 12fps 48コマ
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


const Lt = mkLayer();
const R0 = 25, CX = 34, CY = 34, TILT = 0.5;
const CEN = [];
for (let k = 0; k < 6; k++) for (const la of [0.62, -0.62]) {
  const lo2 = Math.PI / 6 + k * Math.PI / 3;
  CEN.push([Math.cos(la) * Math.cos(lo2), Math.sin(la), Math.cos(la) * Math.sin(lo2)]);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
const ca = Math.cos(ph), sa = Math.sin(ph), ct = Math.cos(TILT), st = Math.sin(TILT);
wipe(Lt); use(Lt);
shape(CX - R0, CY - R0, CX + R0, CY + R0, (lx, ly) => {
  const nx = (lx - CX) / R0, ny = (ly - CY) / R0, d = nx * nx + ny * ny;
  if (d >= 1) return null;
  const nz = Math.sqrt(1 - d);
  const y1 = ny * ct - nz * st, z1 = ny * st + nz * ct;
  const qx = nx * ca + z1 * sa, qy = y1, qz = -nx * sa + z1 * ca;
  let col = 0;
  const ay = Math.abs(qy);
  if (ay < 0.1) col = 3; else if (ay < 0.16) col = 2; else if (ay < 0.195) col = 1;
  for (let k = 0; k < 3; k++) {
    const th = k * Math.PI / 3;
    const dd = Math.abs(qx * Math.cos(th) + qz * Math.sin(th));
    if (dd < 0.07) col = 3;
    else if (dd < 0.115 && col < 2) col = 2;
    else if (dd < 0.15 && col < 1) col = 1;
  }
  if (ay > 0.955) col = ay > 0.985 ? 4 : 3;
  for (let i = 0; i < 12; i++) {
    const c = CEN[i];
    const dp = qx * c[0] + qy * c[1] + qz * c[2];
    if (dp > 0.994) { col = 4; break; }
    if (dp > 0.972) { col = 3; break; }
    if (dp > 0.945 && col === 0) { col = 2; break; }
  }
  const v = clamp(0.5 + 0.55 * (-0.45 * nx - 0.55 * ny + 0.7 * nz), 0, 1);
  if (col === 0) return 0.04 + v * 0.26;
  if (col === 2) return 0.34 + v * 0.22;
  if (col === 1) return 0.8 + v * 0.2;
  if (col === 3) return 0.62 + v * 0.2;
  return 1;
}, { rim: 3 });
place(Lt, 0, 0, 0, 0, 0);
flush(null);
for (let i = 0; i < 12; i++) {
  const c = CEN[i];
  const x1 = c[0] * ca - c[2] * sa, z1 = c[0] * sa + c[2] * ca, y1 = c[1];
  const ny = y1 * ct + z1 * st, nz = -y1 * st + z1 * ct;
  if (nz < 0.35) continue;
  const b = 0.5 + 0.5 * Math.sin(ph * 2 + i * 2.1);
  if (b > 0.9) spark(CX + x1 * R0, CY + ny * R0, 3);
}

    return present();
  };
})();
return temari_ball_mono;
},
function(){
const daruma_otoshi_mono = (() => {
  // だるま落とし 1bit 12fps 48コマ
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
const sm = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
function dsk(cx, cy, w, h, kind) {
  const hw = w / 2, hh = h / 2;
  shape(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly) => {
    const nx = (lx - cx) / hw, ny = (ly - cy) / hh;
    if (Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4) >= 1) return null;
    const lit = 0.5 - 0.5 * ny - 0.14 * nx - 0.12 * nx * nx;
    if (kind === 0) return 0.28 + lit * 0.3;
    if (kind === 1) return 0.8 + lit * 0.2;
    if (kind === 2) return 0.08 + lit * 0.2;
    return (((Math.floor(lx) + Math.floor(ly)) & 3) === 0 ? 0.35 : 0.58) + lit * 0.2;
  }, { rim: 3 });
  rect(Math.round(cx - hw + 3), Math.round(cy - hh + 1), 5, 1, W, { clip: true });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
const ma = u < 0.3 ? 0.85 * (1 - sm(u / 0.3)) : u < 0.6 ? 0.85 * sm((u - 0.3) / 0.3) : 0.85;
let dxb = 0;
if (u >= 0.27 && u < 0.31) dxb = -8 * sm((u - 0.27) / 0.04);
else if (u >= 0.31 && u < 0.62) dxb = -8 * (1 - sm((u - 0.31) / 0.31));
const dy = 2.4 * Math.abs(dxb) / 8;
wipe(L); use(L);
dsk(23, 57, 24, 8, 0);
dsk(23, 49, 22, 8, 1);
dsk(23 + dxb, 41, 22, 8, 2);
dsk(23, 33 + dy, 22, 8, 3);
// だるまの頭
const hy = 21 + dy;
ell(23, hy, 10.8, 10.2, 0.18, 0.55, { rim: 3, gloss: true });
ell(23, hy + 1, 7.8, 6.8, 0.92, 1.0, { rim: 2 });
seg(18, hy - 3.6, 21.4, hy - 5.2, 0.9, 0.9, B);
seg(28, hy - 3.6, 24.6, hy - 5.2, 0.9, 0.9, B);
ell(19.6, hy - 0.5, 2.3, 2.1, B, B);
ell(26.4, hy - 0.5, 2.3, 2.1, B, B);
rect(18.8, hy - 1.6, 1.1, 1.1, W);
rect(25.6, hy - 1.6, 1.1, 1.1, W);
seg(22, hy + 3.4, 18.6, hy + 4.4, 0.8, 0.5, B);
seg(24, hy + 3.4, 27.4, hy + 4.4, 0.8, 0.5, B);
ell(16.8, hy + 2.6, 1.6, 1, 0.4, 0.4);
ell(29.2, hy + 2.6, 1.6, 1, 0.4, 0.4);
// 小槌
xf(ma, 56, 41, 0, 0);
seg(41, 41, 56.5, 41, 1.9, 2.1, 0.55, { rim: 3 });
shape(34, 33, 41, 49, (lx) => 0.25 + 0.5 * (1 - Math.abs((lx - 34) / 7 - 0.35)), { rim: 3 });
rect(34, 36, 8, 1, B, { clip: true }); rect(34, 45, 8, 1, B, { clip: true });
xf(0, 0, 0, 0, 0);
place(L, 0, 0, 0, 0, 0);
flush(null);
if (u >= 0.28 && u < 0.36) spark(36, 41, u < 0.32 ? 5 : 3);

    return present();
  };
})();
return daruma_otoshi_mono;
},
function(){
const paper_balloon_mono = (() => {
  // 紙風船 1bit 12fps 48コマ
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
const TONES = [0.22, 0.92, 0.55, 1.0];
function balloon(cx, cy, rx, ry) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    if (Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(ny), 2.4) >= 1) return null;
    const q = nx / Math.sqrt(Math.max(0.2, 1 - ny * ny * 0.75));
    const lon = Math.asin(q < -1 ? -1 : q > 1 ? 1 : q) + 0.55;
    const pos = (lon + Math.PI / 2) / (Math.PI / 4.2);
    const idx = Math.floor(pos), fr = pos - idx;
    if (fr < 0.07 || fr > 0.93) return B;
    const shade = (-0.45 * nx * 0.8 - 0.55 * ny * 0.8) * 0.3;
    const base = TONES[((idx % 4) + 4) % 4];
    const pat = (((idx % 4) + 4) % 4) === 2 ? (((Math.floor(lx) + Math.floor(ly)) & 1) ? 0.12 : -0.12) : 0;
    return clamp(base + shade + pat, 0.04, 1);
  }, { rim: 3 });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
let hop = 0, s = 0;
if (u < 0.6) hop = 11 * Math.sin(Math.PI * u / 0.6);
else if (u < 0.76) s = Math.sin(Math.PI * (u - 0.6) / 0.16);
else if (u < 0.9) s = -0.4 * Math.sin(Math.PI * (u - 0.76) / 0.14);
const rx = 24 * (1 + 0.15 * s), ry = 20.5 * (1 - 0.2 * s);
const cy = 57 - ry - hop;
wipe(L); use(L);
balloon(34, cy, rx, ry);
ell(34, cy - ry + 1.8, 3.6, 1.5, B, B);
ell(34, cy + ry - 1.8, 3.6, 1.5, B, B);
rect(33, Math.round(cy - ry + 2.8), 2, 1, W);
ell(23, cy - 8, 2.2, 4.4, W, W, { clip: true });
rect(27, Math.round(cy - 13), 1.4, 1.4, W, { clip: true });
if (s > 0.25) {
  const by = cy + ry;
  seg(34 - 11, by - 4, 34 - 7, by - 2.4, 0.6, 0.6, B, { clip: true });
  seg(34 + 11, by - 4, 34 + 7, by - 2.4, 0.6, 0.6, B, { clip: true });
  seg(34 - 4, by - 1.6, 34 + 4, by - 1.4, 0.5, 0.5, B, { clip: true });
}
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return paper_balloon_mono;
},
function(){
const fukimodoshi_mono = (() => {
  // 吹き戻し 1bit 12fps 48コマ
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
const sm = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
const e = u < 0.1 ? 0 : u < 0.3 ? sm((u - 0.1) / 0.2) : u < 0.5 ? 1 : u < 0.8 ? 1 - sm((u - 0.5) / 0.3) : 0;
const ls = 22 * e, rc = 13 - 4.5 * e;
const xe = 22 + ls;
wipe(L); use(L);
if (ls > 0.5) {
  shape(20, 28, xe + 2, 40, (lx, ly) => {
    const ny = (ly - 34) / 4.6;
    if (ny < -1 || ny > 1 || lx > xe + 1) return null;
    const w = (lx - 21) + (ly - 34) * 1.1 + 200;
    const fr = (w / 3.6) % 1;
    const idx = Math.floor(w / 3.6) & 1;
    if (fr < 0.16) return B;
    return (idx ? 0.28 : 0.9) + (0.5 - 0.5 * ny) * 0.1;
  }, { rim: 3 });
}
const ccx = xe + rc * 0.75, ccy = 34;
const spin = e * 1.2;
shape(ccx - rc, ccy - rc, ccx + rc, ccy + rc, (lx, ly) => {
  const dx = lx - ccx, dy = ly - ccy, r = Math.sqrt(dx * dx + dy * dy);
  if (r >= rc) return null;
  if (r < 1.6) return B;
  const an = Math.atan2(dy, dx);
  const w = (r / rc) * 2.3 + an / (2 * Math.PI) + spin;
  const idx = Math.floor(w * 2) & 1;
  const fr2 = (w * 2) - Math.floor(w * 2);
  if (fr2 < 0.2) return B;
  const lit = clamp(0.5 + 0.4 * (-dx / rc * 0.5 - dy / rc * 0.5), 0, 1);
  return (idx ? 0.28 : 0.92) + lit * 0.08;
}, { rim: 3 });
// 吹き口
seg(8, 34, 22, 34, 3, 5.2, (lx, ly) => 0.45 + 0.4 * clamp(0.5 - (ly - 34) / 10, 0, 1) * 0.0 + (ly < 34 ? 0.12 : -0.08), { rim: 3 });
ell(7.5, 34, 2.4, 3.6, W, W, { rim: 2 });
ell(7.5, 34, 1.0, 2.0, B, B);
rect(20, 29, 3, 10, W, { rim: 2 });
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return fukimodoshi_mono;
},
function(){
const otedama_bags_mono = (() => {
  // お手玉 1bit 12fps 48コマ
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
function bag(cx, cy, ang, kind) {
  xf(ang, cx, cy, 0, 0);
  shape(cx - 14, cy - 12, cx + 14, cy + 12, (lx, ly) => {
    const nx = (lx - cx) / 12.5, ny = (ly - cy) / 9.5, m = Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3);
    if (m >= 1) return null;
    let v = 0.42 + 0.5 * (1 - m) - 0.2 * nx - 0.28 * ny;
    if (m > 0.68 && m < 0.78) return B;
    const x = Math.floor(lx - cx + 40), y = Math.floor(ly - cy + 40);
    if (kind === 0) {
      v = 0.14 + v * 0.3;
      if (((x + (y >> 1 & 1) * 2) % 4 === 0) && (y % 3 === 0) && m < 0.62) return W;
      return v;
    }
    if (kind === 1) {
      v = 0.88 + (v - 0.5) * 0.2;
      if (m < 0.62 && ((x + y) % 5 === 0 || (x - y + 80) % 5 === 0)) return B;
      return v;
    }
    v = 0.48 + (v - 0.5) * 0.25;
    if (m < 0.62 && ((x + y) % 6 < 2)) return B;
    return v;
  }, { rim: 3 });
  rect(Math.round(cx) - 1, Math.round(cy) - 1, 3, 3, B);
  xf(0, 0, 0, 0, 0);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
const bags = [];
for (let i = 0; i < 3; i++) {
  const th = ph + i * 2 * Math.PI / 3;
  bags.push({ x: 34 + 15 * Math.cos(th), y: 36 + 9 * Math.sin(th), a: 0.3 * Math.sin(th * 2 + i), k: i, d: Math.sin(th) });
}
bags.sort((p, q) => p.d - q.d);
wipe(L); use(L);
for (const b of bags) bag(b.x, b.y, b.a, b.k);
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return otedama_bags_mono;
},
function(){
const menko_discs_mono = (() => {
  // めんこ 1bit 12fps 48コマ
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
const sm = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
function faceA(nx, ny) {
  const r = Math.sqrt(nx * nx + ny * ny), an = Math.atan2(ny, nx);
  const lit = 0.1 * (-ny - nx);
  if (r > 0.86) return (Math.floor((an + 3.2) * 6) % 2 ? 0.2 : 0.75) + lit;
  if (r > 0.76) return 0.98;
  if (r < 0.14) return 0.95;
  if (r < 0.32) return 0.98 - (r > 0.26 ? 0.8 : 0);
  const sec = Math.floor((an + Math.PI) / (2 * Math.PI) * 16);
  if (r < 0.4) return 0.1;
  return ((sec & 1) ? 0.18 : 0.52) + lit + (r > 0.64 ? -0.06 : 0);
}
function faceB(nx, ny) {
  const r = Math.sqrt(nx * nx + ny * ny), an = Math.atan2(ny, nx);
  const lit = 0.1 * (-ny - nx);
  if (r > 0.86) return 0.12;
  if (r > 0.76) return 0.98;
  const rs = 0.7 * (0.38 + 0.62 * Math.pow(Math.abs(Math.cos(2.5 * (an + Math.PI / 2))), 1.6));
  if (r < 0.2) return 0.1;
  if (r < rs) return 0.9 + lit * 0.5;
  return 0.4 + lit;
}
function menko(cx, cy, R, c, side) {
  const ry = Math.max(R * Math.abs(c), 2.2);
  // 厚み
  ell(cx, cy + 2.6, R, ry, B, B);
  rect(Math.round(cx - R), Math.round(cy), Math.round(R * 2) + 1, 3, (lx) => {
    const nx = (lx - cx) / R;
    return nx * nx < 0.96 ? B : null;
  });
  shape(cx - R, cy - ry, cx + R, cy + ry, (lx, ly) => {
    const nx = (lx - cx) / R, ny = (ly - cy) / ry;
    if (nx * nx + ny * ny >= 1) return null;
    return side ? faceB(nx, ny) : faceA(nx, ny);
  }, { rim: 3 });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
wipe(L); use(L);
menko(25, 41, 17.5, 1, 1);
let phi = 0, hop = 0;
if (u >= 0.05 && u < 0.45) { const t = (u - 0.05) / 0.4; phi = Math.PI * sm(t); hop = 9 * Math.sin(Math.PI * t); }
else if (u >= 0.45 && u < 0.55) phi = Math.PI;
else if (u >= 0.55 && u < 0.95) { const t = (u - 0.55) / 0.4; phi = Math.PI + Math.PI * sm(t); hop = 9 * Math.sin(Math.PI * t); }
else if (u >= 0.95) phi = 2 * Math.PI;
const c = Math.cos(phi);
menko(42, 31 - hop, 17.5, c, c < 0 ? 1 : 0);
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return menko_discs_mono;
}
]);
