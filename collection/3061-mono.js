window.pixelBatch("3061-mono",[
function(){
const fukuwarai_board_mono = (() => {
  // 福笑い 1bit 12fps 48コマ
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
function brow(cx, cy, dx, dy, rot, flip) {
  xf(rot, cx, cy, dx, dy);
  const s = flip ? -1 : 1;
  seg(cx - 5.5 * s, cy + 1.6, cx - 2 * s, cy - 0.6, 1.2, 1.7, B);
  seg(cx - 2 * s, cy - 0.6, cx + 2.5 * s, cy - 1, 1.7, 1.6, B);
  seg(cx + 2.5 * s, cy - 1, cx + 6 * s, cy + 1.2, 1.6, 0.9, B);
  xf(0, 0, 0, 0, 0);
}
function eye(cx, cy, dx, dy) {
  xf(0, cx, cy, dx, dy);
  seg(cx - 3.4, cy + 0.8, cx, cy - 1.2, 0.8, 1.0, B);
  seg(cx, cy - 1.2, cx + 3.4, cy + 0.8, 1.0, 0.8, B);
  xf(0, 0, 0, 0, 0);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
const a = sm(0.5 - 0.75 * Math.cos(ph));
wipe(L); use(L);
// 髪
ell(34, 23, 23, 18, 0.06, 0.3, { rim: 3, gloss: true });
ell(12.5, 33, 5, 8.5, 0.06, 0.3, { rim: 3 });
ell(55.5, 33, 5, 8.5, 0.06, 0.3, { rim: 3 });
// 顔
ell(34, 37, 20.5, 22, 0.86, 1.0, { rim: 3 });
seg(34, 5, 34, 14, 0.9, 0.9, B, { clip: true });
seg(27, 8, 22, 14, 0.5, 0.5, 0.9, { clip: true });
seg(41, 8, 46, 14, 0.5, 0.5, 0.9, { clip: true });
ell(54, 26.5, 2.2, 2.2, W, W, { rim: 2 });
ell(54, 26.5, 0.8, 0.8, B, B);
// パーツ
brow(25, 24.5, -3.2 * a, -4.2 * a, 0.5 * a, false);
brow(43, 24.5, 1.5 * a, 3 * a, -0.4 * a, true);
eye(26.5, 31.5, 1.6 * a, 0.5 * a);
eye(41.5, 31.5, 0, -1 * a);
ell(21 - 3.4 * a, 41 + 3 * a, 5.4, 4.8, 0.42, 0.6, { rim: 2 });
ell(47 + 2.4 * a, 41 - 4.2 * a, 5.4, 4.8, 0.42, 0.6, { rim: 2 });
const nx = 34 + 1.6 * a, ny = 39 - 1.6 * a;
ell(nx, ny, 2.6, 2.1, 0.55, 0.95, { rim: 2 });
rect(Math.round(nx) - 1.6, Math.round(ny) + 1, 1.2, 1.2, B);
rect(Math.round(nx) + 1, Math.round(ny) + 1, 1.2, 1.2, B);
const mx = 34 + 2.2 * a, my = 48 + 1.2 * a;
ell(mx, my, 4.4, 2.7, 0.15, 0.4, { rim: 2 });
seg(mx - 3, my - 0.4, mx + 3, my - 0.4, 0.45, 0.45, W, { clip: true });
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return fukuwarai_board_mono;
},
function(){
const kintsugi_bowl_mono = (() => {
  // 金継ぎの器 1bit 12fps 48コマ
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
const MAIN = [[41, 19.5], [38, 26], [42.5, 31], [37, 38], [40.5, 44], [35, 50.5]];
const BR1 = [[38, 26], [31.5, 29], [29.5, 35.5]];
const BR2 = [[37, 38], [30.5, 42], [27.5, 47]];
const hwAt = y => { const t = (y - 17) / 34; return 24.5 * Math.sqrt(1 - Math.pow((t < 0 ? 0 : t) * 0.88, 2)); };
function xAt(y) {
  for (let i = 1; i < MAIN.length; i++) {
    const a = MAIN[i - 1], b = MAIN[i];
    if (y >= a[1] && y <= b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
  }
  return 38;
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
const p = u < 0.06 ? 0 : u < 0.72 ? (u - 0.06) / 0.66 : 1.2;
const yl = 52 - 36 * p;
wipe(L); use(L);
// 高台
shape(22, 50, 46, 58, (lx, ly) => {
  if (ly > 57.2 && Math.abs(lx - 34) > 8.5) return null;
  const t = (lx - 23) / 22;
  if (t < 0 || t > 1) return null;
  return 0.3 + (1 - Math.abs(t - 0.3) * 1.6) * 0.3 - (ly > 55 ? 0.12 : 0);
}, { rim: 3 });
// 器の胴
shape(8, 12, 60, 60, (lx, ly) => {
  if (ly < 17 || ly > 51.5) return null;
  const hw = hwAt(ly);
  const t = (lx - (34 - hw)) / (2 * hw);
  if (t < 0 || t > 1) return null;
  let v = 1 - Math.abs(t - 0.3) * 1.55;
  let tone = 0.08 + v * 0.34;
  if (t > 0.17 && t < 0.25 && ly > 22 && ly < 40) tone = 0.92;
  if (ly > 47) tone -= 0.1;
  if (rnd(Math.floor(lx / 2), Math.floor(ly / 3)) > 0.93) tone += 0.1;
  return tone;
}, { rim: 3 });
// 口縁と内側
ell(34, 17, 24.8, 4.8, 0.7, 0.95, { rim: 3 });
ell(34, 17.5, 22.8, 3.4, 0.1, 0.3, { rim: 2 });
// 金継ぎ
const gold = (lx, ly, x, y) => {
  const d = Math.abs(ly - yl);
  if (d < 2.2) return W;
  return 0.62 + (((x + y) & 1) ? 0.1 : -0.1);
};
for (const path of [MAIN, BR1, BR2]) {
  const r = path === MAIN ? 1.6 : 1.25;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    seg(a[0], a[1], b[0], b[1], r + 0.6, r + 0.6, B, { clip: true });
  }
}
for (const path of [MAIN, BR1, BR2]) {
  const r = path === MAIN ? 1.6 : 1.25;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    seg(a[0], a[1], b[0], b[1], r, r, gold);
  }
}
place(L, 0, 0, 0, 0, 0);
flush(null);
if (yl > 21 && yl < 51) spark(xAt(yl), yl, 5);

    return present();
  };
})();
return kintsugi_bowl_mono;
},
function(){
const edo_kiriko_mono = (() => {
  // 江戸切子グラス 1bit 12fps 48コマ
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
const hwAt = y => 19 - 3.2 * (y - 15) / 42;
const STAR = [];
for (let k = 0; k < 16; k++) {
  const a = k * Math.PI / 8, r = k & 1 ? 3.4 : 9;
  STAR.push([34 + Math.cos(a) * r, 46 + Math.sin(a) * r]);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
const s0 = u < 0.08 ? -40 : u < 0.72 ? -26 + 64 * (u - 0.08) / 0.64 : 60;
wipe(L); use(L);
shape(12, 12, 56, 62, (lx, ly) => {
  if (ly < 15) return null;
  const hw = hwAt(ly);
  const nx = (lx - 34) / hw;
  if (nx < -1 || nx > 1) return null;
  if (ly > 57 + 3.4 * Math.sqrt(1 - nx * nx)) return null;
  const arc = Math.asin(nx * 0.97) * hw * 1.2;
  const inBand = Math.abs((lx - 0.9 * ly) - s0) < 3.2;
  const v = 1 - Math.abs(nx + 0.4) * 0.75;
  if (ly < 25) {
    if (inBand) return W;
    if (nx > -0.88 && nx < -0.7) return W;
    return 0.72 + v * 0.15 - (nx > 0.6 ? 0.2 : 0);
  }
  if (ly < 28) {
    if (inBand) return W;
    return ((Math.floor(lx) + Math.floor(ly)) & 1) || ly > 26.5 ? 0.3 + v * 0.1 : 0.8;
  }
  if (ly > 51) {
    if (inBand) return W;
    return 0.62 + v * 0.2 - (ly < 52 ? 0.35 : 0) - (nx > 0.55 ? 0.15 : 0);
  }
  const a1 = (arc + ly + 400) % 7, a2 = (arc - ly + 400) % 7;
  if (a1 < 1 || a2 < 1) return inBand ? W : 0.9;
  if (Math.abs(ly - 38) < 0.6) return inBand ? W : 0.9;
  if (inBand) return 0.78;
  return 0.1 + v * 0.22 - (nx > 0.55 ? 0.06 : 0);
}, { rim: 3 });
// 口縁
ell(34, 15.2, 19.2, 3.6, 0.7, 1.0, { rim: 3 });
ell(34, 15.8, 17.2, 2.4, 0.2, 0.45, { rim: 2 });
// 星のカット
poly(STAR, (lx, ly) => {
  const d = Math.abs((lx - 0.9 * ly) - s0);
  if (d < 3.2) return W;
  return (Math.floor(lx + ly) & 3) < 1 ? 0.95 : 0.55;
}, { rim: 2 });
ell(34, 46, 1.6, 1.6, B, B);
// 小さなダイヤ
for (const [cx, cy] of [[24, 33], [34, 33], [44, 33]]) {
  const lit = Math.abs((cx - 0.9 * cy) - s0) < 4.5;
  poly([[cx, cy - 2.6], [cx + 2.6, cy], [cx, cy + 2.6], [cx - 2.6, cy]], lit ? W : 0.95, { rim: 2 });
}
place(L, 0, 0, 0, 0, 0);
flush(null);
if (Math.abs((34 - 0.9 * 46) - s0) < 5) spark(34, 46, 6);
if (Math.abs((44 - 0.9 * 33) - s0) < 4.5) spark(44, 33, 4);
if (Math.abs((24 - 0.9 * 33) - s0) < 4.5) spark(24, 33, 4);

    return present();
  };
})();
return edo_kiriko_mono;
},
function(){
const lacquer_bowl_mono = (() => {
  // 漆塗りの椀 1bit 12fps 48コマ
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
const sphv = (nx, ny) => { const d = nx * nx + ny * ny; return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d); };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
const lf = u < 0.12 ? 0 : u < 0.38 ? 5 * sm((u - 0.12) / 0.26) : u < 0.56 ? 5 : u < 0.8 ? 5 * (1 - sm((u - 0.56) / 0.24)) : 0;
const ly0 = 33;
wipe(L); use(L);
// 高台
shape(24, 52, 44, 61, (lx, ly) => {
  const t = (lx - 25) / 18;
  if (t < 0 || t > 1) return null;
  if (ly > 59.4 && (t < 0.04 || t > 0.96)) return null;
  return 0.08 + 0.22 * (1 - Math.abs(t - 0.3) * 1.5);
}, { rim: 3 });
// 椀の胴
shape(8, 30, 60, 60, (lx, ly) => {
  const nx = (lx - 34) / 24, ny = (ly - ly0) / 24.5;
  if (ly < ly0 || nx * nx + ny * ny >= 1) return null;
  return 0.06 + 0.4 * clamp(sphv(nx * 0.95, ny * 0.95 - 0.28) * 0.72, 0, 1);
}, { rim: 3 });
// 内側の朱
ell(34, ly0, 24.2, 5, 0.1, 0.3, { rim: 3 });
ell(34, ly0 + 0.4, 22, 3.8, 0.45, 0.62, { rim: 2 });
// ふた
const cy = ly0 - lf;
shape(8, 12, 60, 44, (lx, ly) => {
  const nx = (lx - 34) / 24;
  let v = 0;
  if (ly <= cy) {
    const ny = (ly - cy) / 13;
    if (nx * nx + ny * ny >= 1) return null;
    v = sphv(nx * 0.95, ny * 0.95 + 0.12) * 0.74;
  } else {
    const ny = (ly - cy) / 4.8;
    if (nx * nx + ny * ny >= 1) return null;
    v = sphv(nx * 0.9, ny * 0.5 - 0.05) * 0.55;
  }
  if (ly > cy - 0.8 && ly < cy + 1.4 && Math.abs(nx) < 0.98) return 0.8;
  return 0.06 + 0.4 * clamp(v, 0, 1);
}, { rim: 3 });
// つまみ
ell(34, cy - 13.4, 7.8, 2.9, 0.1, 0.5, { rim: 3 });
ell(34, cy - 13.6, 5, 1.5, B, B);
// 金の紅葉
const mx = 34, my = cy - 6.4;
shape(mx - 9, my - 9, mx + 9, my + 10, (lx, ly) => {
  const dx = lx - mx, dy = ly - my, r = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx);
  const c = Math.cos(2.5 * (an + Math.PI / 2));
  const R = 7.8 * (0.34 + 0.66 * Math.pow(Math.abs(c), 0.7));
  if (dy > 0 && Math.abs(dx) < 0.8 && r < 9.2) return W;
  if (r >= R) return null;
  if (Math.abs(Math.sin(2.5 * (an + Math.PI / 2))) < 0.12 && r > 1.2) return B;
  return 0.92 - 0.2 * (dy / 8);
}, { rim: 2 });
// 艶
ell(18, ly0 + 11, 1.5, 5.5, W, W, { clip: true });
ell(21, cy - 9, 3.2, 1.3, W, W, { clip: true });
place(L, 0, 0, 0, 0, 0);
flush(null);
if (lf > 3) spark(52, ly0 - 1, 4);

    return present();
  };
})();
return lacquer_bowl_mono;
},
function(){
const tetsubin_kettle_mono = (() => {
  // 南部鉄瓶 1bit 12fps 48コマ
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


const Lk = mkLayer(), Ls = mkLayer();
use(Lk);
// つる
{
  let px = 13.5, py = 32;
  for (let k = 1; k <= 30; k++) {
    const a = Math.PI + Math.PI * k / 30;
    const nx = 34 + 21 * Math.cos(a), ny = 32 + 26 * Math.sin(a);
    seg(px, py, nx, ny, 2.3, 2.3, B);
    px = nx; py = ny;
  }
  px = 13.5; py = 32;
  for (let k = 1; k <= 30; k++) {
    const a = Math.PI + Math.PI * k / 30;
    const nx = 34 + 21 * Math.cos(a), ny = 32 + 26 * Math.sin(a);
    seg(px - 0.4, py - 0.4, nx - 0.4, ny - 0.4, 0.5, 0.5, W, { clip: true });
    px = nx; py = ny;
  }
}
// 注ぎ口
seg(15, 48, 9.5, 43.5, 5, 4.2, 0.2, { rim: 3 });
seg(9.5, 43.5, 6.5, 36, 4.2, 3.2, 0.2, { rim: 3 });
seg(6.5, 36, 8.2, 29.5, 3.2, 2.6, 0.2, { rim: 3 });
ell(8.2, 29, 2.8, 1.5, B, B);
// 胴（あられ模様）
shape(10, 18, 58, 62, (lx, ly) => {
  const nx = (lx - 34) / 22, ny = (ly - 40) / 18.8;
  if (nx * nx + ny * ny >= 1) return null;
  const row = Math.floor(ly / 2.8);
  const bx = (lx + (row & 1) * 1.6) / 3.2, by = ly / 2.8;
  const fx = bx - Math.floor(bx) - 0.5, fy = by - Math.floor(by) - 0.5;
  let b = 0;
  if (fx + fy < -0.36) b = 0.3; else if (fx + fy > 0.3) b = -0.22;
  const d = nx * nx + ny * ny;
  const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
  return clamp(0.08 + 0.3 * clamp(0.5 + 0.55 * v, 0, 1) + b * 0.6, 0, 1);
}, { rim: 3 });
// ふた
ell(34, 23.2, 11, 4.4, 0.22, 0.55, { rim: 3 });
ell(34, 17.6, 3.4, 3.2, 0.1, 0.4, { rim: 3 });
rect(30, 22, 9, 1, B, { clip: true });
ell(13.5, 33, 3, 3.6, 0.2, 0.5, { rim: 2 });
ell(54.5, 33, 3, 3.6, 0.2, 0.5, { rim: 2 });
ell(21, 36, 1.4, 6, W, W, { clip: true });
rect(25, 27, 2, 1.5, W, { clip: true });

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
place(Lk, 0, 0, 0, 0, 0);
wipe(Ls); use(Ls);
for (let k = 0; k < 4; k++) {
  const a = (u + k / 4) % 1;
  const r = 2.9 * Math.sin(Math.PI * a) + 0.5;
  ell(8.2 + 2.8 * Math.sin(a * 6 + k * 1.3), 26 - 17 * a, r, r, W, W, { rim: 2 });
}
const a2 = (u + 0.2) % 1;
const r2 = 2.4 * Math.sin(Math.PI * a2) + 0.5;
ell(40 + 2 * Math.sin(a2 * 5), 15 - 7 * a2, r2, r2, W, W, { rim: 2 });
place(Ls, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return tetsubin_kettle_mono;
},
function(){
const chasen_whisk_mono = (() => {
  // 茶筅 1bit 12fps 48コマ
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
const NS = 12;
const rad = s => 4.4 + 11.6 * Math.sin(Math.PI * Math.pow(s, 0.82));
const yy = s => 27 + 33 * s + (s > 0.88 ? -8 * (s - 0.88) : 0);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
const spin = 4 * (2 * Math.PI / NS) * (f / N);
const flex = 1 + 0.07 * Math.sin(2 * ph);
wipe(L); use(L);
// 持ち手
shape(29, 6, 39, 27, (lx, ly) => 0.35 + 0.55 * (1 - Math.abs((lx - 29) / 10 - 0.33) * 1.6) - (ly > 17 && ly < 20 ? 0.3 : 0), { rim: 3 });
ell(34, 6.4, 5.2, 1.8, 0.8, 1.0, { rim: 2 });
rect(29, 18, 11, 1.4, B, { clip: true });
// 穂先の芯
shape(14, 26, 54, 63, (lx, ly) => {
  if (ly < 27 || ly > 59) return null;
  const s = (ly - 27) / 33;
  const hw = rad(s) * flex * 0.58;
  const t = (lx - (34 - hw)) / (2 * hw);
  if (t < 0 || t > 1) return null;
  return 0.15 + 0.2 * (1 - Math.abs(t - 0.3));
}, { rim: 3 });
// 穂
const order = [];
for (let k = 0; k < NS; k++) order.push([k, Math.cos(2 * Math.PI * k / NS + spin)]);
order.sort((p, q) => p[1] - q[1]);
for (const [k, z] of order) {
  const a = 2 * Math.PI * k / NS + spin;
  const sn = Math.sin(a);
  const pts = [[34 + rad(0) * sn, yy(0)]];
  for (let i = 1; i <= 8; i++) {
    const s = i / 8;
    pts.push([34 + rad(s) * flex * sn * (1 + 0.02 * Math.sin(2 * ph + s * 3)), yy(s)]);
  }
  if (z >= 0) for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1.65, 1.5, B);
  const tone = z < 0 ? 0.45 : 0.88 + 0.1 * (-sn);
  for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1.0, 0.9, tone);
}
// 結い糸
rect(27, 26, 14, 2.2, 0.1, { rim: 2 });
rect(28, 28.4, 12, 1, 0.5);
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return chasen_whisk_mono;
},
function(){
const natsume_caddy_mono = (() => {
  // 棗 1bit 12fps 48コマ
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
const CY = 36, HW = 19.5, HH = 22.5, CUT = 29;
const sm = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const sphv = (nx, ny) => { const d = nx * nx + ny * ny; return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d); };
const inside = (lx, ly) => {
  const nx = (lx - 34) / HW, ny = (ly - CY) / HH;
  return Math.pow(Math.abs(nx), 3.4) + Math.pow(Math.abs(ny), 3.4) < 1;
};
function cloud(cx, cy, sc) {
  const cs = [[cx - 3.2 * sc, cy + 1.2 * sc, 2.7 * sc], [cx, cy - 0.6 * sc, 3.4 * sc], [cx + 3.4 * sc, cy + 1 * sc, 2.5 * sc], [cx + 0.6 * sc, cy + 2.6 * sc, 2.6 * sc]];
  shape(cx - 8 * sc, cy - 6 * sc, cx + 9 * sc, cy + 7 * sc, (lx, ly) => {
    let m = 99;
    for (const c of cs) {
      const d = Math.sqrt((lx - c[0]) * (lx - c[0]) + (ly - c[1]) * (ly - c[1])) - c[2];
      if (d < m) m = d;
    }
    if (m < 0 && m > -1.3) return W;
    if (m <= -1.3 && m > -2.8 && rnd(Math.floor(lx), Math.floor(ly)) > 0.75) return W;
    return null;
  }, { clip: true });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
const Lf = u < 0.14 ? 0 : u < 0.36 ? 5 * sm((u - 0.14) / 0.22) : u < 0.56 ? 5 : u < 0.8 ? 5 * (1 - sm((u - 0.56) / 0.24)) : 0;
wipe(L); use(L);
// 受け口
if (Lf > 0.3) {
  rect(18, Math.round(CUT - Lf - 1), 32, Math.ceil(Lf) + 3, (lx) => 0.5 + 0.3 * (1 - Math.abs((lx - 22) / 30)), { rim: 3 });
  rect(18, Math.round(CUT - Lf - 1), 32, 1, W);
}
// 身
shape(12, 10, 56, 62, (lx, ly) => {
  if (ly < CUT || !inside(lx, ly)) return null;
  const nx = (lx - 34) / HW, ny = (ly - CY) / HH;
  return 0.05 + 0.38 * clamp(0.5 + 0.55 * sphv(nx * 0.95, ny * 0.95) * 0.72, 0, 1);
}, { rim: 3 });
// ふた
shape(12, 4, 56, 40, (lx, ly) => {
  const sy = ly + Lf;
  if (sy >= CUT - 0.5 || !inside(lx, sy)) return null;
  const nx = (lx - 34) / HW, ny = (sy - CY) / HH;
  if (sy > CUT - 2.6) return 0.8;
  return 0.05 + 0.38 * clamp(0.5 + 0.55 * sphv(nx * 0.95, ny * 0.95) * 0.72, 0, 1);
}, { rim: 3 });
// 金の雲と金粉
cloud(27, 46, 1.25);
cloud(43, 40, 1.05);
cloud(27, 20 - Lf, 0.9);
shape(12, 10, 56, 62, (lx, ly, x, y) => rnd(x * 3, y * 7) > 0.97 ? W : null, { clip: true });
ell(20.5, 41, 1.4, 8, W, W, { clip: true });
rect(20, Math.round(19 - Lf), 2, 3, W, { clip: true });
place(L, 0, 0, 0, 0, 0);
flush(null);
if (Lf > 2.5) spark(50, Math.round(CUT - Lf - 1), 4);

    return present();
  };
})();
return natsume_caddy_mono;
},
function(){
const furoshiki_wrap_mono = (() => {
  // 風呂敷包み 1bit 12fps 48コマ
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
function swirl(cx, cy, s) {
  let px = cx, py = cy;
  for (let t = 0; t < 9; t++) {
    const an = t * 0.95 + 0.4, r = (0.5 + 0.34 * t) * s;
    const nx = cx + Math.cos(an) * r, ny = cy + Math.sin(an) * r;
    if (t > 0) seg(px, py, nx, ny, 0.55, 0.55, W, { clip: true });
    px = nx; py = ny;
  }
  seg(cx + 5 * s, cy + 1 * s, cx + 6 * s, cy, 0.5, 0.5, W, { clip: true });
  seg(cx - 4 * s, cy + 3 * s, cx - 5 * s, cy + 4 * s, 0.5, 0.5, W, { clip: true });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
wipe(L); use(L);
// 結び目の端
for (const sd of [-1, 1]) {
  const w1 = 1.6 * Math.sin(ph + (sd < 0 ? 0.4 : 2.3));
  const w2 = 3.2 * Math.sin(ph + (sd < 0 ? 1.2 : 3.1));
  const b = [34 + sd * 3, 18], m = [34 + sd * 9 + w1, 11 - 0.5 * w1], t = [34 + sd * 14 + w2, 6.5 + 0.6 * Math.abs(w2)];
  seg(b[0], b[1], m[0], m[1], 3, 2.6, 0.3, { rim: 3 });
  seg(m[0], m[1], t[0], t[1], 2.6, 1.7, 0.3, { rim: 3 });
  ell(m[0], m[1], 0.7, 0.7, W, W, { clip: true });
}
// 上のしぼり
shape(12, 16, 56, 38, (lx, ly) => {
  const nx = (lx - 34) / 20.5, ny = (ly - 37) / 19;
  if (ly > 37 || nx * nx + ny * ny >= 1) return null;
  const ang = Math.atan2(lx - 34, ly - 19.5);
  const fold = Math.sin(ang * 9);
  if (fold < -0.93) return B;
  return clamp(0.22 + 0.17 * fold - 0.1 * (ly - 19) / 18 - 0.1 * nx + 0.06 * Math.sin(lx * 0.35 - ph), 0.04, 0.8);
}, { rim: 3 });
// 箱を包んだ布
shape(10, 32, 58, 62, (lx, ly) => {
  const nx = (lx - 34) / 21, ny = (ly - 45.5) / 13.5;
  if (Math.pow(Math.abs(nx), 5) + Math.pow(Math.abs(ny), 5) >= 1) return null;
  let v = 0.32 - 0.1 * ny - 0.1 * nx + 0.07 * Math.sin(lx * 0.3 - ph) + 0.07 * Math.sin(ly * 0.5 + lx * 0.1);
  if (Math.abs(nx) > 0.88) v -= 0.1;
  if (ly < 34) v -= 0.15;
  if (Math.abs(lx - 22) < 0.5 && ly > 36) return B;
  if (Math.abs(lx - 46) < 0.5 && ly > 36) return B;
  return clamp(v, 0.04, 0.8);
}, { rim: 3 });
for (const [cx, cy] of [[20, 42], [34, 47], [48, 42], [27, 54], [41, 54]]) swirl(cx, cy, 1.5);
for (const [cx, cy] of [[25, 28], [43, 28], [34, 33]]) swirl(cx, cy, 1.1);
// 結び目
ell(34, 19.5, 5.6, 4.4, 0.15, 0.5, { rim: 3 });
seg(31, 19.8, 37, 18.8, 0.6, 0.6, W, { clip: true });
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return furoshiki_wrap_mono;
},
function(){
const wagasa_umbrella_mono = (() => {
  // 番傘 1bit 12fps 48コマ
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
const P = 16;

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const u = f / N;
const spin = (2 * Math.PI / 8) * u;
wipe(L); use(L);
// 柄
seg(34, 38, 34, 61, 2.6, 2.4, (lx) => 0.2 + 0.4 * (1 - Math.abs((lx - 31.4) / 5.2 - 0.3)), { rim: 3 });
rect(31, 58, 7, 1.2, B, { clip: true });
// 傘
shape(6, 6, 62, 58, (lx, ly) => {
  const nx = (lx - 34) / 27, ny = (ly - 31.5) / 23;
  const r2 = nx * nx + ny * ny;
  if (r2 >= 1) return null;
  const r = Math.sqrt(r2), an = Math.atan2(ny, nx);
  const sec = (an - spin) / (2 * Math.PI) * P;
  const idx = ((Math.floor(sec) % P) + P) % P;
  const fr = sec - Math.floor(sec);
  const red = (idx & 1) === 0;
  if ((fr < 0.06 || fr > 0.94) && r > 0.13) return B;
  let v = 0.5 - 0.35 * r - 0.2 * nx - 0.2 * ny + 0.1 * Math.sin(fr * Math.PI);
  const da = Math.abs(((an - 2 * Math.PI * u + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
  if (da < 0.7) v += 0.3 * (1 - da / 0.7);
  if (r > 0.9) v -= 0.1;
  return red ? clamp(0.18 + v * 0.45, 0.05, 0.8) : clamp(0.82 + v * 0.18, 0.7, 1);
}, { rim: 3 });
// 轆轤
ell(34, 31.5, 6.2, 5.2, 0.45, 0.95, { rim: 3 });
ell(34, 31.5, 2.8, 2.3, B, B);
ell(33, 30.3, 0.9, 0.7, W, W);
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return wagasa_umbrella_mono;
},
function(){
const hakama_skirt_mono = (() => {
  // 袴 1bit 12fps 48コマ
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

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
const ph = f * 2 * Math.PI / N;
const sway = y => 1.7 * Math.sin(ph - (y - 14) * 0.11) * Math.min(1, (y - 14) / 44);
wipe(L); use(L);
// 本体
shape(6, 12, 62, 64, (lx, ly) => {
  if (ly < 14) return null;
  const t = (ly - 14) / 45;
  const hw = 11.5 + 12.6 * Math.pow(t, 1.12);
  const dx = lx - 34 - sway(ly);
  if (Math.abs(dx) > hw) return null;
  const hem = 58 + 1.9 * Math.sin(lx * 0.38 - ph);
  if (ly > hem) return null;
  const gap = (ly - 41) * 0.34;
  if (ly > 41 && Math.abs(dx) < gap) return Math.abs(dx) < gap - 1.2 ? B : 0.15;
  const phs = dx / 3.7 + 100;
  const fr = phs - Math.floor(phs);
  const tri = fr < 0.5 ? fr * 2 : (1 - fr) * 2;
  if (fr < 0.08) return B;
  let v = 0.14 + 0.36 * tri + 0.08 * t - 0.06 * (dx / 24);
  if (ly > hem - 1.6) v -= 0.08;
  return clamp(v, 0.04, 0.8);
}, { rim: 3 });
// 腰板
shape(21, 8, 47, 17, (lx, ly) => {
  const nx = (lx - 34) / 13, ny = (ly - 12.5) / 4.5;
  if (Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4) >= 1) return null;
  return 0.3 + 0.35 * clamp(0.5 - 0.35 * ny - 0.2 * nx, 0, 1) + ((Math.floor(lx) & 3) === 0 ? -0.1 : 0);
}, { rim: 3 });
// 腰ひも
const s1 = sway(40), s2 = sway(30);
const strands = [[32.5, 15, 28 + s2 * 0.6, 29, 27 + s1, 46], [35.5, 15, 40 + s2 * 0.6, 29, 41 + s1, 42]];
for (const s of strands) {
  seg(s[0], s[1], s[2], s[3], 1.8, 1.7, B);
  seg(s[2], s[3], s[4], s[5], 1.7, 2.0, B);
}
for (const s of strands) {
  seg(s[0], s[1], s[2], s[3], 0.9, 0.8, W);
  seg(s[2], s[3], s[4], s[5], 0.8, 1.1, W);
}
ell(34, 14, 4.4, 2.8, 0.7, 1.0, { rim: 3 });
rect(33, 13, 2, 1.4, B);
place(L, 0, 0, 0, 0, 0);
flush(null);

    return present();
  };
})();
return hakama_skirt_mono;
}
]);
