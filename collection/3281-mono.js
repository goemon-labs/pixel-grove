window.pixelBatch("3281-mono",[
function(){
const elfspiritist_mono = (() => {
  // エルフの精霊術師 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.38; OX = -10; OY = -5;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const hs = sway1(f, 0);
    const oy = Math.round(1.5 * sway1(f, 0.5));
    const pulse = (f % 24) < 12 ? 0 : 1;
    // 長い銀髪（背面、ゆれる）
    const hl = Math.round(2 * hs);
    polyS([[26, 10 + b], [42, 10 + b], [38, 34 + b], [27 + hl, 52 + b], [18 + hl, 50 + b], [22, 30 + b]], "6899", {});
    for (let i = 0; i < 4; i++) ln(24 + i * 2, 20, 21 + i * 2 + hl, 48, "3");
    // 衣の裾
    polyS([[27, 38 + b], [42, 38 + b], [46, 61], [22 - hl, 61]], "2346");
    rect(22 - hl, 58, 25 + hl, 3, "W");
    for (let i = 0; i < 4; i++) ln(30 + i * 3, 42, 28 + i * 4 - hl, 56, "B");
    for (let i = 0; i < 6; i++) dot(24 - hl + i * 4, 59, "B");
    ell(31, 60, 3.4, 2.4, "234"); ell(40, 60, 4, 2.4, "234");
    // 胴
    torso(26, 26 + b, 42, 42, "4568");
    rect(26, 36 + b, 17, 4, "B");
    rect(26, 37.4 + b, 17, 1.2, "W", { rim: 0 });
    poly([[30, 26 + b], [38, 26 + b], [34, 36 + b]], "W");
    ell(34, 29 + b, 1.6, 1.6, "B", { rim: 0 });
    // 前腕と精霊光
    tube(38, 32 + b, 44, 37 + b, 2.6, 2.2, "4568");
    ell(44, 37 + b, 2.2, 2.2, "789");
    const ox = 47, oyy = 29 + oy + b;
    ell(ox, oyy, 4.6 + pulse, 4.6 + pulse, "W");
    ell(ox, oyy, 2.2 + pulse * 0.6, 2.2 + pulse * 0.6, 0.55, { rim: 0 });
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    // 尖った耳
    poly([[26, 14 + b], [19, 10 + b], [27, 20 + b]], "8");
    face(34, 17 + b, blinkAt(f, 33));
    // 前髪（銀）
    ell(33, 10 + b, 11, 7.5, "7899", { clip: true });
    rect(25, 14 + b, 4, 6, "7", { clip: true });
    poly([[38, 12 + b], [43, 14 + b], [40, 17 + b]], "9", { clip: true, rim: 0 });
    rect(26, 11 + b, 18, 1.4, "B", { clip: true });
    ell(35, 11 + b, 1.5, 1.5, "W");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    {
      const ph2 = f * Math.PI * 2 / N, pu2 = (f % 24) < 12 ? 0 : 1, oy2 = Math.round(1.5 * sway1(f, 0.5)), b2 = Math.sin(ph2) > 0.2 ? 1 : 0;
      spark(55 + pu2, 24 + oy2 + b2, 2 + pu2); speck(40 - pu2, 38 + oy2 + b2, 1); speck(54, 40 + oy2 - pu2 * 2, 1);
    }
    return present();
  };
})();
return elfspiritist_mono;
},
function(){
const dwarfwarrior_mono = (() => {
  // ドワーフの戦斧使い 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.20; OX = -14; OY = 7;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    // 両手斧（肩に担ぐ）
    tube(38, 46 + b, 50, 12, 1.6, 1.5, "234");
    rect(48, 10, 4, 3, "B");
    poly([[48, 5], [60, 2], [62, 14], [60, 24], [49, 18]], (lx, ly) => lx > 58 ? 0.95 : lx > 55 ? 0.8 : lx > 52 ? 0.6 : 0.4);
    poly([[48, 7], [52, 6], [52, 16], [48, 15]], "4");
    rect(54, 8, 2, 7, "W");
    // 脚と長靴
    tube(29, 52, 29, 57, 3.6, 3.4, "234");
    tube(39, 52, 39, 57, 3.6, 3.4, "234");
    ell(29, 59, 4.4, 3.2, "0123");
    ell(40, 59, 5, 3.2, "0123");
    // 胴（ずんぐり）
    polyS([[22, 34 + b], [46, 34 + b], [47, 52], [21, 52]], "2345");
    torso(21, 31 + b, 47, 46, "5689");
    rect(21, 41 + b, 27, 2, "B");
    for (let i = 0; i < 4; i++) { dot(26 + i * 6, 35 + b, "B"); dot(26 + i * 6, 36 + b, "W"); }
    // ベルトと金のバックル
    rect(21, 47, 27, 4, "B");
    rr(31, 46, 38, 52, 1, "W");
    rect(33, 48, 3, 3, "B", { rim: 0 });
    // 前腕
    tube(40, 36 + b, 42, 42 + b, 3.2, 3, "2345");
    ell(43, 43 + b, 2.6, 2.6, "789");
    // 頭
    ell(34, 24 + b, 11, 9, "789");
    // 赤い編みひげ
    const bs = Math.round(0.8 * sway1(f, 1));
    ell(36, 33 + b, 11, 7, "2457");
    ell(36, 29 + b, 8, 3, "4567", { clip: true });
    for (let i = 0; i < 4; i++) ell(27 + i * 3, 38 + b, 2, 3.4, "2346");
    ell(31 + bs, 45 + b, 2.4, 3, "2346");
    rect(30 + bs, 48 + b, 4, 1.2, "W");
    face(34, 22 + b, blinkAt(f, 27), false);
    rect(37, 21 + b, 6, 1.2, "B");
    // 鼻
    ell(41, 26 + b, 2.2, 2, "789");
    // 鉄兜
    ell(34, 17 + b, 12, 8, "4689");
    rect(22, 20 + b, 25, 2, "B");
    rect(32, 12 + b, 4, 8, "9");
    rect(40, 19 + b, 2, 6, "3");
    dot(25, 17 + b, "B"); dot(43, 17 + b, "B");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    if ((f % 24) < 4) { spark(61, 8, 3); }
    return present();
  };
})();
return dwarfwarrior_mono;
},
function(){
const beastkin_mono = (() => {
  // 狼耳の獣人戦士 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.21; OX = 12; OY = 7;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = [0, 1, 2, 1][Math.floor(f / 3) % 4];
    const fist = Math.round(1.5 * Math.sin(ph * 2));
    // ふさふさの尾
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const tx = 26 - i * 2.4, ty = 42 + b - i * 2 + 3 * Math.sin(ph - i * 0.55) * t;
      ell(Math.round(tx), Math.round(ty), 3.6 - t * 1.4, 3.6 - t * 1.4, i > 6 ? "789" : "4567");
    }
    // 脚（膝を曲げて構える）
    tube(30, 46 + b, 28, 56, 3.2, 2.8, "2345");
    tube(38, 46 + b, 41, 56, 3.2, 2.8, "2345");
    ell(28, 59, 4, 3, "345"); ell(43, 59, 4.4, 3, "345");
    rect(25, 57, 7, 2, "W"); rect(40, 57, 7, 2, "W");
    // 胴
    torso(26, 27 + b, 42, 47 + b, "2345");
    rect(26, 42 + b, 17, 3, "B");
    rect(33, 43 + b, 3, 2, "W");
    polyS([[28, 27 + b], [33, 27 + b], [41, 42 + b], [36, 42 + b]], "5678");
    // 奥の腕（拳）
    tube(30, 31 + b, 39, 38 + b, 2.6, 2.4, "123");
    ell(41, 38 + b, 3, 3, "89W");
    // 前腕
    tube(38, 30 + b, 45 + fist, 33 + b, 2.8, 2.6, "567");
    rect(41 + fist, 30 + b, 3, 5, "W");
    ell(47 + fist, 33 + b, 3.6, 3.6, "89W");
    rect(45 + fist, 31 + b, 1, 5, "B");
    // 頭
    ell(34, 16 + b, 10, 10, "789");
    face(34, 16 + b, blinkAt(f, 29), false);
    rect(37, 14 + b, 4, 1.2, "B");
    rect(40, 22 + b, 3, 1, "B");
    // 灰色の髪と耳
    ell(33, 10 + b, 11, 7, "4567", { clip: true });
    rect(25, 14 + b, 4, 6, "4", { clip: true });
    poly([[27, 8 + b], [29, 2 + b], [35, 8 + b]], "5");
    poly([[36, 8 + b], [42, 2 + b], [43, 10 + b]], "5");
    poly([[29, 7 + b], [29.6, 4.4 + b], [32.6, 7 + b]], "W", { rim: 0 });
    poly([[38.4, 7 + b], [41, 5 + b], [41, 8.6 + b]], "W", { rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    
    return present();
  };
})();
return beastkin_mono;
},
function(){
const dragonknight_mono = (() => {
  // 深紅の竜騎士 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.12; OX = 9; OY = 12;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    // 黒いマント
    streamer(27, 30 + b, -1, 16, 12, 18, 4, ph, "0123", true);
    // 竜槍
    tube(49, 61, 49, 14, 1.3, 1.2, "234");
    rect(47, 29 + b, 5, 3, "B");
    poly([[49, 3], [53, 14], [49, 16], [46, 14]], (lx) => lx > 49 ? 0.6 : 1);
    ln(49, 4, 49, 15, "B", 0.4);
    rect(46, 14, 7, 2, "B");
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "1234");
    tube(38, 46, 38, 56, 3, 2.8, "1234");
    ell(30, 59, 3.8, 3, "1234"); ell(40, 59, 4.6, 3, "1234");
    rect(28, 56, 5, 1, "W"); rect(37, 56, 5, 1, "W");
    // 鱗模様の重鎧
    torso(25, 26 + b, 43, 46, "34567");
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
      const x = 27 + i * 3 + (j & 1) * 1.5, y = 31 + b + j * 3;
      rect(x, y, 2, 0.9, "W", { rim: 0 }); rect(x, y + 1.2, 2, 0.9, "B", { rim: 0 });
    }
    rect(25, 43 + b, 19, 3, "B");
    rr(32, 41 + b, 37, 46, 1, "W");
    // 肩当て
    ell(26, 28 + b, 4.4, 4, "4678");
    ell(42, 28 + b, 4.4, 4, "4678");
    // 腕と手
    tube(40, 31 + b, 46, 38 + b, 2.8, 2.5, "3456");
    ell(47, 38 + b, 2.6, 2.6, "345");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    // 深紅の兜（下半分に顔を出す）
    ell(34, 12 + b, 11.5, 9, "34678");
    rect(24, 17 + b, 5, 9, "3", { clip: true });
    rect(25, 18 + b, 20, 1.2, "B", { clip: true });
    rect(30, 3 + b, 3, 6, "W");
    // 竜翼飾り
    poly([[24, 11 + b], [14, 2 + b], [17, 9 + b], [12, 8 + b], [19, 13 + b], [24, 15 + b]], "5");
    poly([[44, 11 + b], [52, 3 + b], [49, 10 + b], [54, 9 + b], [48, 14 + b], [44, 15 + b]], "7");
    // 目と顔
    eye(39, 20 + b, blinkAt(f, 30));
    rect(41, 23 + b, 1.2, 1, "B"); rect(42, 24 + b, 1.2, 1, "B");
    rect(35, 19 + b, 3, 1.2, "B");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    if ((f % 24) < 5) spark(49, 1, 2);
    return present();
  };
})();
return dragonknight_mono;
},
function(){
const darkknight_mono = (() => {
  // 漆黒の暗黒騎士 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.21; OX = -10; OY = 7;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    // 短いマント
    streamer(27, 30 + b, -1, 8, 12, 16, 2, ph, "0123", true);
    // 大剣（肩に担ぐ）
    tube(41, 40 + b, 49, 26, 1.4, 1.3, "234");
    tube(48, 25, 59, 4, 2.6, 1.8, "5689");
    ln(50, 25, 59, 6, "B", 0.4);
    rect(43, 25 + b, 10, 2, "B");
    rect(46, 24 + b, 4, 4, "2");
    // 脚
    tube(30, 46, 30, 56, 3.2, 3, "0123");
    tube(38, 46, 38, 56, 3.2, 3, "0123");
    ell(30, 59, 4, 3, "0123"); ell(40, 59, 4.6, 3, "0123");
    rect(27, 55, 5, 1.2, "6"); rect(37, 55, 5, 1.2, "6");
    // 胴
    torso(24, 26 + b, 44, 46, "0123");
    polyS([[27, 29 + b], [41, 29 + b], [38, 42 + b], [30, 42 + b]], "2345");
    rect(24, 43 + b, 21, 3, "B");
    rect(24, 43 + b, 21, 1, "6", { rim: 0 });
    ell(34, 33 + b, 1.8, 1.8, "W");
    // 肩当ての棘
    ell(26, 28 + b, 5, 4, "1234");
    ell(42, 28 + b, 5, 4, "1234");
    poly([[22, 26 + b], [19, 19 + b], [26, 25 + b]], "3");
    poly([[44, 25 + b], [47, 17 + b], [46, 27 + b]], "3");
    poly([[25, 24 + b], [24, 18 + b], [29, 24 + b]], "2");
    // 腕
    tube(40, 31 + b, 44, 39 + b, 3, 2.8, "1234");
    ell(44, 40 + b, 2.8, 2.8, "012");
    // 頭（フルヘルム）
    ell(34, 15 + b, 10.5, 11, "1235");
    rect(24, 18 + b, 22, 8, "2", { clip: true });
    rect(35, 17 + b, 10, 2, "B");
    rect(37, 17.4 + b, 6, 0.9, "W", { rim: 0 });
    rect(36, 21 + b, 8, 1, "B"); rect(36, 23 + b, 8, 1, "B");
    poly([[27, 8 + b], [22, 4 + b], [24, 8 + b]], "2");
    poly([[41, 8 + b], [46, 2 + b], [44, 10 + b]], "3");
    poly([[28, 6 + b], [26, 3 + b], [32, 5 + b]], "3");
    rect(33, 4 + b, 2, 8, "6");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    {
      const ph2 = f * Math.PI * 2 / N, pl = (f % 12) < 6;
      const ox = 52 + Math.round(5 * Math.sin(ph2)), oy = 12 + Math.round(4 * Math.cos(ph2));
      speck(ox, oy, pl ? 2 : 1); speck(104 - ox, Math.max(6, 30 - oy), pl ? 1 : 2);
    }
    return present();
  };
})();
return darkknight_mono;
},
function(){
const valkyrie_mono = (() => {
  // 戦乙女ヴァルキリー 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.11; OX = 10; OY = 13;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    // 純白のマント
    streamer(27, 28 + b, -1, 17, 14, 20, 4, ph, "689W", true);
    // 長槍
    tube(50, 61, 50, 12, 1.3, 1.2, "567");
    poly([[50, 2], [53, 12], [50, 14], [47, 12]], (lx) => lx > 50 ? 0.5 : 1);
    rect(47, 13, 7, 2, "B");
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "567");
    tube(38, 46, 38, 56, 3, 2.8, "567");
    ell(30, 59, 3.8, 3, "2345"); ell(40, 59, 4.6, 3, "2345");
    // スカート
    polyS([[26, 40 + b], [42, 40 + b], [46, 51], [22, 51]], "3567");
    for (let i = 0; i < 5; i++) ln(27 + i * 3, 42, 25 + i * 4, 50, "B");
    rect(22, 50, 25, 1.2, "W");
    // 胴（蒼銀の鎧）
    torso(25, 26 + b, 43, 42, "6789");
    polyS([[29, 28 + b], [39, 28 + b], [37, 38 + b], [31, 38 + b]], "4567");
    ell(34, 31 + b, 1.6, 1.6, "W");
    rect(25, 40 + b, 19, 2, "B");
    // 丸盾（前）
    ell(41, 40 + b, 7.5, 7.5, "5689");
    ell(41, 40 + b, 5, 5, "3456", { rim: 2 });
    ell(41, 40 + b, 2.4, 2.4, "W");
    for (let i = 0; i < 8; i++) dot(41 + 6 * Math.cos(i * 0.785) - 0.5, 40 + b + 6 * Math.sin(i * 0.785) - 0.5, "B");
    // 腕
    tube(38, 31 + b, 47, 35 + b, 2.6, 2.3, "6789");
    ell(49, 35 + b, 2.2, 2.2, "789");
    // 金の三つ編み
    const wv = sway1(f, 0.3);
    for (let i = 0; i < 6; i++) ell(26 - i * 0.8 + Math.round(wv * i * 0.3), 18 + b + i * 3, 2.8, 2.4, "568");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    face(34, 17 + b, blinkAt(f, 31));
    ell(33, 10 + b, 11, 7, "4678", { clip: true });
    rect(25, 14 + b, 4, 7, "5", { clip: true });
    // 翼飾りの銀兜
    ell(33, 9 + b, 11, 6.5, "6789");
    rect(23, 11 + b, 24, 2, "B");
    const wf = Math.round(sway1(f, 0));
    poly([[24, 10 + b], [13 - wf, 3 + b], [18, 8 + b], [11 - wf, 8 + b], [19, 12 + b], [24, 13 + b]], "W");
    poly([[43, 10 + b], [52 + wf, 3 + b], [48, 9 + b], [53 + wf, 9 + b], [47, 13 + b], [43, 13 + b]], "W");
    ell(33, 11 + b, 1.5, 1.5, "W");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    if ((f % 16) < 5) spark(50, 1, 3);
    return present();
  };
})();
return valkyrie_mono;
},
function(){
const spellblade_mono = (() => {
  // 蒼の魔法剣士 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.40; OX = -12; OY = -5;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    // 片マント（背面で翻る）
    streamer(27, 28 + b, -1, 16, 10, 18, 4, ph, "1234", true);
    // 脚（踏み込み）
    tube(29, 46, 24, 57, 3, 2.8, "3456");
    tube(37, 46, 43, 54, 3, 2.8, "3456");
    ell(24, 59, 3.8, 3, "6789"); ell(46, 57, 4.6, 3, "6789");
    // 胴
    torso(26, 27 + b, 43, 46, "3456");
    polyS([[27, 28 + b], [41, 28 + b], [39, 41 + b], [30, 41 + b]], "6789");
    rect(27, 36 + b, 15, 1, "B");
    ell(34, 33 + b, 1.6, 1.6, "W");
    rect(26, 43 + b, 18, 3, "B");
    ell(28, 29 + b, 4, 3.4, "6789");
    // 細剣（前へ突き出す）
    const ty = 32 + b;
    tube(44, ty, 63, ty - 2, 1.1, 0.6, "89");
    ln(46, ty, 62, ty - 2, "B", 0.4);
    rect(44, ty - 3, 2, 7, "B");
    ell(44, ty + 1, 2.4, 2.4, "W");
    // 前腕
    tube(38, 31 + b, 43, ty, 2.7, 2.4, "3456");
    ell(44, ty, 2.4, 2.4, "789");
    // 頭
    ell(35, 17 + b, 10, 10, "789");
    face(35, 17 + b, blinkAt(f, 30));
    // 髪
    ell(34, 10 + b, 11, 7.5, "2345", { clip: true });
    rect(26, 14 + b, 4, 6, "3", { clip: true });
    poly([[38, 9 + b], [45, 12 + b], [41, 14 + b]], "3", { clip: true });
    streamer(26, 12 + b, -1, 7, 3, 2, 2, ph + 0.5, "234");
    rect(24, 9 + b, 23, 2, "W", { clip: true, rim: 0 });
    rect(24, 9 + b, 23, 0.8, "B", { clip: true, rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    {
      const ty2 = 32 + (Math.sin(f * Math.PI * 2 / N) > 0.2 ? 1 : 0);
      for (let k = 0; k < 4; k++) {
        const px = 47 + ((f * 2 + k * 5) % 16);
        speck(px, ty2 - 1 - (px - 47) * 0.1, 1);
      }
      spark(62 + (f % 6 < 3 ? 1 : 0), ty2 - 5, 2);
    }
    return present();
  };
})();
return spellblade_mono;
},
function(){
const chronomancer_mono = (() => {
  // 時空の魔導士 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.38; OX = -15; OY = -5;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const hv = Math.round(2 * Math.sin(ph));
    const hem = Math.round(1.5 * sway1(f, 0.5));
    // ローブ
    polyS([[26, 38 + b], [42, 38 + b], [47, 61], [21 + hem, 61]], "2346");
    rect(21 + hem, 58, 26 - hem, 3, "B");
    rect(21 + hem, 58, 26 - hem, 1, "W", { rim: 0 });
    for (let i = 0; i < 4; i++) ln(29 + i * 3, 42, 26 + i * 4 + hem, 57, "B");
    const stars = [[30, 46], [37, 50], [27, 54], [41, 44], [34, 56], [44, 56], [33, 42]];
    stars.forEach((s, i) => { rect(s[0], s[1], 1.4, 1.4, (f + i * 5) % 12 < 8 ? "W" : "5", { rim: 0 }); });
    ell(31, 60, 3.4, 2.4, "234"); ell(41, 60, 4, 2.4, "234");
    torso(25, 26 + b, 43, 44, "2346");
    rect(25, 41 + b, 19, 3, "B");
    rect(25, 41 + b, 19, 1, "W", { rim: 0 });
    [[29, 31], [37, 33], [32, 37], [40, 29]].forEach((s, i) => rect(s[0], s[1] + b, 1.4, 1.4, (f + i * 7) % 12 < 8 ? "W" : "5", { rim: 0 }));
    rect(33, 27 + b, 1.4, 14, "7", { rim: 0 });
    // 砂時計（宙に浮かぶ）
    const hx = 49, hy = 26 + hv;
    poly([[hx - 3, hy - 6], [hx + 3, hy - 6], [hx + 1, hy], [hx - 1, hy]], "W");
    poly([[hx - 1, hy], [hx + 1, hy], [hx + 3, hy + 7], [hx - 3, hy + 7]], "W");
    const sand = f % 24;
    poly([[hx - 2, hy - 6 + Math.floor(sand / 5)], [hx + 2, hy - 6 + Math.floor(sand / 5)], [hx + 1, hy - 1], [hx - 1, hy - 1]], "4", { rim: 0 });
    poly([[hx - 2, hy + 7], [hx + 2, hy + 7], [hx + 1, hy + 4 - Math.floor(sand / 6)], [hx - 1, hy + 4 - Math.floor(sand / 6)]], "4", { rim: 0 });
    rect(hx - 4, hy - 8, 9, 2, "B"); rect(hx - 4, hy + 7, 9, 2, "B");
    rect(hx - 0.5, hy - 1, 1, 6, "2", { rim: 0 });
    // 前手
    tube(38, 31 + b, 43, 37 + b, 2.7, 2.4, "2346");
    ell(45, 38 + b, 2.2, 2.2, "789");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    face(34, 17 + b, blinkAt(f, 31), false);
    // 金の片眼鏡
    ell(40, 19 + b, 3.4, 3.4, "W");
    ell(40, 19 + b, 1.8, 1.8, "9", { rim: 0 });
    eye(39, 18 + b, blinkAt(f, 31));
    ln(43, 22 + b, 44, 30 + b, "B");
    // 髪（銀）
    ell(33, 11 + b, 11, 8, "6899", { clip: true });
    rect(25, 14 + b, 4, 8, "7", { clip: true });
    rect(24, 20 + b, 4, 4, "8");
    poly([[37, 8 + b], [44, 12 + b], [38, 13 + b]], "9", { clip: true });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    {
      const hv2 = Math.round(2 * Math.sin(f * Math.PI * 2 / N)), hx = 49, hy = 26 + hv2;
      spark(hx + 8, hy - 8, 2); speck(hx - 8, hy + 5, 1); speck(hx + 7, hy + 9, (f % 16) < 8 ? 2 : 1);
    }
    return present();
  };
})();
return chronomancer_mono;
},
function(){
const beasttamer_mono = (() => {
  // 幼竜連れの魔獣使い 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.46; OX = 4; OY = -8;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const fw = Math.round(3 * Math.sin(f * Math.PI * 2 / 12));
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "1234");
    tube(38, 46, 38, 56, 3, 2.8, "1234");
    ell(30, 59, 3.6, 3, "123"); ell(40, 59, 4.4, 3, "123");
    rect(27, 56, 6, 2, "B"); rect(37, 56, 6, 2, "B");
    // 胴
    torso(25, 26 + b, 43, 46, "3456");
    polyS([[28, 28 + b], [40, 28 + b], [40, 40 + b], [28, 40 + b]], "5678");
    rect(25, 41 + b, 19, 3, "B");
    rect(33, 41 + b, 3, 3, "W");
    // 腰の革鞭（輪）
    ell(41, 47, 3.4, 3.4, "234"); ell(41, 47, 1.6, 1.6, "W", { rim: 2 });
    // 前腕（鞭を持つ）
    tube(40, 32 + b, 44, 40 + b, 2.6, 2.3, "3456");
    ell(44, 41 + b, 2.2, 2.2, "789");
    ln(44, 42 + b, 43, 46, "B");
    // 頭
    ell(34, 18 + b, 10, 10, "789");
    // 髪とバンダナ
    ell(33, 11 + b, 11, 6.5, "2345", { clip: true });
    rect(25, 15 + b, 4, 6, "3", { clip: true });
    rect(23, 10 + b, 24, 3, "B", { clip: true });
    rect(23, 10 + b, 24, 1, "W", { clip: true, rim: 0 });
    face(34, 18 + b, blinkAt(f, 33));
    // 赤いスカーフ
    streamer(26, 27 + b, -1, 9, 3, 3, 2, ph + 0.4, "3456");
    rect(27, 26 + b, 15, 2, "B");
    // 肩の幼竜（翼ぱたぱた）
    poly([[25, 29 + b], [14, 16 + b + fw], [20, 19 + b + fw], [17, 25 + b + fw], [27, 30 + b]], 0.38);
    poly([[26, 29 + b], [19, 21 + b + fw * 0.6], [27, 30 + b]], 0.7, { rim: 0 });
    poly([[22, 34 + b], [14, 39 + b], [22, 32 + b]], "8");
    ell(26, 31 + b, 5.5, 4.5, "789");
    ell(32, 28 + b, 3.6, 3.2, "89W");
    poly([[30, 25.6 + b], [30.6, 21.6 + b], [32.4, 25 + b]], "B");
    poly([[33.6, 25.4 + b], [35.4, 22 + b], [35.6, 26.4 + b]], "B");
    ell(36, 29 + b, 1.6, 1.2, "W", { rim: 0 });
    eye(31.4, 26.6 + b, (f % 48) === 40);
    for (let i = 0; i < 3; i++) poly([[22 + i * 2, 28.4 + b], [23 + i * 2, 26.4 + b], [24 + i * 2, 28.4 + b]], "B", { rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    
    return present();
  };
})();
return beasttamer_mono;
},
function(){
const artificer_mono = (() => {
  // 魔導具の技師 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.23; OX = -8; OY = 6;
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
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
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
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const pu = [0, 1, 2, 3, 2, 1][Math.floor(f / 4) % 6];
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "1234");
    tube(38, 46, 38, 56, 3, 2.8, "1234");
    ell(30, 59, 3.8, 3, "0123"); ell(40, 59, 4.6, 3, "0123");
    rect(27, 55, 6, 1.2, "W"); rect(37, 55, 6, 1.2, "W");
    // 胴と茶のエプロン
    torso(25, 26 + b, 43, 44, "6789");
    polyS([[27, 29 + b], [41, 29 + b], [43, 53], [25, 53]], "2345");
    rect(25, 41 + b, 19, 2, "B");
    rect(28, 33 + b, 6, 4, "6");
    rect(28, 33 + b, 6, 1, "W", { rim: 0 });
    rect(36, 38 + b, 2, 7, "8"); rect(39, 38 + b, 2, 6, "7");
    ln(26, 26 + b, 33, 40 + b, "B");
    // 大きなスパナ（魔石）
    tube(44, 52, 47, 26 + b, 1.8, 1.8, "6789");
    rect(42, 50, 5, 2, "B");
    ell(47, 23 + b, 4.6, 4.6, "6789");
    ell(47, 23 + b, 2.6 + pu * 0.3, 2.6 + pu * 0.3, pu > 1 ? "W" : "4");
    poly([[44, 20 + b], [46, 18 + b], [46, 22 + b]], "B", { rim: 0 });
    // 前腕
    tube(38, 32 + b, 45, 36 + b, 2.7, 2.4, "6789");
    ell(46, 38 + b, 2.4, 2.4, "789");
    // 頭
    ell(34, 18 + b, 10, 10, "789");
    face(34, 18 + b, blinkAt(f, 31));
    rect(37, 23 + b, 2, 1, "3", { clip: true });
    // 革帽とゴーグル
    ell(33, 9 + b, 11, 6.5, "1234");
    rect(23, 12 + b, 24, 3, "B");
    rect(23, 12 + b, 24, 1, "6", { rim: 0 });
    ell(37, 11 + b, 4.6, 4, "W");
    ell(37, 11 + b, 2.6, 2.6, ((f % 24) % 12) < 3 ? "W" : "3", { rim: 2 });
    rect(23, 11 + b, 11, 1, "B", { rim: 0 });
    ell(28, 11 + b, 3, 3, "W");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    {
      const pu2 = [0, 1, 2, 3, 2, 1][Math.floor(f / 4) % 6], b2 = Math.sin(f * Math.PI * 2 / N) > 0.2 ? 1 : 0;
      if (pu2 > 1) spark(53, 18 + b2, 2 + (pu2 > 2 ? 1 : 0));
      if (pu2 > 2) speck(41, 17 + b2, 1);
    }
    return present();
  };
})();
return artificer_mono;
}
]);
