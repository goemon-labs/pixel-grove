window.pixelBatch("3971-mono",[
function(){
const risotto_mushroom_mono = (() => {
  // きのこリゾット 1bit 12fps 48コマ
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
  function mush(mx, my, rot) {
    xf(rot, mx, my, 0, 0);
    shape(mx - 8, my - 7, mx + 8, my + 7, (lx, ly) => {
      const dx = lx - mx, dy = ly - my;
      const cap = dy <= 0.6 && (dx * dx) / 38 + (dy * dy) / 21 <= 1.0;
      const stem = dy > 0.6 && dy <= 5.4 && Math.abs(dx) <= 2.5;
      if (!cap && !stem) return null;
      if (cap) return dy < -2.4 || Math.abs(dx) > 4.2 ? 0.14 : dy < -0.6 ? 0.36 : 0.68;
      return dx > 1.0 || dy > 4.0 ? 0.42 : 0.78;
    }, { rim: 2.2 });
    xf(0, 0, 0, 0, 0);
  }
  use(Lb);
  // Creamy arborio risotto mound (NO plate)
  ell(34, 46.5, 26.2, 11.2, (nx, ny, d, lx, ly) => {
    const gr = Math.sin(lx * 1.4 + (Math.round(ly) & 3)) + Math.cos(ly * 1.6);
    if (ny > 0.42 || d > 0.86) return 0.56;
    return gr > 0.5 ? W : 0.82;
  }, undefined, { rim: 3, gloss: true });
  ell(34, 38.5, 19.5, 10.2, (nx, ny, d, lx, ly) => {
    const gr = Math.sin(lx * 1.5 - ly * 1.1);
    if (d > 0.82 && ny > 0.25) return 0.58;
    return gr > 0.45 ? W : 0.84;
  }, undefined, { rim: 2.5, gloss: true });
  // Sautéed dark-capped mushroom slices
  mush(23, 35.5, -0.45);
  mush(44, 36.5, 0.50);
  mush(34, 30.2, 0.10);
  mush(29, 43.2, -0.20);
  mush(40, 44.2, 0.35);
  // Chopped dark parsley flecks
  for (const [hx, hy] of [[34,36],[21,41],[47,42],[28,30],[39,29],[32,48],[24,46],[43,48],[36,41]]) {
    ell(hx, hy, 1.2, 0.8, 0.08, 0.22, { rim: 1.0 });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shx = 16 + (t / N) * 36;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    drawSteam(D, [[25, 22, 13, 0, 2, 1.9], [43, 22, 13, 1.1, 2, 1.9]], t, N);
    flush([1.0, 0.25, OX + shx * K + 15, 11, 0.48]);
    return present();
  };

})();
return risotto_mushroom_mono;
},
function(){
const biryani_plate_mono = (() => {
  // ビリヤニ 1bit 12fps 48コマ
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
  use(Lb);
  // Three-color marbled biryani rice mound (white / mid yellow / darker spiced orange bands!)
  for (const [rx0, ry0, rx, ry] of [[34, 34, 15.2, 11.2], [21, 44, 13.2, 10.2], [47, 45, 13.2, 10.2], [34, 46, 22.2, 11.2]]) {
    ell(rx0, ry0, rx, ry, (nx, ny, d, lx, ly) => {
      const wv = Math.sin(lx * 0.24 + ly * 0.14);
      const gr = hash(Math.round(lx * 1.5), Math.round(ly * 1.5)) > 0.72;
      let v = wv < -0.3 ? 0.34 : wv > 0.25 ? 0.68 : 0.96;
      if (gr) v -= 0.18;
      if (ly > 50) v -= 0.18;
      return clamp(v, 0.16, 1.0);
    }, undefined, { rim: 2.5 });
  }
  rimAll(Lb, 3);
  // Caramelized roasted chicken drumstick (left slope - bold dark glazed silhouette)
  ell(26, 41.2, 9.2, 6.2, (nx, ny, d) => {
    if (ny > 0.4 || d > 0.85) return 0.08;
    if (nx < -0.15 && ny < -0.2) return 0.56;
    return 0.26;
  }, undefined, { rim: 2.6, gloss: true });
  ell(15, 45.2, 3.2, 2.2, 0.62, W, { rim: 2.2 });
  // Halved boiled egg (right slope - crisp pure white + round yolk)
  ell(44.2, 41.2, 7.2, 5.2, (nx, ny, d) => d > 0.8 && ny > 0 ? 0.74 : W, undefined, { rim: 2.5 });
  ell(44.2, 40.2, 4.0, 3.0, 0.34, 0.72, { rim: 1.8 });
  ell(43.2, 39.2, 0.9, 0.7, W, W);
  // Mint & cilantro sprigs crowning mound
  for (const [lx, ly, r] of [[31,25,3.2],[35,24,3.2],[38.5,26,2.4],[27.5,27,2.4],[47,34,2.4],[19,35,2.4]]) {
    ell(lx, ly, r, 2.1, 0.18, 0.56, { rim: 1.8 });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    drawSteam(D, [[23, 25, 13, 0, 3, 1.8], [34, 20, 14, 0.9, 3, 1.9], [45, 25, 13, 1.8, 3, 1.8]], t, N);
    flush([0.7, 0.7, -15 + 240 * (t / N), 12, 0.45]);
    if (Math.sin(ph) > 0.35) spark(23, 38, 3, true);
    return present();
  };

})();
return biryani_plate_mono;
},
function(){
const croffle_plate_mono = (() => {
  // クロッフル 1bit 12fps 48コマ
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
  const cx = 34, cy = 41.5;
  use(Lb);
  // Layered flaky croissant base wall (horizontal woodcut layers!)
  ell(cx, cy + 5.2, 25.2, 13.0, (nx, ny) => ny > 0.55 || nx > 0.55 ? 0.18 : 0.42, undefined, { rim: 3, mode: 3 });
  ell(cx - 22, cy + 3.2, 5.2, 5.0, 0.22, 0.48, { rim: 2.5, mode: 3 });
  ell(cx + 22, cy + 3.2, 5.2, 5.0, 0.22, 0.48, { rim: 2.5, mode: 3 });
  // Crisp waffle-pocket top surface!
  ell(cx, cy - 0.8, 24.2, 13.0, (nx, ny, d, lx, ly) => {
    const dx = lx - cx, dy = ly - (cy - 0.8);
    const u = ((dx * 0.72 + dy * 1.15) + 160) % 8;
    const v = ((-dx * 0.72 + dy * 1.15) + 160) % 8;
    const pocket = u > 1.8 && u < 6.4 && v > 1.8 && v < 6.4;
    if (pocket && d < 0.85) return (u < 3.1 || v < 3.1) ? 0.12 : 0.28;
    return ny < -0.3 && nx < 0.2 ? 0.82 : d > 0.82 && ny > 0.15 ? 0.44 : 0.62;
  }, undefined, { rim: 3 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const stretch = (Math.sin(ph) * 0.5 + 0.5) * 4.0;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Glossy maple syrup pool + animated drips sliding down front waffle edge
    ell(cx, cy - 3.2, 14.5, 7.2, (nx, ny, d) => (d > 0.8 || ny > 0.42) ? 0.28 : 0.64, undefined, { rim: 2.2, gloss: true });
    const drips = [[-11, 9], [-2, 12 + stretch], [8, 10], [14, 6]];
    for (const [ox, h] of drips) {
      rr(cx + ox - 2.3, cy + 0.4, 4.6, h, 2.2, (lx, ly) => (lx > cx + ox + 0.6 || ly > cy + h - 0.5) ? 0.24 : 0.76, { rim: 2 });
    }
    ell(cx - 2.8, cy + 11.2 + stretch, 0.9, 1.0, W, W);
    // Tall pure-white whipped cream swirl crown
    ell(cx, cy - 8.2, 10.4, 6.2, (nx, ny) => (ny > 0.35 || nx > 0.5) ? 0.72 : W, undefined, { rim: 2.5 });
    ell(cx, cy - 14.2, 8.2, 5.8, (nx, ny) => (ny > 0.35 || nx > 0.5) ? 0.74 : W, undefined, { rim: 2.4 });
    ell(cx - 0.8, cy - 19.8, 5.4, 4.8, (nx, ny) => (ny > 0.35 || nx > 0.45) ? 0.76 : W, undefined, { rim: 2.2 });
    poly([[cx - 2.8, cy - 22.8], [cx - 0.5, cy - 28.0], [cx + 2.2, cy - 22.4]], W, { rim: 2.2 });
    place(D, 0, 0, 0, 0, 0);
    const gx = cx - 9 + (t / N) * 18;
    flush([1.0, 0.2, OX + gx * K + 15, 10, 0.5]);
    return present();
  };

})();
return croffle_plate_mono;
},
function(){
const opera_cake_mono = (() => {
  // オペラケーキ 1bit 12fps 48コマ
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
  // Crisp layered cake stack values: glaze dark / sponge light / coffee cream mid / ganache dark
  const layerT = [0.06, 0.88, 0.46, 0.14, 0.88, 0.46, 0.14, 0.88];
  const layerR = [0.04, 0.62, 0.28, 0.08, 0.62, 0.28, 0.08, 0.62];
  use(Lb);
  // Front-left layered slice face (x: 9..46, h: 24)
  shape(8.5, 26, 46.5, 62, (lx, ly) => {
    if (lx < 9 || lx > 46) return null;
    const u = (lx - 9) / 37, ty = 28 + u * 8;
    if (ly < ty || ly > ty + 24.5) return null;
    const idx = Math.min(7, Math.floor((ly - ty) / 3.05));
    let v = layerT[idx];
    if (v === 0.88 && hash(Math.round(lx * 1.4), Math.round(ly * 1.4)) > 0.82) v -= 0.24;
    if (ly - ty > 23.0) return 0.08;
    return v;
  }, { rim: 3 });
  // Right receding layered face
  shape(45.5, 23, 59.5, 62, (lx, ly) => {
    if (lx < 46 || lx > 59) return null;
    const s = lx - 46, ty = 36 - s * 0.92;
    if (ly < ty || ly > ty + 24.5) return null;
    const idx = Math.min(7, Math.floor((ly - ty) / 3.05));
    return ly - ty > 23.0 ? 0.06 : layerR[idx];
  }, { rim: 3 });
  // Dark crisp seam between front and side corner
  seg(46, 36, 46, 60.5, 0.9, 0.9, B);
  // Mirror-glossy black chocolate top parallelogram!
  poly([[9, 28], [46, 36], [59, 24], [22, 16]], (lx, ly) => (lx < 16 || ly < 20) ? 0.14 : 0.05, { rim: 3, gloss: true });
  // Gold leaf flake perched near center top
  ell(33, 25.5, 4.4, 2.8, (nx, ny) => (nx > 0.3 || ny > 0.3) ? 0.54 : W, undefined, { rim: 1.8 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sh = -25 + (t / N) * 240;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    flush([0.75, 0.65, sh, 14, 0.95]);
    if (t >= 13 && t <= 24) spark(31.5, 24.5, t >= 16 && t <= 21 ? 6 : 4, true);
    return present();
  };

})();
return opera_cake_mono;
},
function(){
const sacher_torte_mono = (() => {
  // ザッハトルテ 1bit 12fps 48コマ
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
  use(Lb);
  // Triangular dark glossy Sacher torte wedge (NO plate)
  // Top dark chocolate glaze face
  poly([[8.5, 33], [44.5, 16], [47, 29], [44.5, 39]], (lx, ly) => {
    const u = (lx - 8.5) / 36;
    if (u > 0.88) return 0.30;
    return ly < 26 ? 0.20 : 0.12;
  }, { rim: 3, gloss: true });
  // Front vertical dark chocolate side with faint apricot jam seam!
  shape(8.5, 32, 45.5, 62, (lx, ly) => {
    if (lx < 8.5 || lx > 44.5) return null;
    const f = (lx - 8.5) / 36, yS = 33 + f * 6;
    const k = ly - yS;
    if (k < 0 || k > 21.5) return null;
    if (k >= 9.5 && k <= 11.4) return 0.62; // apricot jam line!
    if (k <= 2.2) return 0.28;
    return 0.08;
  }, { rim: 3, gloss: true });
  // Curved right back wall
  poly([[44.5, 39], [47, 36.5], [47, 57.5], [44.5, 60.5]], 0.06, { rim: 2.8 });
  // Crisp ridge edge separating top & front
  seg(8.5, 33, 44.5, 39, 1.0, 1.0, B);
  // Plump pure-white whipped cream dollop beside right corner
  const wx = 50.5, wy = 48.5;
  ell(wx, wy + 2.2, 10.2, 7.2, (nx, ny) => (ny > 0.42 || nx > 0.5) ? 0.72 : W, undefined, { rim: 2.8 });
  ell(wx, wy - 3.0, 7.4, 5.2, (nx, ny) => (ny > 0.38 || nx > 0.48) ? 0.74 : W, undefined, { rim: 2.5 });
  ell(wx - 0.8, wy - 7.8, 4.4, 4.0, (nx, ny) => (ny > 0.35 || nx > 0.45) ? 0.76 : W, undefined, { rim: 2.2 });
  poly([[wx - 2.4, wy - 10.2], [wx - 0.8, wy - 14.5], [wx + 1.6, wy - 10.0]], W, { rim: 2.0 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sh = -10 + (t / N) * 230;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    flush([0.82, 0.55, sh, 12, 0.92]);
    return present();
  };

})();
return sacher_torte_mono;
},
function(){
const panna_cotta_mono = (() => {
  // パンナコッタ 1bit 12fps 36コマ
  const K = 2.42, OX = -4, OY = -5, N = 36;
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
  const cx = 34, botY = 56.5;
  function mintLeaf(bx, by, dir) {
    shape(bx - 6.5, by - 7.5, bx + 6.5, by + 3.5, (lx, ly) => {
      const sx = (lx - bx) * dir, dy = ly - by;
      if (sx < 0 || sx > 7.5) return null;
      const d = ((sx - 3.2) * (sx - 3.2)) / 15 + ((dy + 2.2) * (dy + 2.2)) / 17;
      if (d > 1.0) return null;
      if (Math.abs(sx + dy) < 0.85) return W;
      return dy > 0 || d > 0.78 ? 0.16 : 0.40;
    }, { rim: 2.2 });
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.sin(ph * 2) * 2.1;
    const sq = Math.sin(ph * 2) * 0.65;
    const topY = 23.5 + sq;
    begin(); wipe(D); use(D);
    // Pure white silky domed panna cotta (bottom anchored, top wobbles!)
    shape(cx - 28, topY - 8, cx + 28, botY + 1, (lx, ly) => {
      if (ly < topY || ly > botY) return null;
      const v = (ly - topY) / (botY - topY);
      const sh = (1 - v) * wob;
      let hw = 17.0 + v * 7.8;
      if (ly > botY - 4.0) hw -= (ly - (botY - 4.0)) * 2.0;
      const dx = lx - (cx + sh);
      if (Math.abs(dx) > hw) return null;
      const u = dx / Math.max(1, hw);
      if (u > 0.68 || v > 0.90) return 0.56;
      if (u > 0.36 || v > 0.82) return 0.78;
      return W;
    }, { rim: 3 });
    // Top white oval cap
    ell(cx + wob, topY, 17.2, 7.2, W, W, { rim: 2.5 });
    // Vivid dark crimson berry sauce cascading & dripping!
    ell(cx + wob, topY + 0.8, 17.0, 6.8, (nx, ny, d) => {
      if (nx < -0.2 && ny < -0.1) return 0.46;
      if (d > 0.8 && ny > 0.15) return 0.10;
      return 0.24;
    }, undefined, { rim: 2.5, gloss: true });
    const drips = [[-13, 11], [-6, 18], [1, 13], [8, 21], [14, 10]];
    for (const [ox, h] of drips) {
      const my = topY + 2 + h * 0.5;
      const shMid = (1 - (my - topY) / (botY - topY)) * wob;
      rr(cx + wob + ox - 2.6, topY + 1.2, 5.2, h, 2.5, (lx, ly) => {
        const u = (lx - (cx + wob + ox)) / 2.6;
        if (u > 0.45 || ly > topY + h - 0.8) return 0.10;
        if (u < -0.25 && ly < topY + h - 2.5) return 0.54;
        return 0.26;
      }, { rim: 2.2, gloss: true });
      ell(cx + shMid + ox - 0.9, topY + h - 1.0, 0.9, 1.0, W, W);
    }
    // Glossy white arc on berry crown
    ell(cx + wob - 6.8, topY - 2.0, 3.2, 1.2, W, W);
    // Mint leaves & plump red berries
    mintLeaf(cx + wob + 2.5, topY - 5.2, 1);
    mintLeaf(cx + wob - 3.2, topY - 4.2, -1);
    ell(cx + wob - 3.0, topY - 6.2, 4.8, 4.8, 0.12, 0.50, { rim: 2.4 });
    ell(cx + wob - 4.5, topY - 7.8, 1.3, 1.1, W, W);
    ell(cx + wob + 4.2, topY - 4.2, 4.2, 4.2, 0.12, 0.50, { rim: 2.2 });
    ell(cx + wob + 2.8, topY - 5.5, 1.1, 0.9, W, W);
    place(D, 0, 0, 0, 0, 0);
    flush([0.75, 0.7, -15 + 240 * (t / N), 11, 0.42]);
    return present();
  };

})();
return panna_cotta_mono;
},
function(){
const focaccia_bread_mono = (() => {
  // ローズマリーフォカッチャ 1bit 12fps 48コマ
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
  function rosemary(rx, ry, ang) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    seg(rx - 6 * cs, ry - 6 * sn, rx + 6 * cs, ry + 6 * sn, 0.65, 0.65, B);
    for (let u = -4.5; u <= 4.5; u += 2.2) {
      const sx = rx + u * cs, sy = ry + u * sn;
      for (const sd of [-1, 1]) {
        const tx = sx + 1.2 * cs - sd * 3.1 * sn;
        const ty = sy + 1.2 * sn + sd * 3.1 * cs;
        seg(sx, sy, tx, ty, 0.72, 0.35, 0.16, { rim: 1.0 });
      }
    }
  }
  use(Lb);
  // Thick fluffy crumb front wall
  rr(9, 41.5, 49.5, 15.0, 3.8, (lx, ly) => {
    const v = (ly - 41.5) / 15.0;
    let t = (v < 0.18 || v > 0.85 || lx > 54.5) ? 0.52 : 0.84;
    if (v >= 0.2 && v <= 0.8 && hash(Math.round(lx * 1.1), Math.round(ly * 1.1)) > 0.84) t = 0.28;
    return t;
  }, { rim: 3 });
  // Golden-brown top baked crust face
  rr(9, 21, 49.5, 21.8, 4.8, (lx, ly) => {
    if (ly < 23.2 || lx < 11.4) return 0.82;
    if (ly > 40.5 || lx > 55.5) return 0.42;
    return 0.64;
  }, { rim: 3 });
  // Pressed finger dimples glistening with olive oil
  const dimples = [[18,28],[32,26],[46,28],[24,34],[39,34],[51,35],[16,38],[32,39],[44,39]];
  for (const [dx, dy] of dimples) {
    ell(dx, dy, 3.4, 2.2, (nx, ny, d) => d < 0.46 ? 0.78 : ny < 0 ? 0.14 : 0.32, undefined, { rim: 1.8 });
  }
  // White flaky sea salt crystals
  for (const [sx, sy] of [[26,25],[42,25],[29,31],[48,32],[22,38],[37,37]]) {
    rect(sx - 0.8, sy - 0.8, 1.6, 1.6, W, { rim: 1.0 });
  }
  rosemary(22, 30, -0.35);
  rosemary(44, 32, 0.42);
  rosemary(34, 37, -0.15);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shIdx = Math.floor(t / 12) % 4;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    drawSteam(D, [[24, 19, 12, 0, 2, 1.8], [44, 19, 12, 1.1, 2, 1.8]], t, N);
    flush(null);
    const sp = dimples[shIdx * 2];
    spark(sp[0] - 0.5, sp[1], 3, true);
    return present();
  };

})();
return focaccia_bread_mono;
},
function(){
const kouign_amann_mono = (() => {
  // クイニーアマン 1bit 12fps 48コマ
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


  const Lb = mkLayer();
  const cx = 34, cy = 34.5, rx = 25.2, ry = 19.2;
  use(Lb);
  // Deep caramelized pleated base wall
  shape(cx - 26, cy + 2, cx + 26, cy + 21, (lx, ly) => {
    const v = (ly - (cy + 2)) / 18.5;
    if (v < 0 || v > 1) return null;
    const w = rx * (1 - v * 0.14), dx = lx - cx;
    if (Math.abs(dx) > w) return null;
    const u = dx / w, pl = Math.sin(u * 12);
    return v > 0.72 || u > 0.62 ? 0.08 : pl > 0.12 ? 0.34 : 0.14;
  }, { rim: 3, mode: 4 });
  // Swirling petal-fold rosette top surface gleaming with caramelized sugar!
  shape(cx - rx - 3, cy - ry - 3, cx + rx + 3, cy + ry + 2, (lx, ly) => {
    const dx = lx - cx, dy = ly - (cy - 0.8);
    const ang = Math.atan2(dy / ry, dx / rx);
    const bump = 0.065 * Math.sin(ang * 8 + 0.5);
    const d = Math.hypot(dx / rx, dy / ry);
    if (d > 1.0 + bump) return null;
    const sp = Math.sin(d * 18 - ang * 4) + 0.45 * Math.sin(d * 34 + ang * 8);
    const light = -dx / rx * 0.25 - dy / ry * 0.35 + sp * 0.52 + (d > 0.88 ? -0.45 : 0);
    if (d < 0.16 && sp < 0.2) return 0.06;
    if (sp < -0.58) return 0.08;
    return clamp(mix(0.14, 0.88, clamp((light + 0.65) / 1.55, 0, 1)), 0.08, 0.90);
  }, { rim: 3, gloss: true });
  // Crisp amber upper-left specular accent
  ell(cx - 12, cy - 11, 3.0, 1.5, W, W);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sh = -10 + (t / N) * 260;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    flush([0.72, 0.72, sh, 12, 0.82]);
    return present();
  };

})();
return kouign_amann_mono;
},
function(){
const kugelhopf_cake_mono = (() => {
  // クグロフ 1bit 12fps 48コマ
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


  const Lb = mkLayer();
  const cx = 34;
  use(Lb);
  // Tall fluted crown-shaped Kugelhopf cake dusted generously with snowy powdered sugar!
  shape(cx - 29, 13, cx + 29, 59, (lx, ly) => {
    const v = (ly - 14) / 43.5;
    if (v < 0 || v > 1) return null;
    const bW = v < 0.16 ? 11.2 + v * 35 : 16.2 + (v - 0.16) * 11.2;
    const bot = ly > 53.5 ? (ly - 53.5) * 1.4 : 0;
    const hw = Math.max(4, bW - bot);
    const dx = lx - cx;
    if (Math.abs(dx) > hw) return null;
    const u = dx / Math.max(1, hw);
    const a = Math.asin(clamp(u, -1, 1));
    const rib = Math.sin(a * 7.5 + v * 2.2);
    // Top center bundt hole recess
    if (ly <= 18.2 && Math.abs(dx) <= 4.2) return ly < 15.2 ? 0.65 : 0.08;
    // Snowy white powdered sugar crown melting down fluted ridges
    const sEdge = 0.28 + 0.14 * rib + 0.05 * Math.sin(dx * 1.5);
    if (v < sEdge) return (rib < -0.20 || u > 0.58) ? 0.78 : W;
    if (v < sEdge + 0.09 && hash(Math.round(lx * 1.5), Math.round(ly * 1.5)) > 0.65) return W;
    // Deeply sculpted diagonal fluted bundt cake ribs
    if (rib < -0.52) return 0.08;
    const shade = rib * 0.65 - u * 0.35 + (ly > 53 ? -0.45 : 0);
    return clamp(mix(0.14, 0.74, clamp((shade + 0.65) / 1.45, 0, 1)), 0.10, 0.78);
  }, { rim: 3, gloss: true });
  // Toasted almonds lined along crown
  for (const [ax, ay] of [[cx - 10, 21.5], [cx - 4, 23.5], [cx + 3, 23.5], [cx + 10, 21.5]]) {
    ell(ax, ay, 2.8, 2.2, 0.18, 0.66, { rim: 1.8 });
    ell(ax - 0.8, ay - 0.8, 0.7, 0.5, W, W);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const gx = cx - 9 + (t / N) * 18;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    flush([0.7, 0.65, -20 + 250 * (t / N), 12, 0.45]);
    if (Math.sin(ph) > 0.2) spark(gx, 16.5, Math.sin(ph) > 0.72 ? 5 : 3, true);
    return present();
  };

})();
return kugelhopf_cake_mono;
},
function(){
const tarte_tatin_mono = (() => {
  // タルトタタン 1bit 12fps 48コマ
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
  use(Lb);
  // Crisp golden puff pastry bottom wedge
  shape(8.5, 36, 58, 59, (lx, ly) => {
    if (lx < 9 || lx > 57) return null;
    const f = (lx - 9) / 48;
    const yB = 44 + f * 9 - (f > 0.78 ? (f - 0.78) * 14 : 0);
    const k = ly - yB;
    if (k < 0 || k > 6.5) return null;
    return k < 1.2 ? 0.14 : k > 5.0 ? 0.48 : 0.86;
  }, { rim: 2.8 });
  // Stacked caramelized amber apple domes packed over crust
  const apples = [[48, 36, 10.2, 9.2], [36, 32, 11.2, 10.2], [23, 36, 10.2, 9.2], [44, 42, 10.2, 8.2], [31, 41, 11.2, 8.2], [18, 42, 8.2, 6.2]];
  for (const [ax, ay, rx, ry] of apples) {
    ell(ax, ay, rx, ry, (nx, ny, d) => {
      if (ny > 0.42 || d > 0.86) return 0.12;
      if (nx > 0.35 || ny > 0.1) return 0.28;
      if (nx < -0.2 && ny < -0.2) return 0.68;
      return 0.46;
    }, undefined, { rim: 2.6, gloss: true });
    ell(ax - 3.6, ay - 3.6, 2.0, 1.0, W, W);
  }
  // Crisp bottom puff pastry lip overlapping lower apples
  shape(8.5, 38, 58, 59, (lx, ly) => {
    if (lx < 9 || lx > 57) return null;
    const f = (lx - 9) / 48;
    const yB = 45 + f * 9 - (f > 0.78 ? (f - 0.78) * 14 : 0);
    const k = ly - yB;
    if (k < 0 || k > 4.6) return null;
    return k < 1.0 ? 0.30 : k > 3.6 ? 0.52 : 0.90;
  }, { rim: 2.2 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sh = -15 + (t / N) * 240;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    drawSteam(D, [[26, 21, 11, 0, 2, 1.8], [42, 21, 11, 1.1, 2, 1.8]], t, N);
    flush([0.78, 0.62, sh, 12, 0.78]);
    return present();
  };

})();
return tarte_tatin_mono;
}
]);
