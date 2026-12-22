window.pixelBatch("3951-mono",[
function(){
const keyboard_shortcut_mono = (() => {
  // ショートカットキー 1bit 12fps 36コマ
  const K = 2.3, OX = 4, OY = 4, N = 36;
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
  function drawKey(x0, baseY, press, flash, kind) {
    const w = 24, r = 4.2;
    // Recessed dark socket underneath
    rr(x0 - 0.8, baseY + 11.5, w + 1.6, 17.5, r, (lx, ly) => {
      const v = (ly - (baseY + 11.5)) / 17.5;
      return v > 0.65 ? 0.08 : 0.16;
    }, { rim: 3 });
    const ty = baseY + press;
    // 3D keycap front skirt
    const skirtY = ty + 14.5, skirtH = 12 - press * 0.72;
    rr(x0, skirtY, w, skirtH, r, (lx, ly) => {
      const u = (lx - x0) / w, v = (ly - skirtY) / skirtH;
      if (flash && v < 0.45) return 0.78;
      return u < 0.14 || u > 0.86 || v > 0.72 ? 0.18 : 0.38;
    }, { rim: 3, mode: 3 });
    // Top white keycap surface with crisp beveled dish
    rr(x0, ty, w, 20.5, r, (lx, ly) => {
      const u = (lx - x0) / w, v = (ly - ty) / 20.5;
      if (flash) return v < 0.25 ? W : 0.94;
      if (v < 0.12 || u < 0.12) return W;
      if (v > 0.86 || u > 0.88) return 0.56;
      return 0.92;
    }, { rim: 3 });
    // Inner key dish bevel
    rr(x0 + 3.0, ty + 2.8, w - 6.0, 14.2, 2.2, (lx, ly) => {
      const u = (lx - (x0 + 3)) / (w - 6), v = (ly - (ty + 2.8)) / 14.2;
      if (flash) return v < 0.3 ? W : 0.96;
      if (v < 0.14 || u < 0.14) return 0.66;
      if (v > 0.86 || u > 0.86) return W;
      return 0.97;
    }, { rim: 1.5 });
    const cx = x0 + 12, cy = ty + 10;
    if (kind === 0) {
      // Bold engraved diamond keycap symbol
      poly([[cx, cy - 5.2], [cx + 5.2, cy], [cx, cy + 5.2], [cx - 5.2, cy]], (lx, ly) => {
        if (flash) return lx < cx && ly < cy ? 0.36 : 0.14;
        return lx < cx - 0.8 && ly < cy - 0.5 ? 0.52 : lx > cx + 1.2 || ly > cy + 1.2 ? 0.14 : 0.28;
      }, { rim: 2 });
      ell(cx, cy, 1.5, 1.5, W, W, { rim: 1.2 });
    } else {
      // Bold right arrow keycap symbol
      const pts = [
        [cx - 5.4, cy - 2.0], [cx + 0.8, cy - 2.0], [cx + 0.8, cy - 5.0],
        [cx + 5.8, cy], [cx + 0.8, cy + 5.0], [cx + 0.8, cy + 2.0], [cx - 5.4, cy + 2.0]
      ];
      poly(pts, (lx, ly) => {
        if (flash) return ly < cy ? 0.34 : 0.12;
        return ly < cy - 0.8 ? 0.50 : ly > cy + 1.1 ? 0.14 : 0.26;
      }, { rim: 2 });
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let press = 0, flash = false, sp = 0;
    if (t >= 6 && t <= 8) press = (t - 5) * 1.1;
    else if (t >= 9 && t <= 16) { press = 4.2; flash = t <= 14; sp = t >= 9 && t <= 13 ? 1 : 0; }
    else if (t >= 17 && t <= 19) press = (20 - t) * 1.1;
    else if (t === 20) press = -1.0;
    begin(); wipe(D); use(D);
    drawKey(6, 17, press, flash, 0);
    drawKey(34, 17, press, flash, 1);
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    if (sp) {
      const sy = 12 + (t - 9) * 0.7;
      spark(32, sy, 6, true);
      spark(15, 11 + (t & 1), 3, true);
      spark(49, 11 + (t & 1), 3, true);
    }
    return present();
  };

})();
return keyboard_shortcut_mono;
},
function(){
const floating_action_mono = (() => {
  // フローティングボタン 1bit 12fps 48コマ
  const K = 2.3, OX = 4, OY = 4, N = 48;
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


  const Lbtn = mkLayer(), Ls = mkLayer();
  // Button static body centered at (32, 30)
  use(Lbtn);
  const cx = 32, cy = 30, r = 19.2;
  // Thick lower 3D rim lip
  ell(cx, cy + 4.2, r, r, (nx, ny) => ny > 0.35 ? 0.08 : 0.16, undefined, { rim: 3 });
  // Rounded glossy dark-toned floating button face (high contrast with pure white cross!)
  ell(cx, cy, r, r, (nx, ny, d) => {
    const l = -0.45 * nx - 0.55 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - d));
    if (d > 0.87 && ny < -0.15) return 0.72;
    if (d > 0.88 && ny > 0.25) return 0.06;
    if (nx < -0.14 && nx > -0.66 && ny < -0.22 && ny > -0.72 && d > 0.26 && d < 0.76) return W;
    return clamp(mix(0.10, 0.52, clamp((l + 0.55) / 1.55, 0, 1)), 0.08, 0.56);
  }, undefined, { rim: 3, gloss: true });
  // Soft inner specular dot (no black ring)
  ell(cx - 4.0, cy - 11.2, 1.5, 1.2, W, W);

  const Lcross = mkLayer();
  use(Lcross);
  // Pure white thick plus cross with dark shadow rim
  const hw = 3.2, hl = 9.5;
  poly([
    [cx - hw, cy - hl], [cx + hw, cy - hl], [cx + hw, cy - hw], [cx + hl, cy - hw],
    [cx + hl, cy + hw], [cx + hw, cy + hw], [cx + hw, cy + hl], [cx - hw, cy + hl],
    [cx - hw, cy + hw], [cx - hl, cy + hw], [cx - hl, cy - hw], [cx - hw, cy - hw]
  ], (lx, ly) => (ly > cy + hl - 1.5 || lx > cx + hl - 1.5 ? 0.78 : W), { rim: 2.5 });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lift = (Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 6.0;
    const ang = Math.sin(ph) * 0.34;
    begin(); wipe(Ls); use(Ls);
    const srx = 18.5 - lift * 0.65, sry = 5.0 - lift * 0.14;
    ell(32, 53.5, srx, sry, (nx, ny, d) => d < 0.52 ? 0.06 : 0.24, undefined, { rim: 2, mode: 1 });
    place(Ls, 0, 0, 0, 0, 0);
    place(Lbtn, 0, 0, 0, 0, -lift);
    place(Lcross, ang, cx, cy, 0, -lift);
    flush([0.65, 0.75, -20 + 240 * (t / N), 12, 0.32]);
    return present();
  };

})();
return floating_action_mono;
},
function(){
const pull_to_refresh_mono = (() => {
  // 引っ張って更新 1bit 12fps 48コマ
  const K = 2.3, OX = 4, OY = 4, N = 48;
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
  function drawSpinner(cx, cy, ang) {
    const rO = 7.4, rI = 4.0, span = Math.PI * 1.5;
    shape(cx - rO - 3, cy - rO - 3, cx + rO + 3, cy + rO + 3, (lx, ly) => {
      const dx = lx - cx, dy = ly - cy, d = Math.hypot(dx, dy);
      if (d < rI || d > rO) return null;
      let a = Math.atan2(dy, dx) - ang;
      while (a < 0) a += Math.PI * 2;
      while (a >= Math.PI * 2) a -= Math.PI * 2;
      if (a > span) return null;
      return a > span * 0.62 ? 0.48 : 0.16;
    }, { rim: 2 });
    const ta = ang + span, tx = cx + Math.cos(ta) * 5.7, ty = cy + Math.sin(ta) * 5.7;
    const nx = -Math.sin(ta), ny = Math.cos(ta), rx = Math.cos(ta), ry = Math.sin(ta);
    poly([
      [tx + nx * 4.2, ty + ny * 4.2],
      [tx - nx * 1.2 + rx * 3.8, ty - ny * 1.2 + ry * 3.8],
      [tx - nx * 1.2 - rx * 3.8, ty - ny * 1.2 - ry * 3.8]
    ], 0.22, { rim: 2 });
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let pull = 0, rot = 0.6;
    if (t < 10) { const k = t / 10; pull = Math.sin(k * Math.PI * 0.5) * 14; rot = k * 0.6; }
    else if (t < 34) { pull = 14; rot = 0.6 + ((t - 10) / 24) * Math.PI * 2; }
    else if (t < 42) { const k = (t - 34) / 8; pull = 14 * (1 - k) - Math.sin(k * Math.PI) * 2.0; rot = 0.6 + Math.PI * 2; }
    begin(); wipe(D); use(D);
    const x0 = 13, y0 = 6, w = 38, h = 52;
    // Recessed outer shell
    rr(x0, y0, w, h, 5.2, (lx, ly) => {
      const v = (ly - y0) / h;
      return v < 0.35 ? 0.86 : 0.78;
    }, { rim: 3, mode: 1 });
    if (pull > 4) drawSpinner(32, y0 + 5.8 + Math.min(8.2, pull * 0.55), rot);
    // Sliding white screen card
    const sy = y0 + 3.2 + Math.max(0, pull), sh = h - 3.2 - Math.max(0, pull);
    if (sh > 6) {
      rr(x0 + 1.2, sy, w - 2.4, sh, 4.2, (lx, ly) => {
        const u = (lx - x0) / w, v = (ly - sy) / sh;
        return u > 0.88 || v > 0.90 ? 0.72 : W;
      }, { rim: 3 });
      // Drag grip pill
      rr(26.5, sy + 3.8, 11, 2.2, 1.1, 0.25, { rim: 1.5 });
      for (let row = 0; row < 3; row++) {
        const cy = sy + 9.2 + row * 12;
        if (cy + 8.6 >= y0 + h - 2.2) continue;
        rr(x0 + 4.8, cy, w - 9.6, 9.0, 2.2, 0.88, { rim: 1.5 });
        rr(x0 + 7.2, cy + 2.0, 5.0, 5.0, 1.2, row === 0 ? 0.16 : 0.42, { rim: 1.5 });
        rr(x0 + 14.5, cy + 2.4, w - 22.8, 2.0, 0.9, 0.28, {});
        rr(x0 + 14.5, cy + 5.4, w - 26.8, 1.6, 0.8, 0.58, {});
      }
    }
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return pull_to_refresh_mono;
},
function(){
const infinite_scroll_mono = (() => {
  // 無限スクロール 1bit 12fps 32コマ
  const K = 2.3, OX = 4, OY = 4, N = 32;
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
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    begin(); wipe(D); use(D);
    const x0 = 13, y0 = 6, w = 38, h = 52;
    // Tall rounded pale frame
    rr(x0, y0, w, h, 5.2, (lx, ly) => {
      const u = (lx - x0) / w, v = (ly - y0) / h;
      if (u < 0.08 || v < 0.06) return W;
      if (u > 0.88 || v > 0.90) return 0.62;
      return 0.94;
    }, { rim: 3 });
    // Recessed feed viewport
    const vx0 = x0 + 4.0, vy0 = y0 + 5.2, vw = w - 10.0, vh = 36.8;
    rect(vx0, vy0, vw, vh, 0.72, { rim: 2, mode: 1 });
    // Seamlessly scrolling cards (stride 16, N=32 -> exact loop!)
    const stride = 16, off = (t * stride) / N;
    for (let k = -1; k < 4; k++) {
      const cy = vy0 + k * stride - off, ch = 12.2;
      const yA = Math.max(vy0 + 0.8, cy), yB = Math.min(vy0 + vh - 0.8, cy + ch);
      if (yB - yA <= 1.2) continue;
      shape(vx0 + 2.0, yA, vx0 + vw - 2.0, yB, (lx, ly) => {
        if (!inRR(lx, ly, vx0 + 2.0, cy, vx0 + vw - 2.0, cy + ch, 2.2)) return null;
        const lv = (ly - cy) / ch;
        if (lv < 0.16) return 0.72;
        if (lv > 0.82) return 0.18;
        return 0.36;
      }, { rim: 2 });
      // White thumb & content bars inside card
      if (cy + 9.0 > vy0 + 1.0 && cy + 3.0 < vy0 + vh - 1.0) {
        const ty0 = Math.max(vy0 + 1.2, cy + 3.0), ty1 = Math.min(vy0 + vh - 1.2, cy + 9.0);
        if (ty1 > ty0) rect(vx0 + 4.6, ty0, 6.2, ty1 - ty0, W, { rim: 1.2 });
      }
      if (cy + 5.2 > vy0 + 1.0 && cy + 3.4 < vy0 + vh - 1.0) rect(vx0 + 12.8, Math.max(vy0 + 1.2, cy + 3.4), vw - 17.5, Math.min(2.0, vy0 + vh - 1.2 - Math.max(vy0 + 1.2, cy + 3.4)), W, {});
      if (cy + 8.6 > vy0 + 1.0 && cy + 6.9 < vy0 + vh - 1.0) rect(vx0 + 12.8, Math.max(vy0 + 1.2, cy + 6.9), vw - 21.0, Math.min(1.6, vy0 + vh - 1.2 - Math.max(vy0 + 1.2, cy + 6.9)), 0.82, {});
    }
    // Crisp viewport border frame cap
    rect(vx0, vy0 - 1.2, vw, 1.2, 0.94, {});
    rect(vx0, vy0 + vh, vw, 1.2, 0.94, {});
    // Scrollbar rail & moving dark thumb
    rect(x0 + w - 4.4, vy0, 2.0, vh, 0.68, { rim: 1 });
    const thumbY = vy0 + ((t % N) / N) * (vh - 9.0);
    rr(x0 + w - 4.6, thumbY, 2.4, 9.0, 1.0, 0.14, { rim: 1 });
    // Bottom loader dots blinking sequentially
    const act = Math.floor((t / N) * 3) % 3;
    [25, 32, 39].forEach((dx, i) => {
      const on = i === act;
      ell(dx, y0 + h - 5.4, on ? 2.4 : 1.5, on ? 2.4 : 1.5, on ? 0.12 : 0.72, on ? 0.45 : 0.78, { rim: 1.5 });
      if (on) ell(dx - 0.6, y0 + h - 6.0, 0.6, 0.6, W, W);
    });
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return infinite_scroll_mono;
},
function(){
const range_slider_mono = (() => {
  // 範囲スライダー 1bit 12fps 48コマ
  const K = 2.3, OX = 4, OY = 4, N = 48;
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
  function drawKnob(cx, cy, lit) {
    const r = 8.8;
    // Drop shadow lip underneath
    ell(cx, cy + 2.2, r, r, 0.25, 0.42, { rim: 3 });
    // Crisp white 3D round knob
    ell(cx, cy, r, r, (nx, ny, d) => {
      if (d > 0.86 && ny > 0.15) return 0.42;
      if (ny > 0.35 || nx > 0.42) return 0.76;
      return W;
    }, undefined, { rim: 3 });
    // Vivid dark center ring dot
    ell(cx, cy, 3.8, 3.8, (nx, ny, d) => {
      if (lit && nx < 0.2 && ny < 0.2) return W;
      return d > 0.62 && ny > 0.2 ? 0.06 : nx < -0.15 && ny < -0.15 ? 0.52 : 0.20;
    }, undefined, { rim: 2 });
    ell(cx - 4.0, cy - 4.2, 1.3, 1.1, W, W);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sq = Math.sin(ph) * 0.5 + 0.5;
    const lx = 14 + sq * 8.2, rx = 50 - sq * 8.2, lit = sq > 0.72, cy = 32;
    begin(); wipe(D); use(D);
    // Horizontal pill track bar
    rr(5.5, cy - 5.2, 53, 10.4, 5.2, (px, py) => {
      const dy = (py - cy) / 5.2;
      if (px >= lx && px <= rx) {
        if (lit && dy > -0.35 && dy < 0.15) return W;
        return dy < -0.45 ? 0.62 : dy > 0.45 ? 0.08 : 0.24;
      }
      return dy < -0.42 ? 0.52 : dy > 0.42 ? W : 0.76;
    }, { rim: 3 });
    // Gleaming vertical bar sweeping along active band
    const gx = lx + ((t * 2.1) % Math.max(1, rx - lx));
    if (gx >= lx + 2 && gx <= rx - 2) rect(gx - 1.0, cy - 2.6, 2.0, 5.2, W, {});
    drawKnob(lx, cy, lit);
    drawKnob(rx, cy, lit);
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return range_slider_mono;
},
function(){
const date_range_picker_mono = (() => {
  // 期間カレンダー選択 1bit 12fps 48コマ
  const K = 2.25, OX = 6, OY = 5, N = 48;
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
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let prog = 0;
    if (t < 18) prog = t / 18;
    else if (t < 30) prog = 1;
    else if (t < 42) prog = 1 - (t - 30) / 12;
    begin(); wipe(D); use(D);
    const x0 = 8, y0 = 12, w = 48, h = 44;
    // Lower paper stack thickness
    rr(x0, y0 + 2.8, w, h, 4.5, 0.42, { rim: 3, mode: 3 });
    // Main white calendar sheet
    rr(x0, y0, w, h - 1, 4.5, (lx, ly) => {
      const u = (lx - x0) / w, v = (ly - y0) / h;
      return u > 0.90 || v > 0.88 ? 0.72 : W;
    }, { rim: 3 });
    // Bold dark engraved header bar (representing red top bar)
    shape(x0, y0, x0 + w, y0 + 13.5, (lx, ly) => {
      if (!inRR(lx, ly, x0, y0, x0 + w, y0 + 16, 4.5)) return null;
      const v = (ly - y0) / 13.5;
      if (v < 0.24) return 0.48;
      if (v > 0.84) return 0.08;
      return 0.22;
    }, { rim: 3 });
    // Two metallic spiral binder rings
    for (const rx of [19, 41]) {
      rr(rx, y0 - 5.2, 4.6, 10.6, 2.3, (lx, ly) => (lx - rx) < 2.0 ? W : 0.46, { rim: 2.5 });
      ell(rx + 2.3, y0 + 7.2, 1.4, 1.4, B, B);
    }
    // 4 cols x 3 rows of clean day squares
    const cw = 8.0, ch = 7.0, gx = 2.0, gy = 3.0, gx0 = x0 + 5.0, gy0 = y0 + 18.0;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const sx = gx0 + c * (cw + gx), sy = gy0 + r * (ch + gy);
        rr(sx, sy, cw, ch, 1.3, (lx, ly) => (ly > sy + ch - 1.5 || lx > sx + cw - 1.5) ? 0.62 : 0.88, { rim: 1.5 });
      }
    }
    // Expanding dark-toned range selection band across middle row (cols 0..2)
    const maxW = cw * 3 + gx * 2;
    const bw = cw + prog * (maxW - cw);
    const by0 = gy0 + (ch + gy);
    rr(gx0 - 0.6, by0 - 0.8, bw + 1.2, ch + 1.6, 2.2, (lx, ly) => {
      const lv = (ly - (by0 - 0.8)) / (ch + 1.6);
      if (lv < 0.24) return 0.62;
      if (lv > 0.78) return 0.08;
      return 0.26;
    }, { rim: 2.5 });
    // White inner caps on selected cells
    for (let c = 0; c < 3; c++) {
      const sx = gx0 + c * (cw + gx);
      if (sx + 2.5 <= gx0 + bw - 1.0) {
        const ex = Math.min(gx0 + bw - 1.8, sx + cw - 1.8);
        if (ex > sx + 1.8) rr(sx + 1.8, by0 + 1.6, ex - (sx + 1.8), ch - 3.2, 0.9, W, {});
      }
    }
    // Travelling shine during hold
    if (t >= 18 && t < 30) {
      const shx = gx0 + 1 + ((t - 18) * 2.5) % Math.max(1, bw - 3);
      rect(shx, by0 + 0.5, 2.2, ch - 1.0, W, {});
    }
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return date_range_picker_mono;
},
function(){
const responsive_view_mono = (() => {
  // レスポンシブ表示 1bit 12fps 48コマ
  const K = 2.3, OX = 4, OY = 4, N = 48;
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
  const bandTone = (idx, act, peak) => idx === act ? (peak ? W : 0.74) : 0.26;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = Math.floor(t / 12), act = step < 3 ? step : -1, peak = (t % 12) >= 2 && (t % 12) <= 6;
    begin(); wipe(D); use(D);
    // Monitor stand neck & wide foot behind
    rect(22, 41, 8, 8, (lx) => lx < 24.5 ? 0.72 : lx > 27.5 ? 0.22 : 0.44, { rim: 2.5 });
    rr(14, 48, 24, 5.2, 2.2, (lx, ly) => ly < 49.8 ? 0.78 : ly > 51.6 ? 0.22 : 0.48, { rim: 3 });
    // Rear PC monitor chassis
    const mx = 6, my = 10, mw = 40, mh = 32;
    rr(mx, my, mw, mh, 3.2, (lx, ly) => {
      const u = (lx - mx) / mw, v = (ly - my) / mh;
      return v < 0.1 || u < 0.08 ? 0.68 : v > 0.88 || u > 0.90 ? 0.16 : 0.36;
    }, { rim: 3 });
    // Monitor white screen
    rect(mx + 3.0, my + 3.2, mw - 6.0, mh - 8.2, W, { rim: 2 });
    // 3 synced bands on PC monitor
    rr(mx + 5.0, my + 5.2, mw - 10.0, 4.6, 1.0, bandTone(0, act, peak), { rim: 1.8 });
    rr(mx + 5.0, my + 12.0, 18.8, 6.8, 1.2, bandTone(1, act, peak), { rim: 1.8 });
    rr(mx + 25.8, my + 12.0, mw - 30.8, 6.8, 1.2, act === 1 ? bandTone(1, act, peak) : 0.72, { rim: 1.8 });
    rr(mx + 5.0, my + 20.8, mw - 10.0, 4.0, 1.0, bandTone(2, act, peak), { rim: 1.8 });
    ell(mx + mw / 2, my + mh - 2.6, 1.1, 1.1, act >= 0 ? W : 0.5, act >= 0 ? W : 0.5);
    // Overlapping smartphone frame front-right
    const px0 = 36, py0 = 20, pw = 21.5, ph = 35;
    rr(px0, py0, pw, ph, 4.0, (lx, ly) => {
      const u = (lx - px0) / pw, v = (ly - py0) / ph;
      return u < 0.15 || v < 0.10 ? 0.56 : 0.14;
    }, { rim: 3 });
    // Phone white screen
    rr(px0 + 2.2, py0 + 4.2, pw - 4.4, ph - 9.0, 1.4, W, { rim: 2 });
    rr(px0 + 7.5, py0 + 2.0, 6.4, 1.2, 0.6, W, {});
    rr(px0 + 7.2, py0 + ph - 3.0, 7.0, 1.4, 0.7, 0.78, {});
    // 3 matching synced bands inside phone screen
    rr(px0 + 4.0, py0 + 6.2, pw - 8.0, 4.8, 1.0, bandTone(0, act, peak), { rim: 1.8 });
    rr(px0 + 4.0, py0 + 13.0, pw - 8.0, 7.4, 1.2, bandTone(1, act, peak), { rim: 1.8 });
    rr(px0 + 4.0, py0 + 22.8, pw - 8.0, 4.8, 1.0, bandTone(2, act, peak), { rim: 1.8 });
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    if (act >= 0 && peak) {
      const ys = [my + 7.5, my + 15.2, my + 22.8][act];
      const pys = [py0 + 8.6, py0 + 16.5, py0 + 25.0][act];
      spark(mx + 10, ys, 3, true);
      spark(px0 + 8, pys, 3, true);
    }
    return present();
  };

})();
return responsive_view_mono;
},
function(){
const radar_chart_mono = (() => {
  // レーダーチャート 1bit 12fps 48コマ
  const K = 2.3, OX = 4, OY = 4, N = 48;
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
  const cx = 32, cy = 33.5, R = 25.5;
  const pent = (rs) => {
    const o = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      o.push([cx + Math.cos(a) * rs[i], cy + Math.sin(a) * rs[i]]);
    }
    return o;
  };
  const outer = pent([R, R, R, R, R]);
  const r66 = pent([R * 0.66, R * 0.66, R * 0.66, R * 0.66, R * 0.66]);
  const r34 = pent([R * 0.34, R * 0.34, R * 0.34, R * 0.34, R * 0.34]);
  const baseR = [0.58, 0.52, 0.44, 0.62, 0.48], peakR = [0.89, 0.79, 0.68, 0.85, 0.75];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const swell = Math.sin((t / N) * Math.PI * 2) * 0.5 + 0.5;
    begin(); wipe(D); use(D);
    // Crisp white pentagon chart backing
    poly(outer, W, { rim: 3 });
    // Concentric spiderweb rings & radial spokes
    for (let i = 0; i < 5; i++) {
      const j = (i + 1) % 5;
      seg(r66[i][0], r66[i][1], r66[j][0], r66[j][1], 0.45, 0.45, 0.32);
      seg(r34[i][0], r34[i][1], r34[j][0], r34[j][1], 0.45, 0.45, 0.32);
      seg(cx, cy, outer[i][0], outer[i][1], 0.42, 0.42, 0.36);
      ell(outer[i][0], outer[i][1], 1.4, 1.4, 0.16, 0.16, {});
    }
    // Animated translucent-look dithered data polygon
    const curR = baseR.map((b, i) => (b + (peakR[i] - b) * swell) * R);
    const dp = pent(curR);
    poly(dp, swell > 0.65 ? 0.56 : 0.44, { rim: 2.5, mode: 1 });
    // Re-draw crisp web faintly through translucent fill
    for (let i = 0; i < 5; i++) {
      const j = (i + 1) % 5;
      seg(r34[i][0], r34[i][1], r34[j][0], r34[j][1], 0.36, 0.36, 0.12);
    }
    // Vertex node dots with bright white glints
    for (const [vx, vy] of dp) {
      ell(vx, vy, 2.3, 2.3, 0.14, 0.25, { rim: 2 });
      ell(vx - 0.5, vy - 0.5, 0.8, 0.8, W, W);
    }
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    return present();
  };

})();
return radar_chart_mono;
},
function(){
const sparkline_trend_mono = (() => {
  // スパークライン推移 1bit 12fps 48コマ
  const K = 2.4, OX = 2, OY = 0, N = 48;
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


  const pts = [[10, 48], [20, 35], [28, 41], [38, 25], [44, 30], [52, 16]];
  const pathPts = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0), st = Math.max(1, Math.round(len * 1.5));
    for (let s = 0; s < st; s++) { const u = s / st; pathPts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]); }
  }
  pathPts.push(pts[pts.length - 1]);
  const Lbase = mkLayer(), D = mkLayer();
  use(Lbase);
  // Continuous thick rising ribbon line with shaded underside (NO internal elbow seams!)
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    seg(x0, y0, x1, y1, 3.6, 3.6, (lx, ly) => {
      const a = Math.atan2(y1 - y0, x1 - x0);
      const ny = -(lx - x0) * Math.sin(a) + (ly - y0) * Math.cos(a);
      return ny < -1.1 ? W : ny > 1.2 ? 0.14 : 0.42;
    });
  }
  ell(pts[0][0], pts[0][1], 4.6, 4.6, 0.18, 0.68);
  rimAll(Lbase, 2.8);
  ell(pts[0][0] - 1.2, pts[0][1] - 1.2, 1.3, 1.3, W, W);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const isHit = t >= 31 && t <= 42;
    const ex = pts[pts.length - 1][0], ey = pts[pts.length - 1][1];
    begin(); place(Lbase, 0, 0, 0, 0, 0);
    wipe(D); use(D);
    // Glowing end node
    const tr = isHit && (t % 4 < 2) ? 6.0 : 4.9;
    ell(ex, ey, tr, tr, 0.14, isHit ? 0.96 : 0.62, { rim: 3 });
    ell(ex - 1.3, ey - 1.3, 1.8, 1.8, W, W);
    // Travelling comet along polyline
    if (t < 32) {
      const idx = Math.min(pathPts.length - 1, Math.floor((t / 31) * (pathPts.length - 1)));
      for (let k = 10; k >= 1; k--) {
        const ti = idx - k * 2; if (ti < 0) continue;
        const [tx, ty] = pathPts[ti];
        ell(tx, ty, 2.2 - k * 0.12, 2.2 - k * 0.12, k < 5 ? W : 0.82, k < 5 ? W : 0.82, { rim: 1 });
      }
      const [sx, sy] = pathPts[idx];
      ell(sx, sy, 3.0, 3.0, W, W, { rim: 2 });
    }
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    if (isHit) {
      spark(ex, ey, t >= 33 && t <= 38 ? 10 : 6, true);
    }
    return present();
  };

})();
return sparkline_trend_mono;
},
function(){
const changelog_spark_mono = (() => {
  // 更新履歴ノート 1bit 12fps 48コマ
  const K = 2.3, OX = 4, OY = 4, N = 48;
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
  function drawStar(cx, cy, rad, bright) {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4;
      const r = (i & 1) === 0 ? rad : rad * 0.32;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(pts, (lx, ly) => {
      if (bright) return (lx <= cx + 0.5 && ly <= cy + 0.5) ? W : 0.72;
      return (lx < cx && ly < cy) ? W : 0.34;
    }, { rim: 2.8 });
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const starBright = t >= 2 && t <= 14;
    const starRad = starBright && t >= 4 && t <= 10 ? 10.2 : 8.2;
    begin(); wipe(D); use(D);
    // Offset back sheet
    rr(11.8, 16.5, 37.5, 39.5, 4.5, 0.52, { rim: 3, mode: 1 });
    // Main white memo sheet
    const x0 = 8.5, y0 = 13.0, w = 38.0, h = 42.0;
    rr(x0, y0, w, h, 4.5, (lx, ly) => {
      const u = (lx - x0) / w, v = (ly - y0) / h;
      return u > 0.90 || v > 0.90 ? 0.76 : W;
    }, { rim: 3 });
    // Header divider hint
    rr(x0 + 4.5, y0 + 5.2, 20.0, 2.2, 1.0, 0.65, {});
    // 3 horizontal bars with leading bullet dots lighting up in sequence
    const lens = [25, 20.5, 16];
    for (let i = 0; i < 3; i++) {
      const by = y0 + 12.8 + i * 9.0;
      const sLit = 10 + i * 7, lit = t >= sLit && t < sLit + 10, peak = t >= sLit + 1 && t <= sLit + 5;
      rr(x0 + 5.8, by, 4.2, 4.2, 1.3, peak ? W : lit ? 0.68 : 0.22, { rim: 2 });
      rr(x0 + 12.0, by, lens[i] - 4.0, 4.2, 1.4, (lx, ly) => {
        if (peak) return W;
        if (lit) return 0.62;
        const lv = (ly - by) / 4.2;
        return lv < 0.28 ? 0.48 : 0.18;
      }, { rim: 2 });
    }
    drawStar(46.5, 14.5, starRad, starBright);
    place(D, 0, 0, 0, 0, 0);
    flush(null);
    if (starBright && t >= 5 && t <= 11) {
      spark(38.5, 7.5, 3, true);
      spark(54.5, 22.5, 3, true);
    }
    return present();
  };

})();
return changelog_spark_mono;
}
]);
