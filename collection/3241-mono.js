window.pixelBatch("3241-mono",[
function(){
const veterinarian_mono = (() => {
  // 動物病院の獣医 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 0, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = (f % 48) >= 21 && (f % 48) <= 22;
const stroke = 2.4 + 2.4 * Math.sin(ph * 2);
const hx = 25;
const TOP = [0.3, 0.55], WH = [0.85, 1.0];
human({
  cx: 24, blink, hair: [0.12, 0.4], style: "short", top: TOP, pants: [0.15, 0.38], shoes: [0.08, 0.3],
  mid() {
    poly([[hx - 4, 28], [hx + 4, 28], [hx, 34]], 0.95, { clip: true });
    seg(hx - 4, 28, hx, 34, 0.5, 0.5, B, { clip: true });
    seg(hx + 4, 28, hx, 34, 0.5, 0.5, B, { clip: true });
    rect(hx + 3, 38, 5, 4, 0.2, { rim: 1 });
    // 聴診器
    chain([[hx - 3.5, 29], [hx - 5.5, 38], [hx - 1, 42]], [0.9, 0.9, 0.9], 0.2, { rim: 1 });
    chain([[hx + 3.5, 29], [hx + 6, 36], [hx + 1, 42]], [0.9, 0.9, 0.9], 0.2, { rim: 1 });
    ell(hx - 1, 43.5, 2.4, 2.4, 0.5, 0.95, R2);
    // 向こう側の腕（猫を支える）
    limb(hx + 7, 31, hx + 16, 43, 3, TOP);
    // 抱かれた白猫
    const cx = 41, cy = 39;
    const tp = [[cx + 6, cy + 5], [cx + 11, cy + 7], [cx + 14, cy + 3], [cx + 14 + 1.5 * Math.sin(ph * 2), cy - 3]];
    chain(tp, [2.2, 2.2, 2, 1.7], litf([0.7, 1]), R3);
    ell(cx, cy, 8.4, 6.6, 0.7, 1, R3);
    ell(cx + 6, cy - 6.5, 5.6, 5, 0.75, 1, R3);
    poly([[cx + 2.5, cy - 8.5], [cx + 3.6, cy - 13.5], [cx + 7, cy - 10]], 0.95, R2);
    poly([[cx + 8, cy - 10.5], [cx + 11.5, cy - 13.5], [cx + 11.8, cy - 8]], 0.95, R2);
    rect(cx + 4.8, cy - 6.8, 1.2, 2.4, B);
    rect(cx + 8.8, cy - 6.8, 1.2, 2.4, B);
    rect(cx + 6.8, cy - 4, 1.4, 1, B);
    seg(cx + 6, cy - 2.4, cx + 9, cy - 2.4, 0.4, 0.4, B);
  },
  arms() {
    limb(hx - 5, 31, hx - 1.5, 43, 3, TOP);
    limb(hx - 1.5, 43, hx + 13 + stroke, 35.5, 2.8, TOP);
    hand(hx + 13.5 + stroke, 34.8);
  }
});
place(L, 0);
flush(null);

    return present();
  };
})();
return veterinarian_mono;
},
function(){
const hairstylist_mono = (() => {
  // 美容師 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 9, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = f === 30 || f === 31;
const open = 0.04 + 0.3 * (0.5 - 0.5 * Math.cos(ph * 2 + 0.6));
const cx = 22, hx = cx + 1;
const TOP = [0.72, 0.95], DK = [0.1, 0.32];
human({
  cx, blink, hair: [0.28, 0.55], style: "long", top: TOP, pants: [0.15, 0.4], shoes: [0.08, 0.3],
  back() {
    limb(cx + 7, 31, cx + 13, 41, 3, TOP);
    rect(cx + 12, 40.5, 10, 2, 0.15, R1);
    for (let i = 0; i < 5; i++) rect(cx + 13 + i * 2, 42, 1, 2, B);
    hand(cx + 12.5, 41.5);
  },
  mid() {
    rr(cx - 8, 32, cx + 8, 48, 3, DK, R3);
    seg(cx - 6, 29, cx - 6.5, 33, 1, 1, 0.3, R1);
    seg(cx + 6, 29, cx + 6.5, 33, 1, 1, 0.3, R1);
    rect(cx - 5, 36, 6, 4, 0.35, { rim: 1, clip: true });
    // 革のシザーケース
    rect(cx - 9, 42, 19, 2, 0.8, R1);
    rr(cx + 2, 43, cx + 9, 53, 1.5, [0.45, 0.7], R2);
    rect(cx + 4, 46, 3, 1, B);
    seg(cx + 5, 43, cx + 5.5, 39, 0.9, 0.9, 0.9, R1);
  },
  arms() {
    limb(cx - 5, 31, cx - 1, 41, 3, TOP);
    limb(cx - 1, 41, cx + 14, 33, 2.8, TOP);
    const px = cx + 19, py = 31.5;
    ell(px - 5.5, py - 1.5, 2.6, 2.6, 0.9, 0.9, R2);
    ell(px - 4.5, py + 3, 2.6, 2.6, 0.9, 0.9, R2);
    rect(px - 6.2, py - 2.2, 1.4, 1.4, B);
    rect(px - 5.2, py + 2.3, 1.4, 1.4, B);
    const a1 = -0.12 - open, a2 = -0.12 + open;
    seg(px - 1, py, px + 11 * Math.cos(a1), py + 11 * Math.sin(a1), 1.5, 0.5, B);
    seg(px - 1, py + 0.5, px + 11 * Math.cos(a2), py + 0.5 + 11 * Math.sin(a2), 1.5, 0.5, B);
    seg(px, py, px + 8 * Math.cos(a1), py + 8 * Math.sin(a1), 0.6, 0.2, W);
    seg(px, py + 0.5, px + 8 * Math.cos(a2), py + 0.5 + 8 * Math.sin(a2), 0.6, 0.2, W);
    ell(px, py + 0.3, 1.4, 1.4, 0.8, 0.8, R2);
    hand(cx + 14, 33.2);
  },
  front() {
    rect(hx - 8.5, 13, 1.4, 1.4, W);
    rect(hx - 6.5, 11.5, 1.4, 1.4, W);
  }
});
place(L, 0);
flush(null);

    return present();
  };
})();
return hairstylist_mono;
},
function(){
const flightattendant_mono = (() => {
  // 客室乗務員 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 15, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = f === 36 || f === 37;
const ext = kf(t, [[0, 0], [0.12, 0], [0.4, 1], [0.7, 1], [0.92, 0], [1, 0]]);
const cx = 25, hx = cx + 1;
const NAVY = [0.22, 0.45], GL = [0.9, 1];
human({
  cx, bob: 1, blink, hair: [0.08, 0.3], style: "short", skirt: true, top: NAVY, hem: 47, shoes: [0.08, 0.3],
  back() {
    limb(cx + 7, 31, cx + 9, 43, 3, NAVY);
    hand(cx + 9.3, 44, GL);
  },
  mid() {
    poly([[cx - 9.5, 44], [cx + 9.5, 44], [cx + 12, 55], [cx - 12, 55]], (lx, ly) => tn([0.15, 0.42], 1 - (lx - cx + 12) / 24 * 0.85 + (Math.floor((lx + 40) / 3) % 2 ? 0.08 : -0.05)), R3);
    // 襟とスカーフ
    poly([[cx - 4, 28], [cx + 4, 28], [cx, 34]], 0.98, { clip: true });
    seg(cx - 4, 28, cx, 34, 0.5, 0.5, B, { clip: true });
    seg(cx + 4, 28, cx, 34, 0.5, 0.5, B, { clip: true });
    poly([[cx - 4, 29], [cx - 0.5, 31.5], [cx - 4.5, 34.5]], 0.42, R2);
    poly([[cx + 4, 29], [cx + 0.5, 31.5], [cx + 4.5, 34.5]], 0.55, R2);
    ell(cx, 31.5, 1.7, 1.7, 0.4, 0.5, R2);
    rect(cx - 3, 38, 1.2, 1.2, W); rect(cx - 3, 42, 1.2, 1.2, W);
  },
  arms() {
    const hxp = cx + 3 + 13 * ext, hyp = 35 + 1.5 * ext;
    limb(cx - 5, 31, cx - 3 + 3 * ext, 41 - 3 * ext, 3, NAVY);
    limb(cx - 3 + 3 * ext, 41 - 3 * ext, hxp, hyp, 2.7, NAVY);
    hand(hxp + 0.5, hyp - 0.2, GL);
  },
  front() {
    ell(hx - 1, 9.5, 9.4, 4.2, 0.2, 0.5, R3);
    rect(hx - 9, 10, 17, 2, 0.95, { clip: true });
    rect(hx - 9, 10, 17, 0.7, B, { clip: true });
    rect(hx - 9, 11.4, 17, 0.7, B, { clip: true });
    rect(hx + 3, 6.6, 3.4, 3.4, 0.95, R1);
  }
});
place(L, 0);
flush(null);

    return present();
  };
})();
return flightattendant_mono;
},
function(){
const photographer_mono = (() => {
  // カメラマン 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 14, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = f === 8 || f === 9;
const flash = f >= 28 && f <= 33;
const press = flash && f <= 30 ? 1 : 0;
const cx = 19, hx = cx + 1, hy = 18;
const SH = [0.12, 0.35], VEST = [0.6, 0.85];
human({
  cx, blink, hair: [0.2, 0.45], style: "short", bangs: 6, top: SH, pants: [0.28, 0.5], shoes: [0.08, 0.3],
  back() {
    limb(cx + 7, 31, cx + 18, 30, 3, SH);
  },
  mid() {
    rr(cx - 9.5, 29, cx - 3, 46, 3, VEST, R3);
    rr(cx + 3, 29, cx + 9.5, 46, 3, VEST, R3);
    rect(cx - 8, 38, 4, 4, 0.5, R1);
    rect(cx + 4, 38, 4, 4, 0.5, R1);
    rect(cx - 9, 44, 19, 0.8, B, { clip: true });
  },
  arms() {
    limb(cx - 5, 31, cx + 2, 43, 3, SH);
    limb(cx + 2, 43, hx + 9, hy + 10 + press, 2.7, SH);
  },
  front() {
    // 後ろ被りの帽子
    ell(hx - 1.5, hy - 5, 10.6, 6.2, 0.2, 0.5, R3);
    poly([[hx - 12, hy - 4], [hx - 8, hy - 8], [hx - 7, hy - 2.5]], 0.25, R2);
    rect(hx - 3, hy - 10, 1.6, 1.2, W);
    // 一眼レフ
    const dy = press;
    rr(hx + 4, hy + dy - 1, hx + 19, hy + dy + 9, 1.8, [0.15, 0.4], R3);
    rr(hx + 6, hy + dy - 4, hx + 10, hy + dy - 1, 0.8, [0.2, 0.5], R2);
    rect(hx + 13, hy + dy - 3, 3, 2, 0.55, R1);
    rr(hx + 19, hy + dy, hx + 26, hy + dy + 8, 1.2, [0.2, 0.45], R3);
    ell(hx + 25.2, hy + dy + 4, 1.6, 3.2, 0.9, 0.9, R2);
    rect(hx + 24.6, hy + dy + 2, 1, 1.6, B);
    rect(hx + 6, hy + dy + 1.4, 9, 0.9, W);
    hand(hx + 9, hy + 10.5 + press);
    hand(hx + 19, hy + 10.5);
  }
});
place(L, 0);
flush(null);
if (flash) {
  const r = f <= 30 ? 8 : f === 31 ? 5 : 3;
  spark(hx + 27, hy + press + 4, r);
}

    return present();
  };
})();
return photographer_mono;
},
function(){
const reporter_mono = (() => {
  // 現場レポーター 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 20, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = f === 40 || f === 41;
const mouth = (f % 8 < 4) ? 1 : 0;
const push = 1.5 + 1.5 * Math.sin(ph * 2);
const sway = Math.sin(ph * 2 - 0.8);
const cx = 21, hx = cx + 1, hy = 18;
const tail = [[hx - 8, hy - 3], [hx - 12, hy], [hx - 14 + sway * 2, hy + 5], [hx - 14 + sway * 3.5, hy + 10], [hx - 13 + sway * 4.5, hy + 14]];
const JK = [0.68, 0.92];
human({
  cx, blink, mouth, hair: [0.15, 0.4], style: "short", tail, top: JK, pants: [0.15, 0.4], shoes: [0.1, 0.32],
  back() {
    limb(cx + 7, 31, cx + 13, 41, 3, JK);
  },
  mid() {
    poly([[cx - 4, 28], [cx + 4, 28], [cx, 35]], 1, { clip: true });
    seg(cx - 4, 28, cx, 35, 0.5, 0.5, B, { clip: true });
    seg(cx + 4, 28, cx, 35, 0.5, 0.5, B, { clip: true });
    rect(cx - 7, 40, 4, 4, 0.5, R1);
    rect(cx - 1, 40, 0.8, 6, B, { clip: true });
    // メモ帳（奥の手）
    const nx = cx + 11, ny = 38;
    rect(nx, ny, 9, 11, 1, R3);
    rect(nx + 1.4, ny + 3, 6, 0.7, B, { clip: true }); rect(nx + 1.4, ny + 5, 6, 0.7, B, { clip: true }); rect(nx + 1.4, ny + 7, 4, 0.7, B, { clip: true });
    for (let i = 0; i < 4; i++) rect(nx + 1 + i * 2, ny - 1, 1, 3, B);
    hand(cx + 13, 43.5);
  },
  arms() {
    limb(cx - 5, 31, cx + 2, 41, 3, JK);
    limb(cx + 2, 41, hx + 11 + push, 30.5, 2.8, JK);
    const mx = hx + 12 + push, my = 30;
    chain([[mx - 1, my + 1], [mx + 6, my - 3]], [1.7, 1.7], litf([0.3, 0.6]), R3);
    ell(mx + 8.5, my - 4.6, 3.8, 3.8, 0.55, 0.95, R3);
    rect(mx + 7, my - 6.5, 2, 0.8, B);
    rect(mx + 7, my - 4.2, 3, 0.7, B);
    hand(mx - 0.5, my + 1);
  }
});
place(L, 0);
flush(null);

    return present();
  };
})();
return reporter_mono;
},
function(){
const architect_mono = (() => {
  // 建築家 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 19, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = f === 38 || f === 39;
const tap = kf(t, [[0, 0], [0.3, 0], [0.38, 1], [0.44, 0], [0.5, 0], [1, 0]]);
const cx = 30, hx = cx + 1;
const SHIRT = [0.78, 1.0], RED = [0.35, 0.5];
human({
  cx, blink, glasses: true, hair: [0.12, 0.38], style: "short", top: SHIRT, pants: [0.15, 0.4], shoes: [0.08, 0.3],
  mid() {
    poly([[cx - 4, 28], [cx + 4, 28], [cx, 34]], 0.95, { clip: true });
    seg(cx - 4, 28, cx, 34, 0.5, 0.5, B, { clip: true });
    seg(cx + 4, 28, cx, 34, 0.5, 0.5, B, { clip: true });
    for (const dx of [-5, 3.5]) { rect(cx + dx, 29, 2, 18, RED[0] + 0.1, R1); }
    rect(cx - 6, 46, 4, 2, 0.3, R1); rect(cx + 2.5, 46, 4, 2, 0.3, R1);
    // 脇に抱えた青い図面と定規
    chain([[cx - 14, 57], [cx - 10, 32]], [3.9, 3.9], litf([0.4, 0.75]), R3);
    ell(cx - 10, 32, 3.9, 2.1, 0.9, 0.9, R2);
    rect(cx - 15, 49, 1.4, 8, W);
    rect(cx - 12, 39, 4, 0.8, B, { clip: true });
    chain([[cx - 17, 58], [cx - 15, 40]], [1.1, 1.1], 0.85, R2);
    limb(cx + 7, 31, cx + 8, 44, 3, SHIRT);
  },
  arms() {
    const hxp = cx - 9, hyp = 37 + 3 * tap;
    limb(cx - 6, 31, cx - 3, 41, 3, SHIRT);
    limb(cx - 3, 41, hxp, hyp, 2.8, SHIRT);
    hand(hxp - 0.5, hyp);
  }
});
place(L, 0);
flush(null);

    return present();
  };
})();
return architect_mono;
},
function(){
const lawyer_mono = (() => {
  // 弁護士 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 25, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = f === 26 || f === 27;
const sw = Math.sin(ph) * 0.9;
const cx = 24, hx = cx + 1;
const SUIT = [0.14, 0.4];
human({
  cx, blink, hair: [0.15, 0.4], style: "short", top: SUIT, pants: [0.12, 0.36], shoes: [0.08, 0.3],
  back() {
    limb(cx + 7, 31, cx + 9, 44, 3, SUIT);
  },
  mid() {
    poly([[cx - 4.5, 28], [cx + 4.5, 28], [cx, 38]], 1, { clip: true });
    seg(cx - 4.5, 28, cx, 38, 0.5, 0.5, B, { clip: true });
    seg(cx + 4.5, 28, cx, 38, 0.5, 0.5, B, { clip: true });
    poly([[cx - 1.4, 30], [cx + 1.4, 30], [cx + 2, 33], [cx, 36], [cx - 2, 33]], 0.45, R1);
    poly([[cx - 1.4, 34], [cx + 1.4, 34], [cx + 2.2, 44], [cx, 46], [cx - 2.2, 44]], 0.4, R2);
    ell(cx - 5.5, 36, 1.8, 1.8, 0.95, 0.95, R2);
    rect(cx - 8, 44, 16, 0.8, B, { clip: true });
  },
  arms() {
    const hxp = cx - 1 + sw * 0.4, hyp = 48;
    limb(cx - 5, 31, cx - 3, 40, 3, SUIT);
    limb(cx - 3, 40, hxp, hyp, 2.8, SUIT);
    const bx = cx - 9 + sw, by = 50;
    rr(bx, by, bx + 18, by + 10.5, 2, [0.28, 0.6], R3);
    chain([[bx + 5, by - 0.5], [bx + 7, by - 3], [bx + 11, by - 3], [bx + 13, by - 0.5]], [0.9, 0.9, 0.9, 0.9], 0.75, R1);
    rect(bx + 7, by + 3, 4, 3, 0.95, R1);
    rect(bx + 1, by + 5.2, 16, 0.8, B, { clip: true });
    hand(hxp, hyp - 0.5);
  }
});
place(L, 0);
flush(null);

    return present();
  };
})();
return lawyer_mono;
},
function(){
const judge_mono = (() => {
  // 裁判官 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 10, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = (f >= 30 && f <= 33);
const swing = kf(t, [[0, 0.1], [0.2, -1.0], [0.35, -1.0], [0.45, 0.35], [0.5, 0.35], [0.56, 0.1], [0.7, 0.1], [1, 0.1]]);
const cx = 26, hx = cx + 1;
const ROBE = [0.05, 0.26];
human({
  cx, blink, hair: [0.72, 1.0], style: "short", bangs: -1, top: ROBE, pants: ROBE, shoes: [0.08, 0.3], hem: 49,
  behindFace() {
    for (const [dx, dy] of [[-10, 5], [-10.5, 10], [-8, 14]]) ell(hx + dx, 18 + dy - 4, 3.4, 3.4, 0.75, 1, R2);
  },
  back() {
    limb(cx - 7, 31, cx - 11, 45, 4.2, ROBE);
  },
  mid() {
    poly([[cx - 10, 44], [cx + 10, 44], [cx + 14, 58], [cx - 14, 58]], (lx, ly) => tn([0.05, 0.3], 1 - (lx - cx + 14) / 28 * 0.9 + (Math.floor((lx + 60) / 4) % 2 ? 0.07 : -0.05)), R3);
    poly([[cx - 4, 28], [cx + 4, 28], [cx + 2.5, 31], [cx - 2.5, 31]], 0.95, { clip: true });
    poly([[cx - 4.5, 29], [cx - 0.5, 30], [cx - 1.5, 41], [cx - 5.5, 39]], 0.98, R2);
    poly([[cx + 4.5, 29], [cx + 0.5, 30], [cx + 1.5, 41], [cx + 5.5, 39]], 0.98, R2);
    for (const y of [33, 36, 39]) { rect(cx - 4, y, 2, 0.7, B, { clip: true }); rect(cx + 2, y, 2, 0.7, B, { clip: true }); }
  },
  arms() {
    const px = cx + 14, py = 38;
    limb(cx + 5, 31, cx + 11, 40, 4.2, ROBE);
    xf(swing, px, py, 0, 0);
    seg(px, py + 3, px, py - 9, 1.3, 1.3, 0.8, R3);
    rr(px - 2.6, py - 14, px + 2.6, py - 6.5, 1.5, [0.3, 0.6], R3);
    xf(0, 0, 0, 0, 0);
    hand(px, py + 1.2);
    if (f >= 21 && f <= 25) {
      seg(px + 7, py - 4, px + 10, py - 5.5, 0.5, 0.5, B);
      seg(px + 8, py - 2, px + 11.5, py - 2, 0.5, 0.5, B);
      seg(px + 7, py, px + 10, py + 1.5, 0.5, 0.5, B);
    }
  }
});
place(L, 0);
flush(null);

    return present();
  };
})();
return judge_mono;
},
function(){
const dentist_mono = (() => {
  // 歯科医師 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 9, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = f === 12 || f === 13;
const lampOn = f % 24 < 14;
const tilt = kf(t, [[0, 0], [0.3, 0], [0.5, 0.55], [0.7, 0.55], [0.9, 0], [1, 0]]);
const cx = 23, hx = cx + 1, hy = 18;
const SC = [0.55, 0.82];
human({
  cx, blink, hair: [0.12, 0.38], style: "short", top: SC, pants: [0.4, 0.62], shoes: [0.1, 0.32],
  back() {
    limb(cx + 7, 31, cx + 9, 44, 3, SC);
    hand(cx + 9, 45);
  },
  mid() {
    poly([[cx - 4, 28], [cx + 4, 28], [cx, 34]], 0.97, { clip: true });
    seg(cx - 4, 28, cx, 34, 0.5, 0.5, B, { clip: true });
    seg(cx + 4, 28, cx, 34, 0.5, 0.5, B, { clip: true });
    rect(cx - 8, 39, 5, 5, 0.9, R1);
    rect(cx - 7, 36, 0.8, 3.4, B);
    rect(cx + 4, 42, 1, 1, W);
  },
  arms() {
    const px = cx + 14, py = 35.5;
    limb(cx - 5, 31, cx + 1, 41, 3, SC);
    limb(cx + 1, 41, px, py, 2.8, SC);
    xf(-tilt * 0.9, px, py, 0, 0);
    seg(px + 1, py - 1, px + 8, py - 6, 1.0, 1.0, 0.85, R2);
    ell(px + 10, py - 7.6, 3.6, 3.6, 0.8, 1, R3);
    rect(px + 8.5, py - 9.5, 1.4, 1.4, B);
    xf(0, 0, 0, 0, 0);
    hand(px, py + 0.5);
  },
  front() {
    rr(hx - 9.5, 9.5, hx + 10.5, 11.8, 1, 0.95, R2);
    ell(hx + 4.5, 9.6, 3.8, 3.6, lampOn ? 1 : 0.45, lampOn ? 1 : 0.7, R3);
    if (lampOn) {
      seg(hx + 9.5, 5.5, hx + 12, 3.5, 0.5, 0.5, B);
      seg(hx + 11, 9, hx + 14.5, 9, 0.5, 0.5, B);
      seg(hx + 9.5, 12.5, hx + 12, 14.5, 0.5, 0.5, B);
    }
  }
});
place(L, 0);
flush(null);

    return present();
  };
})();
return dentist_mono;
},
function(){
const sommelier_mono = (() => {
  // ソムリエ 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 14, OY = 2, N = 48;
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }

  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  // 点列に沿って太さの変わる棒。tf(lx,ly,t,rn,sg,i) -> tone。rn=中心から縁(0..1) sg=光の向き(-1..1)
  function chain(P, R, tf0, o) {
    const tf = typeof tf0 === "function" ? tf0 : () => tf0;
    for (let i = 0; i < P.length - 1; i++) {
      const x0 = P[i][0], y0 = P[i][1], x1 = P[i + 1][0], y1 = P[i + 1][1], r0 = R[i], r1 = R[i + 1];
      const ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
      seg(x0, y0, x1, y1, r0, r1, (lx, ly) => {
        let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
        const d = Math.sqrt(px * px + py * py), rn = d / r;
        return tf(lx, ly, i + t, rn, d ? (px * 0.6 + py * 0.8) / d : 0, i);
      }, o);
    }
  }

  // ---- 人物の共通部品（右向きの全身・2.5頭身）。トーンは数値または [暗, 明] ----
  const R3 = { rim: 3 }, R2 = { rim: 2 }, R1 = { rim: 1 };
  const tn = (s, v) => (typeof s === "number" ? s : s[0] + (s[1] - s[0]) * clamp(v, 0, 1));
  const SKIN = [0.88, 1.0];
  function rr(x0, y0, x1, y1, r, spec, o) {
    shape(x0, y0, x1, y1, (lx, ly) => (inRR(lx, ly, x0, y0, x1, y1, r) ? tn(spec, 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2) : null), o);
  }
  const litf = (spec) => (lx, ly, t, rn, sg) => tn(spec, 0.55 + 0.4 * sg - 0.25 * rn);
  function limb(x0, y0, x1, y1, r, spec) { chain([[x0, y0], [x1, y1]], [r, r * 0.9], litf(spec), R3); }
  function hand(x, y, spec) { ell(x, y, 2.4, 2.4, (spec || SKIN)[0], (spec || SKIN)[1], R2); }
  function eye(ex, ey, blink, big) {
    if (blink) { seg(ex - 1.5, ey + 1.5, ex + 1.5, ey + 1.5, 0.55, 0.55, B); return; }
    ell(ex, ey, big ? 1.9 : 1.5, big ? 2.7 : 2.3, B, B);
    rect(ex - 0.9, ey - 2, 1.1, 1.1, W);
  }
  function face(hx, hy, o) {
    const sk = o.skin || SKIN;
    ell(hx + 0.5, hy + 1.2, 9.6, 9, sk[0], sk[1], R3);
    ell(hx - 4.5, hy + 2, 1.8, 2.4, 0.78, 0.95, R2);
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, bg = o.bangs || 0;
      poly([[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + bg], [hx + 6.5, hy - 2.6 + bg], [hx + 1.5, hy - 5.5 + bg], [hx - 3, hy - 2 + bg], [hx - 11, hy + 3]], (lx, ly) => tn(hr, 1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40), { clip: true });
      seg(hx + 6.5, hy - 2.6 + bg, hx + 1.5, hy - 5.5 + bg, 0.5, 0.5, B, { clip: true });
      seg(hx + 1.5, hy - 5.5 + bg, hx - 3, hy - 2 + bg, 0.5, 0.5, B, { clip: true });
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses);
    if (o.glasses) {
      for (const ex of [hx + 3.4, hx + 8.4]) ring(ex, hy + 1.6, 4.3, 3.9, 0.85, B, { clip: true });
      seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, B);
      seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, B);
    }
    if (!blink) {
      seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.55, 0.55, B);
      seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.55, 0.55, B);
    }
    ell(hx + 3.6, hy + 6.2, 2.2, 1.2, 0.55, 0.55, { clip: true });
    if (o.mouth) { ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, B, B); rect(hx + 7.2, hy + 6.4, 1.2, 1, W); }
    else seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.55, 0.55, B);
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair;
    if (o.style === "long") ell(hx - 5, hy + 9, 8.6, 11.5, hr[0], hr[1], R3);
    if (o.style === "bun") ell(hx - 7, hy - 10, 4.6, 4.6, hr[0], hr[1], R3);
    if (o.tail) chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), litf(hr), R3);
    ell(hx - 1, hy - 1.2, 11.4, 10.8, hr[0], hr[1], R3);
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18;
    xf(0, 0, 0, 0, 0);
    if (o.skirt) {
      rr(cx + 0.5, 50, cx + 6, 58, 2, o.legSkin || SKIN, R3);
      rr(cx - 6.5, 50, cx - 1, 58, 2, o.legSkin || SKIN, R3);
    } else {
      rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants, R3);
      rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants, R3);
    }
    rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes, R3);
    rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes, R3);
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top, R3);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }


  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();

