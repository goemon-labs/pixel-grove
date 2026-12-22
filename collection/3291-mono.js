window.pixelBatch("3291-mono",[
function(){
const bishop_mono = (() => {
  // 高位の司教 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.18; OX = -2; OY = 8;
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
    const t = f % 48;
    const open = t >= 14 && t <= 34;
    const gl = Math.round(1.5 + 1.5 * Math.sin(ph));
    // 牧杖（曲がった黄金の杖）
    tube(49, 61, 49, 9, 1.4, 1.3, "6789");
    for (let i = 0; i < 11; i++) {
      const a = i * 0.32;
      ell(44.5 + 4.5 * Math.cos(a), 9 - 4.5 * Math.sin(a), 1.5, 1.5, "789");
    }
    ell(40, 11, 2.2, 2.2, gl > 2 ? "W" : "789");
    rect(46, 14, 7, 2, "B");
    // 赤の礼服（正面）
    polyS([[24, 38 + b], [44, 38 + b], [48, 61], [20, 61]], "3456");
    for (let i = 0; i < 5; i++) ln(26 + i * 4, 42, 24 + i * 5, 59, "B");
    rect(20, 58, 29, 3, "B");
    rect(20, 56.6, 29, 1.2, "W", { rim: 0 });
    ell(28, 60, 3.4, 2.4, "234"); ell(40, 60, 3.4, 2.4, "234");
    torso(23, 26 + b, 45, 44, "3456");
    // 白いストールと金の縁
    rect(31, 27 + b, 7, 33, "W", { rim: 2 });
    rect(32.6, 30 + b, 3.6, 1, "B", { rim: 0 }); rect(32.6, 40 + b, 3.6, 1, "B", { rim: 0 });
    rect(34, 31.4 + b, 1, 5, "B", { rim: 0 }); rect(33, 33 + b, 3, 1, "B", { rim: 0 });
    rect(23, 41 + b, 23, 2, "B");
    // 腕
    tube(26, 31 + b, 31, 38 + b, 3, 2.6, "3456");
    tube(42, 31 + b, 40, 38 + b, 3, 2.6, "3456");
    ell(33, 38 + b, 2.4, 2.4, "789"); ell(37, 38 + b, 2.4, 2.4, "789");
    tube(45, 33 + b, 49, 37 + b, 2.6, 2.4, "3456");
    ell(49, 38 + b, 2.3, 2.3, "789");
    // 頭（正面）
    ell(34, 19 + b, 10, 9.5, "789");
    ell(34, 27 + b, 6, 3.4, "89W", { clip: true });
    if (open) { eye(29, 19 + b, false); eye(38, 19 + b, false); }
    else { rect(29, 20 + b, 3, 1.2, "B"); rect(38, 20 + b, 3, 1.2, "B"); }
    ell(28, 24 + b, 1.6, 1, 0.5, { rim: 0 }); ell(41, 24 + b, 1.6, 1, 0.5, { rim: 0 });
    rect(33, 23.6 + b, 3, 1, "B");
    rect(26, 12 + b, 3, 8, "9", { clip: true }); rect(40, 12 + b, 3, 8, "9", { clip: true });
    // ミトラ
    poly([[24, 13 + b], [27, 4 + b], [34, 2 + b], [41, 4 + b], [44, 13 + b]], (lx) => lx < 36 ? 1 : 0.7);
    rect(24, 11 + b, 21, 3, "B");
    rect(24, 11 + b, 21, 1, "W", { rim: 0 });
    rect(32, 3 + b, 3, 8, "B"); rect(30, 5 + b, 7, 3, "B");
    rect(33, 4 + b, 1, 6, "W", { rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    if (Math.round(1.5 + 1.5 * Math.sin(f * Math.PI * 2 / N)) > 2) { spark(40, 6, 2); speck(35, 11, 1); }
    return present();
  };
})();
return bishop_mono;
},
function(){
const vampirehunter_mono = (() => {
  // 魔物ハンター 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.20; OX = 3; OY = 8;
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
    const fl = Math.round(3 * hs), fl2 = Math.round(3 * sway1(f, 1.2));
    // 裏地が真紅のコートの裾（翻る）
    polyS([[26, 36 + b], [42, 36 + b], [44, 58], [36, 60], [28 + fl2, 61], [14 + fl, 56]], "2345");
    polyS([[26, 36 + b], [33, 36 + b], [29 + fl2, 59], [17 + fl, 55]], "0123");
    poly([[27, 40 + b], [31, 40 + b], [24 + fl, 56], [21 + fl, 54]], "5", { rim: 0 });
    // 脚
    tube(33, 50, 31, 56, 3, 2.8, "0123");
    tube(38, 50, 40, 56, 3, 2.8, "0123");
    ell(31, 59, 3.8, 3, "0123"); ell(41, 59, 4.6, 3, "0123");
    // 胴（黒いコート）
    torso(25, 26 + b, 43, 44, "0123");
    rect(25, 41 + b, 19, 3, "B");
    rect(33, 41 + b, 3, 3, "W");
    rect(33, 26 + b, 1.4, 15, "4", { rim: 0 });
    for (let i = 0; i < 3; i++) dot(35, 30 + b + i * 3, "W");
    // 腰の銀の杭と聖水
    poly([[27, 44 + b], [29.4, 44 + b], [28, 51]], "W");
    rect(36, 44 + b, 4, 5, "W");
    rect(37, 43 + b, 2, 1, "B");
    // 銀の十字弩
    rect(36, 33 + b, 20, 3, "5", { rim: 2 });
    rect(40, 34 + b, 11, 1, "W", { rim: 0 });
    poly([[54, 25 + b], [57, 24 + b], [57, 44 + b], [54, 43 + b], [56, 34 + b]], "8");
    ln(55, 26 + b, 44, 34 + b, "B", 0.4); ln(55, 42 + b, 44, 34 + b, "B", 0.4);
    // 腕
    tube(38, 31 + b, 44, 36 + b, 2.7, 2.4, "0123");
    ell(45, 36 + b, 2.2, 2.2, "789");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    rect(25, 16 + b, 3, 6, "0", { clip: true });
    // 帽子の影と瞳の光
    rect(24, 14 + b, 22, 3, "2", { clip: true, rim: 0 });
    rect(38, 16 + b, 6, 1.2, "B", { clip: true, rim: 0 });
    eye(39, 17 + b, blinkAt(f, 31));
    // 黒い広つば帽
    ell(34, 8 + b, 8.5, 6, "0123");
    rect(18, 13 + b, 32, 2, "B");
    poly([[18, 13 + b], [14, 10 + b], [22, 13 + b]], "B");
    poly([[50, 13 + b], [53, 11 + b], [46, 13 + b]], "B");
    rect(26, 9 + b, 17, 2, "W");
    rect(33, 9 + b, 3, 2, "B", { rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    if ((f % 24) < 4) spark(52, 28 + (Math.sin(f * Math.PI * 2 / N) > 0.2 ? 1 : 0), 2);
    return present();
  };
})();
return vampirehunter_mono;
},
function(){
const geomancer_mono = (() => {
  // 大地の風水士 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.26; OX = -6; OY = 3;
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
    const hem = Math.round(1.5 * sway1(f, 0));
    const bell = Math.round(sway1(f, 1));
    // 鈴杖と回る緑の結晶
    tube(49, 61, 49, 18, 1.4, 1.3, "234");
    const cw = Math.abs(Math.cos(ph)) * 4.5 + 1, cy = 12;
    poly([[49, cy - 8], [49 + cw, cy], [49, cy + 7], [49 - cw, cy]], (lx) => lx < 49 ? 0.85 : 0.55);
    poly([[49, cy - 8], [49 + cw, cy], [49, cy]], "W", { rim: 0 });
    poly([[49, cy], [49 + cw, cy], [49, cy + 7]], "3", { rim: 0 });
    rect(47, 17, 5, 2, "B");
    ell(47, 21 + Math.round(1.2 * bell), 1.6, 1.6, "W");
    ell(51, 21 - Math.round(1.2 * bell), 1.6, 1.6, "W");
    // 外套の裾
    polyS([[26, 36 + b], [42, 36 + b], [47, 61], [21 + hem, 61]], "3467");
    rect(21 + hem, 57, 26 - hem, 4, "B");
    rect(21 + hem, 57, 26 - hem, 1, "W", { rim: 0 });
    for (let i = 0; i < 6; i++) ell(23 + hem + i * 4 + Math.round(0.8 * bell), 61, 1.4, 1, "W", { rim: 0 });
    for (let i = 0; i < 4; i++) ln(29 + i * 3, 40, 26 + i * 4 + hem, 56, "B");
    // 胴
    torso(25, 26 + b, 43, 44, "3467");
    rect(33, 27 + b, 4, 17, "W");
    for (let i = 0; i < 4; i++) rect(34, 30 + b + i * 3, 2, 1, "B", { rim: 0 });
    rect(25, 41 + b, 19, 3, "B");
    // 腕
    tube(38, 31 + b, 46, 35 + b, 2.8, 2.5, "3467");
    ell(48, 36 + b, 2.4, 2.4, "789");
    // 頭（フード）
    ell(34, 17 + b, 10, 10, "789");
    face(34, 17 + b, blinkAt(f, 32));
    ell(32, 11 + b, 13, 10, "3467", { clip: true });
    poly([[22, 12 + b], [20, 26 + b], [30, 28 + b], [28, 14 + b]], "4");
    rect(22, 18 + b, 8, 9, "3");
    rect(24, 8 + b, 20, 2, "B");
    rect(24, 8 + b, 20, 0.8, "W", { rim: 0 });
    ell(27, 12 + b, 1.5, 1.5, "W");
    ell(44, 12 + b, 1.5, 1.5, "W");
    ell(34, 7 + b, 2, 2, "W");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    {
      const cwx = 0, cyy = 12;
      spark(45, cyy - 7, 2); if ((f % 12) < 6) speck(54, cyy + 5, 1);
    }
    return present();
  };
})();
return geomancer_mono;
},
function(){
const phantomthief_mono = (() => {
  // シルクハットの怪盗 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.15; OX = 8; OY = 11;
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
    // 翻る黒いマント（真紅の裏地）
    streamer(27, 27 + b, -1, 18, 16, 28, 5, ph, "2345", true);
    streamer(27, 27 + b, -1, 15, 11, 20, 4, ph + 0.35, "0123", true);
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "0123");
    tube(38, 46, 38, 56, 3, 2.8, "0123");
    ell(30, 59, 3.8, 3, "0123"); ell(40, 59, 4.6, 3, "0123");
    rect(27, 58, 4, 1, "W"); rect(38, 58, 4, 1, "W");
    // 燕尾服
    torso(25, 26 + b, 43, 46, "0123");
    poly([[25, 44], [43, 44], [41, 54], [37, 48], [32, 55], [27, 49]], "1");
    poly([[30, 27 + b], [38, 27 + b], [34, 40 + b]], "W");
    rect(33, 28 + b, 3, 3, "B");
    rect(34, 30 + b, 1, 3, "B");
    dot(34, 38 + b, "B"); dot(34, 41 + b, "B");
    // 薔薇を持つ手
    tube(38, 32 + b, 45, 35 + b, 2.7, 2.4, "0123");
    ell(46, 36 + b, 2.2, 2.2, "89W");
    ln(46, 36 + b, 49, 26 + b, "B", 0.6);
    ell(49, 24 + b, 3.4, 3.4, "3456");
    ell(49, 24 + b, 1.5, 1.5, "1", { rim: 0 });
    poly([[46, 29 + b], [48, 28 + b], [47.6, 30.4 + b]], "6", { rim: 0 });
    const pt = f % 48;
    if (pt < 30) rect(52 + Math.round(2 * Math.sin(ph * 2)), 30 + Math.floor(pt / 2), 1.4, 1.4, "B", { rim: 0 });
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    // 白い仮面
    rect(24, 13 + b, 22, 6, "W", { clip: true });
    rect(24, 18 + b, 22, 1, "B", { clip: true, rim: 0 });
    rect(37, 14 + b, 6, 4, "3", { clip: true, rim: 0 });
    eye(39, 14 + b, blinkAt(f, 30));
    rect(37, 22 + b, 4, 1, "3");
    rect(25, 18 + b, 3, 5, "0", { clip: true });
    // シルクハット
    rect(23, 8 + b, 22, 3, "B");
    ell(34, 5 + b, 8, 4.5, "0123");
    rect(26, 1 + b, 16, 7, (lx) => lx < 31 ? 0.3 : lx > 38 ? 0.05 : 0.15, { rim: 2 });
    rect(26, 6 + b, 16, 2, "W", { rim: 2 });
    rect(26, 6.8 + b, 16, 0.7, "B", { rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    
    return present();
  };
})();
return phantomthief_mono;
},
function(){
const astrologer_mono = (() => {
  // 宮廷の占星術師 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.20; OX = -7; OY = 7;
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
    const hem = Math.round(1.5 * sway1(f, 0));
    const oy = Math.round(1.2 * sway1(f, 0.8));
    // 星図柄のマント（背面）
    polyS([[26, 28 + b], [42, 28 + b], [46, 60], [20 + hem, 60]], "1234");
    // 衣
    polyS([[27, 38 + b], [41, 38 + b], [45, 61], [22 + hem, 61]], "2346");
    rect(22 + hem, 58, 24 - hem, 3, "B");
    rect(22 + hem, 58, 24 - hem, 1, "W", { rim: 0 });
    const stars = [[27, 46], [34, 50], [40, 44], [30, 56], [38, 56], [25, 52], [43, 52], [33, 42]];
    stars.forEach((s, i) => rect(s[0], s[1], 1.4, 1.4, (f + i * 5) % 12 < 8 ? "W" : "5", { rim: 0 }));
    ell(31, 60, 3.4, 2.4, "234"); ell(40, 60, 4, 2.4, "234");
    torso(25, 26 + b, 43, 44, "2346");
    rect(25, 41 + b, 19, 3, "B"); rect(25, 41 + b, 19, 1, "W", { rim: 0 });
    rect(33, 26 + b, 4, 17, "7", { rim: 0 });
    [[28, 32], [39, 34], [29, 37]].forEach((s, i) => rect(s[0], s[1] + b, 1.4, 1.4, (f + i * 7) % 12 < 8 ? "W" : "5", { rim: 0 }));
    // 黄金の天球儀
    const cx = 49, cy = 26 + oy + b;
    for (let k = 0; k < 3; k++) {
      const rw = Math.abs(Math.cos(ph + k * 1.05)) * 8 + 0.8;
      ring(cx, cy, rw, 8.8, 1.1, k === 0 ? "B" : "B");
    }
    ring(cx, cy, 9.4, 2.4, 1.1, "B");
    ell(cx, cy, 2.6, 2.6, "W");
    // 手
    tube(38, 31 + b, 44, 38 + b, 2.8, 2.5, "2346");
    ell(45, 38 + b, 2.4, 2.4, "789");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    // 白いひげ
    ell(36, 27 + b, 7, 3.5, "89W", { clip: true });
    rect(30, 24 + b, 11, 3, "W", { clip: true, rim: 0 });
    rect(25, 18 + b, 3, 6, "9", { clip: true });
    face(34, 17 + b, blinkAt(f, 31), false);
    rect(37, 14 + b, 4, 1, "B");
    // 金の飾り冠
    rect(26, 7 + b, 18, 4, "B");
    rect(26, 7 + b, 18, 1, "W", { rim: 0 });
    for (let i = 0; i < 4; i++) poly([[27 + i * 5, 7 + b], [29 + i * 5, 2 + b], [31 + i * 5, 7 + b]], "W");
    ell(34, 9 + b, 1.6, 1.6, "W", { rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    {
      const oy2 = Math.round(1.2 * sway1(f, 0.8)), b2 = Math.sin(f * Math.PI * 2 / N) > 0.2 ? 1 : 0;
      if ((f % 12) < 6) spark(43, 17 + oy2 + b2, 2); else speck(43, 17 + oy2 + b2, 1);
    }
    return present();
  };
})();
return astrologer_mono;
},
function(){
const cardgambler_mono = (() => {
  // トランプの勝負師 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.15; OX = -6; OY = 11;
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
    const t = f % 24;
    const flip = t >= 10 && t < 14;
    const tilt = (f % 48) >= 26 && (f % 48) < 40 ? 1 : 0;
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "0123");
    tube(38, 46, 38, 56, 3, 2.8, "0123");
    ell(30, 59, 3.8, 3, "012"); ell(40, 59, 4.6, 3, "012");
    // 白いシャツ・緑のベスト・赤いネクタイ
    torso(25, 26 + b, 43, 46, "89W");
    rect(25, 41 + b, 19, 5, "B");
    polyS([[26, 28 + b], [31, 28 + b], [33, 44 + b], [26, 44 + b]], "3456");
    polyS([[37, 28 + b], [43, 28 + b], [43, 44 + b], [36, 44 + b]], "3456");
    for (let i = 0; i < 3; i++) dot(28, 32 + b + i * 4, "W");
    poly([[33, 27 + b], [36, 27 + b], [35, 32 + b], [34, 32 + b]], "B");
    poly([[34, 32 + b], [36, 32 + b], [35, 40 + b], [34, 40 + b]], "B");
    // 前手とカード
    tube(38, 32 + b, 43, 35 + b, 2.6, 2.3, "89W");
    const cx = 47, cy = 36 + b;
    const order = [0, 2, 1], ang = [-0.45, 0, 0.45];
    for (const i of order) {
      const a = ang[i] * 0.9 + 0.0, ca = Math.cos(a), sa = Math.sin(a);
      const pts = [[-3, -9], [3, -9], [3, 0], [-3, 0]].map(p => [cx + p[0] * ca - p[1] * sa, cy + p[0] * sa + p[1] * ca]);
      poly(pts, flip ? (i === 1 ? 0.45 : 0.15) : "W");
      const mx = cx + 5.5 * sa - 0.7, my = cy - 5.5 * ca - 0.7;
      if (!flip) { rect(mx, my, 1.6, 1.6, i === 1 ? "B" : "3", { rim: 0 }); rect(mx - 1, my - 0.8, 1.4, 1.4, i === 1 ? "B" : "3", { rim: 0 }); rect(mx + 1, my - 0.8, 1.4, 1.4, i === 1 ? "B" : "3", { rim: 0 }); }
    }
    ell(cx, cy + 1, 2.4, 2.4, "89W");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    face(34, 17 + b, blinkAt(f, 31));
    rect(38, 22 + b, 4, 1.2, "3");
    rect(25, 16 + b, 3, 6, "2", { clip: true });
    rect(25, 14 + b, 20, 2, "3", { clip: true, rim: 0 });
    // 山高帽
    const hy = b - tilt;
    ell(34, 8 + hy, 8.5, 6.5, "0123");
    rect(23, 12 + hy, 24, 2, "B");
    rect(26, 9.6 + hy, 16, 1.6, "W", { rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    if ((f % 24) >= 10 && (f % 24) < 14) { spark(54, 27 + (Math.sin(f * Math.PI * 2 / N) > 0.2 ? 1 : 0), 2); }
    return present();
  };
})();
return cardgambler_mono;
},
function(){
const exorcist_mono = (() => {
  // 退魔のエクソシスト 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.36; OX = -19; OY = -2;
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
    const hem = Math.round(1.5 * sway1(f, 0));
    const cx = 49, cy = 16 + b;
    // 銀の十字架
    rect(cx - 1, cy - 6, 3, 14, "W", { rim: 2 });
    rect(cx - 4, cy - 3, 9, 3, "W", { rim: 2 });
    rect(cx - 1, cy - 3, 3, 3, "W", { rim: 0 });
    // 脚
    tube(30, 50, 30, 56, 3, 2.8, "0123");
    tube(38, 50, 38, 56, 3, 2.8, "0123");
    ell(30, 59, 3.8, 3, "012"); ell(40, 59, 4.6, 3, "012");
    // 黒いロングコート
    polyS([[26, 38 + b], [42, 38 + b], [44, 58], [24 + hem, 58]], "0123");
    ln(34, 46, 34, 58, "B");
    rect(24 + hem, 55.4, 20 - hem, 2.6, "B");
    rect(24 + hem, 56.4, 20 - hem, 0.8, "W", { rim: 0 });
    torso(25, 26 + b, 43, 42, "0123");
    // 銀の飾り
    for (let i = 0; i < 4; i++) dot(34, 30 + b + i * 3, "W");
    rect(25, 40 + b, 19, 2, "B"); rect(33, 40 + b, 3, 2, "W");
    poly([[28, 27 + b], [33, 27 + b], [30, 36 + b]], "5");
    poly([[36, 27 + b], [41, 27 + b], [38, 36 + b]], "5");
    // 左手の聖書
    tube(30, 31 + b, 36, 35 + b, 2.7, 2.4, "0123");
    poly([[34, 31 + b], [45, 30 + b], [46, 41 + b], [35, 42 + b]], "W");
    ln(40, 31 + b, 40, 42 + b, "B", 0.5);
    for (let i = 0; i < 4; i++) { rect(36, 33 + b + i * 2, 3, 0.8, "B", { rim: 0 }); rect(42, 33 + b + i * 2, 3, 0.8, "B", { rim: 0 }); }
    ell(36, 36 + b, 1.8, 1.8, "789");
    // 右腕（十字架を掲げる）
    tube(40, 30 + b, 46, 22 + b, 2.7, 2.3, "0123");
    ell(47, 21 + b, 2.2, 2.2, "789");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    face(34, 17 + b, blinkAt(f, 30), false);
    rect(37, 22 + b, 4, 1.2, "3");
    ell(33, 10 + b, 11, 7, "0123", { clip: true });
    rect(25, 14 + b, 4, 8, "1", { clip: true });
    poly([[37, 8 + b], [44, 12 + b], [38, 13 + b]], "2", { clip: true });
    // 白いカラー
    rect(29, 26 + b, 11, 2, "W");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    {
      const t = f % 48, b2 = Math.sin(f * Math.PI * 2 / N) > 0.2 ? 1 : 0;
      if (t < 24) {
        const r = Math.round((3 + t * 0.32) * K), X = Math.round(OX + 49 * K), Y = Math.round(OY + (16 + b2) * K);
        const n = Math.round(r * 5);
        for (let i = 0; i < n; i++) {
          const th = i / n * Math.PI * 2;
          const x = Math.round(X + r * Math.cos(th)), y = Math.round(Y + r * Math.sin(th));
          mark(x, y, WHITE); mark(x + 1, y, BLACK); mark(x - 1, y, BLACK);
        }
      }
    }
    return present();
  };
})();
return exorcist_mono;
},
function(){
const royalguard_mono = (() => {
  // 王宮の近衛兵 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 1.99; OX = 12; OY = 20;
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
    // ハルバード
    tube(49, 61, 49, 14, 1.4, 1.3, "234");
    poly([[49, 5], [51, 10], [49, 16], [47, 10]], "W");
    poly([[50, 10], [57, 8], [58, 15], [50, 17]], (lx) => lx > 55 ? 1 : 0.7);
    rect(47, 15, 5, 2, "B");
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "678");
    tube(38, 46, 38, 56, 3, 2.8, "567");
    ell(30, 59, 3.8, 3, "345"); ell(40, 59, 4.6, 3, "345");
    rect(28, 55, 5, 1, "B"); rect(37, 55, 5, 1, "B");
    // 赤いタバード（腰布）
    polyS([[28, 40], [40, 40], [41, 54], [27, 54]], "2345");
    rect(27, 52, 15, 2, "B");
    // 礼装鎧
    torso(24, 26, 44, 44, "6789");
    polyS([[27, 28], [41, 28], [40, 40], [28, 40]], "2345");
    ell(34, 33, 2, 2, "W");
    rect(33, 36, 3, 4, "W", { rim: 0 });
    rect(24, 41, 21, 3, "B"); rect(24, 41, 21, 1, "W", { rim: 0 });
    ell(26, 28, 4.4, 4, "5789"); ell(42, 28, 4.4, 4, "5789");
    // 腕
    tube(40, 31, 46, 35, 2.8, 2.5, "5789");
    ell(47, 36, 2.5, 2.5, "89W");
    // 頭
    ell(34, 17, 10, 10, "789");
    // 白銀の兜
    ell(34, 9, 12, 8.5, "6789");
    rect(22, 13, 24, 2, "B");
    rect(22, 13, 5, 13, "7", { clip: true });
    rect(33, 3, 3, 10, "B");
    rect(33.8, 3.6, 1.2, 8, "W", { rim: 0 });
    face(34, 17, blinkAt(f, 30), false);
    rect(37, 22, 3, 1, "3");
    // 長い赤い羽根飾り（風になびく）
    ell(34, 3, 2.6, 2.6, "2345");
    streamer(32, 2, -1, 26, 6, 9, 6, ph, "2345", false);
    streamer(32, 3, -1, 20, 4, 6, 5, ph + 0.5, "3456", false);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    if ((f % 24) < 4) { spark(49, 3, 2); spark(59, 12, 2); }
    return present();
  };
})();
return royalguard_mono;
},
function(){
const herbalist_mono = (() => {
  // 森の薬草師 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.25; OX = 5; OY = 4;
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
    const hem = Math.round(1.5 * sway1(f, 0));
    // 背の編みかご
    ell(21, 40 + b, 7, 9, "3456");
    for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) if ((i + j) % 2 === 0) rect(17 + i * 2 - (j & 1), 33 + j * 2 + b, 1.2, 1.2, "B", { rim: 0 });
    rect(14, 31 + b, 14, 2, "B");
    poly([[15, 32 + b], [13, 24 + b], [18, 30 + b]], "7");
    poly([[19, 32 + b], [20, 22 + b], [24, 31 + b]], "W");
    poly([[24, 32 + b], [28, 25 + b], [27, 32 + b]], "5");
    // 外套の裾
    polyS([[26, 38 + b], [42, 38 + b], [46, 61], [21 + hem, 61]], "2346");
    rect(21 + hem, 58, 26 - hem, 3, "B");
    rect(21 + hem, 58, 26 - hem, 1, "W", { rim: 0 });
    for (let i = 0; i < 4; i++) ln(29 + i * 3, 42, 27 + i * 4 + hem, 56, "B");
    ell(31, 60, 3.4, 2.4, "234"); ell(41, 60, 4, 2.4, "234");
    torso(25, 26 + b, 43, 44, "2346");
    rect(25, 41 + b, 19, 2, "B");
    rect(33, 41 + b, 3, 2, "W");
    ln(26, 27 + b, 32, 40 + b, "B");
    // 薬草の束と淡い光
    tube(39, 32 + b, 44, 38 + b, 2.7, 2.4, "2346");
    ell(45, 39 + b, 2.2, 2.2, "789");
    for (let k = 0; k < 4; k++) {
      const a = -0.9 + k * 0.5, lx = 45 + 8 * Math.sin(a), ly = 38 + b - 9 * Math.cos(a);
      ln(45, 38 + b, lx, ly, "B");
      ell(lx, ly, 2.2, 1.8, k & 1 ? "6W" : "4W");
    }
    ell(45, 29 + b, 2.2, 2.2, "W");
    // 緑の小瓶
    rect(38, 43 + b, 4, 5, "5", { rim: 2 });
    rect(38.4, 43.6 + b, 1, 3.6, "W", { rim: 0 });
    rect(39, 41 + b, 2, 2, "B");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    // フード
    ell(32, 12 + b, 13, 10, "2346", { clip: true });
    ell(25, 21 + b, 4.6, 7, "3");
    ln(34, 4 + b, 42, 9 + b, "B");
    rect(24, 25 + b, 4, 2, "W");
    face(34, 17 + b, blinkAt(f, 28));
    rect(33, 13 + b, 9, 1.2, "B", { clip: true, rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    {
      const b2 = Math.sin(f * Math.PI * 2 / N) > 0.2 ? 1 : 0;
      for (let k = 0; k < 4; k++) {
        const tt = (f + k * 12) % 48, yy = 27 + b2 - Math.floor(tt / 3);
        if (yy > 3 && tt < 36) speck(46 + 2.5 * Math.sin(tt * 0.3 + k), yy, k & 1 ? 1 : 0);
      }
    }
    return present();
  };
})();
return herbalist_mono;
},
function(){
const skycaptain_mono = (() => {
  // 飛空艇の船長 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.20; OX = 14; OY = 8;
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
    // 勢いよくなびく赤いマフラー
    streamer(28, 28 + b, -1, 22, 4, 5, 4, ph * 2, "3456", true);
    streamer(28, 31 + b, -1, 17, 3, 4, 4, ph * 2 + 1, "2345", true);
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "2345");
    tube(38, 46, 38, 56, 3, 2.8, "2345");
    ell(30, 59, 3.8, 3, "0123"); ell(40, 59, 4.6, 3, "0123");
    rect(27, 54, 6, 2, "W"); rect(37, 54, 6, 2, "W");
    // 茶色の長革コート
    const fl = Math.round(1.5 * sway1(f, 0));
    polyS([[26, 38 + b], [43, 38 + b], [46, 57], [21 + fl, 57]], "3567");
    ln(34, 44, 34, 57, "B");
    rect(21 + fl, 55, 25 - fl, 2, "B");
    torso(25, 26 + b, 44, 44, "3567");
    rect(25, 41 + b, 20, 3, "B");
    rect(33, 41 + b, 4, 3, "W");
    ln(27, 28 + b, 41, 40 + b, "B");
    for (let i = 0; i < 3; i++) dot(37, 31 + b + i * 3, "W");
    poly([[26, 26 + b], [34, 26 + b], [31, 33 + b]], "8");
    poly([[36, 26 + b], [43, 26 + b], [40, 33 + b]], "9");
    // 羅針盤
    tube(38, 32 + b, 44, 36 + b, 2.7, 2.4, "3567");
    ell(47, 37 + b, 4.6, 4.6, "B", { rim: 0 });
    ell(47, 37 + b, 3.4, 3.4, "W", { rim: 0 });
    const na = ph * 2;
    ln(47, 37 + b, 47 + 3 * Math.cos(na), 37 + b + 3 * Math.sin(na), "B");
    ln(47, 37 + b, 47 - 2.2 * Math.cos(na), 37 + b - 2.2 * Math.sin(na), "4", 0.4);
    ell(45, 39 + b, 2.4, 2.4, "789");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    face(34, 17 + b, blinkAt(f, 31));
    rect(38, 22 + b, 4, 1.2, "3");
    // 革帽
    ell(33, 9 + b, 11.5, 7, "3567");
    rect(22, 12 + b, 24, 3, "B");
    rect(22, 12 + b, 24, 1, "W", { rim: 0 });
    rect(22, 15 + b, 4, 8, "3");
    // 額の真鍮ゴーグル
    ell(30, 9 + b, 4.2, 4, "W"); ell(30, 9 + b, 2.4, 2.4, "3", { rim: 2 });
    ell(39, 9 + b, 4.2, 4, "W"); ell(39, 9 + b, 2.4, 2.4, "3", { rim: 2 });
    rect(33, 9 + b, 3, 1.2, "B");
    rect(24, 9 + b, 4, 1.2, "B"); rect(41, 9 + b, 5, 1.2, "B");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    if ((f % 24) < 3) { const b2 = Math.sin(f * Math.PI * 2 / N) > 0.2 ? 1 : 0; speck(29, 8 + b2, 1); }
    return present();
  };
})();
return skycaptain_mono;
}
]);
