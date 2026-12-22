window.pixelBatch("3981-mono",[
function(){
const espresso_tonic_mono = (() => {
  // エスプレッソトニック 1bit 12fps 48コマ
  const K = 2.25, OX = 2, OY = 2, N = 48;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const Lbg = mkLayer(), D = mkLayer();
  const cx = 33, xL = 19, xR = 47, yTop = 14, yBot = 59.5;
  use(Lbg);
  // Orange wheel peeking behind top-right rim
  ell(43, 18.5, 9.2, 9.2, (nx, ny, d) => {
    if (d > 0.86) return 0.24;
    if (d > 0.72) return W;
    const a = Math.atan2(ny, nx);
    if (Math.abs(Math.sin(a * 4)) < 0.14 || d < 0.18) return W;
    return 0.56;
  }, undefined, { rim: 2.6 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    begin(); place(Lbg, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Tall clear glass cylinder with crisp 2-layer split: dark espresso top, sparkling tonic bottom
    shape(xL - 1, yTop - 4, xR + 1, yBot + 1, (lx, ly) => {
      if (ly < yTop || ly > yBot) return null;
      const ins = ly > yBot - 3.5 ? (ly - (yBot - 3.5)) : 0;
      if (lx < xL + ins || lx > xR - ins) return null;
      const u = (lx - xL) / (xR - xL);
      if (ly >= yBot - 5.5) return ly >= yBot - 2.2 ? 0.34 : u < 0.32 ? W : 0.76;
      const spY = 33.5 + Math.sin(ph + u * 5.2) * 1.1;
      if (ly < yTop + 3.0) return u > 0.76 ? 0.65 : W;
      if (ly < spY) return ly < yTop + 5.8 ? 0.38 : (u > 0.68 ? 0.04 : 0.14);
      if (ly <= spY + 2.0) return 0.50; // amber blend line
      return u > 0.78 ? 0.58 : u < 0.22 ? W : 0.88;
    }, { rim: 3, gloss: true });
    // Floating translucent ice cubes in espresso layer
    for (const [ix, iy, sz] of [[23.5, 21.0, 7.2], [35.5, 23.2, 6.2]]) {
      const by = iy + Math.sin(ph + ix) * 0.8;
      rr(ix, by, sz, sz, 1.2, (lx, ly) => (lx - ix < 1.8 || ly - by < 1.8) ? W : 0.74, { rim: 2 });
    }
    // Submerged orange half-slice visible through right glass rim
    ell(40.5, 20.5, 5.8, 4.0, (nx, ny, d) => d > 0.74 ? 0.26 : ny < 0 ? W : 0.56, undefined, { rim: 2 });
    // Rising crisp white carbonation bubbles inside clear lower tonic!
    const bubs = [[23,0],[28,12],[33,24],[38,8],[42,34],[26,40],[36,18],[31,4]];
    for (const [bx, off] of bubs) {
      const p = ((t + off) % 24) / 24;
      const by = 52.5 - p * 20.0;
      const sx = bx + Math.sin(p * 6 + off) * 0.8;
      if (by > 33 && by < 54) ell(sx, by, 1.0, 1.0, W, W, { rim: 1.1 });
    }
    // Glass rim oval & vertical specular streak
    ell(cx, yTop, 14.0, 4.0, (nx, ny, d) => d > 0.65 ? (ny < 0 ? W : 0.85) : null, undefined, { rim: 1.5 });
    rect(xL + 2.2, yTop + 4.5, 1.6, yBot - yTop - 12.0, W, {});
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return espresso_tonic_mono;
},
function(){
const dalgona_coffee_mono = (() => {
  // ダルゴナコーヒー 1bit 12fps 36コマ
  const K = 2.58, OX = -10, OY = -10, N = 36;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const Lb = mkLayer(), D = mkLayer();
  const cx = 34, xL = 16, xR = 52, yRim = 29, yBot = 58.5;
  use(Lb);
  // Short plump glass filled with crisp pure-white cold milk (NO straw!)
  shape(xL - 1, yRim - 1, xR + 1, yBot + 1, (lx, ly) => {
    if (ly < yRim || ly > yBot) return null;
    const ins = ly > yBot - 4.2 ? (ly - (yBot - 4.2)) * 1.1 : 0;
    if (lx < xL + ins || lx > xR - ins) return null;
    const u = (lx - xL) / (xR - xL);
    if (ly >= yBot - 5.2) return ly >= yBot - 2.2 ? 0.36 : u < 0.35 ? W : 0.72;
    if (u > 0.84) return 0.56;
    if (u > 0.66) return 0.78;
    if (u < 0.14) return 0.82;
    return W;
  }, { rim: 3 });
  // Vertical specular bar
  rect(xL + 4.2, yRim + 3.5, 2.0, yBot - yRim - 10, W, {});

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.sin(ph) * 1.1;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Fluffy mocha-brown whipped dalgona coffee cream mound!
    ell(cx, yRim + 1.0, 17.5, 7.2, (nx, ny, d) => (ny > 0.42 || nx > 0.56 || d > 0.85 && ny > 0) ? 0.16 : nx < -0.25 && ny < 0 ? 0.56 : 0.34, undefined, { rim: 2.8 });
    ell(cx - 7.2 + wob, yRim - 4.0, 10.2, 7.2, (nx, ny) => (ny > 0.4 || nx > 0.5) ? 0.18 : nx < -0.2 && ny < -0.2 ? 0.68 : 0.42, undefined, { rim: 2.8, gloss: true });
    ell(cx + 7.2 + wob, yRim - 4.0, 10.2, 7.2, (nx, ny) => (ny > 0.4 || nx > 0.45) ? 0.16 : ny < -0.25 ? 0.56 : 0.34, undefined, { rim: 2.8, gloss: true });
    ell(cx + wob, yRim - 9.2, 13.5, 8.2, (nx, ny, d) => {
      const sw = Math.sin(d * 8 + nx * 1.5);
      if (ny > 0.48 && nx > 0.25) return 0.14;
      if (ny > 0.42 || nx > 0.52 || sw < -0.55) return 0.26;
      if (nx < -0.18 && ny < -0.15) return 0.72;
      return 0.46;
    }, undefined, { rim: 3, gloss: true });
    // Crisp curved glass rim arc under cream
    shape(xL, yRim, xR, yRim + 11, (lx, ly) => {
      const u = (lx - cx) / 18;
      if (Math.abs(u) >= 0.99) return null;
      const ry = yRim + 5.2 + Math.sqrt(1 - u * u) * 3.0;
      if (Math.abs(ly - ry) <= 0.95) return 0.66;
      return null;
    }, {});
    place(D, 0, 0, 0, 0, 0);
    const shx = 24 + (t / N) * 20;
    flush([1.0, 0.2, OX + shx * K + 15, 9, 0.55]);
    return present();
  };

})();
return dalgona_coffee_mono;
},
function(){
const vienna_coffee_mono = (() => {
  // ウインナーコーヒー 1bit 12fps 48コマ
  const K = 2.25, OX = 2, OY = 2, N = 48;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const Lb = mkLayer(), D = mkLayer();
  const cx = 29, xL = 13, xR = 45, yRim = 31.5, yBot = 58.5;
  use(Lb);
  // White mug right-side handle (NO saucer)
  shape(xR - 2, 34, xR + 10.5, 52, (lx, ly) => {
    const o = Math.hypot((lx - xR) / 9.2, (ly - 43) / 8.2) <= 1.0;
    const inn = Math.hypot((lx - (xR + 1)) / 5.2, (ly - 43) / 4.8) <= 1.0;
    if (!o || inn || lx < xR - 1) return null;
    return ly > 47.2 || lx > xR + 7.2 ? 0.48 : ly < 38 ? W : 0.78;
  }, { rim: 3 });
  // Plump white ceramic mug body
  shape(xL - 1, yRim - 1, xR + 1, yBot + 1, (lx, ly) => {
    if (ly < yRim || ly > yBot) return null;
    const ins = ly > yBot - 5.2 ? (ly - (yBot - 5.2)) * 1.1 : 0;
    if (lx < xL + ins || lx > xR - ins) return null;
    const u = (lx - xL) / (xR - xL);
    if (u > 0.84 || ly >= yBot - 1.5) return 0.46;
    if (u > 0.60 || ly >= yBot - 3.5) return 0.74;
    return W;
  }, { rim: 3 });
  // Mug rim ellipse & pitch-black coffee inside!
  ell(cx, yRim, 16.2, 7.2, (nx, ny, d) => d > 0.85 && ny > 0 ? 0.68 : W, undefined, { rim: 3 });
  ell(cx, yRim, 13.2, 5.2, (nx, ny, d) => d > 0.78 ? 0.22 : 0.06, undefined, { rim: 2.2 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw = Math.sin(ph) * 1.15;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Tall pure-white swirled whipped cream rising above black coffee
    ell(cx, yRim - 2.2, 11.2, 6.2, (nx, ny) => ny > 0.35 || nx > 0.5 ? 0.68 : W, undefined, { rim: 2.6 });
    ell(cx, yRim - 8.2, 9.2, 6.0, (nx, ny) => ny > 0.35 || nx > 0.45 ? 0.72 : W, undefined, { rim: 2.4 });
    ell(cx + sw * 0.5, yRim - 13.2, 6.2, 5.2, (nx, ny) => ny > 0.35 || nx > 0.45 ? 0.74 : W, undefined, { rim: 2.3 });
    ell(cx + sw, yRim - 18.2, 4.2, 4.2, (nx, ny) => ny > 0.3 || nx > 0.4 ? 0.76 : W, undefined, { rim: 2.2 });
    poly([[cx + sw - 2.2, yRim - 20.4], [cx + sw - 0.2, yRim - 25.0], [cx + sw + 2.0, yRim - 20.2]], W, { rim: 2.0 });
    // Thin steam wisps rising from sides of mug
    place(D, 0, 0, 0, 0, 0);
    drawSteam(D, [[14.5, 27, 13, 0, 2, 1.8], [43.5, 27, 13, 1.1, 2, 1.8]], t, N);
    flush(null);
    return present();
  };

})();
return vienna_coffee_mono;
},
function(){
const butterfly_pea_tea_mono = (() => {
  // バタフライピーティー 1bit 12fps 48コマ
  const K = 2.25, OX = 2, OY = 2, N = 48;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const D = mkLayer();
  const cx = 34, xL = 20, xR = 48, yTop = 12, yBot = 60.5;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.1;
    const shift = Math.sin(ph) * 0.08;
    begin(); wipe(D); use(D);
    // Yellow lemon wheel peeking up out of glass rim (back-right)
    ell(41, 14.5 + bob, 8.2, 8.2, (nx, ny, d) => {
      if (d > 0.86) return 0.36;
      if (d > 0.70) return W;
      const a = Math.atan2(ny, nx);
      if (Math.abs(Math.sin(a * 4)) < 0.14 || d < 0.18) return W;
      return 0.78;
    }, undefined, { rim: 2.6 });
    // Tall slender glass with dramatic deep-indigo -> mid-violet -> bright-magenta gradient!
    shape(xL - 1, yTop - 1, xR + 1, yBot + 1, (lx, ly) => {
      if (ly < yTop || ly > yBot) return null;
      const v = (ly - yTop) / (yBot - yTop);
      const ins = ly > yBot - 3.5 ? (ly - (yBot - 3.5)) : v * 2.0;
      if (lx < xL + ins || lx > xR - ins) return null;
      const u = (lx - xL) / (xR - xL);
      if (ly >= yBot - 5.2) return ly >= yBot - 2.2 ? 0.12 : u < 0.35 ? W : 0.72;
      if (ly < yTop + 4.2) return u > 0.76 ? 0.65 : W;
      const g = clamp((ly - (yTop + 4.2)) / (yBot - yTop - 9.4) + shift + Math.sin(u * 6 + ph) * 0.03, 0, 1);
      // Smooth 1-bit gradient: deep dark top (0.08) -> vibrant lighter bottom (0.68)!
      return mix(0.08, 0.68, g);
    }, { rim: 3, gloss: true });
    // Translucent floating ice cubes inside upper dark tea
    rr(25, 21.5 + bob, 7.2, 7.2, 1.2, (lx, ly) => (lx - 25 < 1.8 || ly - (21.5 + bob) < 1.8) ? W : 0.78, { rim: 2 });
    rr(36, 25.5 - bob, 6.2, 6.2, 1.2, (lx, ly) => (lx - 36 < 1.6 || ly - (25.5 - bob) < 1.6) ? W : 0.78, { rim: 2 });
    // Crisp rim oval & vertical specular streak
    ell(cx, yTop, 14.0, 3.8, (nx, ny, d) => d > 0.64 ? (ny < 0 ? W : 0.85) : null, undefined, { rim: 1.5 });
    rect(xL + 3.2, yTop + 4.5, 1.8, yBot - yTop - 12.0, W, {});
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return butterfly_pea_tea_mono;
},
function(){
const sangria_glass_mono = (() => {
  // サングリア 1bit 12fps 48コマ
  const K = 2.25, OX = 2, OY = 2, N = 48;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const Lb = mkLayer(), D = mkLayer();
  const cx = 34;
  use(Lb);
  // Circular foot & slender glass stem
  ell(cx, 57.5, 11.4, 3.4, (nx, ny) => ny > 0.3 || nx > 0.45 ? 0.48 : W, undefined, { rim: 2.8 });
  rect(cx - 1.6, 40.5, 3.2, 16.5, (lx) => lx < cx ? W : 0.52, { rim: 2.5 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bobA = Math.sin(ph) * 1.15, bobB = Math.sin(ph + 2.1) * 1.15;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Plump clear wine bowl filled with deep ruby red sangria
    shape(cx - 21, 10, cx + 21, 42, (lx, ly) => {
      if (ly < 11 || ly > 41.2) return null;
      const v = (ly - 11) / 30.2;
      const hw = v < 0.38 ? 11.2 + (19.6 - 11.2) * Math.sin((v / 0.38) * Math.PI * 0.5) : 19.6 * Math.pow(Math.max(0, Math.cos(((v - 0.38) / 0.62) * Math.PI * 0.5)), 0.58);
      const dx = lx - cx;
      if (Math.abs(dx) > hw) return null;
      const u = dx / Math.max(1, hw);
      const surf = 20.0 + Math.sin(ph + u * 4.5) * 1.0;
      if (ly < surf) return u > 0.72 ? 0.65 : W;
      if (u > 0.54 || v > 0.82) return 0.08;
      if (u < -0.42 && v < 0.72) return 0.36;
      return 0.18;
    }, { rim: 3, gloss: true });
    // Rippling surface ellipse
    ell(cx, 20.0, 17.0, 4.8, (nx, ny, d) => (Math.sin(ph + nx * 3.8) > 0.5 || d > 0.76) ? 0.44 : 0.22, undefined, { rim: 1.8 });
    // Floating orange slice (left) & pale apple wedge (right) & red berries!
    ell(cx - 7.0, 23.0 + bobA, 6.0, 5.0, (nx, ny, d) => d > 0.76 ? 0.32 : d > 0.58 ? W : 0.62, undefined, { rim: 2 });
    ell(cx + 7.0, 24.0 + bobB, 5.2, 4.2, (nx, ny, d) => d > 0.78 && ny < 0.3 ? 0.24 : W, undefined, { rim: 2 });
    for (const [bx, by, bo] of [[cx + 1, 22, bobA], [cx - 3, 29, bobB], [cx + 5, 32, bobA]]) {
      ell(bx, by + bo, 2.2, 2.2, 0.08, 0.42, { rim: 1.6 });
      ell(bx - 0.7, by + bo - 0.7, 0.6, 0.6, W, W);
    }
    // Curved glass rim & left reflection streak
    ell(cx, 11, 11.2, 3.0, (nx, ny, d) => d > 0.58 ? (ny < 0 ? W : 0.84) : null, undefined, { rim: 1.5 });
    shape(cx - 21, 17, cx - 10, 36, (lx, ly) => {
      const v = (ly - 11) / 30.2, hw = 11.2 + 8.6 * Math.sin(v * Math.PI * 0.85);
      const rx = cx - hw + 3.4;
      if (Math.abs(lx - rx) <= 1.0) return W;
      return null;
    }, {});
    place(D, 0, 0, 0, 0, 0);
    const shx = cx - 10 + (t / N) * 20;
    flush([1.0, 0.2, OX + shx * K + 15, 8, 0.5]);
    return present();
  };

})();
return sangria_glass_mono;
},
function(){
const kombucha_bottle_mono = (() => {
  // コンブチャ 1bit 12fps 48コマ
  const K = 2.25, OX = 2, OY = 2, N = 48;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const Lb = mkLayer(), D = mkLayer();
  const cx = 34;
  use(Lb);
  // Matte black ribbed screw cap (NO text!)
  rr(cx - 5.5, 8.0, 11.0, 6.8, 1.4, (lx, ly) => {
    if (lx < cx - 1.5 || ly < 9.2) return 0.34;
    return 0.08;
  }, { rim: 2.8, mode: 4 });
  // Clear round-shouldered glass bottle filled with glowing amber kombucha
  shape(cx - 14.5, 14, cx + 14.5, 60.5, (lx, ly) => {
    if (ly < 14.8 || ly > 59.5) return null;
    let hw = 4.2;
    if (ly < 20) hw = 4.2;
    else if (ly < 30) hw = 4.2 + 9.2 * Math.sin(((ly - 20) / 10) * Math.PI * 0.5);
    else if (ly <= 56) hw = 13.4;
    else hw = 13.4 - (ly - 56);
    const dx = lx - cx;
    if (Math.abs(dx) > hw) return null;
    const u = dx / Math.max(1, hw);
    if (ly < 24.5) return u > 0.45 ? 0.62 : u < -0.45 ? W : 0.88;
    if (ly >= 56.2) return ly >= 58.2 ? 0.28 : 0.68;
    if (u > 0.52 || ly >= 54.0) return 0.24;
    if (u < -0.35 || Math.abs(u) < 0.22) return 0.66;
    return 0.44;
  }, { rim: 3, gloss: true });
  // Vertical glass specular highlight strip
  rect(cx - 10.6, 28, 1.8, 25, W, {});
  ell(cx - 6.0, 24.2, 2.0, 1.2, W, W);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gy = 25 + (t / N) * 30;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Fizz bubbles rising continuously inside amber bottle
    const bubs = [[cx-6,0,1.6],[cx-1,12,1.1],[cx+5,24,1.6],[cx+8,6,1.1],[cx-4,30,1.1],[cx+2,18,1.5],[cx-8,42,1.0],[cx+6,36,1.1]];
    for (const [bx, off, r] of bubs) {
      const p = ((t + off) % 24) / 24;
      const by = 54.5 - p * 27.5;
      const sx = bx + Math.sin(p * 6 + off) * 0.7;
      if (by > 26 && by < 55) ell(sx, by, r, r, W, W, { rim: 1.0 });
    }
    place(D, 0, 0, 0, 0, 0);
    flush([0.2, 1.0, OY + gy * K + 10, 9, 0.72]);
    return present();
  };

})();
return kombucha_bottle_mono;
},
function(){
const aperol_spritz_mono = (() => {
  // アペロールスプリッツ 1bit 12fps 48コマ
  const K = 2.25, OX = 2, OY = 2, N = 48;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const Lb = mkLayer(), D = mkLayer();
  const cx = 34;
  use(Lb);
  ell(cx, 58.2, 10.4, 3.2, (nx, ny) => ny > 0.3 || nx > 0.4 ? 0.46 : W, undefined, { rim: 2.8 });
  rect(cx - 1.5, 40.5, 3.0, 17.5, (lx) => lx < cx ? W : 0.50, { rim: 2.5 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.1;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Orange slice peeking behind upper-right rim
    ell(43, 14.5 + bob, 7.2, 7.2, (nx, ny, d) => d > 0.84 ? 0.24 : d > 0.68 ? W : 0.56, undefined, { rim: 2.4 });
    // Large rounded clear wine bowl with sunset-orange spritz gradient
    shape(cx - 21, 9, cx + 21, 42, (lx, ly) => {
      if (ly < 10 || ly > 41.2) return null;
      const v = (ly - 10) / 31.2;
      const hw = v < 0.38 ? 12.2 + (19.6 - 12.2) * Math.sin((v / 0.38) * Math.PI * 0.5) : 19.6 * Math.pow(Math.max(0, Math.cos(((v - 0.38) / 0.62) * Math.PI * 0.5)), 0.58);
      const dx = lx - cx;
      if (Math.abs(dx) > hw) return null;
      const u = dx / Math.max(1, hw);
      const surf = 18.0 + Math.sin(ph + u * 4.5) * 0.9;
      if (ly < surf) return u > 0.72 ? 0.66 : W;
      const g = (ly - surf) / (41.2 - surf);
      if (u > 0.62) return 0.24;
      if (u < -0.5 && g < 0.75) return 0.76;
      return mix(0.72, 0.28, g);
    }, { rim: 3, gloss: true });
    // Clear ice cubes & half-submerged orange slice
    rr(24, 19.5 + bob, 6.2, 6.2, 1.1, (lx, ly) => (lx - 24 < 1.5 || ly - (19.5 + bob) < 1.5) ? W : 0.82, { rim: 1.8 });
    rr(35, 22.2 - bob, 6.2, 6.2, 1.1, (lx, ly) => (lx - 35 < 1.5 || ly - (22.2 - bob) < 1.5) ? W : 0.82, { rim: 1.8 });
    ell(40.2, 21.2 + bob, 5.2, 4.2, (nx, ny, d) => d > 0.72 ? 0.22 : ny < 0 ? W : 0.56, undefined, { rim: 2 });
    // Sparkling prosecco bubbles rising
    for (const [bx, off] of [[26,0],[31,8],[36,16],[40,4],[29,20],[34,12]]) {
      const p = ((t + off) % 24) / 24;
      const by = 39.2 - p * 19.0;
      if (by > 18 && by < 40) ell(bx, by, 1.0, 1.0, W, W, { rim: 1.0 });
    }
    ell(cx, 10, 12.2, 3.0, (nx, ny, d) => d > 0.58 ? (ny < 0 ? W : 0.84) : null, undefined, { rim: 1.5 });
    shape(cx - 21, 16, cx - 10, 36, (lx, ly) => {
      const v = (ly - 10) / 31.2, hw = 12.2 + 7.6 * Math.sin(v * Math.PI * 0.88);
      return Math.abs(lx - (cx - hw + 3.2)) <= 0.9 ? W : null;
    }, {});
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return aperol_spritz_mono;
},
function(){
const margarita_glass_mono = (() => {
  // マルガリータ 1bit 12fps 48コマ
  const K = 2.25, OX = 2, OY = 2, N = 48;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const Lb = mkLayer(), D = mkLayer();
  const cx = 32;
  use(Lb);
  ell(cx, 57.5, 12.2, 3.2, (nx, ny) => ny > 0.3 || nx > 0.45 ? 0.48 : W, undefined, { rim: 2.8 });
  rect(cx - 1.5, 38.5, 3.0, 18.5, (lx) => lx < cx ? W : 0.52, { rim: 2.5 });
  // Flared double-well margarita glass bowl
  shape(cx - 22, 15.5, cx + 22, 40, (lx, ly) => {
    if (ly < 16 || ly > 39.2) return null;
    let hw;
    if (ly <= 26) hw = 21.2 - 8.0 * ((ly - 16) / 10);
    else if (ly <= 34) hw = 13.2 - 7.0 * Math.sin(((ly - 26) / 8) * Math.PI * 0.5);
    else hw = Math.max(2.2, 6.2 - (ly - 34));
    const dx = lx - cx;
    if (Math.abs(dx) > hw) return null;
    const u = dx / Math.max(1, hw);
    if (ly > 35.0) return 0.52;
    if (u > 0.55 || ly > 32) return 0.48;
    if (u < -0.5) return 0.90;
    return 0.72;
  }, { rim: 3 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const spIdx = Math.floor(t / 12) % 4;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Rippling pale lime cocktail surface
    ell(cx, 17, 21.2, 5.2, (nx, ny, d) => {
      const r = Math.sin(ph + nx * 5.2 + ny * 2.0);
      return r > 0.42 ? W : d > 0.80 ? 0.50 : 0.76;
    }, undefined, { rim: 2 });
    // Sparkling frosted white salt rim encrusting wide top edge!
    for (let a = 0; a < 42; a++) {
      const ang = (a / 42) * Math.PI * 2;
      const sx = cx + Math.cos(ang) * 21.0, sy = 16.2 + Math.sin(ang) * 5.0;
      ell(sx, sy, (a % 3 === 0) ? 1.45 : 1.0, (a % 3 === 0) ? 1.35 : 0.95, W, W, { rim: 1.3 });
    }
    // Lime wedge clipped to right glass rim
    shape(cx + 14, 8.5, cx + 29, 23.5, (lx, ly) => {
      const dx = lx - (cx + 21.2), dy = ly - 16.2;
      const d = Math.hypot(dx, dy) / 7.2;
      if (d > 1.0 || (dx < -2.0 && dy > 2.0)) return null;
      if (d > 0.80) return 0.16;
      if (d > 0.65) return W;
      return dy < 0 ? 0.54 : 0.36;
    }, { rim: 2.5 });
    // Specular streak on glass curve
    seg(cx - 12, 21, cx - 6, 31, 0.9, 0.9, W);
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    const pts = [[cx - 18, 13.5], [cx - 6, 11.2], [cx + 8, 11.2], [cx + 2, 20.8]];
    spark(pts[spIdx][0], pts[spIdx][1], 4, true);
    return present();
  };

})();
return margarita_glass_mono;
},
function(){
const mulled_wine_mono = (() => {
  // ホットワイン 1bit 12fps 48コマ
  const K = 2.25, OX = 2, OY = 2, N = 48;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const Lb = mkLayer(), D = mkLayer();
  const cx = 29, xL = 13, xR = 45, yRim = 24, yBot = 58.5;
  use(Lb);
  // Cinnamon stick leaning out upper-left
  xf(-0.45, 21, 24, 0, 0);
  rr(18.5, 11.0, 5.2, 22.0, 2.0, (lx) => lx > 21.5 ? 0.20 : 0.58, { rim: 2.6 });
  xf(0, 0, 0, 0, 0);
  // Clear glass mug handle on right
  shape(xR - 2, 28, xR + 11, 50, (lx, ly) => {
    const o = Math.hypot((lx - xR) / 9.6, (ly - 39) / 10.2) <= 1.0;
    const inn = Math.hypot((lx - (xR + 1)) / 5.4, (ly - 39) / 6.2) <= 1.0;
    if (!o || inn || lx < xR - 1) return null;
    return ly > 45.2 || lx > xR + 7.5 ? 0.48 : ly < 33 ? W : 0.78;
  }, { rim: 3 });
  // Heat-resistant glass mug body with deep ruby mulled wine
  shape(xL - 1, yRim - 1, xR + 1, yBot + 1, (lx, ly) => {
    if (ly < yRim || ly > yBot) return null;
    const ins = ly > yBot - 4.2 ? (ly - (yBot - 4.2)) : 0;
    if (lx < xL + ins || lx > xR - ins) return null;
    const u = (lx - xL) / (xR - xL);
    if (ly >= yBot - 5.2) return ly >= yBot - 2.2 ? 0.36 : u < 0.35 ? W : 0.76;
    if (ly < yRim + 5.2) return u > 0.72 ? 0.65 : W;
    if (u > 0.62 || ly >= yBot - 8.0) return 0.08;
    if (u < 0.32 && ly < yBot - 12.0) return 0.38;
    return 0.18;
  }, { rim: 3, gloss: true });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Rippling hot wine surface
    ell(cx, yRim + 5.0, 14.2, 4.2, (nx, ny, d) => Math.sin(ph + nx * 4.5) > 0.45 ? 0.44 : d > 0.78 ? 0.10 : 0.22, undefined, { rim: 2 });
    // Floating bright orange slice
    ell(cx + 6.0, yRim + 9.0, 6.2, 5.2, (nx, ny, d) => d > 0.76 ? 0.30 : d > 0.60 ? W : 0.64, undefined, { rim: 2 });
    // 6-point star anise spice floating front-left
    const ax = cx - 4.0, ay = yRim + 8.0;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.25;
      seg(ax, ay, ax + Math.cos(a) * 4.2, ay + Math.sin(a) * 3.1, 1.0, 0.5, 0.54, { rim: 1.3 });
    }
    ell(ax, ay, 1.1, 1.0, W, W);
    // Rim & specular streak
    ell(cx, yRim, 16.0, 4.0, (nx, ny, d) => d > 0.64 ? (ny < 0 ? W : 0.84) : null, undefined, { rim: 1.5 });
    rect(xL + 3.0, yRim + 5.5, 1.8, yBot - yRim - 13, W, {});
    place(D, 0, 0, 0, 0, 0);
    drawSteam(D, [[25, 21, 13, 0, 2, 1.9], [36, 21, 13, 1.1, 2, 1.9]], t, N);
    flush(null);
    return present();
  };

})();
return mulled_wine_mono;
},
function(){
const irish_coffee_mono = (() => {
  // アイリッシュコーヒー 1bit 12fps 48コマ
  const K = 2.25, OX = 2, OY = 2, N = 48;
  const S = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [
    0,32,8,40,2,34,10,42, 48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38, 60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41, 51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37, 63,31,55,23,61,29,53,21
  ];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const mkLayer = () => ({ t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 });
  const wipe = (L) => { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; };
  let cur = mkLayer();
  const use = (L) => { cur = L; };
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0;
  const xf = (a, ox, oy, tx, ty) => { CA = Math.cos(a || 0); SA = Math.sin(a || 0); XO = ox || 0; YO = oy || 0; XT = tx || 0; YT = ty || 0; };
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const dCache = {};
  const disc = (r) => {
    const k = Math.round(r * 10);
    if (dCache[k]) return dCache[k];
    const o = [], rr = r * r + 0.05, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (dCache[k] = o);
  };
  // o: { rim, clip, gloss, mode } mode: 0 bayer, 1 hatch+, 2 hatch-, 3 hatchH, 4 hatchV, 5 cross
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const L = cur, t = L.t, at = L.a;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - XO, cy = (k & 2 ? y1 : y0) - YO;
      const X = XO + XT + cx * CA - cy * SA, Y = YO + YT + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(OX + a * K) - 1), xb = Math.min(S - 3, Math.ceil(OX + e * K) + 1);
    const ya = Math.max(2, Math.floor(OY + b * K) - 1), yb = Math.min(S - 3, Math.ceil(OY + f * K) + 1);
    if (xb < xa || yb < ya) return;
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - XO - XT, dy = (y - OY) / K - YO - YT;
        const lx = XO + dx * CA + dy * SA, ly = YO - dx * SA + dy * CA;
        if (lx < x0 - 0.35 || lx > x1 + 0.35 || ly < y0 - 0.35 || ly > y1 + 0.35) continue;
        const i = ro + x;
        if (o.clip && (t[i] < 0 || (at[i] & 3) === 1)) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.85);
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
            for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && msk[j]) rimf[j] = 1; }
          }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) {
        const ro = y * S;
        for (let x = xa; x <= xb; x++) {
          const i = ro + x;
          if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
        }
      }
    }
    const fl = (o.gloss ? 4 : 0) | ((o.mode || 0) << 3);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (!msk[i]) continue;
        const v = vbuf[i];
        if (rimf[i] || v === B) { t[i] = 0; at[i] = 1; }
        else if (v === W) { t[i] = 1; at[i] = 2; }
        else { t[i] = v < 0 ? 0 : v > 1 ? 1 : v; at[i] = fl; }
        msk[i] = 0; rimf[i] = 0;
      }
    }
    if (xa < L.x0) L.x0 = xa; if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb; if (yb > L.y1) L.y1 = yb;
  }
  const inRR = (lx, ly, x0, y0, x1, y1, r) => {
    if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
    const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
    const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
    return (lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) <= r * r;
  };
  const rr = (x, y, w, h, r, c, o) => shape(x, y, x + w, y + h, (lx, ly, px, py) => inRR(lx, ly, x, y, x + w, y + h, r) ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null, o);
  const rect = (x, y, w, h, c, o) => shape(x, y, x + w, y + h, c, o);
  const ell = (cx, cy, rx, ry, lo, hi, o) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d >= 1) return null;
    if (typeof lo === "function") return lo(nx, ny, d, lx, ly, px, py);
    if (hi === undefined || lo === hi) return lo;
    const v = -0.46 * nx - 0.54 * ny + 0.72 * Math.sqrt(1 - d);
    return mix(lo, hi, clamp((v + 0.55) / 1.65, 0, 1));
  }, o);
  const poly = (pts, c, o) => {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? (typeof c === "function" ? c(lx, ly, px, py) : c) : null;
    }, o);
  };
  const seg = (x0, y0, x1, y1, r0, r1, c, o) => {
    const R = Math.max(r0, r1) + 0.8, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let u = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = x0 + u * dx - lx, ey = y0 + u * dy - ly, r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(lx, ly, u, px, py) : c;
    }, o);
  };
  const lineOut = (x0, y0, x1, y1, r) => seg(x0, y0, x1, y1, r, r, B);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const begin = () => { T.fill(-1); A.fill(0); };
  function place(L, ang, ox, oy, tx, ty) {
    if (L.x1 < 0) return;
    const lt = L.t, la = L.a;
    if (!ang) {
      const ix = Math.round((tx || 0) * K), iy = Math.round((ty || 0) * K);
      for (let y = L.y0; y <= L.y1; y++) {
        const Y = y + iy; if (Y < 2 || Y >= S - 2) continue;
        const sr = y * S, dr = Y * S;
        for (let x = L.x0; x <= L.x1; x++) {
          const v = lt[sr + x]; if (v < 0) continue;
          const X = x + ix; if (X < 2 || X >= S - 2) continue;
          T[dr + X] = v; A[dr + X] = la[sr + x];
        }
      }
      return;
    }
    const px = OX + (ox || 0) * K, py = OY + (oy || 0) * K, dx = (tx || 0) * K, dy = (ty || 0) * K;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px, cy = (k & 2 ? L.y1 : L.y0) - py;
      const X = px + dx + cx * ca - cy * sa, Y = py + dy + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(S - 3, Math.ceil(e) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(S - 3, Math.ceil(f) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      const dr = Y * S;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px - dx, ry = Y - py - dy;
        const sx = Math.round(px + rx * ca + ry * sa), sy = Math.round(py - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i]; if (v < 0) continue;
        T[dr + X] = v; A[dr + X] = la[i];
      }
    }
  }
  function rimAll(L, th) {
    const t = L.t, at = L.a, dsc = th > 1 ? disc(th - 0.85) : [0], lst = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) lst.push(i);
      }
    }
    for (let m = 0; m < lst.length; m++) {
      const i = lst[m];
      for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (j >= 0 && j < NN && t[j] >= 0) { t[j] = 0; at[j] = 1; } }
    }
  }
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
        const md = at >> 3;
        if (md === 0) { px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK; }
        else {
          let h = 0;
          if (md === 1) h = ((x + y) & 3) === 0 ? 0.25 : 0;
          else if (md === 2) h = ((x - y + 512) & 3) === 0 ? 0.25 : 0;
          else if (md === 3) h = (y & 3) === 0 ? 0.28 : 0;
          else if (md === 4) h = (x & 3) === 0 ? 0.28 : 0;
          else if (md === 5) h = (((x + y) & 3) === 0 || ((x - y + 512) & 3) === 0) ? 0.28 : 0;
          const b = THR[ty + (x & 7)];
          px32[i] = (v - h) > b ? WHITE : BLACK;
        }
      }
    }
  }
  const mark = (x, y, c) => { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) px32[y * S + x] = c; };
  function spark(cx, cy, r, halo) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K), ri = Math.round(r);
    if (halo !== false) {
      for (let i = -ri - 1; i <= ri + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - ri - 1, Y, BLACK); mark(X + ri + 1, Y, BLACK);
      mark(X, Y - ri - 1, BLACK); mark(X, Y + ri + 1, BLACK);
    }
    for (let i = -ri; i <= ri; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (ri >= 4) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
  }
  const steamWisp = (x0, y0, H, f, N, idx, n, amp) => {
    const a = amp || 2.0, ph = (f / N) * Math.PI * 2 + idx * 2.1;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const y = y0 - u * H;
      const x = x0 + Math.sin(u * Math.PI * 2.1 + ph) * a * (0.4 + 0.6 * u);
      const r = 0.72 + 1.05 * Math.sin(Math.PI * u);
      ell(x, y, r * 1.05, r * 0.95, W, W);
    }
  };
  const drawSteam = (L, list, f, N) => {
    wipe(L); use(L);
    for (const s of list) steamWisp(s[0], s[1], s[2], f, N, s[3], s[4], s[5]);
    rimAll(L, 1.8);
    place(L, 0, 0, 0, 0, 0);
  };
  const present = () => { ctx.putImageData(img, 0, 0); return canvas; };


  const Lb = mkLayer(), D = mkLayer();
  const cx = 31;
  use(Lb);
  // Foot & short pedestal stem
  ell(cx, 58.2, 12.2, 3.2, (nx, ny) => ny > 0.3 || nx > 0.45 ? 0.48 : W, undefined, { rim: 2.8 });
  shape(cx - 5, 48.5, cx + 5, 58, (lx, ly) => {
    const w = ly < 52 ? 4.2 : 3.2, dx = lx - cx;
    if (Math.abs(dx) > w) return null;
    return dx > 1.0 ? 0.46 : dx < -1.0 ? W : 0.78;
  }, { rim: 2.5 });
  // Curved clear glass handle right
  shape(42, 25, 55, 44, (lx, ly) => {
    const o = Math.hypot((lx - 45) / 8.8, (ly - 34.5) / 8.8) <= 1.0;
    const inn = Math.hypot((lx - 45) / 4.8, (ly - 34.5) / 5.4) <= 1.0;
    if (!o || inn || lx < 43) return null;
    return ly > 40 || lx > 51.5 ? 0.48 : ly < 29 ? W : 0.78;
  }, { rim: 3 });
  // Tall flared Irish coffee glass: pure white thick cream layer over pitch-black coffee!
  shape(cx - 15, 17, cx + 15, 50, (lx, ly) => {
    if (ly < 18 || ly > 49.2) return null;
    const v = (ly - 18) / 31.2;
    const hw = 14.2 - 4.2 * v * v;
    const dx = lx - cx;
    if (Math.abs(dx) > hw) return null;
    const u = dx / Math.max(1, hw);
    if (ly <= 25.4) return (u > 0.6 || ly > 24.4) ? 0.72 : W; // crisp thick cream layer!
    if (ly >= 46.0) return ly >= 48.0 ? 0.42 : u < 0 ? W : 0.74;
    if (u < -0.58) return 0.36;
    return 0.05; // rich pitch black coffee!
  }, { rim: 3, gloss: true });
  ell(cx, 18, 14.2, 4.0, (nx, ny, d) => d > 0.85 && ny > 0 ? 0.72 : W, undefined, { rim: 2.5 });
  // Bold white specular glass curve along left side
  shape(cx - 15, 21, cx - 6, 45, (lx, ly) => {
    const v = (ly - 18) / 31.2, hw = 14.2 - 4.2 * v * v;
    return Math.abs(lx - (cx - hw + 3.4)) <= 1.1 ? W : null;
  }, {});

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gy = 26 + (t / N) * 20;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    drawSteam(D, [[26, 15, 10.5, 0, 2, 1.7], [36, 15, 10.5, 1.1, 2, 1.7]], t, N);
    flush([0.15, 1.0, OY + gy * K + 10, 9, 0.72]);
    return present();
  };

})();
return irish_coffee_mono;
}
]);
