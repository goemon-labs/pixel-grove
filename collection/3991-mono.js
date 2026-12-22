window.pixelBatch("3991-mono",[
function(){
const pour_over_dripper_mono = (() => {
  // コーヒードリッパー 1bit 12fps 36コマ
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


  const Lb = mkLayer(), Lf = mkLayer(), D = mkLayer();
  const cx = 31;
  use(Lb);
  // Glass server handle on right
  shape(43, 38, 57, 55, (lx, ly) => {
    const o = Math.hypot((lx - 48) / 7.8, (ly - 46.5) / 7.8) <= 1.0;
    const inn = Math.hypot((lx - 47) / 4.4, (ly - 46.5) / 4.8) <= 1.0;
    if (!o || inn || lx < 44) return null;
    return ly > 51.2 || lx > 53.5 ? 0.46 : 0.78;
  }, { rim: 3 });
  // Clear round glass coffee server below
  shape(cx - 21, 33.5, cx + 21, 60, (lx, ly) => {
    if (ly < 34 || ly > 59.2) return null;
    let hw;
    if (ly <= 37) hw = 10.2;
    else {
      const v = (ly - 37) / 22.2;
      hw = 10.2 + 9.6 * Math.sin(v * Math.PI * 0.85);
      if (ly > 55) hw = Math.max(8, hw - (ly - 55) * 2.0);
    }
    const dx = lx - cx;
    if (Math.abs(dx) > hw) return null;
    const u = dx / Math.max(1, hw);
    if (ly >= 46.2) return ly >= 57.2 ? 0.36 : u < -0.52 ? 0.34 : 0.06;
    return u > 0.65 ? 0.56 : u < -0.55 ? W : 0.82;
  }, { rim: 3 });
  // White glass highlight curve
  shape(cx - 21, 40, cx - 10, 54, (lx, ly) => {
    const v = (ly - 37) / 22.2, hw = 10.2 + 9.6 * Math.sin(v * Math.PI * 0.85);
    return Math.abs(lx - (cx - hw + 3.2)) <= 1.0 ? W : null;
  }, {});

  use(Lf);
  // Brown folded cone paper filter peeking above dripper
  shape(cx - 15, 8.5, cx + 15, 18, (lx, ly) => {
    const hw = 14.2 - (ly - 9) * 0.3;
    const dx = lx - cx;
    if (Math.abs(dx) > hw) return null;
    if (Math.abs(dx - 8) < 1.8) return 0.28;
    return dx > hw - 4 ? 0.36 : dx < -4 ? 0.72 : 0.52;
  }, { rim: 2.6, mode: 1 });
  ell(cx, 10.2, 12.2, 3.0, (nx, ny) => ny > 0 ? 0.06 : 0.24, undefined, { rim: 2 });
  // Dripper side ear handle on right
  rr(43.5, 20.0, 8.0, 9.2, 2.0, (lx, ly) => {
    if (lx >= 45.2 && lx <= 48.8 && ly >= 22.0 && ly <= 27.2) return null;
    return ly > 26.5 || lx > 49.5 ? 0.50 : W;
  }, { rim: 2.5 });
  // White ceramic fluted conical dripper & flat flange collar
  shape(cx - 17, 14.5, cx + 17, 32, (lx, ly) => {
    if (ly < 15 || ly > 31.2) return null;
    const v = (ly - 15) / 16.2, hw = 16.2 - v * 11.2;
    const dx = lx - cx;
    if (Math.abs(dx) > hw) return null;
    const u = dx / Math.max(1, hw), rib = Math.sin(u * 9 + v * 2);
    if (u > 0.78 || ly > 30.2) return 0.48;
    if (u > 0.42 || rib < -0.5) return 0.76;
    return W;
  }, { rim: 3 });
  rr(cx - 15.2, 30.6, 30.4, 3.4, 1.3, (lx, ly) => ly > 32.5 ? 0.46 : W, { rim: 2.6 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sp = t % 18;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Coffee pool surface with expanding ripple ring!
    ell(cx, 46.2, 17.2, 4.2, (nx, ny, d) => {
      if (sp >= 11) {
        const rr0 = ((sp - 11) / 6) * 0.78;
        if (Math.abs(Math.sqrt(d) - rr0) < 0.08) return W;
      } else if (d > 0.8) return 0.34;
      return 0.06;
    }, undefined, { rim: 1.8 });
    // Falling coffee droplet!
    if (sp < 12) {
      const dy = 34.0 + (sp / 11) * 11.5;
      ell(cx, dy, 1.4, 2.0, 0.06, 0.28, { rim: 1.2 });
      ell(cx - 0.4, dy - 0.5, 0.45, 0.5, W, W);
    }
    place(D, 0, 0, 0, 0, 0);
    place(Lf, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return pour_over_dripper_mono;
},
function(){
const french_press_mono = (() => {
  // フレンチプレス 1bit 12fps 48コマ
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


  const Lbg = mkLayer(), Lfg = mkLayer(), D = mkLayer();
  const cx = 29, xL = 16, xR = 42, yTop = 24, yBot = 57.5;
  use(Lbg);
  // Matte black curved right handle
  shape(xR - 1, 25, xR + 12.5, 52, (lx, ly) => {
    const o = Math.hypot((lx - xR) / 11.2, (ly - 38.5) / 12.6) <= 1.0;
    const inn = Math.hypot((lx - (xR + 2)) / 5.5, (ly - 38.5) / 8.8) <= 1.0;
    if (!o || inn || lx < xR) return null;
    return lx < xR + 8.8 && ly < 34 ? 0.34 : 0.08;
  }, { rim: 2.8 });
  // Silver left spout lip
  poly([[xL - 4.2, 22], [xL + 1.5, 22], [xL + 1.5, 27.5], [xL, 27.5]], (lx, ly) => ly < 23.6 ? W : 0.65, { rim: 2.4 });

  use(Lfg);
  // Silver domed lid cap & collar
  ell(cx, yTop - 3.0, 13.4, 4.2, (nx, ny) => ny < -0.2 && nx < 0.3 ? W : nx > 0.45 ? 0.38 : 0.68, undefined, { rim: 2.8 });
  rect(xL - 1.4, yTop - 2.6, xR - xL + 2.8, 4.2, (lx) => lx < xL + 7 ? W : lx > xR - 6 ? 0.36 : 0.66, { rim: 2.6 });
  // Side struts & sturdy bottom band skirt
  rect(xL - 1.4, yTop + 1, 2.2, yBot - yTop - 6, W, { rim: 1.6 });
  rect(xR - 0.8, yTop + 1, 2.2, yBot - yTop - 6, 0.48, { rim: 1.6 });
  rr(xL - 2.2, yBot - 5.2, xR - xL + 4.4, 7.6, 1.8, (lx, ly) => lx < xL + 6 ? W : lx > xR - 6 || ly > yBot ? 0.32 : 0.62, { rim: 2.8 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const press = (Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 6.0;
    const knobY = 9.2 + press, meshY = 34.5 + press;
    begin(); place(Lbg, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Moving plunger shaft & knob above lid
    rect(cx - 1.5, knobY + 2.8, 3.0, 21.0 - knobY, (lx) => lx < cx ? W : 0.42, { rim: 2 });
    ell(cx, knobY + 1.8, 4.2, 4.2, (nx, ny) => nx < -0.1 && ny < -0.1 ? W : ny > 0.3 || nx > 0.3 ? 0.28 : 0.62, undefined, { rim: 2.5 });
    // Glass carafe with dark coffee & descending silver filter mesh disc!
    shape(xL, yTop, xR, yBot, (lx, ly) => {
      const u = (lx - xL) / (xR - xL);
      const surf = 31.2 + Math.sin(ph + u * 5.0) * 0.8;
      if (ly < surf) return u > 0.72 ? 0.56 : u < 0.25 ? W : 0.84;
      if (Math.abs(ly - meshY) <= 1.4) return ly < meshY ? W : 0.42;
      if (Math.abs(lx - cx) <= 1.2 && ly < meshY) return lx < cx ? W : 0.42;
      if (ly - surf < 1.2) return 0.58;
      if (u < 0.32 && ly < yBot - 5.5) return 0.28;
      return 0.08;
    }, { rim: 2.6 });
    rect(xL + 3.6, yTop + 3.5, 1.8, yBot - yTop - 10.5, W, {});
    place(D, 0, 0, 0, 0, 0);
    place(Lfg, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return french_press_mono;
},
function(){
const moka_pot_mono = (() => {
  // マキネッタ 1bit 12fps 48コマ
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
  const fTone = (u, fl) => u < -0.34 ? (fl === 0 ? W : 0.86) : u < 0.34 ? (fl === 1 ? 0.84 : 0.58) : (fl === 2 ? 0.64 : 0.26);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const fl = Math.floor((t / N) * 4) % 4;
    begin(); wipe(D); use(D);
    // Triangular pouring spout upper-left
    poly([[cx - 13, 21], [cx - 21, 21.5], [cx - 13, 31]], (lx, ly) => ly < 23.8 ? W : 0.72, { rim: 2.6 });
    // Geometric black side handle right
    poly([[cx + 13, 22], [cx + 22.5, 26], [cx + 22.5, 38], [cx + 14, 46], [cx + 12, 43], [cx + 17.5, 37.5], [cx + 17.5, 28], [cx + 12, 25]], (lx, ly) => ly < 27 || lx > cx + 20 ? 0.30 : 0.06, { rim: 2.6 });
    // Top black knob finial
    rr(cx - 4.2, 11.0, 8.4, 6.2, 2.0, (lx, ly) => lx < cx - 0.5 && ly < 14.2 ? 0.34 : 0.06, { rim: 2.6 });
    // Hinged faceted octagonal silver lid
    shape(cx - 16, 16.5, cx + 16, 22.5, (lx, ly) => {
      const hw = 4.2 + (ly - 17) * 2.9, dx = lx - cx;
      if (Math.abs(dx) > hw || ly < 17 || ly > 21.5) return null;
      return ly < 18.2 ? W : fTone(dx / Math.max(1, hw), fl);
    }, { rim: 2.8 });
    // Upper octagonal flared brewing chamber (crisp facets!)
    shape(cx - 16, 22, cx + 16, 39.5, (lx, ly) => {
      if (ly < 22.5 || ly > 39.0) return null;
      const v = (ly - 22.5) / 16.5, hw = 15.2 - v * 4.6, dx = lx - cx;
      if (Math.abs(dx) > hw) return null;
      const u = dx / Math.max(1, hw);
      if (Math.abs(u + 0.34) < 0.05 || Math.abs(u - 0.34) < 0.05) return B;
      return fTone(u, fl);
    }, { rim: 3 });
    // Pinched narrow waist collar
    rr(cx - 11.4, 38.6, 22.8, 2.6, 1.0, 0.14, { rim: 2 });
    // Lower flared octagonal boiler chamber
    shape(cx - 17, 40.5, cx + 17, 59, (lx, ly) => {
      if (ly < 41.0 || ly > 58.2) return null;
      const v = (ly - 41.0) / 17.2, hw = 11.0 + v * 5.2, dx = lx - cx;
      if (Math.abs(dx) > hw) return null;
      const u = dx / Math.max(1, hw);
      if (Math.abs(u + 0.34) < 0.05 || Math.abs(u - 0.34) < 0.05) return B;
      return ly > 56.8 ? 0.24 : fTone(u, fl);
    }, { rim: 3 });
    // Small bright brass safety valve dot
    ell(cx - 1.5, 46.8, 1.6, 1.4, W, W, { rim: 1.5 });
    // Thin steam wisps from lid seam
    place(D, 0, 0, 0, 0, 0);
    drawSteam(D, [[cx - 13.5, 19.5, 10.5, 0, 2, 1.8], [cx + 10.0, 19.5, 10.5, 1.1, 2, 1.8]], t, N);
    flush(null);
    return present();
  };

})();
return moka_pot_mono;
},
function(){
const milk_frother_mono = (() => {
  // ミルクフォーマー 1bit 12fps 24コマ
  const K = 2.45, OX = -5, OY = -4, N = 24;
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
  const cx = 35, cy = 33, ang = Math.PI * 0.75;
  use(Lb);
  xf(ang, cx, cy, 0, 0);
  // Matte dark ergonomic rounded handle (upper-right!)
  rr(cx - 28.0, cy - 4.8, 26.5, 9.6, 4.6, (lx, ly) => {
    const lv = (ly - (cy - 4.8)) / 9.6;
    if (lv < 0.32) return 0.38;
    if (lv > 0.68) return 0.06;
    return 0.16;
  }, { rim: 2.8 });
  // Silver power button & collar ring
  rr(cx - 16.0, cy - 2.6, 4.5, 3.0, 1.2, W, { rim: 1.5 });
  rr(cx - 2.4, cy - 4.0, 2.8, 8.0, 1.0, (lx, ly) => ly < cy ? W : 0.42, { rim: 2 });
  xf(0, 0, 0, 0, 0);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const vib = (t & 1) === 0 ? -0.9 : 0.9;
    const spin = Math.cos((t / N) * Math.PI * 8);
    const cs = Math.cos(ang), sn = Math.sin(ang);
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    xf(ang, cx, cy, 0, 0);
    // Long slender silver metal shaft (slight high-speed buzz near tip)
    seg(cx - 0.5, cy, cx + 20.5, cy + vib * 0.65, 1.6, 1.5, (lx, ly) => ly < cy ? W : 0.50, { rim: 2 });
    xf(0, 0, 0, 0, 0);
    // Spinning coiled round silver whisk ring at tip! (NO cup!)
    const wx = cx + 22.8 * cs - vib * 0.8 * sn;
    const wy = cy + 22.8 * sn + vib * 0.8 * cs;
    const rx = Math.max(4.0, Math.abs(spin) * 8.0), ry = 7.6;
    xf(ang, wx, wy, 0, 0);
    shape(wx - 10, wy - 10, wx + 10, wy + 10, (lx, ly) => {
      const dx = lx - wx, dy = ly - wy;
      const e = Math.hypot(dx / 4.2, dy / rx);
      if (e > 1.25 || e < 0.68) return null;
      const a = Math.atan2(dy, dx);
      return Math.sin(a * 12) > 0.0 ? W : 0.36;
    }, { rim: 2.2 });
    xf(0, 0, 0, 0, 0);
    // Spinning motion arcs around whisk ring
    for (let k = 0; k < 3; k++) {
      const a0 = k * Math.PI * 2 / 3 + t * 0.7;
      seg(wx + Math.cos(a0) * 9.5, wy + Math.sin(a0) * 9.5, wx + Math.cos(a0 + 0.45) * 9.5, wy + Math.sin(a0 + 0.45) * 9.5, 0.7, 0.7, W, { rim: 1.0 });
    }
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    if (t % 4 < 2) spark(wx - 9, wy - 4, 3, true);
    else spark(wx + 9, wy + 4, 3, true);
    return present();
  };

})();
return milk_frother_mono;
},
function(){
const tumbler_cup_mono = (() => {
  // 断熱タンブラー 1bit 12fps 48コマ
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


  const Lt = mkLayer();
  const pivX = 33, pivY = 58;
  use(Lt);
  // Diagonal slender silver straw rising from lid
  seg(pivX + 2.0, pivY - 37, pivX + 12.2, pivY - 49, 1.5, 1.5, (lx, ly) => lx < pivX + 7 ? W : 0.52, { rim: 2.4 });
  // Matte sage-green stainless tumbler body (smooth mid-light tone, NO text!)
  shape(pivX - 13, pivY - 35, pivX + 13, pivY + 2, (lx, ly) => {
    if (ly < pivY - 34 || ly > pivY) return null;
    const v = (ly - (pivY - 34)) / 34;
    const hw = 12.4 - v * 2.4;
    const dx = lx - pivX;
    if (Math.abs(dx) > hw) return null;
    const u = dx / Math.max(1, hw);
    if (u > 0.42 || ly >= pivY - 1.5) return 0.34;
    if (u < -0.35) return 0.78;
    return 0.56;
  }, { rim: 3, gloss: true });
  // Stainless bottom rim lip
  rr(pivX - 9.8, pivY - 0.8, 19.6, 2.6, 1.0, (lx) => lx < pivX - 2 ? W : 0.48, { rim: 2.2 });
  // Snug matte-charcoal snap lid
  rr(pivX - 13.4, pivY - 39.2, 26.8, 5.4, 2.0, (lx, ly) => (ly < pivY - 37.5 || lx < pivX - 5) ? 0.34 : 0.08, { rim: 2.8 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    begin(); place(Lt, tilt, pivX, pivY, 0, 0);
    const sh = -25 + (t / N) * 190;
    flush([1.0, 0.12, sh + 40, 12, 0.42]);
    return present();
  };

})();
return tumbler_cup_mono;
},
function(){
const tea_infuser_mono = (() => {
  // ティーインフューザー 1bit 12fps 48コマ
  const K = 2.42, OX = -4, OY = -4, N = 48;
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
  const pivX = 34, pivY = 10.5;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.24;
    begin(); wipe(D); use(D);
    // Tiny silver leaf charm anchored at top
    shape(pivX - 6, pivY - 4, pivX + 6, pivY + 4, (lx, ly) => {
      const dx = lx - pivX, dy = ly - pivY;
      const w = 4.0 * (1 - (dx / 5.4) * (dx / 5.4));
      if (Math.abs(dy) > w * 0.78) return null;
      if (Math.abs(dy) < 0.65 && dx > -3.2 && dx < 3.2) return W;
      return dy < 0 ? 0.78 : 0.42;
    }, { rim: 2.2 });
    const len = 34.0;
    const bx = pivX + Math.sin(ang) * len, by = pivY + Math.cos(ang) * len;
    // Fine silver chain swinging like a pendulum!
    for (let k = 4; k < len - 12; k += 2.6) {
      const cx = pivX + Math.sin(ang) * k, cy = pivY + Math.cos(ang) * k;
      ell(cx, cy, 1.0, 1.35, 0.36, W, { rim: 1.5 });
    }
    const hx = pivX + Math.sin(ang) * (len - 13.5), hy = pivY + Math.cos(ang) * (len - 13.5);
    ell(hx, hy, 2.4, 2.2, 0.35, W, { rim: 2 });
    // Spherical metallic mesh tea ball with crisp crosshatch weave & center clasp seam!
    ell(bx, by, 13.4, 13.4, (nx, ny, d, lx, ly) => {
      if (Math.abs(ny) < 0.11) return nx < -0.25 ? W : nx > 0.35 ? 0.26 : 0.64;
      if (d > 0.86) return (nx < 0 && ny < 0) ? W : 0.28;
      // Crisp engraved mesh grid pores
      const gx = Math.abs(Math.round(lx * 1.4)) % 2 === 0;
      const gy = Math.abs(Math.round(ly * 1.4)) % 2 === 0;
      if (gx && gy) return (nx < -0.2 && ny < -0.2) ? 0.48 : 0.08;
      return (nx < -0.25 && ny < -0.25) ? W : nx > 0.35 ? 0.36 : 0.70;
    }, undefined, { rim: 3 });
    // Center clasp line & side latch hinge tab
    seg(bx - 12.8, by, bx + 12.8, by, 0.7, 0.7, B);
    ell(bx + 13.5, by, 1.8, 2.0, 0.42, W, { rim: 1.8 });
    // Specular curved highlight dot
    ell(bx - 5.5, by - 5.5, 2.2, 1.6, W, W);
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    if (Math.abs(Math.sin(ph)) > 0.62) spark(bx - 5.8, by - 5.8, 4, true);
    return present();
  };

})();
return tea_infuser_mono;
},
function(){
const foam_soap_pump_mono = (() => {
  // 泡ソープディスペンサー 1bit 12fps 48コマ
  const K = 2.52, OX = -7, OY = -8, N = 48;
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
  const cx = 36;
  use(Lb);
  // Wide rounded matte-white ceramic soap bottle body
  rr(22, 29, 28.5, 30.5, 8.2, (lx, ly) => {
    const u = (lx - 22) / 28.5, v = (ly - 29) / 30.5;
    if (u > 0.80 || v > 0.88) return 0.44;
    if (u > 0.60 || v > 0.76) return 0.72;
    return W;
  }, { rim: 3 });
  rect(26.2, 34.5, 1.8, 17.5, W, {});
  // Metallic screw neck collar
  rr(cx - 8.2, 23.8, 16.4, 5.8, 1.5, (lx) => lx < cx - 3 ? W : lx > cx + 3 ? 0.30 : 0.62, { rim: 2.6 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let press = 0, foam = 0;
    if (t < 10) { press = (t / 10) * 5.0; foam = Math.max(0, (t - 4) / 6); }
    else if (t < 30) { press = 5.0; foam = 1.0 + 0.14 * Math.sin(((t - 10) / 20) * Math.PI * 2); }
    else if (t < 40) { const k = (t - 30) / 10; press = 5.0 * (1 - k); foam = Math.max(0, 1 - k * 1.15); }
    const hy = 12.0 + press;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Moving pump stem, ergonomic cap & angled spout nozzle
    rect(cx - 3.2, hy + 4.5, 6.4, 20.0 - hy, (lx) => lx < cx - 1 ? W : lx > cx + 1 ? 0.32 : 0.64, { rim: 2.4 });
    seg(cx - 10, hy + 2.4, cx - 18.2, hy + 4.6, 1.9, 1.5, (lx, ly) => ly < hy + 2.6 ? W : 0.56, { rim: 2.4 });
    rr(cx - 12.2, hy, 24.4, 6.2, 3.0, (lx, ly) => (ly < hy + 1.8) ? W : (ly > hy + 4.2 || lx > cx + 5.5) ? 0.56 : 0.88, { rim: 2.8 });
    // Fluffy pure-white cloud puff of soap foam popping from nozzle!
    if (foam > 0.08) {
      const fx = cx - 21.0, fy = hy + 8.5, sc = foam;
      for (const [ox, oy, r] of [[0,0,5.2],[-4,2,3.6],[4,2,3.8],[0,-3,3.8],[-2,5,3.2],[3,5,2.8]]) {
        ell(fx + ox * sc, fy + oy * sc, Math.max(1.2, r * sc), Math.max(1.2, r * sc), (nx, ny) => ny > 0.4 || nx > 0.5 ? 0.72 : W, undefined, { rim: 2.2 });
      }
      if (sc > 0.7) ell(fx - 2.0, fy + 9.2 * sc, 2.2, 2.2, 0.74, W, { rim: 1.8 });
    }
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return foam_soap_pump_mono;
},
function(){
const bath_bomb_mono = (() => {
  // バスボム 1bit 12fps 48コマ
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
  const bubs = [
    [14,28,2.6,0],[54,30,2.6,8],[20,16,2.2,16],[48,17,2.2,24],
    [30,12,1.6,32],[40,14,1.6,40],[11,38,1.5,20],[57,40,1.5,28],[23,54,1.6,12],[46,54,1.6,36]
  ];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const jx = (t % 6 === 1 || t % 6 === 4) ? 0.8 : (t % 6 === 2 ? -0.8 : 0);
    const jy = (t % 8 === 3) ? -0.6 : 0;
    const cx = 34 + jx, cy = 36 + jy, r = 19.2;
    begin(); wipe(D); use(D);
    // Marbled pastel-pink & sky-blue sphere rendered with rich flowing 1-bit tonal swirls!
    ell(cx, cy, r, r, (nx, ny, d, lx, ly) => {
      const sw = Math.sin(nx * 3.8 + ny * 2.8 + Math.sin(ny * 3.2 - nx * 1.5) * 1.4);
      const shade = -(nx * 0.42 + ny * 0.52) + (d > 0.80 ? -0.25 : 0);
      let v;
      if (sw > 0.32) v = 0.82; // pale pink -> airy light
      else if (sw < -0.32) v = 0.36; // sky blue -> crisp mid-dark
      else v = 0.58; // lavender blend band
      v += shade * 0.25;
      if (Math.abs(ny + nx * 0.12) < 0.045) v -= 0.22; // mold seam line
      if (hash(Math.round(lx * 1.4), Math.round(ly * 1.4)) > 0.84) v += 0.18;
      return clamp(v, 0.08, 0.98);
    }, undefined, { rim: 3 });
    // Specular highlight dot on top-left
    ell(cx - 7.5, cy - 7.5, 2.8, 2.0, W, W);
    // Floating fizzy bubbles popping out all around
    for (const [bx0, by0, br, off] of bubs) {
      const p = ((t + off) % 24) / 24;
      const by = by0 - p * 9.0, bx = bx0 + Math.sin(p * Math.PI * 2) * 1.4;
      if (by < 6 || by > 60) continue;
      const curR = br * (1.0 - p * 0.35);
      if (curR > 0.8) {
        ell(bx, by, curR, curR, 0.72, W, { rim: 1.6 });
        if (curR > 1.8) ell(bx - 0.6, by - 0.6, 0.6, 0.6, W, W);
      }
    }
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return bath_bomb_mono;
},
function(){
const eco_shopping_bag_mono = (() => {
  // 折りたたみエコバッグ 1bit 12fps 48コマ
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
  const cx = 34;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const br = Math.sin(ph) * 2.0;
    begin(); wipe(D); use(D);
    // Back loop strap
    shape(cx - 19, 8, cx + 19, 27, (lx, ly) => {
      if (ly > 25) return null;
      const dx = lx - (cx + br * 0.2), dy = ly - 25;
      const o = (dx * dx) / 289 + (dy * dy) / 256 <= 1.0;
      const inn = (dx * dx) / 169 + (dy * dy) / 144 <= 1.0;
      if (!o || inn || Math.abs(dx) < 4) return null;
      return 0.26;
    }, { rim: 2.5 });
    // Soft boxy olive nylon tote bag swaying in breeze (subtle woven cloth hatch!)
    shape(cx - 25, 23, cx + 25, 60, (lx, ly) => {
      if (ly < 24 || ly > 58.5) return null;
      const v = (ly - 24) / 34.5;
      const sw = br * v * v;
      const hw = 19.2 + v * 3.2 - (ly > 55 ? (ly - 55) : 0);
      const dx = lx - (cx + sw);
      if (Math.abs(dx) > hw) return null;
      const u = dx / Math.max(1, hw);
      const fold = Math.sin(u * 4.8 + v * 2.2 - Math.sin(ph) * 0.9);
      if (ly < 25.6) return 0.72;
      if (fold > 0.42 && u < 0.35) return 0.74;
      if (fold < -0.45 || u > 0.68 || v > 0.89) return 0.20;
      return 0.46;
    }, { rim: 3, mode: 1 });
    // Small sewn square folding storage pocket on lower-right corner
    const px0 = cx + 4.0 + br * 0.72, py0 = 42.0;
    rr(px0, py0, 12.2, 11.2, 1.5, (lx, ly) => {
      const b = lx < px0 + 1.2 || lx > px0 + 11.0 || ly < py0 + 1.2 || ly > py0 + 10.0;
      if (b) return ((Math.round(lx + ly) & 1) === 0) ? 0.14 : 0.72;
      return ly < py0 + 2.6 ? 0.68 : 0.48;
    }, { rim: 2.2 });
    ell(px0 + 6.1, py0 + 4.2, 1.1, 1.1, W, W, { rim: 1.4 });
    // Pair of wide curved front tote handles
    shape(cx - 16, 9, cx + 16, 30, (lx, ly) => {
      const dx = lx - cx;
      if (ly >= 24) {
        if (Math.abs(Math.abs(dx) - 12.0) <= 2.3 && ly <= 29.2) return dx < 0 ? 0.66 : 0.36;
        return null;
      }
      const dy = ly - 24;
      const o = (dx * dx) / 196 + (dy * dy) / 196 <= 1.0;
      const inn = (dx * dx) / 81 + (dy * dy) / 100 <= 1.0;
      if (!o || inn) return null;
      return ly < 14 ? 0.74 : dx > 6 ? 0.22 : 0.48;
    }, { rim: 2.8 });
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return eco_shopping_bag_mono;
},
function(){
const lunch_bento_box_mono = (() => {
  // 二段ランチボックス 1bit 12fps 48コマ
  const K = 2.42, OX = -4, OY = -4, N = 48;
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
  const cx = 34, rx = 24.5, ry = 10.2;
  use(Lb);
  // Lower white oval bento tier
  shape(cx - rx - 1, 37, cx + rx + 1, 60, (lx, ly) => {
    const dx = lx - cx;
    if (Math.abs(dx) > rx) return null;
    const cY = Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry * 0.42;
    const by = ly - cY;
    if (by < 37 || by > 55.2) return null;
    const trim = by > 51 ? (by - 51) * 1.4 : 0;
    if (Math.abs(dx) > rx - trim) return null;
    const u = dx / rx;
    return u < -0.35 ? W : u > 0.48 || by > 52 ? 0.56 : 0.84;
  }, { rim: 3, gloss: true });
  // Upper white oval bento tier
  shape(cx - rx - 1, 24, cx + rx + 1, 44, (lx, ly) => {
    const dx = lx - cx;
    if (Math.abs(dx) > rx) return null;
    const cY = Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry * 0.42;
    const by = ly - cY;
    if (by < 25 || by > 38.5) return null;
    const u = dx / rx;
    return u < -0.35 ? W : u > 0.48 || by > 36 ? 0.56 : 0.84;
  }, { rim: 3, gloss: true });
  // Recessed dark interior revealed briefly when wood lid lifts!
  ell(cx, 25.0, rx - 1.0, ry - 1.0, (nx, ny, d) => d > 0.84 ? W : 0.14, undefined, { rim: 2.2 });
  // Deep navy elastic vertical bento band wrapping front center!
  rr(cx - 6.0, 29.0, 12.0, 28.5, 2.0, (lx, ly) => {
    const u = (lx - (cx - 6.0)) / 12.0;
    if (Math.abs(ly - 43.0) < 0.8) return B;
    return u < 0.25 ? 0.34 : u > 0.72 || ly > 54 ? 0.06 : 0.16;
  }, { rim: 2.6, mode: 4 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    let lift = 0;
    if (t >= 8 && t < 16) lift = ((t - 8) / 8) * 5.2;
    else if (t >= 16 && t < 28) lift = 5.2;
    else if (t >= 28 && t < 36) lift = (1 - (t - 28) / 8) * 5.2;
    const lidY = 23.0 - lift;
    begin(); place(Lb, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Warm wood-grain oval lid rim & top surface lifting smoothly!
    shape(cx - rx - 1, lidY - 1, cx + rx + 1, lidY + 11, (lx, ly) => {
      const dx = lx - cx;
      if (Math.abs(dx) > rx) return null;
      const cY = Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry * 0.42;
      const by = ly - cY;
      if (by < lidY || by > lidY + 4.4) return null;
      return dx > 12 || by > lidY + 3.2 ? 0.28 : dx < -10 ? 0.78 : 0.56;
    }, { rim: 2.8 });
    ell(cx, lidY, rx, ry, (nx, ny, d, lx, ly) => {
      const g = Math.sin(((ly - lidY) + Math.sin((lx - cx) * 0.12) * 1.8) * 1.15);
      if (g > 0.52 || (nx < -0.25 && ny < -0.2)) return 0.80;
      if (g < -0.58 || d > 0.9 && ny > 0.2) return 0.24;
      return 0.54;
    }, undefined, { rim: 3, gloss: true });
    // Navy band strap wraps continuously across wood lid when closed!
    if (lift <= 1.1) {
      shape(cx - 6.2, lidY - ry - 1, cx + 6.2, 30, (lx, ly) => {
        const dx = lx - cx, dy = ly - lidY;
        const onTop = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.0;
        const onFront = ly >= lidY + 3.5 && ly <= 29.8;
        if (!onTop && !onFront) return null;
        const u = (dx + 6.0) / 12.0;
        return u < 0.25 ? 0.34 : u > 0.72 ? 0.06 : 0.16;
      }, { rim: 2.4, mode: 4 });
    }
    place(D, 0, 0, 0, 0, 0);
    const shx = 16 + (t / N) * 36;
    flush([1.0, 0.25, OX + shx * K + 15, 11, 0.45]);
    if (Math.sin(ph) > 0.5) spark(cx - 3.5, 36.5, 3, true);
    return present();
  };

})();
return lunch_bento_box_mono;
}
]);
