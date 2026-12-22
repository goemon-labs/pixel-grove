window.pixelBatch("3961-mono",[
function(){
const empanada_pie_mono = (() => {
  // エンパナーダ 1bit 12fps 48コマ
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
  function drawEmpanada(cx, cy, rx, ry, rot, bright) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    shape(cx - rx - 5, cy - ry - 5, cx + rx + 5, cy + ry + 5, (lx, ly) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * cs + dy * sn) / rx;
      const v = (-dx * sn + dy * cs) / ry;
      const bot = 0.26 - 0.14 * u * u;
      const r = Math.hypot(u, v);
      const ang = Math.atan2(v, u);
      const top = v <= bot;
      const crimp = top ? 0.09 * Math.sin(ang * 13) : 0;
      const lim = 1.0 + crimp;
      if (!top && v > bot + 0.22) return null;
      if (r > lim + 0.01) return null;
      // Braided rope crimp border along upper curved arc
      if (top && r > 0.76) {
        const tw = Math.sin(ang * 13 + r * 8.5);
        if (tw > 0.32) return 0.90;
        if (tw > -0.25) return 0.56;
        if (tw > -0.65) return 0.28;
        return 0.10;
      }
      if (!top) return v > bot + 0.10 ? 0.16 : 0.36;
      const l = -u * 0.42 - v * 0.62 - r * 0.18 + bright;
      return clamp(mix(0.24, 0.88, clamp((l + 0.45) / 1.15, 0, 1)), 0.18, 0.92);
    }, { rim: 3, gloss: true });
    // Specular egg-wash sheen
    ell(cx - rx * 0.26, cy - ry * 0.34, 3.2, 1.8, W, W);
  }
  use(Lb);
  drawEmpanada(24, 36, 17, 15, -0.32, -0.06);
  drawEmpanada(42, 47, 19, 16, 0.22, 0.08);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    drawSteam(D, [[24, 21, 13, 0, 2, 1.9], [44, 29, 14, 1.1, 2, 2.1]], t, N);
    flush([0.7, 0.72, -10 + 250 * (t / N), 12, 0.42]);
    if (Math.sin(ph) > 0.55) {
      spark(36, 40, 4, true);
      spark(20, 30, 3, true);
    }
    return present();
  };

})();
return empanada_pie_mono;
},
function(){
const eggs_benedict_mono = (() => {
  // エッグベネディクト 1bit 12fps 36コマ
  const K = 2.25, OX = 2, OY = 2, N = 36;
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
  // English muffin lower half with toasted porous crumb texture
  shape(cx - 26, 36, cx + 26, 57, (lx, ly) => {
    const dx = lx - cx, t = clamp((ly - 42) / 13, 0, 1);
    const rx = 24.5 - (ly > 51 ? (ly - 51) * 1.1 : 0);
    const curve = (dx * dx) / 170;
    if (Math.abs(dx) > rx || ly < 42 - curve * 0.2 || ly > 55.5 - curve * 0.65) return null;
    const u = dx / rx;
    let v = u > 0.52 || t > 0.72 ? 0.30 : u < -0.45 ? 0.72 : 0.52;
    if (hash(Math.round(lx * 1.4), Math.round(ly * 1.4)) > 0.85) v -= 0.28;
    return clamp(v, 0.16, 0.85);
  }, { rim: 3, mode: 3 });
  ell(cx, 42, 24.5, 8.2, 0.42, 0.80, { rim: 2.5 });
  // Folded rosy ham slice draping past edges
  ell(cx, 37.8, 25.5, 8.2, (nx, ny) => ny > 0.35 ? 0.26 : nx < -0.3 && ny < 0 ? 0.76 : 0.48, undefined, { rim: 2.8 });
  for (const [ox, w, h] of [[-12, 4.5, 4.5], [1, 5.2, 5.0], [11, 4.2, 4.0]]) {
    ell(cx + ox, 43.2, w, h, 0.24, 0.66, { rim: 2 });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const jx = Math.sin(ph) * 0.95, jy = Math.sin(ph * 2) * 0.6;
    const ex = cx + jx, ey = 28.5 + jy;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Pure white plump poached egg
    ell(ex, ey + 3.0, 20.5, 11.2, (nx, ny, d) => (ny > 0.45 || nx > 0.62) ? 0.74 : W, undefined, { rim: 3 });
    // Golden hollandaise sauce dome with gentle wavy drips (medium contrast tone so white egg & gloss shine!)
    shape(ex - 18, ey - 12, ex + 18, ey + 11, (lx, ly) => {
      const dx = lx - ex, dy = ly - (ey - 3.2);
      const top = (dx * dx) / (17.2 * 17.2) + (dy * dy) / (8.4 * 8.4) <= 1.0;
      const inDripX = Math.abs(dx) <= 14.5;
      const wave = Math.sin(dx * 0.34) * 2.2;
      const d1 = Math.max(0, 1 - Math.abs(dx - 3.0) / 2.6) * 5.2;
      const d2 = Math.max(0, 1 - Math.abs(dx + 9.0) / 2.2) * 3.6;
      const bot = ey + 2.5 + wave + d1 + d2;
      if (top || (inDripX && ly >= ey - 3.2 && ly <= bot)) {
        const u = dx / 17.2, v = (ly - (ey - 10)) / 18;
        if (ly > bot - 1.3 && ly >= ey) return 0.30;
        if (u > 0.55 || v > 0.72) return 0.46;
        return 0.70;
      }
      return null;
    }, { rim: 2.8, gloss: true });
    // Glossy specular shine arc
    ell(ex - 7.5, ey - 6.8, 3.8, 1.5, W, W);
    // Crisp dark herb flecks
    for (const [hx, hy] of [[-5,-5],[0,-7],[5,-5],[-2,-2],[3,-1],[8,-2],[-9,-2],[2,1]]) {
      ell(ex + hx, ey + hy, 1.1, 0.8, 0.08, 0.22, { rim: 1 });
    }
    place(D, 0, 0, 0, 0, 0);
    flush([0.75, 0.65, -20 + 260 * (t / N), 13, 0.45]);
    return present();
  };

})();
return eggs_benedict_mono;
},
function(){
const acai_bowl_mono = (() => {
  // アサイーボウル 1bit 12fps 48コマ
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
  // White ceramic bowl foot & curved belly
  ell(cx, 54.5, 13.5, 4.2, 0.35, 0.72, { rim: 2.8 });
  shape(cx - 27, 32, cx + 27, 56, (lx, ly) => {
    const k = (ly - 33) / 22.5;
    if (k < 0 || k > 1) return null;
    const rx = 25.5 * Math.sqrt(Math.max(0.16, 1 - k * k * 0.84));
    const dx = lx - cx;
    if (Math.abs(dx) > rx) return null;
    const u = dx / rx;
    if (u > 0.66 || k > 0.86) return 0.44;
    if (u > 0.30 || k > 0.70) return 0.72;
    return W;
  }, { rim: 3 });
  // Wide white bowl rim
  ell(cx, 33, 25.5, 13.2, (nx, ny, d) => (d > 0.88 && ny > 0.1) ? 0.65 : W, undefined, { rim: 3 });
  // Deep dark purple acai pool (rich dark contrast!)
  ell(cx, 33, 21.5, 10.4, (nx, ny, d) => {
    if (d > 0.82 && ny < 0) return 0.06;
    if (nx < -0.25 && ny < 0) return 0.28;
    return 0.16;
  }, undefined, { rim: 2.5 });
  // Golden toasted granola clusters (left)
  for (const [gx, gy] of [[19.5, 30.2], [24.2, 27.2], [18.8, 34.5], [22.2, 37.5], [26.2, 33.2]]) {
    ell(gx, gy, 3.0, 2.2, 0.38, 0.86, { rim: 1.8 });
  }
  // Creamy white banana slices (right arc)
  for (const [bx, by] of [[45.5, 29.2], [48.5, 34.2], [43.2, 38.2]]) {
    ell(bx, by, 4.9, 3.9, (nx, ny, d) => d > 0.72 ? 0.68 : W, undefined, { rim: 2 });
    for (const [sx, sy] of [[-1.1, 0], [1.1, 0], [0, 1.0]]) ell(bx + sx, by + sy, 0.45, 0.45, B, B);
  }
  // Sliced red strawberries (mid tone with bright inner core)
  for (const [sx, sy] of [[31, 37.5], [37.2, 38.2], [33.2, 31.2]]) {
    ell(sx, sy, 4.2, 4.4, (nx, ny, d) => d < 0.32 ? W : ny > 0.45 ? 0.20 : 0.46, undefined, { rim: 2 });
    ell(sx - 1.5, sy - 1.5, 0.9, 0.9, W, W);
  }
  // Glossy blueberries (very dark with white glint)
  for (const [bx, by] of [[27.2, 29], [39.2, 27], [28.2, 35], [40.2, 33]]) {
    ell(bx, by, 2.7, 2.7, 0.06, 0.24, { rim: 1.8 });
    ell(bx - 0.9, by - 0.9, 0.85, 0.85, W, W);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Cool drifting mist wisps above bowl
    drawSteam(D, [[24, 22, 11, 0, 2, 2.0], [42, 22, 11, 1.2, 2, 2.0]], t, N);
    flush(null);
    if (t % 16 < 7) {
      const pts = [[31, 33], [45.5, 27], [24, 26]];
      const [sx, sy] = pts[Math.floor(t / 16) % 3];
      spark(sx, sy, 4, true);
    }
    return present();
  };

})();
return acai_bowl_mono;
},
function(){
const poke_bowl_mono = (() => {
  // ハワイアンポキボウル 1bit 12fps 48コマ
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
  function cube(x0, y0, topT, frontT, sideT, stripe) {
    // Top diamond/rect face
    rect(x0, y0, 7.2, 4.8, (lx, ly) => {
      if (stripe && ((Math.round(lx + ly) % 3) === 0)) return Math.min(0.95, topT + 0.25);
      return topT;
    }, { rim: 1.8, gloss: true });
    rect(x0, y0 + 4.5, 5.2, 3.2, frontT, { rim: 1.8 });
    rect(x0 + 4.9, y0 + 4.5, 2.3, 3.2, sideT, { rim: 1.5 });
  }
  use(Lb);
  // Shallow white ceramic bowl
  ell(cx, 53.5, 15.2, 4.2, 0.36, 0.72, { rim: 2.8 });
  shape(cx - 27, 33, cx + 27, 55, (lx, ly) => {
    const k = (ly - 34) / 20.5;
    if (k < 0 || k > 1) return null;
    const rx = 26.2 * Math.sqrt(Math.max(0.22, 1 - k * k * 0.80));
    const dx = lx - cx;
    if (Math.abs(dx) > rx) return null;
    const u = dx / rx;
    if (u > 0.68 || k > 0.86) return 0.42;
    if (u > 0.32 || k > 0.70) return 0.74;
    return W;
  }, { rim: 3 });
  ell(cx, 33, 26.2, 12.2, (nx, ny, d) => d > 0.88 && ny > 0 ? 0.68 : W, undefined, { rim: 3 });
  // Fluffy white sushi rice bed with delicate rice grain stipple
  ell(cx, 32, 22.0, 9.2, (nx, ny, d, lx, ly) => hash(Math.round(lx * 1.6), Math.round(ly * 1.6)) > 0.82 ? 0.72 : W, undefined, { rim: 2 });
  // Avocado cubes (right - light smooth tone)
  cube(38, 22, 0.82, 0.56, 0.32, false);
  cube(45, 27, 0.82, 0.56, 0.32, false);
  cube(41, 31, 0.82, 0.56, 0.32, false);
  // Salmon cubes (left - mid tone with bright white fat marbling!)
  cube(17, 25, 0.58, 0.36, 0.22, true);
  cube(24, 21, 0.58, 0.36, 0.22, true);
  cube(16, 31, 0.58, 0.36, 0.22, true);
  cube(23, 29, 0.58, 0.36, 0.22, true);
  // Tuna cubes (center - rich deep ruby tone!)
  cube(31, 20, 0.28, 0.14, 0.08, false);
  cube(30, 27, 0.28, 0.14, 0.08, false);
  cube(26, 34, 0.28, 0.14, 0.08, false);
  cube(34, 34, 0.28, 0.14, 0.08, false);
  // Edamame beans nestled along front rim
  for (const [ex, ey] of [[20, 38.5], [24.5, 39.2], [39.5, 39.2], [44.2, 38.2], [48.2, 34.5]]) {
    ell(ex, ey, 3.0, 2.0, 0.34, 0.84, { rim: 1.8 });
  }
  // White sesame seeds
  for (const [sx, sy] of [[20,27],[27,23],[34,22],[33,29],[25,31],[41,24],[47,29],[29,36],[37,36],[19,33]]) {
    ell(sx, sy, 0.75, 0.55, W, W, { rim: 0.9 });
  }
  // Clean front bowl rim arc
  shape(cx - 27, 33, cx + 27, 46, (lx, ly) => {
    if (ly < 33) return null;
    const dx = lx - cx, u = dx / 26.2;
    if (Math.abs(u) >= 0.99) return null;
    const rimY = 33 + Math.sqrt(1 - u * u) * 12.2;
    if (Math.abs(ly - rimY) <= 1.2) return ly > rimY ? 0.68 : W;
    return null;
  }, { rim: 1.2 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenX = 12 + (t / N) * 44;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    flush([1.0, 0.25, OX + sheenX * K + 20, 14, 0.55]);
    if (sheenX >= 18 && sheenX <= 42) spark(sheenX, 26, 4, true);
    return present();
  };

})();
return poke_bowl_mono;
},
function(){
const banh_mi_mono = (() => {
  // バインミー 1bit 12fps 48コマ
  const K = 2.4, OX = -3, OY = -4, N = 48;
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
  const cx = 34, cy = 35, ang = -0.58;
  use(Lb);
  xf(ang, cx, cy, 0, 0);
  // Lower baguette half
  shape(cx - 29, cy, cx + 29, cy + 16, (lx, ly) => {
    const u = lx - cx, v = ly - cy;
    const hw = 11.2 * Math.sqrt(Math.max(0.06, 1 - (u * u) / (29 * 29)));
    if (v < 2.2 || v > hw + 2.8) return null;
    return v > hw - 0.5 ? 0.24 : v < 4.5 ? 0.72 : 0.48;
  }, { rim: 3, mode: 1 });
  // Savory glazed roast pork strip
  rr(cx - 21, cy - 2.2, 42, 7.2, 3.0, (lx, ly) => (ly - cy > 2.2 || lx - cx > 11) ? 0.14 : 0.28, { rim: 2 });
  // Overlapping crisp cucumber rounds
  for (const cu of [-15, -4, 7, 16]) {
    ell(cx + cu, cy - 1.8, 5.0, 4.0, (nx, ny, d) => d > 0.72 ? 0.28 : 0.88, undefined, { rim: 1.8 });
  }
  // Pickled carrot & daikon julienne strips
  for (let u = -18; u <= 18; u += 3.2) {
    const light = (Math.round(u) & 1) === 0;
    seg(cx + u - 0.6, cy - 5.0, cx + u + 1.0, cy + 2.2, 0.9, 0.9, light ? W : 0.46, { rim: 1.2 });
  }
  // Upper crusty scored baguette half
  shape(cx - 29, cy - 16, cx + 29, cy + 1, (lx, ly) => {
    const u = lx - cx, v = ly - cy;
    const hw = 11.2 * Math.sqrt(Math.max(0.06, 1 - (u * u) / (29 * 29)));
    if (v < -hw - 1.8 || v > -1.8) return null;
    // Diagonal artisan score slashes
    const s1 = Math.abs((u + 13) + v * 1.1) < 1.3;
    const s2 = Math.abs((u - 1) + v * 1.1) < 1.3;
    const s3 = Math.abs((u - 14) + v * 1.1) < 1.3;
    if ((s1 || s2 || s3) && v > -hw + 1.2 && v < -2.6) return 0.16;
    if (v < -hw + 1.2) return 0.92;
    return v > -4.0 ? 0.42 : 0.68;
  }, { rim: 3, gloss: true });
  xf(0, 0, 0, 0, 0);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.08;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Swaying cilantro sprigs along slit
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (const [u, v] of [[-17, -6.2], [-6, -7.2], [5, -6.2], [15, -6.2]]) {
      const bx = cx + u * cs - v * sn, by = cy + u * sn + v * cs;
      xf(ang + sway, bx, by, 0, 0);
      ell(bx, by - 1.0, 3.6, 2.4, 0.22, 0.66, { rim: 1.8 });
      ell(bx + 2.2, by - 2.6, 2.4, 1.8, 0.34, 0.78, { rim: 1.5 });
      xf(0, 0, 0, 0, 0);
    }
    place(D, 0, 0, 0, 0, 0);
    flush([0.82, -0.55, -35 + 160 * (t / N), 12, 0.45]);
    return present();
  };

})();
return banh_mi_mono;
},
function(){
const falafel_pita_mono = (() => {
  // ファラフェルピタ 1bit 12fps 48コマ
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
  function falafel(fx, fy, r) {
    ell(fx, fy, r, r, (nx, ny, d, lx, ly) => {
      let v = -0.45 * nx - 0.55 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - d));
      v = mix(0.14, 0.58, clamp((v + 0.5) / 1.5, 0, 1));
      if (hash(Math.round(lx * 1.3), Math.round(ly * 1.3)) > 0.80) v -= 0.16;
      return clamp(v, 0.08, 0.65);
    }, undefined, { rim: 2.5 });
  }
  use(Lb);
  // Back pita pocket lip
  ell(cx, 31, 24.5, 10.5, 0.36, 0.72, { rim: 3 });
  // Ruffled crisp lettuce leaves
  for (const [lx, ly, r] of [[18, 25, 6.2], [26, 21, 7.0], [41, 22, 7.0], [49, 27, 6.2]]) {
    ell(lx, ly, r, r - 1.0, (nx, ny) => ny > 0.35 ? 0.28 : ny < -0.35 ? 0.88 : 0.62, undefined, { rim: 2.2 });
  }
  // Red tomato wedges
  ell(23, 27, 7.0, 5.0, 0.22, 0.56, { rim: 2.2 });
  ell(44, 28, 7.0, 5.0, 0.22, 0.56, { rim: 2.2 });
  // Three crispy falafel balls
  falafel(25, 31, 6.2);
  falafel(42, 31, 6.2);
  falafel(34, 25.5, 7.2);
  // Creamy pure-white tahini drizzle over falafel
  for (let u = -11; u <= 11; u += 1.6) {
    seg(cx + u, 28.5 + Math.sin(u * 0.62) * 3.4, cx + u + 1.6, 28.5 + Math.sin((u + 1.6) * 0.62) * 3.4, 1.3, 1.3, W, { rim: 1.4, gloss: true });
  }
  // Front toasted creamy white pita pocket belly with toasted spots
  shape(cx - 26, 31, cx + 26, 59, (lx, ly) => {
    const k = (ly - 32) / 26.5;
    if (k < 0 || k > 1) return null;
    const rx = 25.2 * Math.sqrt(Math.max(0.05, 1 - k * k * 0.96));
    const dx = lx - cx;
    if (Math.abs(dx) > rx) return null;
    const u = dx / rx;
    if (Math.hypot(dx + 9, ly - 44) < 3.6 || Math.hypot(dx - 11, ly - 41) < 2.9 || Math.hypot(dx - 2, ly - 50) < 3.2) return 0.44;
    if (ly < 33.4) return 0.62;
    if (u > 0.68 || k > 0.86) return 0.52;
    if (u > 0.36 || k > 0.72) return 0.78;
    return W;
  }, { rim: 3 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    drawSteam(D, [[29, 17, 11, 0, 2, 1.8], [39, 17, 11, 1.2, 2, 1.8]], t, N);
    flush([0.7, 0.7, -25 + 260 * (t / N), 11, 0.42]);
    return present();
  };

})();
return falafel_pita_mono;
},
function(){
const shakshuka_pan_mono = (() => {
  // シャクシュカ 1bit 12fps 48コマ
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
  const cx = 31, cy = 41;
  use(Lb);
  // Cast-iron stubby handle right with hanging hole
  rr(50.5, cy - 4.4, 11.2, 8.8, 3.0, (lx, ly) => {
    if (Math.hypot(lx - 56.5, ly - cy) < 1.9) return null;
    return ly < cy - 1.8 ? 0.36 : 0.12;
  }, { rim: 2.8 });
  // Small left helper ear tab
  rr(5.5, cy - 3.6, 5.8, 7.2, 2.0, (lx, ly) => ly < cy - 1.2 ? 0.36 : 0.12, { rim: 2.8 });
  // Cast-iron skillet body base & rim
  shape(cx - 24, cy - 1, cx + 24, cy + 15.5, (lx, ly) => {
    const k = (ly - cy) / 14.5;
    if (k < 0 || k > 1) return null;
    const rx = 23.2 * Math.sqrt(Math.max(0.28, 1 - k * k * 0.68));
    const dx = lx - cx;
    if (Math.abs(dx) > rx) return null;
    return dx / rx < -0.5 ? 0.28 : 0.10;
  }, { rim: 3, mode: 3 });
  ell(cx, cy, 23.5, 14.2, (nx, ny, d) => d > 0.88 && ny < 0 ? 0.52 : 0.14, undefined, { rim: 3 });
  // Rich red tomato sauce pool (mid-dark dithered contrast against dark iron & bright eggs!)
  ell(cx, cy, 19.2, 11.2, (nx, ny, d) => {
    if (d > 0.82) return 0.24;
    if (nx < -0.2 && ny < -0.15) return 0.54;
    return 0.38;
  }, undefined, { rim: 2.5 });
  // Two bright white fried eggs with plump golden yolks
  for (const [ex, ey] of [[cx - 8.2, cy - 1.0], [cx + 8.0, cy + 1.0]]) {
    ell(ex, ey, 7.2, 5.2, (nx, ny, d) => d > 0.78 && ny > 0.1 ? 0.76 : W, undefined, { rim: 2.2 });
    ell(ex, ey - 0.8, 3.2, 2.8, 0.36, 0.78, { rim: 1.8 });
    ell(ex - 0.9, ey - 1.6, 0.9, 0.7, W, W);
  }
  // Herb garnish flecks
  for (const [hx, hy] of [[cx, cy - 6.2], [cx + 2, cy - 5.2], [cx - 1, cy + 5.2], [cx + 12, cy - 6.0], [cx - 14, cy + 4.2]]) {
    ell(hx, hy, 1.3, 0.9, 0.10, 0.26, { rim: 1.2 });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Simmering bubbles around sauce edge
    const bubs = [[cx - 15, cy - 3, 0], [cx + 1, cy - 8, 12], [cx + 14, cy + 5, 24], [cx - 11, cy + 7, 36]];
    for (const [bx, by, off] of bubs) {
      const bt = (t + off) % 24;
      if (bt < 12) {
        const br = bt >= 3 && bt <= 8 ? 1.8 : 1.0;
        ell(bx, by, br, br * 0.8, W, W, { rim: 1.5 });
      }
    }
    place(D, 0, 0, 0, 0, 0);
    drawSteam(D, [[cx - 11, 25, 13, 0, 3, 1.9], [cx, 23, 14, 0.9, 3, 2.0], [cx + 11, 25, 13, 1.8, 3, 1.9]], t, N);
    flush(null);
    return present();
  };

})();
return shakshuka_pan_mono;
},
function(){
const hummus_plate_mono = (() => {
  // フムスとピタ 1bit 12fps 48コマ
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
  const cx = 29.5, cy = 41;
  function pitaTri(pts, bias) {
    poly(pts, (lx, ly) => {
      const v = (ly - 13) / 34;
      let t = bias ? 0.56 : 0.78;
      if (v > 0.72) t -= 0.18;
      if (hash(Math.round(lx * 1.4), Math.round(ly * 1.4)) > 0.85) t -= 0.28;
      return clamp(t, 0.24, 0.92);
    }, { rim: 3, mode: 1 });
  }
  use(Lb);
  // Back pita wedge angled up-right
  pitaTri([[36, 30], [47.5, 13], [58, 30]], true);
  // Shallow white ceramic plate
  ell(cx, cy + 4.2, 24.5, 13.2, 0.36, 0.72, { rim: 3 });
  ell(cx, cy, 24.5, 13.2, (nx, ny, d) => (d > 0.86 && ny > 0) ? 0.68 : W, undefined, { rim: 3 });
  // Creamy swirled hummus inside
  ell(cx - 0.8, cy - 0.8, 18.2, 9.2, (nx, ny, d) => {
    const a = Math.atan2(ny, nx), sw = Math.sin(d * 17 - a);
    return sw > 0.42 ? W : sw < -0.52 ? 0.58 : 0.84;
  }, undefined, { rim: 2.2 });
  // Golden olive oil center pool
  ell(cx - 0.8, cy - 0.8, 7.2, 4.0, (nx, ny, d) => (d > 0.78 || ny > 0.25) ? 0.26 : 0.54, undefined, { rim: 2, gloss: true });
  // Paprika & parsley specks around oil
  for (const [ox, oy] of [[-6,-3],[-4,-4],[2,-3],[4,2],[-3,3],[0,-2],[-1,1],[-8,0],[5,-1],[-5,2]]) {
    ell(cx - 0.8 + ox, cy - 0.8 + oy, 0.75, 0.6, 0.10, 0.18, {});
  }
  // Front crisp golden pita triangle wedge
  pitaTri([[42, 35], [61.5, 25.5], [58.5, 47.5]], false);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const shx = Math.sin(ph) * 3.2;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    flush([1.0, 0.3, OX + (cx + shx) * K + 15, 9, 0.55]);
    if (Math.sin(ph) > 0.25) spark(cx - 0.8 + shx, cy - 1.6, 4, true);
    return present();
  };

})();
return hummus_plate_mono;
},
function(){
const quesadilla_wedge_mono = (() => {
  // ケサディーヤ 1bit 12fps 48コマ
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
  function tortillaHalf(ox, oy, rx, ry, dripExtra, back) {
    // Gooey melted cheese seam along flat cut bottom
    rect(ox - rx + 2, oy - 1.5, rx * 2 - 4, 6.0, 0.62, { rim: 2.2 });
    // Tomato chunks poking out
    rect(ox - 13, oy + 0.5, 5.2, 2.8, 0.24, { rim: 1.4 });
    rect(ox + 4, oy + 0.5, 5.2, 2.8, 0.24, { rim: 1.4 });
    // Dripping cheese lobes
    const drips = [[-9, 4.2], [-1, 7.2 + dripExtra], [10, 5.2]];
    for (const [dx, h] of drips) {
      rr(ox + dx - 2.0, oy + 2.6, 4.0, h, 2.0, (lx, ly) => (lx > ox + dx + 0.6 || ly > oy + h) ? 0.42 : 0.84, { rim: 2 });
    }
    // Crisp half-moon tortilla dome with diagonal net grill marks!
    shape(ox - rx - 1, oy - ry - 1, ox + rx + 1, oy + 1, (lx, ly) => {
      const dx = lx - ox, dy = ly - oy;
      if (dy > 0) return null;
      const hw = rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)));
      if (Math.abs(dx) > hw) return null;
      const g1 = ((dx + dy + 80) % 7.5) < 1.5;
      const g2 = ((dx - dy + 80) % 7.5) < 1.5;
      if ((g1 || g2) && dy < -1.2 && Math.abs(dx) < hw - 1.8) return (g1 && g2) ? 0.14 : 0.30;
      if (dy > -2.4 || dx > hw - 2.4) return back ? 0.46 : 0.56;
      if (dy < -ry + 4.0 && dx < 4) return back ? 0.78 : 0.90;
      return back ? 0.62 : 0.74;
    }, { rim: 3 });
  }
  use(Lb);
  tortillaHalf(26, 37, 20, 16, 0, true);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dripExtra = (Math.sin(ph) * 0.5 + 0.5) * 3.2;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    tortillaHalf(40, 46, 21, 17, dripExtra, false);
    place(D, 0, 0, 0, 0, 0);
    drawSteam(D, [[26, 19, 12, 0, 2, 1.8], [42, 26, 12, 1.1, 2, 1.9]], t, N);
    flush(null);
    if (Math.sin(ph) > 0.3) spark(38, 52 + dripExtra * 0.5, 4, true);
    return present();
  };

})();
return quesadilla_wedge_mono;
},
function(){
const gnocchi_plate_mono = (() => {
  // トマトソースニョッキ 1bit 12fps 48コマ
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
  function gnocchi(gx, gy, rx, ry, rot) {
    xf(rot, gx, gy, 0, 0);
    ell(gx, gy, rx, ry, (nx, ny, d, lx) => {
      // Classic parallel fork grooves!
      const gr = Math.abs((((lx - gx) + 20) % 3.2) - 1.6) < 0.52;
      if (gr && d < 0.85) return 0.42;
      if (ny > 0.52) return 0.28; // sauce creeping at base
      if (ny < -0.3) return 0.96;
      return 0.78;
    }, undefined, { rim: 2.5 });
    xf(0, 0, 0, 0, 0);
  }
  function basil(bx, by, rot) {
    xf(rot, bx, by, 0, 0);
    shape(bx - 5.5, by - 7.5, bx + 5.5, by + 7.5, (lx, ly) => {
      const dx = lx - bx, dy = ly - by;
      const w = 4.4 * (1 - (dy / 6.8) * (dy / 6.8));
      if (Math.abs(dy) > 6.5 || Math.abs(dx) > w) return null;
      if (Math.abs(dx) < 0.75 && dy < 2.2 && dy > -4.2) return W;
      return dy > 2.2 || Math.abs(dx) > w - 1.1 ? 0.14 : 0.38;
    }, { rim: 2.2 });
    xf(0, 0, 0, 0, 0);
  }
  use(Lb);
  // Glossy tomato sauce pool (NO plate)
  ell(34, 46, 25.5, 11.2, 0.18, 0.42, { rim: 3, gloss: true });
  ell(17.5, 43, 8.2, 6.2, 0.18, 0.40, { rim: 2.5 });
  ell(50.5, 44, 8.2, 6.2, 0.18, 0.40, { rim: 2.5 });
  // Plump ridged gnocchi dumplings
  gnocchi(24, 34.5, 9.2, 6.0, -0.35);
  gnocchi(44, 35.5, 9.2, 6.0, 0.35);
  gnocchi(34, 30.2, 9.2, 6.0, 0.12);
  gnocchi(18, 44.2, 8.2, 5.2, 0.28);
  gnocchi(32, 43.2, 9.2, 6.0, -0.2);
  gnocchi(47, 45.2, 9.0, 5.2, -0.28);
  // Ladled red tomato sauce across center
  ell(34, 38.2, 16.5, 6.8, (nx, ny, d) => (ny > 0.35 || d > 0.78) ? 0.14 : nx < 0 && ny < 0 ? 0.46 : 0.28, undefined, { rim: 2.2, gloss: true });
  // Melting pure-white mozzarella dollops
  for (const [mx, my, rx, ry] of [[25, 38, 5.0, 3.0], [41, 36, 4.2, 3.0], [33, 33, 4.0, 2.2]]) {
    ell(mx, my, rx, ry, (nx, ny) => ny > 0.35 ? 0.76 : W, undefined, { rim: 2 });
  }
  basil(30.5, 24.5, -0.6);
  basil(39.0, 25.5, 0.65);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sh = Math.sin((t / N) * Math.PI * 2) * 5;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    drawSteam(D, [[26, 19, 12, 0, 2, 1.8], [42, 19, 12, 1.1, 2, 1.8]], t, N);
    flush([0.85, 0.5, OX + (34 + sh) * K + 15, 11, 0.55]);
    return present();
  };

})();
return gnocchi_plate_mono;
}
]);
