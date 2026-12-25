window.pixelBatch("4461-mono",[
function(){
const sahlep_drink_mono = (() => {
  // サーレップ　1bit 12fps 48コマ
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
    const open = (1 - Math.cos(ph + 2.2)) / 2;
    part(() => ell(32, 57, 27, 6, [0.6, 1.15]));
    ell(32, 56, 22, 3.6, 0.55); ell(32, 57, 22, 3, 0.95);
    part(() => path([[48, 40], [56, 40], [57, 46], [52, 51], [45, 52]], 0.3, 4));
    path([[49, 39], [56, 39]], 1, 0.5);
    part(() => poly([[14, 35], [50, 35], [47, 49], [41, 57], [23, 57], [17, 49]], sph(29, 40, 24, 22, 0, 0.55)));
    path([[18, 40], [20, 49], [24, 54]], 1, 1.4);
    path([[16, 41], [48, 41]], 1, 1); path([[21, 52], [43, 52]], 1, 1);
    for (let k = 0; k < 4; k++) {
      const x = 20 + k * 8;
      ell(x, 46, 1.8, 1.8, 1); ell(x, 46, 0.4, 0.4, 0);
      line(x + 4, 46, x + 4.5, 46, 1, 1); line(x + 4, 43.8, x + 4, 44, 0.8, 0.5); line(x + 4, 48, x + 4, 48.2, 0.8, 0.5);
    }
    part(() => ell(32, 35, 19, 6.5, (u) => (u < 20 ? 1 : u > 44 ? 0.35 : 0.65)));
    ell(32, 35, 16.8, 5, 0);
    ell(32, 35.3, 16, 4.4, 1);
    // 肉桂の模様
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6;
      line(32, 35.2, 32 + 11 * Math.cos(a), 35.2 + 3.2 * Math.sin(a), 0.25, 0.5);
    }
    for (let i = 1; i < 26; i += 2) { const a = i * TAU / 26, u = 32 + 13 * Math.cos(a), v = 35.2 + 3.6 * Math.sin(a); line(u, v, u + 0.4, v, 0, 0.5); }
    ell(32, 35.2, 2.2, 1.1, 0);
    steam(24, 30, 8 + Math.round(open * 17), f, 0, 2);
    steam(33, 31, 9 + Math.round(open * 19), f, 7, 3);
    steam(41, 30, 7 + Math.round(open * 15), f, 12, 2);
    // 真鍮の蓋
    const ly = 30 - open * 17, la = -open * 0.42, lx = 32 + open * 5;
    const L = (x, y) => rot(lx + x, ly + y, lx, ly, la);
    part(() => poly([L(-19, 3), L(-17, -1), L(-12, -5), L(-4, -7), L(4, -7), L(12, -5), L(17, -1), L(19, 3), L(12, 5), L(0, 6), L(-12, 5)], sph(lx - 4, ly, 22, 10, 0.12, 0.95)));
    path([L(-16, 1), L(-8, 3), L(0, 4), L(8, 3), L(16, 1)], 0, 0.5);
    path([L(-16, -0.4), L(-8, 1.5), L(0, 2.4), L(8, 1.5), L(16, -0.4)], 1, 0.5);
    path([L(-14, -1), L(-9, -4), L(-3, -5)], 1, 1.6);
    part(() => { const k = L(0, -9); ell(k[0], k[1], 3.5, 3, [0.25, 1.15]); });
    if (open > 0.7) { spark(9, 19, f % 4 < 2 ? 2 : 3); spark(57, 30, 2); }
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
return sahlep_drink_mono;
},
function(){
const aojiru_mono = (() => {
  // 青汁　1bit 12fps 48コマ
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
    const sw = Math.sin(ph) * 0.09;
    // ケールの葉
    const P = (x, y) => rot(x, y, 24, 58, sw - 0.12);
    const pts = [[22, 56], [14, 49], [6, 46], [9, 40], [4, 34], [11, 30], [7, 22], [15, 20], [15, 11], [23, 12], [27, 5], [33, 11], [40, 9], [39, 18], [46, 22], [40, 28], [43, 36], [35, 40], [34, 49], [27, 56]].map(([x, y]) => P(x, y));
    part(() => poly(pts, (u, v, x, y) => {
      const t = 0.6 - (u - 4) / 110 - (v - 5) / 200;
      return noise(x >> 1, y >> 1) > 0.82 ? t + 0.25 : t;
    }));
    for (let i = 1; i < pts.length - 1; i += 2) line(pts[i][0], pts[i][1], P(24, 33)[0], P(24, 33)[1], 0, 0.5);
    for (const [x, y] of [[10, 25], [13, 37], [32, 17], [34, 31], [20, 16]]) { const a = P(x, y), b = P(24, y + 6); line(a[0], a[1], b[0], b[1], 1, 0.5); }
    path([P(25, 60), P(22, 44), P(23, 28), P(27, 12)], 0, 3);
    path([P(25, 60), P(22, 44), P(23, 28), P(27, 12)], 1, 1.4);
    // グラス
    part(() => poly([[24, 18], [52, 18], [50, 58], [48, 62], [28, 62], [26, 58]], cylT(24, 28, 0.65, 1.15)));
    const top = (x) => 27 + 2 * Math.sin(ph * 2) * (x - 38) / 11 + Math.sin(x / 3 + ph * 2) * 0.7;
    rect(27, 23, 23, 34, (u, v, x, y) => {
      const s = top(u);
      if (v < s) return null;
      if (v < s + 1.8) return 0.72;
      const k = (u - 27) / 22;
      const t = k < 0.14 ? 0.3 : k < 0.3 ? 0.45 : k < 0.75 ? 0.18 : 0.07;
      return noise(x, y) < 0.08 ? t + 0.3 : t;
    });
    for (let x = 27; x < 49; x += 1) line(x, top(x), x + 1, top(x + 1), 0, 0.5);
    for (let i = 0; i < 6; i++) { const y = 54 - ((i * 9 + f / 2) % 24); ell(31 + (i * 7) % 16, y, 0.4, 0.4, 1); }
    line(28, 21, 29, 55, 1, 1.6);
    line(48, 22, 47, 40, 1, 0.5);
    part(() => ell(38, 18, 14.5, 3.5, 0.9));
    ell(38, 18, 12, 1.8, 0.3);
    line(29, 60, 48, 60, 1, 1);
    // 粉の小袋
    part(() => {
      poly([[48, 40], [61, 43], [58, 62], [44, 59]], diag(44, 40, 61, 62, 0.7, 1.15));
      line(48, 43, 60, 46, 0, 0.5);
      for (let i = 0; i < 6; i++) line(49 + i * 2, 40.6 + i * 0.45, 49 + i * 2, 42 + i * 0.45, 0.3, 0.5);
    });
    part(() => poly([[47, 53], [50, 48], [56, 48], [55, 54], [51, 56]], 0.35), 1);
    line(48, 55, 55, 49, 1, 0.5);
    if (f % 24 < 12) spark(56, 13, f % 24 < 4 || f % 24 > 8 ? 1 : 3);
    if ((f + 12) % 24 < 8) spark(58, 30, 2);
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
return aojiru_mono;
},
function(){
const hibiscus_tea_mono = (() => {
  // ハイビスカスティー　1bit 12fps 48コマ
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
    part(() => path([[44, 34], [55, 33], [59, 39], [57, 47], [50, 52], [42, 53]], 0.75, 5));
    path([[45, 31], [55, 30.5]], 1, 0.5);
    path([[45, 35], [53, 35], [56, 40], [55, 45], [49, 50], [43, 51]], 0, 0.5);
    part(() => poly([[9, 29], [48, 29], [47, 45], [41, 55], [35, 58], [22, 58], [15, 55], [10, 45]], cylT(9, 39, 0.65, 1.15)));
    // 深い色の茶: 揺らめく濃淡
    rect(12, 34, 34, 22, (u, v) => {
      const hw = v < 44 ? 16.5 : 16.5 - (v - 44) * (v - 44) / 13;
      if (Math.abs(u - 28.5) > hw || v > 54.5) return null;
      const k = (u - 28.5) / 17;
      const w = Math.sin(u / 3.2 + v / 4 - ph * 2) + Math.sin(u / 5 - v / 3 + ph);
      const t = k < -0.62 ? 0.45 : k < 0.4 ? 0.2 : 0.08;
      return w > 1.2 ? t + 0.28 : w < -1.3 ? t - 0.15 : t;
    });
    part(() => ell(28.5, 30, 20, 4.5, 0.9));
    ell(28.5, 30.5, 17, 2.8, 0.18); ell(24, 30, 8, 1.1, 0.6);
    line(13, 37, 15, 50, 1, 1.4);
    function flower(x, y, r, a) {
      for (let k = 0; k < 5; k++) {
        const t = a + k * TAU / 5, cx = x + r * 0.65 * Math.cos(t), cy = y + r * 0.55 * Math.sin(t);
        part(() => ell(cx, cy, r * 0.56, r * 0.5, [0.25, 0.9]), 1);
        line(x, y, cx, cy, 0, 0.5);
      }
      ell(x, y, r * 0.3, r * 0.28, 0);
      line(x, y, x + 2.4, y - 2.4, 1, 0.5);
      ell(x + 2.6, y - 2.6, 0.4, 0.4, 1);
    }
    flower(22, 45 + Math.sin(ph), 5.5, 0.4 + 0.2 * Math.sin(ph));
    flower(35, 49 - Math.sin(ph), 4.5, 1.6);
    part(() => ell(29, 61, 23, 2.4, (u, v, x, y) => (noise(x >> 3, y) > 0.7 ? 0.25 : 0.55)));
    flower(54, 57, 6, -0.5);
    part(() => poly([[46, 62], [50, 57], [53, 61]], 0.4), 1);
    // 蜂蜜の匙
    part(() => line(33, 12, 59, 5, 0.75, 2.6));
    path([[35, 10.8], [58, 4.6]], 1, 0.5);
    part(() => ell(27, 14, 9, 5.5, [0.4, 1.1]));
    ell(27, 13, 7.4, 3.8, 0);
    ell(27, 12.8, 6, 2.7, (u, v, x, y) => (v < 12.4 && u < 26 ? 1 : (x + 2 * y) % 4 === 0 ? 0 : 0.95));
    path([[22.5, 13.8], [25, 14.8], [29, 14.8], [31.5, 13.8]], 0.4, 0.5);
    const t = f % 24;
    const len = t < 16 ? t : 16;
    const drop = (x, y, rx, ry) => { part(() => ell(x, y, rx, ry, [0.35, 1.15])); bit(x - 0.7, y - 0.8, 0.6); };
    if (t < 16) {
      part(() => line(23, 17, 23, 17 + len * 0.55, 0.85, 1.6));
      drop(23, 18 + len * 0.7, 2.2, 2.8);
    } else {
      const k = (t - 16) / 8;
      part(() => line(23, 17, 23, 26 - k * 8, 0.85, 1.6));
      if (t < 20) drop(23, 29 + (t - 16) * 0.6, 2, 2.4);
    }
    if (t >= 19) for (const [x, y] of [[19, 29], [27, 29], [17, 27], [29, 27]]) bit(x, y, 0.8);
    if (f % 24 < 12) spark(52, 20, f % 24 < 4 || f % 24 > 8 ? 1 : 3);
    if ((f + 12) % 24 < 10) spark(9, 13, 2);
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
return hibiscus_tea_mono;
},
function(){
const music_box_ballerina_mono = (() => {
  // オルゴールの踊り子　1bit 12fps 48コマ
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
    const velvet = (lo, hi, x0, y0, x1, y1) => {
      const g = diag(x0, y0, x1, y1, lo, hi);
      return (u, v, x, y) => (noise(x, y) > 0.86 ? g(u, v) + 0.3 : g(u, v));
    };
    part(() => rect(10, 4, 48, 38, velvet(0.05, 0.4, 10, 4, 58, 42)));
    path([[10.5, 40], [10.5, 4.5], [56, 4.5]], 1, 0.5);
    part(() => rect(14, 8, 40, 30, (u, v, x, y) => ((x + y) % 6 < 3 ? 1 : 0.55)));
    // 鏡: 暗めにして踊り子を際立たせる
    part(() => rect(17, 11, 35, 25, diag(17, 11, 52, 36, 0.12, 0.55)));
    line(20, 26, 29, 14, 1, 1.4); line(23, 30, 27, 25, 1, 0.5); line(42, 32, 49, 23, 1, 0.5);
    part(() => poly([[9, 42], [59, 42], [62, 50], [6, 50]], velvet(0.05, 0.3, 6, 42, 62, 50)));
    part(() => {
      rect(6, 50, 57, 13, velvet(0.2, 0.62, 6, 50, 63, 63));
      line(6.5, 50.4, 62, 50.4, 1, 0.5);
    });
    path([[9, 53], [59, 53]], 1, 1); path([[9, 60.4], [59, 60.4]], 1, 0.5);
    part(() => ell(34, 56.6, 4, 3.2, [0.45, 1.15]));
    ell(34, 56, 0.6, 0.6, 0); line(34, 56, 34, 58, 0, 0.5);
    for (const x of [11, 57]) { ell(x, 56.5, 1.6, 1.6, 1); ell(x, 56.5, 0.3, 0.3, 0); }
    part(() => ell(34, 46, 9, 2.6, [0.35, 1]));
    const c = Math.cos(ph * 2), s = Math.sin(ph * 2);
    const X = (x) => 34 + x;
    part(() => { line(X(0), 34, X(0), 45, 0.92, 2.2); ell(X(0), 45, 1.3, 1.7, 0.6); });
    part(() => path([[X(1), 33], [X(8 * c), 37 + s], [X(3 * c), 40]], 0.85, 2.2));
    const a = 10 * Math.abs(c) + 4 * Math.abs(s);
    part(() => path([[X(-2), 24], [X(-a * 0.8), 21], [X(-a * 0.5), 14]], 1, 1.8));
    part(() => path([[X(2), 24], [X(a * 0.8), 21], [X(a * 0.5), 14]], 0.9, 1.8));
    part(() => poly([[X(-2.6), 22], [X(2.6), 22], [X(2), 31], [X(-2), 31]], 1));
    part(() => {
      ell(X(0), 32, 11, 4, (u, v) => (v > 33.5 ? 0.8 : 1));
      for (let k = 0; k < 8; k++) {
        const t = ph * 2 + k * TAU / 8;
        line(X(0), 31, X(10 * Math.cos(t)), 32 + 3 * Math.sin(t), 0.2, 0.5);
      }
    });
    part(() => ell(X(0), 17, 4.6, 4.8, [0.85, 1.2]));
    part(() => {
      ell(X(0), 14.2, 4.8, 2.8, 0.12); ell(X(-2 * s), 11.3, 2.6, 2.4, 0.12);
      if (c < -0.3) ell(X(0), 17, 4.6, 4.8, 0.12);
    }, 1);
    line(X(-2 * s - 1.4), 10.6, X(-2 * s + 0.6), 10, 1, 0.5);
    if (c >= -0.3) {
      const fc = 2 * s;
      if (c > 0.2 || s < 0) ell(X(fc - 2), 18, 0.25, 0.45, 0);
      if (c > 0.2 || s > 0) ell(X(fc + 2), 18, 0.25, 0.45, 0);
      line(X(fc - 0.5), 20.4, X(fc + 0.5), 20.4, 0, 0.5);
    }
    // 音符
    [[8, 0], [59, 16], [8, 32]].forEach(([x, o]) => {
      const t = (f + o) % 48;
      if (t > 40) return;
      const px = x + 2 * Math.sin(t * TAU / 16), py = 40 - t * 0.8;
      part(() => {
        ell(px, py + 4.6, 1.3, 0.9, 1);
        line(px + 1.4, py + 4.4, px + 1.4, py - 0.5, 1, 1);
        path([[px + 1.4, py - 0.3], [px + 3.4, py + 1], [px + 3.2, py + 2.6]], 1, 1);
      });
    });
    if (f % 24 < 8) spark(48, 15, f % 24 < 3 ? 2 : 3);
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
return music_box_ballerina_mono;
},
function(){
const flower_crown_mono = (() => {
  // 花かんむり　1bit 12fps 48コマ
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
    const sway = Math.sin(ph);
    [[22, 0.95, -1, 0], [28, 0.35, -0.4, 2], [44, 0.95, 0.6, 4], [49, 0.6, 1, 1]].forEach(([x, tone, dir, o]) => {
      const pts = [[x, 40]];
      for (let i = 1; i <= 8; i++) pts.push([x + dir * i * 0.8 + Math.sin(i * 0.8 - ph * 2 + o) * i * 0.34, 40 + i * 2.7]);
      part(() => {
        for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], (i + o) % 3 === 0 ? tone * 0.5 : tone, 3.6);
        for (let i = 1; i < pts.length; i++) line(pts[i - 1][0] - 0.9, pts[i - 1][1], pts[i][0] - 0.9, pts[i][1], 1, 0.5);
      });
    });
    const ring = (a, dx = 0, dy = 0) => [34 + 22 * Math.cos(a) + dx, 27 + 14 * Math.sin(a) + dy];
    for (const s of [1, -1]) {
      part(() => {
        const q = [];
        for (let i = 0; i <= 64; i++) {
          const a = i * TAU / 64;
          q.push(ring(a, s * Math.cos(a) * Math.sin(a * 8) * 1.7, s * Math.sin(a * 8) * 1.7));
        }
        path(q, s > 0 ? 0.55 : 0.3, 2.6);
      }, 1);
    }
    for (let i = 0; i < 14; i++) {
      const a = i * TAU / 14 + 0.22, p = ring(a), s = i % 2 ? 1 : -1;
      const w = Math.sin(ph * 2 + i);
      const e = [p[0] + Math.cos(a + s * 0.5) * s * 8, p[1] + Math.sin(a + s * 0.5) * s * 7 + w];
      const m = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2];
      part(() => poly([p, [m[0] - 2.5, m[1] + 1], e, [m[0] + 2.5, m[1] - 1]], diag(m[0] - 4, m[1] - 4, m[0] + 4, m[1] + 4, 0.25, 0.7)));
      line(p[0], p[1], e[0], e[1], 1, 0.5);
    }
    // 花: 0=白詰草 1=小花(灰) 2=青い花(濃)
    function flower(x, y, kind, a) {
      if (kind === 0) {
        part(() => ell(x, y, 5.5, 5, [0.75, 1.2]));
        for (let k = 0; k < 10; k++) { const t = a + k * TAU / 10; line(x + 2 * Math.cos(t), y + 2 * Math.sin(t), x + 4.8 * Math.cos(t), y + 4.4 * Math.sin(t), 0, 0.5); }
        ell(x, y, 1.5, 1.5, 0.45);
      } else {
        part(() => {
          for (let k = 0; k < 5; k++) { const t = a + k * TAU / 5; ell(x + 3.4 * Math.cos(t), y + 3.2 * Math.sin(t), 2.7, 2.5, kind === 1 ? [0.6, 1] : [0.05, 0.45]); }
        });
        for (let k = 0; k < 5; k++) { const t = a + (k + 0.5) * TAU / 5; line(x, y, x + 4 * Math.cos(t), y + 3.8 * Math.sin(t), 0, 0.5); }
        ell(x, y, 2, 2, 0);
        ell(x, y, 1.2, 1.2, 1);
      }
    }
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * TAU / 10, p = ring(a);
      flower(p[0] + Math.sin(ph + i), p[1] + 0.7 * Math.sin(ph * 2 + i * 2), [1, 0, 2][i % 3], i + 0.15 * sway);
    }
    if (f % 24 < 12) spark(34, 27, f % 24 < 4 || f % 24 > 8 ? 1 : 3);
    if ((f + 12) % 24 < 10) spark(59, 8, 2);
    if ((f + 6) % 24 < 10) spark(8, 10, 2);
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
return flower_crown_mono;
},
function(){
const noh_mask_mono = (() => {
  // 能面　1bit 12fps 48コマ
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
    const t = Math.sin(ph);
    const dy = t * 2.2;
    for (const s of [-1, 1]) {
      const w = Math.sin(ph * 2 + s) * 2;
      const cord = (u, v, x, y) => ((x + y) % 5 < 2 ? 0.15 : 0.7);
      part(() => path([[34 + s * 19, 30 + dy * 0.5], [34 + s * 26, 33], [34 + s * 24 + w, 46], [34 + s * 27 + w, 60]], cord, 2.8));
      part(() => path([[34 + s * 26, 33], [34 + s * 29 + w * 0.5, 42], [34 + s * 28 + w, 49]], cord, 2));
      part(() => ell(34 + s * 25, 33, 2.8, 2.8, [0.25, 0.9]));
    }
    const outline = [[21, 7], [28, 4], [40, 4], [47, 7], [53, 16], [55, 28], [53, 40], [48, 51], [41, 60], [34, 63], [27, 60], [20, 51], [15, 40], [13, 28], [15, 16]];
    // 白い面: 縁だけに薄い陰、傾きで陰の位置が移る
    part(() => poly(outline, (u, v) => {
      const d = Math.hypot((u - 31) / 21, (v - 30 + dy * 3) / 32);
      return d < 0.72 ? 1 : 1 - (d - 0.72) * 0.85;
    }));
    path([[53, 26], [52, 40], [47, 51], [41, 59]], 0.45, 1.6);
    if (t > 0.25) {
      for (const x of [25, 43]) ell(x, 27 + dy, 6.5, 1.6, 0.8);
      path([[24, 56], [28, 60], [34, 62], [40, 60], [44, 56]], 0.8, 1);
    } else if (t < -0.25) {
      path([[21, 52], [28, 59], [34, 61], [40, 59], [47, 52]], 0.55, 2);
      for (const x of [21, 47]) ell(x, 40 + dy, 4, 2.4, 0.82);
    }
    // 髪
    part(() => poly([[15, 17], [19, 9], [27, 4], [41, 4], [49, 9], [53, 17], [55, 29], [50, 20], [43, 13], [35, 11 + dy * 0.4], [34, 8], [33, 11 + dy * 0.4], [25, 13], [18, 20], [13, 29]], 0.04));
    path([[34, 4], [34, 10]], 1, 0.5);
    for (const s of [-1, 1]) {
      path([[34 + s * 4, 10 + dy * 0.4], [34 + s * 12, 14], [34 + s * 18, 24], [34 + s * 19, 40 + dy]], 0, 0.5);
      path([[34 + s * 5, 8.5], [34 + s * 13, 11], [34 + s * 18, 17]], 0.6, 0.5);
      // 高い位置のぼかし眉
      ell(34 + s * 9, 19 + dy, 4.5, 1.9, 0.5);
      ell(34 + s * 9, 18.6 + dy, 3.2, 1, 0.05);
      // 切れ長の目
      const ex = 34 + s * 9, ey = 29 + dy;
      path([[ex - 5, ey], [ex - 2, ey - 2], [ex + 2, ey - 2], [ex + 5, ey]], 0, 1.2);
      path([[ex - 4.5, ey + 0.6], [ex - 1, ey + 1.4], [ex + 4.5, ey + 0.2]], 0, 0.5);
      ell(ex, ey - 0.3, 1.1, 1, 0);
      path([[ex - 4, ey - 4], [ex + 3, ey - 4.2]], 0.7, 0.5);
    }
    path([[33.4, 32 + dy], [32, 39 + dy]], 0.45, 0.5);
    path([[31.5, 39.6 + dy], [33, 40.8 + dy], [35, 40.8 + dy], [36.5, 39.6 + dy]], 0, 0.5);
    // 唇
    const corner = -t * 1.8, my = 48 + dy;
    part(() => poly([[26.5, my + corner], [31, my - 2.2], [34, my - 1], [37, my - 2.2], [41.5, my + corner], [37, my + 4], [31, my + 4]], diag(27, my - 2, 41, my + 4, 0.1, 0.4)), 1);
    path([[27, my + corner], [31, my + 1], [34, my + 1], [37, my + 1], [41, my + corner]], 0, 0.8);
    line(32, my + 2.8, 35, my + 2.8, 1, 0.5);
    if (f % 24 < 10) spark(8, 9, f % 24 < 3 || f % 24 > 6 ? 1 : 3);
    if ((f + 12) % 24 < 10) spark(60, 12, 2);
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
return noh_mask_mono;
},
function(){
const mizuhiki_ornament_mono = (() => {
  // 水引の鶴飾り　1bit 12fps 48コマ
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
    const flap = Math.sin(ph);
    function bez(a, b, c) {
      const out = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, u = 1 - t;
        out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
      }
      return out;
    }
    // 紐の種類: 紅=濃い撚り / 白=白無地 / 金=縞
    const RED = (u, v, x, y) => ((x + y) % 4 === 0 ? 0.6 : 0.1);
    const WHT = 1;
    const GLD = (u, v, x, y) => ((x - y + 160) % 4 < 2 ? 1 : 0.35);
    const cord = (p, tone, w = 1.8) => part(() => path(p, tone, w));
    const golds = [];
    for (const s of [-1, 1]) {
      const tones = [RED, WHT, GLD, RED, WHT];
      for (let k = 4; k >= 0; k--) {
        const tip = [34 + s * (28 - k * 3.2), 7 + k * 5.5 - flap * (5 - k * 0.7)];
        const p = bez([34, 34], [34 + s * (8 + k), 14 + k * 6 - flap * 2], tip);
        cord(p, tones[k]);
        if (k === 2) golds.push(p);
      }
    }
    [[26, 48], [34, 50], [42, 48]].forEach(([x, y], i) => cord(bez([34, 36], [x, 40], [x + (i - 1) * 6, y]), i === 1 ? GLD : RED));
    part(() => ell(34, 36, 7, 8, [0.05, 0.6]));
    path(bez([29, 33], [34, 40], [39, 33]), 1, 1); path(bez([29, 37], [34, 44], [39, 37]), GLD, 1);
    cord(bez([33, 32], [42, 24], [35, 13]), WHT, 2);
    cord(bez([36, 32], [45, 23], [37, 13]), RED, 2);
    part(() => ell(35, 11, 4, 3.6, [0.7, 1.2]));
    ell(35, 8.6, 2.6, 1.5, 0.1);
    part(() => poly([[32, 10], [24, 14], [33, 14]], 0.55), 1);
    ell(34, 11, 0.5, 0.5, 0);
    // 白い三方
    part(() => poly([[14, 49], [54, 49], [58, 53], [10, 53]], 1));
    part(() => poly([[17, 54], [51, 54], [49, 63], [19, 63]], cylT(17, 34, 0.6, 1.15)));
    part(() => rect(10, 52, 49, 4, (u, v) => (v > 54 ? 0.62 : 0.92)));
    path([[20, 61], [48, 61]], 0.3, 0.5);
    // 梅結び
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * TAU / 5, x = 34 + 5 * Math.cos(a), y = 55.5 + 4.6 * Math.sin(a);
      part(() => ell(x, y, 2.9, 2.7, RED), 1);
      ell(x, y, 0.8, 0.8, 1);
    }
    part(() => ell(34, 55.5, 2.2, 2.2, [0.4, 1.2]), 1);
    golds.forEach((p) => {
      const i = Math.floor((f % 24) / 24 * 13);
      spark(p[i][0], p[i][1] - 1, 2);
    });
    if ((f + 8) % 24 < 8) spark(49, 49, 2);
    if ((f + 16) % 24 < 8) spark(13, 45, 2);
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
return mizuhiki_ornament_mono;
},
function(){
const bureau_desk_mono = (() => {
  // ライティングビューロー　1bit 12fps 48コマ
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
    const amber = (lo, hi, x0, y0, x1, y1) => {
      const g = diag(x0, y0, x1, y1, lo, hi);
      return (u, v, x, y) => (noise((x + y * 0.2) >> 4, y >> 1) > 0.76 ? g(u, v) - 0.25 : g(u, v));
    };
    const knob = (x, y, r = 1.5) => { part(() => ell(x, y, r - 0.3, r - 0.3, [0.6, 1.3]), 1); };
    const o = f < 6 ? 0 : f < 18 ? (f - 6) / 12 : f < 34 ? 1 : f < 46 ? (46 - f) / 12 : 0;
    const lit = o > 0.7;
    for (const s of [-1, 1]) part(() => poly([[34 + s * 24, 55], [34 + s * 18, 55], [34 + s * 22, 63], [34 + s * 25, 63]], 0.3));
    part(() => poly([[13, 9], [55, 9], [61, 42], [7, 42]], amber(0.25, 0.65, 7, 9, 61, 42)));
    part(() => { rect(11, 6, 47, 5, amber(0.5, 0.95, 11, 6, 58, 11)); line(11.5, 6.4, 56, 6.4, 1, 0.5); });
    part(() => rect(13, 13, 43, 27, lit ? (u, v) => clamp(1.0 - Math.hypot(u - 34.5, v - 22) / 24, 0.12, 0.85) : 0.08), 1);
    part(() => rect(13, 27, 43, 2, 0.9), 1);
    for (const x of [24, 44]) part(() => rect(x, 13, 2, 14, 0.7), 1);
    [[15, 0.35], [18, 0.95], [21, 0.6]].forEach(([x, t], i) => {
      part(() => rect(x, 16 + i, 3, 11 - i, t), 1);
      line(x, 19 + i, x + 2, 19 + i, t > 0.5 ? 0 : 1, 0.5);
    });
    part(() => rect(47, 21, 7, 6, [0.7, 1.15]), 1);
    line(48, 20, 52, 15, 1, 1); line(50.5, 20, 54.5, 16, 0.75, 1);
    for (let k = 0; k < 3; k++) {
      const x = 14 + k * 14;
      part(() => rect(x, 30, 13, 9, amber(0.3, 0.75, x, 30, x + 13, 39)));
      knob(x + 6, 34);
    }
    // 小灯り
    part(() => { rect(33, 23, 3, 4, 0.8); rect(30, 26, 9, 1, 1); });
    part(() => poly([[31, 16], [38, 16], [41, 23], [28, 23]], lit ? diag(28, 16, 41, 23, 0.85, 1.3) : [0.2, 0.6]));
    if (o < 0.6) {
      const k = o / 0.6, top = 13 + k * 26;
      part(() => {
        poly([[16 - k * 3, top], [52 + k * 3, top], [61, 42], [7, 42]], amber(0.35, 0.8, 7, 13, 61, 42));
        if (top < 34) {
          path([[18, top + 3], [50, top + 3], [55, 38], [13, 38], [18, top + 3]], 0, 0.5);
          path([[19, top + 4], [49, top + 4]], 1, 0.5);
          path([[20, 34], [33, top + 8]], 0.95, 1.2);
        }
        line(16 - k * 3, top + 0.4, 52 + k * 3, top + 0.4, 1, 1);
      });
      if (top < 34) knob(34, top + 6, 2);
    } else {
      const k = (o - 0.6) / 0.4, bot = 40 + k * 9;
      part(() => { rect(9, 42, 51, 11, amber(0.15, 0.4, 9, 42, 60, 53)); rect(14, 45, 41, 6, 0.1); });
      part(() => poly([[10, 39], [59, 39], [62, bot], [7, bot]], amber(0.45, 0.85, 7, 39, 62, 49)));
      if (k > 0.5) {
        part(() => poly([[15, 41], [54, 41], [56, bot - 2], [13, bot - 2]], 0.22), 1);
        part(() => {
          poly([[24, 42], [36, 42], [36, bot - 3], [23, bot - 3]], 1);
          line(26, 43.6, 34, 43.6, 0, 0.5); line(26, 45.4, 32, 45.4, 0, 0.5);
        }, 1);
        part(() => line(40, bot - 3, 48, 42, 0.95, 1), 1);
      }
      part(() => rect(7, bot + 1, 56, 2, 0.7), 1);
    }
    if (o < 0.6) {
      part(() => rect(9, 42, 51, 14, amber(0.3, 0.7, 9, 42, 60, 56)));
      part(() => { rect(13, 45, 43, 8, amber(0.5, 0.85, 13, 45, 56, 53)); line(13.5, 45.4, 55, 45.4, 1, 0.5); }, 1);
      knob(23, 49, 2); knob(45, 49, 2);
      ell(34, 49, 0.5, 0.8, 0);
    } else {
      part(() => rect(9, 52, 51, 5, amber(0.3, 0.7, 9, 52, 60, 57)));
      knob(34, 54.3, 1.7);
    }
    if (lit) {
      spark(34, 13, f % 4 < 2 ? 2 : 3);
      for (const [x, y] of [[27, 20], [42, 20], [28, 25], [41, 25]]) bit(x, y, 0.7);
    }
    if (f < 6) spark(61, 4, f < 2 || f > 3 ? 1 : 2);
  }

  return function(frame = 0) {
    const f = (((frame + 20) % N) + N) % N;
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
return bureau_desk_mono;
},
function(){
const goemon_bath_mono = (() => {
  // 五右衛門風呂　1bit 12fps 48コマ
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
    const stone = (cx, cy, rx, ry) => {
      const g = sph(cx, cy, rx + 0.6, ry + 0.6, 0.25, 0.95);
      return (u, v, x, y) => (noise(x, y) < 0.12 ? g(u, v) - 0.35 : g(u, v));
    };
    part(() => poly([[12, 40], [56, 40], [61, 62], [7, 62]], 0.2));
    for (const [x, y, rx, ry] of [[14, 45, 6, 4], [13, 54, 6, 5], [23, 43, 6, 3.5], [34, 42, 7, 3], [45, 43, 6, 3.5], [54, 45, 6, 4], [55, 54, 6, 5], [12, 61, 5, 2.6], [56, 61, 5, 2.6], [21, 57, 4, 5], [47, 57, 4, 5]]) {
      part(() => ell(x, y, rx, ry, stone(x, y, rx, ry)));
    }
    part(() => { ell(34, 55, 10, 9, 0); rect(24, 55, 21, 8, 0); });
    for (let i = 0; i < 5; i++) {
      const x = 27 + i * 3.5, h = 6 + (i === 2 ? 3 : i % 2 ? 1 : 0) + 2.5 * Math.sin(ph * 4 + i * 2.1);
      const w = Math.sin(ph * 3 + i);
      poly([[x - 3, 60], [x + w, 57 - h], [x + 3, 60]], 1);
      poly([[x - 1.8, 60], [x + w * 0.5, 60 - h], [x + 1.8, 60]], 0.55);
      poly([[x - 1, 60], [x, 63.5 - h], [x + 1.2, 60]], 1);
    }
    part(() => line(24, 62, 40, 59, 0.45, 2.8));
    part(() => line(30, 59, 45, 62, 0.3, 2.8));
    for (const x of [24, 45]) { ell(x, 62, 1.4, 1.4, 1); ell(x, 62, 0.3, 0.3, 0); }
    // 鉄の湯桶
    part(() => poly([[10, 20], [58, 20], [55, 34], [49, 41], [19, 41], [13, 34]], cylT(10, 48, 0, 0.45)));
    path([[14, 26], [16, 33], [21, 38]], 1, 1.4);
    path([[12, 27], [56, 27]], 0.75, 1);
    path([[12, 28.4], [56, 28.4]], 0, 0.5);
    for (let x = 17; x <= 51; x += 7) ell(x, 27, 0.6, 0.6, 1);
    part(() => ell(34, 20, 26, 7.5, (u) => (u < 16 ? 0.7 : u > 52 ? 0.15 : 0.38)));
    path([[10, 18], [20, 13.6], [34, 12.6], [46, 13.6]], 1, 0.5);
    part(() => ell(34, 20.5, 22, 5.4, 0.62), 1);
    ell(34, 22, 19, 3.6, 0.8);
    for (let i = 0; i < 4; i++) { const x = 16 + i * 12 + 2 * Math.sin(ph * 2 + i), y = 24 - (i % 3 === 0 ? 2 : 0); line(x, y, x + 3, y, 1, 0.9); }
    // 浮かぶ底板
    const bob = Math.sin(ph * 2);
    part(() => ell(34, 21 + bob, 15, 4.6, 0.25));
    part(() => ell(34, 19.5 + bob, 15, 4.4, (u, v, x, y) => (noise(x >> 3, y) > 0.8 ? 0.55 : 0.92)), 1);
    for (const x of [27, 34, 41]) line(x, 16 + bob, x, 23 + bob, 0, 0.5);
    part(() => rect(25, 18.4 + bob, 19, 1.8, 0.45), 1);
    steam(14, 17, 13, f, 2); steam(25, 15, 11, f, 9, 3); steam(40, 14, 11, f, 14, 3); steam(52, 17, 13, f, 6);
    for (let i = 0; i < 4; i++) { const t = (f + i * 12) % 24; if (t < 10) line(30 + i * 3 + (i % 2), 52 - t, 30 + i * 3 + (i % 2), 51.4 - t, 1, 0.5); }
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
return goemon_bath_mono;
},
function(){
const magazine_rack_mono = (() => {
  // マガジンラック　1bit 12fps 48コマ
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
    const ply = (lo, hi) => (u, v, x, y) => (noise(x >> 3, (y + (x >> 2)) >> 1) > 0.78 ? lo : hi);
    const up = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 34 ? 1 : f < 44 ? (44 - f) / 10 : 0;
    part(() => poly([[5, 19], [11, 16], [36, 53], [32, 58]], ply(0.25, 0.5)));
    part(() => poly([[63, 19], [57, 16], [32, 53], [36, 58]], ply(0.1, 0.35)));
    function mag(x, y, w, h, a, tone, art) {
      const P = (dx, dy) => rot(x + dx, y + dy, x + w / 2, y + h, a);
      const ink = tone > 0.5 ? 0 : 1;
      part(() => poly([P(0, 0), P(w, 0), P(w, h), P(0, h)], tone));
      path([P(1, 1), P(1, h - 1)], ink, 0.5);
      path([P(3, 4), P(w - 3, 4)], ink, 1.8);
      path([P(3, 8), P(w - 5, 8)], ink, 0.5);
      const c = P(w / 2, 16);
      ell(c[0], c[1], 4, 4.5, ink);
      ell(c[0], c[1], 2.4, 2.8, art);
    }
    mag(12, 14, 14, 36, -0.22, 0.2, 0.55);
    mag(22, 10, 15, 40, -0.08, 0.68, 0.35);
    // 新聞筒
    part(() => poly([[46, 10], [55, 13], [44, 46], [36, 43]], diag(36, 10, 55, 46, 0.7, 1.15)));
    for (let i = 0; i < 6; i++) line(46 - i * 1.6, 16 + i * 5, 51 - i * 1.6, 18 + i * 5, 0, 0.5);
    part(() => ell(50.5, 11.5, 5, 2.8, 1));
    ell(50.5, 11.5, 3, 1.5, 0); ell(50.5, 11.5, 1.4, 0.6, 1);
    const lift = up * 9;
    if (up < 1) mag(33, 17 - lift, 16, 35, 0.14 * (1 - up), 0.95, 0.4);
    else {
      const flip = (f - 16) / 18, k = Math.cos(((flip * 2) % 1) * Math.PI);
      part(() => poly([[24, 9], [40, 12], [40, 39], [24, 36]], 1));
      part(() => poly([[56, 9], [40, 12], [40, 39], [56, 36]], 0.92));
      path([[40, 12], [40, 39]], 0, 0.8);
      ell(32, 20, 5, 4, 0.3); rect(43, 17, 10, 6, 0.55);
      for (let i = 0; i < 4; i++) { line(27, 27 + i * 3, 37, 29 + i * 3, 0, 0.5); line(43, 29 + i * 3, 53, 27 + i * 3, 0, 0.5); }
      const ex = 40 + 16 * k, lf = (1 - Math.abs(k)) * 6;
      part(() => poly([[40, 12], [ex, 9 - lf], [ex, 36 - lf], [40, 39]], k > 0 ? 0.7 : 1));
    }
    // 手前のV字の合板
    part(() => path([[6, 34], [10, 41], [18, 50], [27, 56], [34, 58], [41, 56], [50, 50], [58, 41], [62, 34]], ply(0.4, 0.82), 8));
    path([[6, 31], [10, 39], [19, 47], [27, 53], [34, 55], [41, 53], [49, 47], [58, 39], [62, 31]], 1, 1);
    path([[6, 37], [17, 50], [28, 58.6], [40, 58.6], [51, 50], [62, 37]], 0, 0.5);
    part(() => poly([[17, 58], [23, 60], [18, 63], [14, 63]], 0.45));
    part(() => poly([[51, 58], [45, 60], [50, 63], [54, 63]], 0.3));
    if (f >= 16 && f < 34 && f % 6 < 3) { spark(14, 9, 2); spark(60, 24, 2); }
    if (f < 8) spark(61, 9, f < 3 || f > 5 ? 1 : 3);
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
return magazine_rack_mono;
}
]);
