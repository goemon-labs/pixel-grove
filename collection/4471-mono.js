window.pixelBatch("4471-mono",[
function(){
const polo_mallet_mono = (() => {
  // ポロのマレット　1bit 12fps 48コマ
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
    const HIT = 24;
    const keys = [[0, 0.12], [6, 0.1], [18, -0.44], [21, -0.44], [24, -0.1], [29, 0.44], [33, 0.44], [42, 0.12], [48, 0.12]];
    function angle(t) {
      for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
        const [t0, a0] = keys[i - 1], [t1, a1] = keys[i];
        const k = (t - t0) / (t1 - t0);
        return a0 + (a1 - a0) * k * k * (3 - 2 * k);
      }
      return keys[0][1];
    }
    const a = angle(f);
    const vel = angle(Math.min(48, f + 1)) - angle(Math.max(0, f - 1));
    const bend = Math.max(-4, Math.min(4, -vel * 12));
    const O = [33, 8], L = 46;
    const at = (r, off) => [O[0] + Math.sin(a) * r + Math.cos(a) * off, O[1] + Math.cos(a) * r - Math.sin(a) * off];
    // 芝
    part(() => rect(5, 61, 58, 3, (u, v, x, y) => (noise(x, y >> 2) > 0.5 ? 0.6 : 0.2)));
    for (let x = 6; x < 62; x += 3) line(x, 61, x + 1, 59, 0, 0.5);
    let bx = 43, by = 57;
    if (f >= HIT && f < 34) { const t = f - HIT; bx = 43 + t * 2.4; by = 57 - t * 3.2 + t * t * 0.16; }
    else if (f >= 34 && f < 46) { bx = 43 + (46 - f) * 1.4; }
    if (!(f >= HIT + 6 && f < 34)) part(() => ell(bx, by, 4, 4, [0.55, 1.25]));
    const shaft = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; shaft.push(at(L * t, bend * t * t)); }
    part(() => path(shaft, 0.82, 2.2));
    for (let i = 3; i < 10; i += 2) line(shaft[i][0] - 1, shaft[i][1], shaft[i][0] + 1, shaft[i][1], 0, 0.5);
    part(() => path([at(-3, 0), at(10, 0)], 0.25, 4));
    for (let r = -1; r <= 9; r += 3) path([at(r, -1.6), at(r + 1.5, 1.6)], 1, 0.5);
    part(() => path([at(-2, -1), at(1, -5), at(8, -5), at(10, -1)], 0.55, 1.4));
    // 木の槌頭
    part(() => poly([at(L - 5, bend - 10.5), at(L - 5, bend + 10.5), at(L + 5, bend + 10.5), at(L + 5, bend - 10.5)], (u, v, x, y) => (noise(x >> 3, y >> 1) > 0.72 ? 0.2 : 0.55)));
    path([at(L - 3, bend - 9), at(L - 3, bend + 9)], 1, 1);
    for (const s of [-7.6, 7.6]) part(() => path([at(L - 4, bend + s), at(L + 4, bend + s)], 0.95, 1.8), 1);
    if (f >= HIT && f < 34) {
      const t = f - HIT;
      if (t < 4) spark(48, 54, 5 - t);
      for (let i = 0; i < 9; i++) {
        const x = 40 + (i - 4) * t * 0.7, y = 59 - (5 + (i * 3) % 7) * t * 0.5 + t * t * 0.45;
        if (y < 61) bit(x, y, i % 2 ? 1.1 : 0.8, 0.5);
      }
    }
    if (f >= 21 && f < 28) for (let k = 1; k <= 3; k++) { const p = at(L - k * 4, -13 - k); part(() => line(p[0] - 2, p[1], p[0], p[1], 1, 0.5), 1); }
  }

  return function(frame = 0) {
    const f = (((frame + 16) % N) + N) % N;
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
return polo_mallet_mono;
},
function(){
const swim_start_block_lane_mono = (() => {
  // 競泳プール台　1bit 12fps 48コマ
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
    part(() => poly([[8, 19], [60, 19], [61, 26], [7, 26]], (u, v, x, y) => (noise(x, y) > 0.85 ? 0.5 : 0.85)));
    for (let x = 14; x < 58; x += 9) line(x, 20, x - 1, 25.6, 0, 0.5);
    // 水面: 暗い地に白い波紋
    part(() => poly([[7, 27], [61, 27], [65, 62], [3, 62]], (u, v) => {
      const w = Math.sin(u * 0.35 + v * 0.7 - ph * 2) + Math.sin(u * 0.22 - v * 0.55 + ph);
      if (w > 1.7) return 1;
      if (w > 1.2) return 0.65;
      return v < 33 || w < -1.4 ? 0.12 : 0.3;
    }));
    for (const [a, b] of [[[17, 28], [8, 61]], [[50, 28], [59, 61]]]) {
      let n = 0;
      for (let t = 0; t < 1.01; t += 0.105, n++) {
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + Math.sin(ph * 2 + n * 0.9);
        part(() => ell(x, y, 1.8 + t * 1.2, 1.6 + t * 0.8, n % 2 ? [0.7, 1.25] : [0, 0.45]));
      }
    }
    // 飛び込み台
    part(() => poly([[26, 14], [42, 14], [41, 28], [27, 28]], cylT(26, 16, 0.35, 1.15)));
    path([[30, 17], [30, 27]], 1, 0.5); path([[38, 17], [38, 27]], 0, 0.5);
    part(() => poly([[23, 6], [45, 6], [48, 13], [20, 13]], diag(20, 6, 48, 13, 0.65, 1.15)));
    part(() => rect(20, 13, 29, 3, 0.4), 1);
    for (let x = 26; x <= 42; x += 4) line(x, 8, x - 1, 11.6, 0, 0.5);
    part(() => rect(31, 19, 7, 5, 0.15), 1);
    line(33, 20.4, 35, 20.4, 1, 0.5); line(34, 20.4, 34, 22.6, 1, 0.5);
    for (const s of [-1, 1]) part(() => path([[34 + s * 13, 18], [34 + s * 13, 22], [34 + s * 9, 23]], 0.9, 1.8));
    const t = f - 8, cx = 34, cy = 49;
    if (t >= 0 && t < 30) {
      const k = t / 30;
      for (let i = 0; i < 3; i++) {
        const rr = k * 30 - i * 6;
        if (rr > 2 && rr < 23) {
          const q = [];
          for (let j = 0; j <= 36; j++) { const a = j * TAU / 36; q.push([cx + rr * Math.cos(a), cy + rr * 0.34 * Math.sin(a)]); }
          path(q, i ? 0.85 : 1, i ? 0.5 : 1);
        }
      }
      const h = Math.sin(Math.min(1, t / 20) * Math.PI);
      if (h > 0.05) {
        part(() => {
          for (const [dx, m] of [[-8, 0.55], [-4, 0.85], [0, 1.25], [4, 0.9], [8, 0.6]])
            poly([[cx + dx - 3.5, cy + 2], [cx + dx * (1 + k), cy - h * 17 * m], [cx + dx + 3.5, cy + 2]], (u, v) => (v > cy - 3 ? 1 : (u - cx - dx) > 0.6 ? 0.75 : 1));
          ell(cx, cy + 1, 7 + h * 6, 2.5 + h, [0.75, 1.2]);
        });
      }
      for (let i = 0; i < 12; i++) {
        const vx = (i - 5.5) * 0.19, vy = 2 + ((i * 5) % 7) * 0.27;
        const u = t * 0.75, x = cx + vx * u * 1.7, y = cy - 4 - vy * u * 1.5 + u * u * 0.22;
        if (y < 56 && y > 14 && x > 8 && x < 58) bit(x, y, 1.1);
      }
    }
    if ((f + 4) % 24 < 8) spark(55, 10, 2);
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
return swim_start_block_lane_mono;
},
function(){
const pole_vault_mono = (() => {
  // 棒高跳び　1bit 12fps 48コマ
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
    part(() => rect(4, 64, 62, 3, (u, v, x, y) => (noise(x, y) > 0.6 ? 0.75 : 0.4)));
    // 厚いマット
    part(() => poly([[30, 50], [60, 48], [66, 53], [36, 56]], 0.6));
    part(() => poly([[30, 51], [36, 56], [36, 66], [30, 61]], 0.12));
    part(() => rect(36, 55, 30, 11, diag(36, 55, 66, 66, 0.18, 0.42)));
    for (const x of [46, 57]) line(x, 56, x, 65, 0, 0.5);
    line(38, 61, 63, 61, 1, 0.5); line(37, 55.4, 64, 55.4, 1, 0.5);
    const shake = f >= 28 && f < 33 ? (f % 2) : 0;
    part(() => { line(47, 9, 47, 50, 0.85, 2.2); rect(44, 49, 7, 3, 0.4); });
    part(() => line(47, 22 + shake, 36, 29 + shake, 1, 2));
    for (let k = 0; k < 4; k++) line(45 - k * 3, 23 + k * 2 + shake, 44 - k * 3, 24 + k * 2 + shake, 0, 1.6);
    part(() => { line(35, 16, 35, 58, 0.7, 2.4); rect(32, 57, 7, 3, 0.4); });
    const keys = [
      [0, 15, 48, 0], [6, 20, 47, 0.15], [13, 27, 38, 1.3], [19, 32, 19, 2.6], [24, 42, 14, 1.6],
      [29, 52, 22, 0.4], [34, 50, 45, -1.2], [36, 50, 49, -1.5], [38, 50, 46, -1.4], [41, 50, 48, -1.3], [48, 15, 48, 0]
    ];
    let x = 15, y = 48, a = 0;
    for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
      const p = keys[i - 1], q = keys[i], k = (f - p[0]) / (q[0] - p[0]);
      x = p[1] + (q[1] - p[1]) * k; y = p[2] + (q[2] - p[2]) * k; a = p[3] + (q[3] - p[3]) * k;
      break;
    }
    const B = (dx, dy) => rot(x + dx, y + dy, x, y, a);
    const run = f < 8 ? Math.sin(f * Math.PI / 2) * 4 : 0;
    let pole;
    if (f < 8) pole = [[x - 7, y + 4], [x + 6, y - 1], [x + 22, y - 6 + f]];
    else if (f < 22) {
      const hand = B(3, -8), k = Math.sin((f - 8) / 14 * Math.PI);
      pole = [[31, 62], [(31 + hand[0]) / 2 - 12 * k, (62 + hand[1]) / 2 - 2], hand];
    } else if (f < 40) {
      const k = Math.min(1, (f - 22) / 12);
      pole = [[31, 62], [31 - 10 * k, 46], [31 - 22 * k, 30 + 31 * k]];
    } else {
      const k = (f - 40) / 8;
      pole = [[31 + (4 - 31) * k, 62 - 6 * k], [9 + 8 * k, 46 + 5 * k], [9 + 24 * k, 61 - 15 * k]];
    }
    const curve = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      curve.push([u * u * pole[0][0] + 2 * u * t * pole[1][0] + t * t * pole[2][0], u * u * pole[0][1] + 2 * u * t * pole[1][1] + t * t * pole[2][1]]);
    }
    part(() => path(curve, 0.92, 1.6));
    line(curve[4][0], curve[4][1], curve[6][0], curve[6][1], 0.2, 1.6);
    const SKIN = 0.9;
    part(() => path([B(-1, 4), B(-3 - run * 0.5, 9), B(-4 - run, 14)], 0.7, 2.8));
    part(() => path([B(1, 4), B(3 + run * 0.5, 9), B(1 + run, 14)], SKIN, 2.8));
    for (const q of [B(-4 - run, 14), B(1 + run, 14)]) part(() => ell(q[0], q[1], 2, 1.8, 1));
    part(() => poly([B(-3.5, -5), B(3.5, -5), B(3, 3), B(-3, 3)], 0.3));
    path([B(-1, -4), B(-1, 2)], 1, 1);
    part(() => poly([B(-3.5, 2), B(3.5, 2), B(3.5, 6), B(-3.5, 6)], 0.04), 1);
    part(() => { const h = B(0, -10); ell(h[0], h[1], 3.8, 3.8, [0.75, 1.2]); });
    const h = B(0, -12), eye = B(2, -9);
    part(() => ell(h[0], h[1], 3.6, 2, 0.12), 1);
    ell(eye[0], eye[1], 0.4, 0.5, 0);
    part(() => path([B(2, -4), B(6, -5), B(f < 22 ? 4 : 8, f < 22 ? -8 : -1)], SKIN, 2));
    if (f >= 35 && f < 40) { const t = f - 35; for (const s of [-1, 1]) { spark(50 + s * (9 + t * 1.5), 49 - t, 2); bit(50 + s * (13 + t), 52 - t * 2, 1); } }
    if (f >= 23 && f < 31) spark(59, 10, f < 25 || f > 28 ? 2 : 3);
  }

  return function(frame = 0) {
    const f = (((frame + 17) % N) + N) % N;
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
return pole_vault_mono;
},
function(){
const punching_mitts_mono = (() => {
  // パンチングミット　1bit 12fps 48コマ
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
    function pop(t) { return t < 0 || t > 10 ? 0 : t < 3 ? t / 3 : t < 6 ? 1 : (10 - t) / 4; }
    const lk = pop(f % 24 - 2), rk = pop((f + 12) % 24 - 2);
    // 左手=赤(中間調の革) 右手=黒(暗い革)
    function mitt(s, lo, hi, k) {
      const cx = 34 + s * (16 - k * 2), cy = 29 + k * 3 + Math.sin(ph * 2 + s);
      const z = 1 + k * 0.14;
      part(() => poly([[cx - 6, cy + 12], [cx + 6, cy + 12], [cx + s * 3 + 6, 61], [cx + s * 3 - 6, 61]], cylT(cx - 6, 14, 0, 0.3)));
      part(() => {
        rect(cx + s * 3 - 7, 54, 14, 7, cylT(cx + s * 3 - 7, 14, lo, hi));
        line(cx + s * 3 - 6, 56, cx + s * 3 + 5, 56, 1, 0.5);
        line(cx + s * 3 - 6, 58, cx + s * 3 + 5, 58, 1, 0.5);
      });
      part(() => ell(cx - s * 10 * z, cy + 7, 4 * z, 7 * z, [lo, hi]));
      part(() => ell(cx, cy, 13 * z, 16 * z, sph(cx, cy, 13.4 * z, 16.4 * z, lo, hi)));
      for (let i = 1; i < 40; i += 2) {
        const a = i * TAU / 40, u = cx + 10.8 * z * Math.cos(a), v = cy + 13.4 * z * Math.sin(a);
        line(u, v, u - Math.sin(a) * 0.9, v + Math.cos(a) * 0.9, 1, 0.5);
      }
      part(() => ell(cx, cy - 2, 7 * z, 7.5 * z, 1), 1);
      ell(cx, cy - 2, 4.8 * z, 5.2 * z, 0);
      ell(cx, cy - 2, 2.4 * z, 2.7 * z, 1);
      path([[cx - 9, cy - 8], [cx - 6, cy - 12], [cx - 2, cy - 13]], 1, 1.6);
    }
    if (lk >= rk) { mitt(1, 0, 0.3, rk); mitt(-1, 0.25, 0.85, lk); }
    else { mitt(-1, 0.25, 0.85, lk); mitt(1, 0, 0.3, rk); }
    function impact(x, y, t) {
      if (t < 3 || t > 9) return;
      const r = 4 + (t - 3);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.2;
        part(() => line(x + r * Math.cos(a), y + r * Math.sin(a), x + (r + 3.4) * Math.cos(a), y + (r + 3.4) * Math.sin(a), 1, 1.1));
      }
      if (t < 6) spark(x, y, 5);
    }
    impact(23, 14, f % 24);
    impact(45, 14, (f + 12) % 24);
  }

  return function(frame = 0) {
    const f = (((frame + 5) % N) + N) % N;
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
return punching_mitts_mono;
},
function(){
const dosojin_statue_mono = (() => {
  // 道祖神の石像　1bit 12fps 48コマ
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
    // 石肌: 粒の点刻
    const rock = (lo, hi, x0, y0, x1, y1) => {
      const g = diag(x0, y0, x1, y1, lo, hi);
      return (u, v, x, y) => {
        const n = noise(x, y);
        return n < 0.08 ? g(u, v) - 0.4 : n > 0.93 ? g(u, v) + 0.3 : g(u, v);
      };
    };
    const moss = (u, v, x, y) => (noise(x >> 1, y >> 1) > 0.55 ? 0.55 : 0.05);
    part(() => ell(31, 59, 25, 4.5, rock(0.35, 0.8, 6, 54, 56, 64)));
    part(() => poly([[9, 58], [8, 34], [11, 20], [18, 10], [28, 5], [38, 7], [46, 15], [51, 28], [52, 45], [50, 58]], rock(0.2, 0.75, 8, 5, 52, 58)));
    part(() => poly([[13, 54], [13, 30], [17, 19], [25, 13], [37, 13], [44, 21], [47, 32], [47, 54]], rock(0.12, 0.45, 13, 13, 47, 54)));
    function figure(cx, hy, lean) {
      part(() => poly([[cx - 6, hy + 8], [cx + 6, hy + 8], [cx + 8, 54], [cx - 8, 54]], rock(0.7, 1.05, cx - 8, hy + 8, cx + 8, 54)));
      part(() => ell(cx + lean, hy, 7.5, 7.5, [0.7, 1.2]));
      const hx = cx + lean;
      path([[hx - 4, hy], [hx - 2.6, hy - 1], [hx - 1, hy]], 0, 0.8);
      path([[hx + 1, hy], [hx + 2.6, hy - 1], [hx + 4, hy]], 0, 0.8);
      path([[hx - 2, hy + 3], [hx, hy + 4.2], [hx + 2, hy + 3]], 0, 0.5);
      for (const d of [-4, 4]) line(hx + d - 0.6, hy + 2.2, hx + d + 0.6, hy + 2.2, 0.4, 0.5);
      // 赤い前掛け
      part(() => poly([[cx - 6, hy + 7], [cx + 6, hy + 7], [cx + 5, hy + 15], [cx, hy + 18], [cx - 5, hy + 15]], diag(cx - 6, hy + 7, cx + 6, hy + 18, 0.08, 0.4)));
      path([[cx - 4.5, hy + 9], [cx + 4.5, hy + 9]], 1, 0.5);
      path([[cx - 4, 48], [cx, 45], [cx + 4, 48]], 0, 0.8);
    }
    figure(22, 26, 1);
    figure(38, 25, -1);
    path([[29, 38], [31, 36]], 0, 2);
    part(() => ell(23, 18, 5, 2.8, 0.12), 1);
    part(() => ell(37, 17, 3.5, 3, 0.12), 1);
    line(20.5, 17, 23, 16.2, 1, 0.5); line(35.6, 15.8, 37.4, 15.2, 1, 0.5);
    for (const [x, y, rx, ry] of [[24, 7, 8, 3], [34, 8, 6, 2.6], [10, 36, 3, 6], [49, 41, 3, 8], [13, 55, 7, 3], [45, 56, 6, 3], [15, 19, 3, 3]]) part(() => ell(x, y, rx, ry, moss), 1);
    // 風車
    part(() => line(56, 62, 56, 27, 0.55, 1.8));
    const spin = f * TAU / 4 / 12;
    [0.1, 1, 0.45, 0.75].forEach((tone, k) => {
      const a = spin + k * TAU / 4;
      part(() => poly([[56, 26], [56 + 9.5 * Math.cos(a), 26 + 9.5 * Math.sin(a)], [56 + 8 * Math.cos(a + 1.05), 26 + 8 * Math.sin(a + 1.05)]], tone));
      line(56, 26, 56 + 7.5 * Math.cos(a), 26 + 7.5 * Math.sin(a), tone > 0.5 ? 0 : 1, 0.5);
    });
    part(() => ell(56, 26, 1.8, 1.8, [0.4, 1.2]));
    [[7, 0], [11, 1], [29, 2], [34, 3], [51, 4], [61, 5]].forEach(([x, i]) => {
      const w = 2 * Math.sin(ph * 2 + i * 1.3);
      part(() => {
        path([[x, 63], [x - 1, 58], [x - 3 + w, 54]], 0.45, 1.3);
        path([[x, 63], [x + 1, 57], [x + 1 + w, 51 + (i % 2) * 2]], 0.95, 1.3);
        path([[x + 1, 63], [x + 3, 59], [x + 4 + w, 56]], 0.25, 1.3);
      }, 1);
    });
    part(() => ell(30, 61, 3.5, 2.3, 1));
    ell(30, 61, 1.3, 0.9, 0.3);
    if ((f + 6) % 24 < 8) spark(56, 8, 2);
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
return dosojin_statue_mono;
},
function(){
const moving_walkway_mono = (() => {
  // 動く歩道　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  function R(x0, y0, w, h, r, fill, lw, ink) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return false;
      const dx = Math.max(x0 + r - x, x - (x0 + w - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - r), 0);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
  }
  const cyl = (x0, w, base) => (x) => {
    const u = (x - x0) / w;
    return clamp(u < 0.14 ? base : u < 0.3 ? base - 0.45 : u < 0.66 ? base : base + 0.3);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    const at = (u, v) => [6 + 38 * u + 20 * v, 42 - 24 * u + 20 * v];
    shape(6, 18, 64, 62, (x, y) => {
      const u = (20 * (x - 6) - 20 * (y - 42)) / 1240, v = (24 * (x - 6) + 38 * (y - 42)) / 1240;
      return u >= 0 && u <= 1 && v >= 0 && v <= 1;
    }, (x, y) => {
      const u = (20 * (x - 6) - 20 * (y - 42)) / 1240, v = (24 * (x - 6) + 38 * (y - 42)) / 1240;
      if (v < 0.13 || v > 0.87) return v < 0.05 || (v > 0.87 && v < 0.93) ? 0 : 0.3;
      if (v < 0.16 || v > 0.84 || u < 0.015 || u > 0.985) return 1;
      if (u < 0.09 || u > 0.91) return 0.2;
      const p = (((u * 9 - t / 10) % 1) + 1) % 1;
      return p < 0.34 ? 1 : p < 0.56 ? 0 : 0.55;
    });
    P([...at(0, 1), ...at(1, 1), 64, 43, 26, 67], (x, y) => ((x - 26) * -24 + (67 - y) * 38 > 190 ? 0 : 0.3));
    P([...at(0, 0), ...at(0, 1), 26, 67, 6, 47], 0.65);
    for (const v of [0.02, 0.98]) {
      const a = at(0.02, v), b = at(0.98, v);
      for (const u of [0.04, 0.5, 0.96]) {
        const p = at(u, v);
        R(p[0] - 1.4, p[1] - 10, 2.8, 11, 0, cyl(p[0] - 1.4, 2.8, 0.3));
      }
      L(a[0], a[1] - 11, b[0], b[1] - 11, 4.4, 0.95, 2);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = t % 10; k < len - 2; k += 10) {
        const q = k / len;
        const x = a[0] + (b[0] - a[0]) * q, y = a[1] - 11.6 + (b[1] - a[1]) * q;
        line(x, y, x + 2.2, y - 1.4, 2);
      }
    }
    outer();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moving_walkway_mono;
},
function(){
const car_wash_machine_mono = (() => {
  // 自動洗車機　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (n) => { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); };
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function R(x0, y0, w, h, r, fill, lw, ink) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return false;
      const dx = Math.max(x0 + r - x, x - (x0 + w - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - r), 0);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
  }
  const cyl = (x0, w, base) => (x) => {
    const u = (x - x0) / w;
    return clamp(u < 0.14 ? base : u < 0.3 ? base - 0.45 : u < 0.66 ? base : base + 0.3);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    R(7, 59, 58, 7, 2, (x, y) => (y < 61 ? 0.1 : 0.45));
    R(8, 14, 10, 46, 1, cyl(8, 10, 0.65));
    R(54, 14, 10, 46, 1, cyl(54, 10, 0.65));
    R(7, 7, 58, 12, 4, (x, y) => (y < 9 ? 0.15 : y > 16.5 ? 0.9 : 0.6));
    for (let i = 0; i < 5; i++) {
      const on = (Math.floor(t / 5) + i) % 3 === 0;
      E(21 + i * 7.5, 13, 2.2, 2.2, on ? 0 : 0.9);
    }
    const cx = 36 + 3 * Math.sin(TAU * t / 60);
    P([cx - 11, 44, cx - 7, 32, cx + 7, 32, cx + 13, 44], 0.45);
    P([cx - 8, 42, cx - 5, 35, cx - 1, 35, cx - 1, 42], 0);
    P([cx + 2, 42, cx + 2, 35, cx + 6, 35, cx + 9, 42], 0);
    line(cx - 5.6, 40, cx - 3.6, 37, 1, 1);
    R(cx - 17, 42, 35, 12, 5, (x, y) => (y < 45 ? 0.15 : y > 50 ? 0.8 : 0.5));
    R(cx + 13.5, 45, 3.6, 3, 1, 0);
    R(cx - 16.5, 45, 2.4, 3, 0, 0.1);
    line(cx - 2, 46.5, cx + 2, 46.5, 2);
    for (const side of [-1, 1]) {
      const bx = 36 + side * 18 - side * Math.abs(Math.sin(TAU * t / 30)) * 2;
      shape(bx - 7, 21, bx + 7, 55, (x, y) => {
        const w = 4.5 + ((y + Math.floor(t / 2) * 2) % 4 < 2 ? 1.2 : 0);
        return y >= 21 && y <= 55 && Math.abs(x - bx) <= w;
      }, (x, y) => {
        const k = (((y + side * (x - bx) - t * 2) % 10) + 10) % 10;
        const edge = x - bx > 3 ? 0.3 : 0;
        return k < 5 ? 0.75 + edge : edge;
      });
      R(bx - 2.5, 19, 5, 3, 0, 0.2);
    }
    for (const wx of [cx - 9, cx + 10]) {
      E(wx, 55, 5, 5, 1);
      E(wx, 55, 2.4, 2.4, 0, 0);
      dot(wx + Math.cos(t * TAU / 12) * 1.3, 55 + Math.sin(t * TAU / 12) * 1.3, 1);
      line(wx - 3.6, 52.5, wx - 1.8, 51.2, 2, 1);
    }
    outer();
    for (let i = 0; i < 11; i++) {
      const p = ((t + i * 11) % 30) / 30;
      const side = i % 2 ? 1 : -1;
      const x = 36 + side * (8 + rnd(i) * 8 + p * 6);
      const y = 28 + rnd(i + 20) * 24 - Math.sin(p * Math.PI) * 9;
      if (i % 3 === 0) {
        L(x, y, x, y + 2.4, 1.6, 0, 1);
      } else {
        const r = i % 3 === 1 ? 2.3 : 1.5;
        E(x, y, r, r, 0, 1);
        dot(x + 0.7, y + 0.7, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return car_wash_machine_mono;
},
function(){
const glow_spin_top_mono = (() => {
  // 光る電飾コマ　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  const cyl = (x0, w, base) => (x) => {
    const u = (x - x0) / w;
    return clamp(u < 0.14 ? base : u < 0.3 ? base - 0.45 : u < 0.66 ? base : base + 0.3);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    for (let i = -r - 1; i <= r + 1; i++) for (let a = -1; a <= 1; a++) { px(X + i, Y + a, 1); px(X + a, Y + i, 1); }
    for (let i = -r; i <= r; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2);
  }

  function paint(t) {
    const ang = 0.13 * Math.sin(TAU * t / 30), ca = Math.cos(ang), sa = Math.sin(ang);
    const local = (x, y) => [36 + (x - 36) * ca + (y - 63) * sa, 63 - (x - 36) * sa + (y - 63) * ca];
    const tilt = (test, fill, lw, y0 = 6, y1 = 68) => shape(2, y0, 70, y1, (x, y) => { const q = local(x, y); return test(q[0], q[1]); },
      typeof fill === "function" ? (x, y, a, b) => { const q = local(x, y); return fill(q[0], q[1], a, b); } : fill, lw);
    const ell = (cx, cy, rx, ry, fill, lw) => {
      const px = 36 - (cy - 63) * sa, py = 63 + (cy - 63) * ca, ex = rx + 2, ey = ry + rx * 0.14 + 2;
      shape(px - ex, py - ey, px + ex, py + ey, (x, y) => { const q = local(x, y); return inEll(q[0], q[1], cx, cy, rx, ry); },
        typeof fill === "function" ? (x, y, a, b) => { const q = local(x, y); return fill(q[0], q[1], a, b); } : fill, lw);
    };
    tilt((x, y) => y >= 45 && y <= 63.5 && Math.abs(x - 36) <= (63 - y) * 0.55 + 0.8, cyl(27, 18, 0.45), 2, 42, 66);
    ell(36, 43, 27, 13, (x) => (x > 50 ? 0.85 : x < 22 ? 0.2 : 0.55));
    ell(36, 39, 27, 13, (x, y) => {
      const dx = (x - 36) / 27, dy = (y - 39) / 13, r = Math.hypot(dx, dy);
      const ring = r > 0.66 && r < 0.9 ? 0 : r > 0.32 && r < 0.54 ? 1 : -1;
      if (ring < 0) return r > 0.95 ? 0.3 : 0;
      if ((r > 0.66 && r < 0.695) || (r > 0.865 && r < 0.9) || (r > 0.32 && r < 0.355) || (r > 0.505 && r < 0.54)) return 1;
      const a = Math.atan2(dy, dx) / TAU;
      const k = Math.floor(a * 12 + (ring ? -t / 2.5 : t / 2.5) + 120);
      return [1, 0, 0.5, 0, 0.75, 0.2][k % 6];
    });
    ell(36, 36, 8, 4.5, ball(36, 36, 8, 4.5, 0.3));
    tilt((x, y) => y >= 13 && y <= 36 && Math.abs(x - 36) <= 2.4, cyl(33.6, 4.8, 0.35), 2, 10, 39);
    ell(36, 12, 5, 4, ball(36, 12, 5, 4, 0.7));
    outer();
    for (let i = 0; i < 4; i++) {
      const base = t * TAU / 20 + i * TAU / 4;
      for (let k = 0; k < 9; k++) {
        const a = base - k * 0.06;
        if (Math.abs(Math.sin(a)) > 0.35 || k < 3) dot(36 + Math.cos(a) * 31.5, 41 + Math.sin(a) * 19, 1, k < 3 ? 3 : 2);
      }
    }
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 7) % 20;
      if (p < 10) spark([12, 58, 53][i], [22, 19, 63][i], p > 2 && p < 7 ? 5 : 3);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glow_spin_top_mono;
},
function(){
const bouncing_head_clown_mono = (() => {
  // 首ばねピエロ　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function R(x0, y0, w, h, r, fill, lw, ink) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return false;
      const dx = Math.max(x0 + r - x, x - (x0 + w - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - r), 0);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
  }
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    const sw = Math.sin(TAU * t / 30);
    const dx = 8 * sw;
    const cx = 36 + dx, cy = 27 + 1.4 * Math.cos(TAU * t / 15);
    R(17, 55, 39, 10, 2, (x) => (x < 20 ? 0.6 : x < 26 ? 0.4 : x > 48 ? 0.95 : 0.75));
    E(36, 56, 19, 3, 0.2);
    for (const sx of [23, 36, 49]) { line(sx - 1.6, 61.5, sx + 1.6, 61.5, 2); line(sx, 60, sx, 63, 2); }
    for (let i = 0; i < 5; i++) {
      const k = (i + 0.5) / 5;
      const x = 36 + dx * k * k, y = 54 + (cy + 14 - 54) * k;
      shape(x - 9, y - 3, x + 9, y + 3, (a, b) => {
        const o = ((a - x) / 8.4) ** 2 + ((b - y) / 2.6) ** 2;
        return o <= 1.1 && o >= 0.34;
      }, (a, b) => (b > y + 0.6 ? 0.5 : 0), 1);
    }
    for (const d of [-1, 1]) {
      E(cx + d * 12, cy - 1, 5, 5, ball(cx + d * 12, cy - 1, 5, 5, 0.7));
      E(cx + d * 13, cy + 4, 3.5, 3.5, ball(cx + d * 13, cy + 4, 3.5, 3.5, 0.7));
    }
    E(cx, cy, 12, 11, (x, y) => (((x - cx + 2) / 12) ** 2 + ((y - cy + 2) / 11) ** 2 > 1.08 ? 0.2 : 0));
    for (let i = -2; i <= 2; i++) E(cx + i * 4, cy + 11, 3, 2.4, i % 2 ? 0.5 : 0);
    const blink = t % 30 >= 27;
    for (const d of [-1, 1]) {
      line(cx + d * 3, cy - 5.6, cx + d * 7, cy - 5, 1);
      if (blink) line(cx + d * 5 - 1, cy - 0.5, cx + d * 5 + 1, cy - 0.5, 1);
      else { E(cx + d * 5, cy - 2, 1.5, 2, 1, 0); dot(cx + d * 5 - 0.5, cy - 3, 2); }
      E(cx + d * 8, cy + 4, 2, 1.4, 0.4, 0);
    }
    P([cx - 6.5, cy + 3.6, cx - 3, cy + 5.6, cx + 3, cy + 5.6, cx + 6.5, cy + 3.6, cx + 3, cy + 8.2, cx - 3, cy + 8.2], 1, 0);
    line(cx - 2.6, cy + 6, cx + 2.6, cy + 6, 2);
    E(cx, cy + 1.2, 2.8, 2.6, ball(cx, cy + 1.2, 2.8, 2.6, 0.6), 1);
    const tip = cx + 4 * Math.sin(TAU * t / 30 - 1.1);
    P([cx - 11, cy - 9, tip, cy - 18, cx + 11, cy - 9], (x) => (x < cx - 4 ? 0.45 : x > cx + 4 ? 0.85 : 0.65));
    for (const [a, b] of [[-4, -12], [3, -12.6], [0, -15]]) E(cx + a + (tip - cx) * (-b - 9) / 16, cy + b + 0.4, 1.3, 1.2, 0, 0);
    R(cx - 12.5, cy - 10, 25, 3, 1, 0.1);
    E(tip, cy - 18, 3, 3, ball(tip, cy - 18, 3, 3, 0.15));
    outer();
    if (Math.abs(sw) > 0.75) {
      const d = sw > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) L(cx + d * 20, cy - 5 + i * 6, cx + d * 23.5, cy - 5 + i * 6, 1, 1, 0);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bouncing_head_clown_mono;
},
function(){
const windup_marching_soldier_mono = (() => {
  // ぜんまい行進兵　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function R(x0, y0, w, h, r, fill, lw, ink) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return false;
      const dx = Math.max(x0 + r - x, x - (x0 + w - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - r), 0);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
  }
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  const cyl = (x0, w, base) => (x) => {
    const u = (x - x0) / w;
    return clamp(u < 0.14 ? base : u < 0.3 ? base - 0.45 : u < 0.66 ? base : base + 0.3);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    const step = Math.sin(TAU * t / 20);
    const bob = Math.abs(step) > 0.7 ? -1 : 0;
    const kw = Math.abs(Math.cos(TAU * t / 15));
    R(46, 37 + bob, 10, 4, 0, 0.2);
    for (const d of [-1, 1]) {
      const ry = 2 + 4 * kw;
      E(58, 39 + bob + d * ry, 4.5, Math.max(1.6, ry), 0.2);
      if (kw > 0.3) E(58, 39 + bob + d * ry, 1.7, Math.max(1, ry - 2.4), 1, 0);
    }
    for (const [x, v] of [[28, step], [39, -step]]) {
      const lift = Math.max(0, v * 5);
      R(x, 49, 7, 12 - lift, 1, cyl(x, 7, 0.15));
      R(x - 2, 59 - lift, 10, 6, 2, 1);
      line(x - 0.4, 60.6 - lift, x + 2.6, 60.6 - lift, 2);
    }
    P([26, 31 + bob, 46, 31 + bob, 48, 52 + bob, 24, 52 + bob], (x) => (x < 30 ? 0.55 : x > 43 ? 0.95 : 0.75));
    R(27, 45 + bob, 19, 2, 0, 0, 1);
    for (const d of [-1, 1]) E(36 + d * 11, 32 + bob, 4, 2.6, 0.15);
    R(30, 7 + bob, 13, 15, 3, (x) => (x > 32 && x < 34 ? 0.4 : 0.95));
    E(36, 7 + bob, 3, 2.4, ball(36, 7 + bob, 3, 2.4, 0.5));
    line(31.5, 17.6 + bob, 41.5, 17.6 + bob, 2);
    E(36, 14 + bob, 2.4, 2.4, 0, 1);
    R(28, 20 + bob, 17, 12, 4, (x) => (x > 42 ? 0.3 : 0));
    for (const x of [31.6, 39.4]) { E(x, 24.6 + bob, 1.3, 1.8, 1, 0); dot(x - 0.4, 23.8 + bob, 2, 1); }
    for (const x of [30.4, 41.8]) E(x, 28 + bob, 1.5, 1.2, 0.45, 0);
    line(32.6, 28.4 + bob, 36, 29.6 + bob, 1);
    line(36, 29.6 + bob, 39.4, 28.4 + bob, 1);
    R(25, 40 + bob, 23, 12, 2, cyl(25, 23, 0.55));
    E(36, 40 + bob, 11.5, 3, 0);
    line(26, 50.6 + bob, 47, 50.6 + bob, 2);
    for (let x = 26; x < 45; x += 6) { line(x, 43.6 + bob, x + 3, 49 + bob, 2); line(x + 3, 49 + bob, x + 6, 43.6 + bob, 2); }
    for (const [d, v] of [[-1, step], [1, -step]]) {
      const hx = 36 + d * 14, hy = 39 + bob - v * 5;
      L(36 + d * 11, 33 + bob, hx, hy, 5, 0.7);
      E(hx, hy, 2.7, 2.7, 0.05);
      L(hx - d, hy, 36 + d * 4, 38 + bob - Math.max(0, v * 5), 1.8, 0.1, 1);
    }
    outer();
    if (Math.abs(step) < 0.35) for (const d of [-1, 1]) line(36 + d * 4, 36, 36 + d * 6.4, 33.6, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windup_marching_soldier_mono;
}
]);
