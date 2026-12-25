window.pixelBatch("4451-mono",[
function(){
const ushanka_hat_mono = (() => {
  // ウシャンカ帽　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    // 毛並み: 短い縦の毛束を白黒で散らす
    const fur = (shade) => (u, v, x, y) => {
      const n = noise(x, (y + (x & 3)) >> 2);
      const t = shade(u, v);
      return n < 0.16 ? t - 0.45 : n > 0.86 ? t + 0.35 : t;
    };
    const flap = Math.sin(ph * 2);
    for (const s of [-1, 1]) {
      const hx = 34 + s * 17, a = -s * (0.12 + 0.24 * (flap + 1) / 2);
      const P = (x, y) => rot(hx + s * x, 33 + y, hx, 33, a);
      part(() => poly([P(-7, -4), P(6, -3), P(8, 9), P(6, 19), P(1, 23), P(-4, 20), P(-7, 10)], fur(diag(hx - 9, 29, hx + 9, 56, 0.2, 0.55))));
      part(() => poly([P(-4, 1), P(3, 2), P(5, 10), P(3, 17), P(0, 19), P(-3, 16), P(-4, 9)], fur(diag(hx - 5, 34, hx + 5, 52, 0.65, 1))));
      const e = P(1, 23), sw = 2 * Math.sin(ph * 2 + s);
      part(() => path([e, [e[0] + sw * 0.5, e[1] + 4], [e[0] + sw, e[1] + 8]], 0.9, 1.4));
      part(() => ell(e[0] + sw, e[1] + 8, 2, 2, [0.4, 1]));
    }
    part(() => ell(34, 27, 21, 18, fur(sph(34, 27, 21.4, 18.4, 0.08, 0.6))));
    part(() => {
      const t = fur(sph(34, 33, 24, 12, 0.6, 1.05));
      ell(34, 33, 20, 8, t);
      rect(16, 33, 37, 6, t);
      ell(34, 39, 18, 3, fur(() => 0.55));
    });
    path([[17, 32], [20, 29], [27, 26], [34, 25.5]], 1, 1);
    part(() => {
      ell(27, 9, 6, 3.5, [0.4, 1]); ell(41, 9, 6, 3.5, [0.3, 0.95]);
      ell(27, 9, 2.5, 1, 0); ell(41, 9, 2.5, 1, 0);
    });
    part(() => {
      path([[33, 11], [30, 15], [28, 17]], 0.95, 1.8);
      path([[35, 11], [39, 15], [41, 16]], 0.85, 1.8);
    });
    part(() => ell(34, 10, 2.6, 2.6, [0.45, 1]));
    const flakes = [[7, 2], [15, 20], [24, 34], [46, 8], [56, 26], [61, 40], [10, 40], [52, 45], [34, 30]];
    flakes.forEach(([x, y0], i) => {
      const y = 3 + ((y0 + f) % 48) * 1.25;
      const u = x + 2 * Math.sin(ph * 2 + i);
      part(() => ell(u, y, i % 3 ? 0.55 : 0.9, i % 3 ? 0.55 : 0.9, 1), 1);
    });
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ushanka_hat_mono;
},
function(){
const kappogi_apron_mono = (() => {
  // 割烹着　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    const s2 = 2 * Math.sin(ph);
    const cloth = diag(12, 6, 62, 64, 0.72, 1.1);
    for (const s of [-1, 1]) {
      const w = 2 * Math.sin(ph * 2 + s);
      part(() => path([[34 + s * 13, 40], [34 + s * 20, 46 + w], [34 + s * (22 + w * s * 0.5), 54 + w]], 0.85, 2.6));
      part(() => path([[34 + s * 13, 41], [34 + s * 16, 50 - w], [34 + s * 18 + s2, 57]], 0.65, 2.6));
    }
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      part(() => {
        poly([[X(8), 19], [X(16), 22], [X(25), 34], [X(28), 42], [X(19), 45], [X(12), 34], [X(8), 30]], s < 0 ? cloth : diag(42, 19, 62, 45, 0.55, 0.95));
        path([[X(15), 26], [X(20), 34], [X(21), 40]], 0, 0.5);
        path([[X(12), 30], [X(16), 36]], 0.4, 0.8);
      });
      part(() => {
        poly([[X(19), 43], [X(28), 40], [X(28), 44], [X(21), 47]], 0.9);
        for (let k = 0; k < 4; k++) line(X(21 + k * 2), 42.6 - k * 0.6, X(21.6 + k * 2), 45.8 - k * 0.7, 0, 0.5);
      });
    }
    part(() => {
      poly([[25, 17], [30, 18], [34, 22], [38, 18], [43, 17], [46, 30], [48, 44], [51 + s2, 61], [42 + s2, 63], [34, 61], [26 - s2, 63], [17 + s2, 61], [20, 44], [22, 30]], cloth);
      // 裾のひだ: 線と淡い影
      poly([[40, 42], [44 + s2, 61], [40 + s2, 61.5]], 0.6);
      poly([[28, 42], [25 + s2 * 0.5, 61], [21 + s2, 60]], 0.7);
      path([[28, 42], [26 + s2 * 0.5, 61]], 0, 0.5);
      path([[40, 42], [43 + s2, 61]], 0, 0.5);
      path([[34, 54], [34 + s2 * 0.5, 60]], 0, 0.5);
      path([[18 + s2, 58.5], [26 - s2, 60], [34, 58.5], [42 + s2, 60], [50 + s2, 58.5]], 0.35, 0.5);
      path([[29.5, 18], [34, 22.5], [38.5, 18]], 0, 1);
      rect(21, 38, 27, 3, 0.75); line(21, 37.5, 47, 37.5, 0, 0.5); line(21, 41, 47, 41, 0, 0.5);
    });
    part(() => {
      rect(26, 44, 16, 9, diag(26, 44, 42, 53, 0.85, 1.1));
      for (let x = 27; x < 41; x += 2) line(x, 46, x + 0.6, 46, 0, 0.5);
    }, 1);
    part(() => {
      poly([[20, 13], [23, 6], [29, 3], [39, 3], [45, 6], [48, 13], [40, 11], [34, 10], [28, 11]], diag(20, 3, 48, 13, 0.6, 1.1));
      path([[24, 9], [30, 6], [38, 6], [44, 9]], 0, 0.5);
      path([[31, 5], [30, 10]], 0.45, 0.5); path([[38, 5], [39, 10]], 0.45, 0.5);
    });
    part(() => path([[48, 15], [52 + s2 * 0.5, 19]], 0.9, 2));
    part(() => path([[47, 16], [47, 21 + s2 * 0.5]], 0.7, 2));
    part(() => ell(47, 14, 2.5, 2.5, [0.55, 1]));
    for (const [x, y, o] of [[10, 13, 0], [57, 22, 16], [9, 53, 32], [58, 57, 8]]) {
      const t = (f + o) % 24;
      if (t < 12) spark(x, y, t < 3 || t > 8 ? 1 : t < 5 || t > 6 ? 2 : 4);
    }
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kappogi_apron_mono;
},
function(){
const leg_warmers_mono = (() => {
  // レッグウォーマー　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    // 横編み: 縦のうね模様
    const knit = (cx, cy, rx, ry, lo, hi) => {
      const base = sph(cx, cy, rx + 2, ry + 3, lo, hi);
      return (u, v, x, y) => {
        const c = (x + ((y >> 1) & 1)) % 4;
        return c === 0 ? base(u, v) - 0.4 : base(u, v);
      };
    };
    function warmer(cx, bottom, hgt, lean, odd) {
      const n = 7, step = hgt / n, top = bottom - hgt;
      for (let i = n - 1; i >= 0; i--) {
        const y = top + step * (i + 0.5), x = cx + lean * (1 - i / n);
        const bulge = (25 / Math.max(3, step) - 4) * 0.5;
        const w = (i === 0 || i === n - 1 ? 10 : 11.5) + Math.max(0, bulge);
        const dark = (i + odd) % 2;
        part(() => ell(x, y, w, step * 0.5 + 1.2, knit(x, y, w, step * 0.5 + 1.2, dark ? 0.12 : 0.6, dark ? 0.6 : 1.1)), 1);
      }
      part(() => {
        ell(cx + lean, top + 1, 10.5, 4, [0.55, 1.1]);
        for (let k = -9; k <= 9; k += 3) line(cx + lean + k, top + 1, cx + lean + k * 1.15, top + 4, 0, 0.5);
        ell(cx + lean, top + 0.6, 7.5, 2.4, 0);
        ell(cx + lean, top + 1.4, 5.5, 1.2, 0.2);
      });
      for (let i = 0; i < 9; i++) {
        const y = top + 4 + i * (hgt - 6) / 9, s = i % 2 ? 1 : -1;
        const wob = Math.sin(ph * 3 + i * 2);
        const x = cx + lean * (1 - (y - top) / hgt) + s * 13.6;
        part(() => line(x, y, x + s * (1 + wob * 0.6), y - 0.8, 1, 0.5), 1);
      }
    }
    const sq = (1 - Math.cos(ph)) / 2;
    warmer(20, 60, 49 + Math.round(Math.sin(ph * 2)), Math.round(Math.sin(ph)), 0);
    warmer(48, 60, 49 - Math.round(sq * 18), Math.round(-2 * sq), 1);
    if (sq > 0.6) { spark(58, 12, 2); spark(37, 8, 1); }
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leg_warmers_mono;
},
function(){
const kataminuki_candy_mono = (() => {
  // 型抜き菓子　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    const sugar = (lo, hi) => {
      const g = diag(7, 9, 55, 55, lo, hi);
      return (u, v, x, y) => (noise(x >> 1, y >> 1) > 0.93 ? 0.35 : g(u, v));
    };
    part(() => poly([[7, 17], [49, 12], [55, 52], [12, 59]], diag(7, 12, 55, 59, 0.2, 0.55)));
    part(() => poly([[7, 14], [49, 9], [55, 48], [12, 55]], sugar(0.68, 1.1)));
    path([[10, 16.5], [47, 12]], 1, 1);
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7.5 : 17;
      star.push([30 + r * Math.cos(a), 33 + r * Math.sin(a)]);
    }
    star.push(star[0]);
    const out = f < 30 ? 0 : f < 36 ? (f - 30) / 6 : f < 43 ? 1 : (48 - f) / 6;
    if (out > 0) {
      poly(star, 0);
      poly(star.map(([x, y]) => [x + 1.4, y + 1.4]), 0.3);
      const m = star.map(([x, y]) => {
        const p = rot(x, y, 30, 33, out * 0.45);
        return [p[0] + out * 3, p[1] + out * 7];
      });
      part(() => {
        poly(m, sugar(0.72, 1.15));
        path([m[9], m[0], m[1]], 1, 1);
      });
    } else {
      // 型の溝: 黒い太線と内側の白い縁
      path(star, 0, 1.7);
      path(star.map(([x, y]) => [30 + (x - 30) * 0.83, 33 + (y - 33) * 0.83]), 0.35, 0.5);
    }
    const prog = Math.min(1, f / 30) * 10, seg = Math.min(9, Math.floor(prog)), t = prog - seg;
    const nx = star[seg][0] + (star[seg + 1][0] - star[seg][0]) * t;
    const ny = star[seg][1] + (star[seg + 1][1] - star[seg][1]) * t;
    if (!out) {
      // なぞった跡は太くなる
      for (let i = 0; i < seg; i++) path([star[i], star[i + 1]], 0, 2.8);
      path([star[seg], [nx, ny]], 0, 2.8);
    }
    const back = out;
    const lift = f < 30 ? Math.abs(Math.sin(f * Math.PI / 3)) * 2 : 0;
    const tx = nx + (48 - nx) * back, ty = ny + (30 - ny) * back - lift;
    part(() => line(tx, ty, tx + 8, ty - 11, 0.9, 1.4));
    part(() => line(tx + 7, ty - 10, tx + 10, ty - 14, 0.3, 4));
    part(() => ell(tx + 11, ty - 15, 3.8, 3.8, [0.05, 0.8]));
    bit(tx + 9.8, ty - 16.4, 1.1);
    if (f >= 34 && f < 44) { spark(13, 25, 2 + (f % 2)); spark(48, 19, 3 - (f % 2)); spark(50, 46, 2); }
    if (f < 30 && f % 4 < 2) { bit(nx - 3, ny - 1); bit(nx - 2, ny - 4.5, 0.8); bit(nx + 3.5, ny + 2, 0.8); }
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kataminuki_candy_mono;
},
function(){
const karom_board_mono = (() => {
  // カロム盤　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    const grain = (base) => (u, v, x, y) => (noise((x + y * 0.15) >> 3, y >> 1) > 0.78 ? base - 0.3 : base);
    part(() => rect(5, 5, 58, 58, grain(0.42)));
    path([[5.5, 61.5], [5.5, 5.5], [61.5, 5.5]], 1, 1);
    path([[62, 6], [62, 62], [6, 62]], 0, 1.2);
    part(() => rect(10, 10, 48, 48, diag(10, 10, 58, 58, 0.86, 1.08)));
    path([[16, 17], [52, 17]], 0, 0.5); path([[16, 51], [52, 51]], 0, 0.5);
    path([[17, 16], [17, 52]], 0, 0.5); path([[51, 16], [51, 52]], 0, 0.5);
    for (const [x, y] of [[17, 17], [51, 17], [17, 51], [51, 51]]) { ell(x, y, 1.8, 1.8, 0); ell(x, y, 0.6, 0.6, 1); }
    for (let i = 0; i < 44; i++) {
      const a = i * TAU / 44, u = 34 + 12 * Math.cos(a), v = 34 + 12 * Math.sin(a);
      line(u, v, u + 0.2, v, 0, 0.5);
    }
    for (const [x, y] of [[13, 13], [55, 13], [13, 55], [55, 55]]) {
      ell(x, y, 5, 5, 0); ell(x, y, 3.8, 3.8, 0.55); ell(x + 0.4, y + 0.4, 3.2, 3.2, 0);
    }
    // 白駒・黒駒・クイーン(縞)
    function disc(x, y, r, kind) {
      part(() => ell(x, y + 1, r, r, kind === 0 ? 0 : 0.4));
      part(() => {
        ell(x, y, r, r, kind === 1 ? [0.7, 1.15] : kind === 2 ? [0, 0.35] : 0.5);
        if (r > 2.5) {
          ell(x, y, r - 1.4, r - 1.4, kind === 2 ? 0.75 : 0);
          ell(x, y, r - 2.2, r - 2.2, kind === 1 ? 1 : kind === 2 ? 0 : 1);
          if (kind === 0) ell(x, y, 0.5, 0.5, 0);
        }
      }, 1);
    }
    const scatter = Math.max(0, Math.min(1, (f - 13) / 17));
    const ease = 1 - (1 - scatter) * (1 - scatter);
    const men = [[34, 34, 0, 34, 45], [34, 27, 1, 55, 13], [40, 31, 2, 45, 22], [40, 38, 1, 55, 55], [34, 41, 2, 24, 47], [28, 38, 1, 13, 55], [28, 31, 2, 13, 13]];
    men.forEach(([sx, sy, kind, ex, ey]) => {
      const sunk = (ex === 13 || ex === 55) && (ey === 13 || ey === 55);
      if (f < 38) {
        let r = 3.6;
        if (sunk && scatter > 0.85) r = 3.6 * (1 - scatter) / 0.15;
        if (r >= 1) disc(sx + (ex - sx) * ease, sy + (ey - sy) * ease, r, kind);
      } else {
        const k = Math.min(1, (f - 37) / 8);
        if (sunk) disc(sx, sy - Math.round((1 - k) * 2), 1.2 + 2.4 * k, kind);
        else disc(ex + (sx - ex) * k, ey + (sy - ey) * k, 3.6, kind);
      }
    });
    let px = 34, py = 51;
    if (f >= 4 && f < 10) py = 51 + (f - 4) * 0.5;
    else if (f >= 10 && f < 14) py = 54 - (f - 9) * 3.6;
    else if (f >= 14 && f < 34) { const k = (f - 14) / 20; px = 34 + 9 * Math.sin(k * 2); py = 39.6 + 5 * k; }
    else if (f >= 34) { const k = Math.min(1, (f - 34) / 12); px = 34 + 9 * Math.sin(2) * (1 - k); py = 44.6 + 6.4 * k; }
    part(() => {
      ell(px, py, 5, 5, [0.1, 0.9]);
      ell(px, py, 3, 3, 0);
      ell(px, py, 2.2, 2.2, [0.6, 1.1]);
    });
    if (f >= 13 && f < 19) { spark(34, 34, 7 - (f - 13)); spark(23, 28, 2); spark(46, 41, 2); }
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return karom_board_mono;
},
function(){
const kamishibai_stage_mono = (() => {
  // 紙芝居舞台　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    const wood = (lo, hi, x0, x1) => {
      const g = diag(x0, 4, x1, 52, lo, hi);
      return (u, v, x, y) => (noise(x >> 1, (y + x) >> 4) > 0.8 ? g(u, v) - 0.3 : g(u, v));
    };
    // 後輪と荷台
    part(() => ell(34, 54, 12.5, 12.5, 0.12));
    ell(34, 54, 10.2, 10.2, 1);
    ell(34, 54, 8.8, 8.8, 0);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + f * TAU / 8 / 48; line(34, 54, 34 + 8.8 * Math.cos(a), 54 + 8.8 * Math.sin(a), 1, 0.5); }
    part(() => ell(34, 54, 2.5, 2.5, [0.4, 1.1]));
    part(() => line(13, 52, 55, 52, 0.85, 2));
    part(() => line(19, 52, 33, 55, 0.6, 2.2));
    part(() => {
      rect(16, 41, 36, 11, wood(0.15, 0.55, 16, 52));
      line(16.5, 41.5, 50.5, 41.5, 1, 0.5);
      line(18, 46, 50, 46, 0, 0.5);
    });
    part(() => { ell(34, 46, 2.5, 2.5, [0.55, 1.15]); ell(34, 46, 0.5, 0.8, 0); });
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      part(() => {
        poly([[X(19), 9], [X(29), 5], [X(29), 39], [X(19), 40]], wood(0.45, 0.85, s < 0 ? 5 : 53, s < 0 ? 15 : 68));
        path([[X(21), 12], [X(27), 10], [X(27), 34], [X(21), 36], [X(21), 12]], 0, 0.5);
        path([[X(22), 13], [X(26), 12]], 1, 0.5);
      });
      part(() => ell(X(22), 24, 1, 1, 1), 1);
    }
    part(() => {
      rect(14, 8, 41, 33, wood(0.3, 0.75, 14, 55));
      line(14.5, 8.5, 53.5, 8.5, 1, 0.5);
    });
    part(() => poly([[13, 9], [20, 4], [48, 4], [56, 9]], (u, v, x, y) => (x % 5 === 0 ? 0 : 0.3 + (v < 6 ? 0.4 : 0))));
    part(() => ell(34, 4, 3, 2, [0.5, 1.15]));
    rect(17, 11, 35, 27, 0);
    // 絵札: 0=富士と太陽 / 1=月夜の白うさぎ
    function picture(k, dx) {
      const inside = (a, b, c) => (u, v) => (u >= 17.5 && u <= 62 ? c(u - 18 - dx, v) : null);
      part(() => rect(18 + dx, 12, 33, 25, inside(0, 0, (i, v) => {
        if (i < 0.8 || i > 31.4 || v < 12.4 || v > 35.8) return 1;
        if (k === 0) {
          const m = Math.abs(i - 13);
          if (v > 31 + Math.sin(i * 0.8)) return 0.28;
          if (v >= 18 + m) return v < 22.5 + 1.5 * Math.sin(i * 1.9) ? 1 : m < 4 && i < 13 ? 0.45 : 0.1;
          const d = Math.hypot(i - 26, v - 18);
          if (d < 4.2) return 0;
          if (d < 5.2) return 1;
          return v < 20 ? 0.82 : 0.95;
        }
        const moon = Math.hypot(i - 8, v - 19);
        if (moon < 5.6) return Math.hypot(i - 9.5, v - 18) < 1.6 ? 0.7 : 1;
        if (v > 30 - 2 * Math.sin(i / 6)) return 0.6;
        const bx = i - 22, by = v - 27;
        if (bx * bx / 30 + by * by / 18 <= 1 || (bx + 4) * (bx + 4) + (by + 5) * (by + 5) <= 10 || (Math.abs(bx + 2.6) <= 1 && by < -6 && by > -13) || (Math.abs(bx + 6.4) <= 1 && by < -6 && by > -12)) {
          return Math.hypot(bx + 5, by + 5) < 0.9 ? 0 : 1;
        }
        return noise(Math.round(i), Math.round(v)) > 0.96 ? 1 : 0.08;
      })), 1);
    }
    const cur = f < 24 ? 0 : 1, lt = f % 24;
    if (lt < 14) picture(cur, 0);
    else {
      const k = (lt - 13) / 11;
      picture(1 - cur, 0);
      picture(cur, k * k * 44);
    }
    if (lt < 6) { spark(8, 47, lt < 2 || lt > 3 ? 1 : 3); spark(60, 47, 2); }
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kamishibai_stage_mono;
},
function(){
const yogurt_maker_mono = (() => {
  // ヨーグルトメーカー　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    // 透明蓋
    part(() => {
      const g = (u) => (u < 20 ? 0.9 : u > 47 ? 0.6 : 0.8);
      ell(34, 22, 18, 17, g);
      rect(16, 22, 37, 17, g);
    });
    part(() => ell(34, 5, 6, 2.8, [0.45, 1.1]));
    const puff = Math.max(0, Math.sin(ph * 2));
    part(() => {
      line(40, 25, 46, 11, 0.45, 3);
      ell(46, 11, 3, 4, [0.2, 0.75]);
    });
    line(39.6, 23, 45, 11, 1, 0.5);
    // 瓶
    part(() => rect(23, 22, 22, 17, cylT(23, 22, 0.65, 1.2)));
    part(() => {
      ell(34, 21, 11, 4, 0.6);
      ell(34, 21, 9, 2.8, 1);
      ell(32, 21 - puff, 4 + puff * 2, 1.4 + puff * 1.6, [0.7, 1.2]);
    });
    // ラベル
    part(() => rect(23, 27, 22, 7, cylT(23, 22, 0.1, 0.5)), 1);
    ell(34, 30, 2.6, 2.6, 1); ell(34, 30, 1, 1, 0);
    const b = (f % 16) / 16;
    if (b < 0.7) { const bx = f < 16 ? 37 : f < 32 ? 30 : 35; part(() => ell(bx, 21 - b * 2, 0.8 + b * 2, 0.6 + b, [0.7, 1.2]), 1); }
    // ガラスの反射
    line(19.5, 14, 19, 27, 1, 1.4); line(23, 9, 27, 7.5, 1, 1); line(49, 16, 50, 24, 1, 0.5);
    line(50.5, 28, 50.5, 36, 0.3, 0.5);
    // 本体
    part(() => {
      const g = cylT(13, 43, 0.55, 1.15);
      rect(13, 38, 43, 20, g);
      ell(34, 57, 21, 5, g);
      path([[13, 56], [22, 59.5], [34, 60.5], [46, 59.5], [55, 56]], 0, 0.5);
    });
    part(() => rect(12, 36, 45, 5, (u, v) => (v < 37.6 ? 1 : (u | 0) % 3 === 0 ? 0.25 : 0.6)));
    part(() => rect(24, 45, 21, 10, 0.08));
    const on = f % 12 < 7;
    ell(30, 49, 2.8, 2.8, 1);
    ell(30, 49, 1.8, 1.8, on ? 1 : 0.2);
    if (on && f % 12 > 1) spark(30, 49, 3.6);
    for (let k = 0; k < 3; k++) rect(36 + k * 3, 48, 2, 3, k <= Math.floor(f / 16) ? 1 : 0.28);
    part(() => rect(17, 62, 8, 2, 0.2));
    part(() => rect(44, 62, 8, 2, 0.2));
    if (f % 24 < 12) spark(10, 17, f % 24 < 4 || f % 24 > 8 ? 1 : 2.4);
    if ((f + 12) % 24 < 12) spark(59, 30, 2);
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return yogurt_maker_mono;
},
function(){
const foot_warmer_mono = (() => {
  // 足温器　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    const fluff = (shade) => (u, v, x, y) => {
      const n = noise((x + (y >> 1)) >> 1, y >> 1);
      const t = shade(u, v);
      return n < 0.2 ? t - 0.4 : n > 0.82 ? t + 0.35 : t;
    };
    const pulse = (Math.sin(ph * 2) + 1) / 2;
    part(() => path([[57, 54], [63, 56], [62, 62], [50, 63]], 0.15, 2));
    part(() => {
      const t = fluff(diag(7, 24, 61, 61, 0.08, 0.6));
      ell(34, 34, 25, 10, t);
      poly([[9, 34], [59, 34], [61, 54], [56, 61], [12, 61], [7, 54]], t);
      ell(12, 55, 6, 7, t); ell(56, 55, 6, 7, t);
      ell(34, 33, 22, 7, fluff(sph(34, 33, 23, 8, 0.4, 1)));
    });
    for (let x = 10; x <= 58; x += 4) { line(x, 40 + ((x >> 2) % 2), x + 1.2, 41.5 + ((x >> 2) % 2), 1, 0.5); }
    for (const cx of [21, 47]) {
      part(() => ell(cx, 49, 11.5, 9.5, fluff(sph(cx, 49, 12, 10, 0.55, 1.1))));
      // 灯る内側: 外は暗く中心ほど明るい
      part(() => ell(cx, 49.5, 8.5, 6.8, (u, v) => {
        const d = Math.hypot((u - cx) / 8.9, (v - 52.5) / (6.6 + pulse * 2));
        return d < 0.32 + pulse * 0.2 ? 1 : clamp(1.15 - d * 1.05 + pulse * 0.15, 0, 0.9);
      }));
    }
    part(() => { ell(34, 40, 4, 2.6, [0.7, 1.2]); });
    line(32.6, 40, 35.6, 40, pulse > 0.5 ? 0 : 0.4, 1);
    [[18, 0], [34, 5], [50, 10]].forEach(([x, o]) => {
      part(() => {
        for (let i = 0; i < 19; i++) {
          const m = (i + o - f + 96) % 16;
          if (m > 11) continue;
          const px = x + 2.4 * Math.sin((i - f) * TAU / 12), py = 25 - i;
          if (py < 4) continue;
          ell(px, py, 0.3, 0.2, m > 6 ? 0.6 : 1);
        }
      }, 1);
    });
    steam(26, 23, 15, f, 3); steam(42, 23, 17, f, 11);
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foot_warmer_mono;
},
function(){
const chocolate_fountain_mono = (() => {
  // チョコレートファウンテン　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    const steel = (x, w) => (u) => {
      const t = (u - x) / w;
      return t < 0.18 ? 0.6 : t < 0.34 ? 1 : t < 0.72 ? 0.75 : t < 0.86 ? 0.4 : 0.85;
    };
    function fall(y0, y1, w0, w1) {
      part(() => {
        const left = Math.round(34 - w1) - 0.5;
        rect(left + 0.5, y0, Math.round(w1) * 2 + 1, y1 - y0 + 2, (u, v) => {
          const i = Math.floor(u - left), lane = Math.floor(i / 4), in4 = i - lane * 4;
          const end = y1 - (in4 === 0 || in4 === 3 ? 2 : 0) - (lane % 2) + Math.sin(f * TAU / 16 + lane * 2);
          if (v > end || Math.abs(u - 34) > w0 + (w1 - w0) * Math.sqrt(Math.max(0, v - y0) / (y1 - y0))) return null;
          const m = (((v - f + lane * 5) % 16) + 16) % 16;
          if (in4 === 1 && m < 5) return 1;
          if (in4 === 2 && m < 3) return 0.6;
          const c = in4 === 0 ? 0 : in4 === 1 ? 0.38 : 0.18;
          return (u - 34) / w1 > 0.55 ? c - 0.15 : c;
        });
      });
    }
    function tray(y, rx) {
      part(() => ell(34, y + 1.5, rx, 3, steel(34 - rx, rx * 2)));
      part(() => ell(34, y, rx, 3, steel(34 - rx, rx * 2)), 1);
      ell(34, y - 0.5, rx - 3, 1.6, 0.12);
      line(34 - rx + 4, y - 1, 34 - rx + 9, y - 1.6, 1, 0.5);
    }
    part(() => poly([[12, 51], [56, 51], [50, 62], [18, 62]], steel(12, 44)));
    part(() => ell(34, 51, 23, 4.5, steel(11, 46)));
    ell(34, 51, 20, 3, 0.1);
    rect(31, 12, 7, 38, steel(31, 7));
    fall(42, 51, 14, 16);
    tray(40, 18);
    fall(30, 38, 9, 11);
    tray(27, 13);
    fall(15, 25, 4.5, 6.5);
    part(() => ell(34, 13, 6, 3.5, [0, 0.4]));
    part(() => ell(34, 8, 2.5, 3, [0.4, 1.15]));
    line(30, 12, 33, 10.6, 1, 1);
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 8, t = ((f + i * 5) % 16) / 16;
      line(x - 1 - t * 3, 51 + (i % 2), x + 1 + t * 3, 51 + (i % 2), t < 0.5 ? 1 : 0.6, 0.5);
    }
    line(28, 57, 40, 57, 0, 1); line(28, 58.2, 40, 58.2, 1, 0.5);
    for (const s of [-1, 1]) {
      const bob = Math.sin(ph * 2 + s);
      const X = (x) => 34 + s * x;
      part(() => line(X(19), 34 + bob, X(29), 10 + bob, 0.9, 1.6));
      part(() => {
        poly([[X(17), 28 + bob], [X(23), 25 + bob], [X(28), 29 + bob], [X(25), 36 + bob], [X(20), 40 + bob], [X(17), 35 + bob]], sph(X(21), 31 + bob, 8, 9, 0.2, 0.9));
        for (const [a, b] of [[20, 30], [24, 31], [22, 34], [19, 33], [25, 34]]) bitDot(X(a), b + bob);
        if (s > 0) {
          poly([[X(16), 34 + bob], [X(20), 33 + bob], [X(25), 35 + bob], [X(21), 40 + bob]], 0);
          line(X(19), 36 + bob, X(21), 36 + bob, 1, 0.5);
        }
      });
      part(() => poly([[X(19), 27 + bob], [X(23), 22 + bob], [X(25), 25 + bob], [X(29), 24 + bob], [X(27), 29 + bob]], (u, v, x, y) => ((x + y) % 3 === 0 ? 0 : 0.45)), 1);
    }
    function bitDot(x, y) { line(x, y, x, y + 0.5, 1, 0.5); }
    if (f % 24 < 8) spark(21, 9, f % 24 < 3 ? 2 : 3);
    if ((f + 12) % 24 < 8) spark(46, 16, 2);
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chocolate_fountain_mono;
},
function(){
const lemon_sour_mono = (() => {
  // レモンサワー　1bit 12fps 48コマ
  // 1bit 描画: 68単位の設計座標を156pxへ。階調は4x4ディザで白黒2色に落とす
  const S = 156, N = 48, K = S / 76, TAU = Math.PI * 2, NN = S * S;
  const LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), lay = new Float32Array(NN);
  const stamp = new Int32Array(NN), list = new Int32Array(NN), cache = [];
  let gen = 0, count = 0, inPart = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const PX = (u) => (u + 4.5) * K;
  const UV = (p) => (p + 0.5) / K - 4.5;
  function plot(x, y, t) {
    if (x < LO || y < LO || x > HI || y > HI) return;
    const i = y * S + x;
    if (inPart) {
      if (stamp[i] !== gen) { stamp[i] = gen; list[count++] = i; }
      lay[i] = t;
    } else main[i] = t;
  }
  function span(y, a, b, tone) {
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < LO) x0 = LO;
    if (x1 > HI) x1 = HI;
    if (typeof tone === "number") for (let x = x0; x <= x1; x++) plot(x, y, tone);
    else {
      const v = UV(y);
      for (let x = x0; x <= x1; x++) {
        const t = tone(UV(x), v, x, y);
        if (t !== null) plot(x, y, t);
      }
    }
  }
  // 左上が明るい斜めの階調
  function diag(x0, y0, x1, y1, lo, hi) {
    return (u, v) => hi - (hi - lo) * clamp((u - x0) / (x1 - x0 || 1) * 0.55 + (v - y0) / (y1 - y0 || 1) * 0.45, 0, 1);
  }
  // 球の陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * clamp((k + 0.3) / 1.15, 0, 1);
    };
  }
  // 縦向き円柱の陰影
  function cylT(x, w, lo, hi) {
    return (u) => {
      const t = (u - x) / w;
      return lo + (hi - lo) * clamp(1 - Math.abs(t - 0.32) * 1.7, 0, 1);
    };
  }
  function ell(cx, cy, rx, ry, tone) {
    const a = rx + 0.4, b = ry + 0.4;
    if (Array.isArray(tone)) tone = sph(cx, cy, a, b, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(cy - b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(cy + b) - 0.5));
    for (let y = y0; y <= y1; y++) {
      const n = (UV(y) - cy) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      span(y, PX(cx - h), PX(cx + h), tone);
    }
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    if (Array.isArray(tone)) tone = diag(a, b, e, f, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(b) - 0.5)), y1 = Math.min(HI, Math.floor(PX(f) - 0.5));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const v = UV(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, PX(xs[i]), PX(xs[i + 1]), tone);
    }
  }
  function rect(x, y, w, h, tone) {
    if (Array.isArray(tone)) tone = diag(x, y, x + w, y + h, tone[0], tone[1]);
    const y0 = Math.max(LO, Math.ceil(PX(y - 0.5) - 0.5)), y1 = Math.min(HI, Math.floor(PX(y + h - 0.5) - 0.5));
    for (let j = y0; j <= y1; j++) span(j, PX(x - 0.5), PX(x + w - 0.5), tone);
  }
  // 太さ w の線（w<=0.6 は1px）
  function line(x0, y0, x1, y1, tone, w = 1) {
    if (w <= 0.6) {
      const ax = PX(x0) - 0.5, ay = PX(y0) - 0.5, bx = PX(x1) - 0.5, by = PX(y1) - 0.5;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        plot(x, y, typeof tone === "number" ? tone : tone(UV(x), UV(y), x, y));
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const ox = -dy / len * r, oy = dx / len * r;
    const q = [[x0 + ox, y0 + oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy], [x0 - ox, y0 - oy]];
    const ya = Math.max(LO, Math.ceil(PX(Math.min(y0, y1) - r) - 0.5)), yb = Math.min(HI, Math.floor(PX(Math.max(y0, y1) + r) - 0.5));
    for (let y = ya; y <= yb; y++) {
      const v = UV(y);
      let a = 1e9, b = -1e9;
      for (let i = 0; i < 4; i++) {
        const s = q[i], t = q[(i + 1) % 4];
        if ((s[1] > v) !== (t[1] > v)) {
          const u = s[0] + (t[0] - s[0]) * (v - s[1]) / (t[1] - s[1]);
          a = Math.min(a, u); b = Math.max(b, u);
        }
      }
      for (let e = 0; e < 2; e++) {
        const cx = e ? x1 : x0, d = v - (e ? y1 : y0);
        if (Math.abs(d) <= r) { const h = Math.sqrt(r * r - d * d); a = Math.min(a, cx - h); b = Math.max(b, cx + h); }
      }
      if (b >= a) span(y, PX(a), PX(b), tone);
    }
  }
  function path(p, tone, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], tone, w);
  }
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, ow = 2) {
    gen++; count = 0; inPart = true;
    fn();
    inPart = false;
    const off = ow === 1 ? O1 : O2;
    for (let k = 0; k < count; k++) {
      const i = list[k];
      if (stamp[i - 1] === gen && stamp[i + 1] === gen && stamp[i - S] === gen && stamp[i + S] === gen) continue;
      for (let o = 0; o < off.length; o++) {
        const j = i + off[o];
        if (stamp[j] !== gen) main[j] = 0;
      }
    }
    for (let k = 0; k < count; k++) main[list[k]] = lay[list[k]];
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  // 四芒星のきらめき
  function spark(x, y, r) {
    part(() => {
      const a = r + 0.7, b = 0.65;
      poly([[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], 1);
    });
  }
  // 粒（雪・しぶきなど）
  function bit(x, y, r = 0.7, tone = 1) { part(() => ell(x, y, r - 0.4, r - 0.4, tone)); }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const u = x + 0.5 + amp * Math.sin((i - f + seed) * TAU / 16);
        const r = m > 1 && m < 9 ? 0.4 : 0;
        ell(u, y - i, r, r, m > 6 ? 0.75 : 1);
      }
    }, 1);
  }
  function flush() {
    const out = new Uint32Array(NN);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, t = main[i];
      if (t >= 0) out[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
      else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
        (main[i - 1] > 0 || main[i + 1] > 0 || main[i - S] > 0 || main[i + S] > 0)) out[i] = BLACK;
    }
    return out;
  }

  function scene(f, ph) {
    part(() => path([[45, 22], [57, 23], [60, 29], [60, 42], [56, 49], [45, 51]], 0.75, 6));
    path([[46, 20.5], [57, 21.5], [61, 28]], 1, 1);
    path([[46, 24], [55, 25], [57, 30], [57, 41], [54, 47], [46, 49]], 0, 0.5);
    part(() => {
      rect(9, 14, 40, 45, cylT(9, 40, 0.6, 1.1));
      ell(29, 58, 20, 5, cylT(9, 40, 0.4, 0.8));
    });
    // 中の炭酸(淡い点描)
    rect(13, 21, 32, 35, (u, v) => (u < 17 ? 0.95 : u < 37 ? 0.87 - (v - 21) / 300 : 0.66));
    for (let x = 13; x <= 44; x++) {
      const w = Math.sin(x / 4 + ph * 2) * 0.8;
      line(x, 20 + w, x + 1, 20 + Math.sin((x + 1) / 4 + ph * 2) * 0.8, 0, 0.5);
    }
    function slice(cx, cy, a) {
      part(() => ell(cx, cy, 9, 9, 0.45));
      ell(cx, cy, 7.4, 7.4, 1);
      ell(cx, cy, 6, 6, 0.62);
      for (let k = 0; k < 6; k++) { const t = a + k * TAU / 6; line(cx, cy, cx + 6.4 * Math.cos(t), cy + 6.4 * Math.sin(t), 1, 1); }
      ell(cx, cy, 1.2, 1.2, 1);
    }
    slice(23, 46, ph / 3);
    slice(36, 30, -ph / 3 + 0.5);
    function ice(cx, cy, s, a) {
      const p = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([x, y]) => rot(cx + x, cy + y, cx, cy, a));
      part(() => {
        poly(p, diag(cx - s, cy - s, cx + s, cy + s, 0.45, 1.25));
        path([p[3], p[0], p[1]], 1, 1.2);
        path([p[1], p[2], p[3]], 0.3, 0.5);
      });
    }
    ice(22, 27 + Math.sin(ph), 5.5, 0.25 + 0.3 * Math.sin(ph));
    ice(37, 45 + Math.sin(ph + 2), 5.5, -0.35 + 0.3 * Math.sin(ph + 2));
    for (let i = 0; i < 13; i++) {
      const x = 15 + (i * 11) % 29 + Math.sin(ph * 4 + i);
      const y = 54 - ((i * 7 + f * (i % 2 ? 33 : 66) / 48) % 33);
      if (i % 3 === 0) { ell(x, y, 0.9, 0.9, 0); ell(x, y, 0.2, 0.2, 1); }
      else line(x, y, x, y + 0.5, 0, 0.5);
    }
    line(11, 18, 11, 52, 1, 2);
    line(45.5, 24, 45.5, 52, 0.25, 1);
    part(() => ell(29, 14, 21, 4.5, 0.85));
    ell(29, 14, 17.5, 2.6, 0.2); ell(29, 15, 15, 1.6, 0.9);
    part(() => ell(42, 11, 8, 8, [0.3, 0.75]));
    ell(42, 11, 6, 6, 1); ell(42, 11, 4.8, 4.8, 0.72);
    for (let k = 0; k < 6; k++) { const t = k * TAU / 6 + 0.3; line(42, 11, 42 + 5 * Math.cos(t), 11 + 5 * Math.sin(t), 1, 1); }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 24;
      if (t < 12) { const x = 17 + i * 6, y = 10 - t / 2; part(() => line(x, y, x, y - 0.8, 1, 0.9), 1); }
    }
    if (f % 24 < 10) spark(7, 10, f % 24 < 3 || f % 24 > 6 ? 1 : 3);
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    let c = cache[f];
    if (!c) {
      main.fill(-1);
      scene(f, f * TAU / N);
      c = cache[f] = flush();
    }
    px32.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lemon_sour_mono;
}
]);