wipe(L); use(L);
const t = f / N, ph = t * Math.PI * 2;
const blink = f === 6 || f === 7;
const swirl = kf(t, [[0, 0], [0.15, 0], [0.5, 1], [0.8, 0], [1, 0]]);
const gx = 2.2 * Math.sin(ph * 2) * swirl, gy = 1.2 * Math.cos(ph * 2) * swirl - 1.2 * swirl;
const cx = 23, hx = cx + 1;
const SH = [0.85, 1.0], VS = [0.05, 0.24];
human({
  cx, blink, hair: [0.15, 0.4], style: "short", top: SH, pants: [0.12, 0.34], shoes: [0.08, 0.3],
  back() {
    limb(cx + 7, 31, cx + 9, 44, 3, SH);
  },
  mid() {
    poly([[cx - 9.5, 29], [cx - 3, 29], [cx - 0.5, 38], [cx - 3, 46], [cx - 9.5, 46]], (lx) => tn(VS, (lx - cx + 9.5) / 12), R3);
    poly([[cx + 9.5, 29], [cx + 3, 29], [cx + 0.5, 38], [cx + 3, 46], [cx + 9.5, 46]], (lx) => tn(VS, (cx + 9.5 - lx) / 12), R3);
    poly([[cx - 3.5, 28], [cx + 3.5, 28], [cx, 33]], 1, { clip: true });
    seg(cx - 3.5, 28, cx, 33, 0.5, 0.5, B, { clip: true });
    seg(cx + 3.5, 28, cx, 33, 0.5, 0.5, B, { clip: true });
    // 蝶ネクタイ
    poly([[cx, 30.5], [cx - 3.4, 28.8], [cx - 3.4, 32.4]], 0.1, R1);
    poly([[cx, 30.5], [cx + 3.4, 28.8], [cx + 3.4, 32.4]], 0.1, R1);
    ell(cx + 5.5, 35, 1.9, 1.9, 0.95, 0.95, R2);
    // 長い白いソムリエエプロン
    poly([[cx - 8, 43], [cx + 8, 43], [cx + 9, 58], [cx - 9, 58]], (lx) => tn([0.8, 1], 1 - (lx - cx + 9) / 18 * 0.6), R3);
    rect(cx - 8, 43, 17, 0.9, B, { clip: true });
    rect(cx - 8, 56.5, 17, 0.9, B, { clip: true });
  },
  arms() {
    const px = cx + 14, py = 35.5;
    limb(cx - 5, 31, cx + 1, 41, 3, VS);
    limb(cx + 1, 41, px, py, 2.8, SH);
    // ワイングラス
    const g0 = px + 1 + gx, g1 = py - 6 + gy;
    seg(g0 + 2, g1 + 4, px + 1.4, py - 1, 0.7, 0.7, 0.95, R1);
    seg(px - 1, py + 1, px + 3.5, py + 1, 0.9, 0.9, 0.95, R1);
    ell(g0 + 2, g1 - 1, 5.4, 5.8, 0.95, 1, R3);
    const lv = g1 + 0.5 + 0.6 * Math.sin(ph * 4) * swirl;
    shape(g0 - 4, g1 - 6, g0 + 8, g1 + 6, (lx, ly) => {
      const nx = (lx - g0 - 2) / 5.4, ny = (ly - g1 + 1) / 5.8;
      if (nx * nx + ny * ny >= 0.7 || ly < lv) return null;
      return ly < lv + 1.4 ? 0.7 : (lx < g0 + 1 ? 0.45 : 0.25);
    }, { clip: true });
    rect(g0 - 1.4, g1 - 4.6, 1.4, 1.4, W);
    hand(px, py + 0.8);
  }
});
place(L, 0);
flush(null);

    return present();
  };
})();
return sommelier_mono;
}
]);
