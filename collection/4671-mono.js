window.pixelBatch("4671-mono",[
function(){
const thirst_gauge_mono = (() => {
  // 水分ゲージ 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const R = Math.round, sin = Math.sin, cos = Math.cos;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let K = 2.24, OX = 0, OY = 0;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }
  view(2.24, 34, 34);
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0;
  const near = new Float32Array(S * S);

  // 横一列を塗る。tone は 0(黒)〜1(白) または (X,Y)=>tone（負値は透過）
  function span(Y, a, b, tone) {
    if (Y < 1 || Y > S - 2) return;
    a = Math.max(1, Math.ceil(a)); b = Math.min(S - 2, Math.floor(b));
    if (b < a) return;
    const L = cur, t = L.t, row = Y * S;
    if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
    if (typeof tone === "number") t.fill(tone, row + a, row + b + 1);
    else for (let X = a; X <= b; X++) { const v = tone(X, Y); if (v >= 0) t[row + X] = v; }
  }
  // 楕円（tone が [暗,明] なら球面陰影）
  function ell(cx, cy, rx, ry, tone, rot) {
    const ex = OX + cx * K, ey = OY + cy * K, a = rx * K + 0.2, b = ry * K + 0.2;
    const c = cos(rot || 0), s = sin(rot || 0);
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => {
        const dx = X - ex, dy = Y - ey, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        const l = -0.45 * (u * c - v * s) - 0.55 * (u * s + v * c) + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + d * clamp((l + 0.5) / 1.35, 0, 1);
      };
    }
    const A = c * c / (a * a) + s * s / (b * b), m = Math.max(a, b);
    for (let Y = Math.ceil(ey - m); Y <= ey + m; Y++) {
      const dy = Y - ey, B = 2 * dy * c * s * (1 / (a * a) - 1 / (b * b));
      const C = dy * dy * (s * s / (a * a) + c * c / (b * b)) - 1, D = B * B - 4 * A * C;
      if (D < 0) continue;
      const q = Math.sqrt(D);
      span(Y, ex + (-B - q) / (2 * A), ex + (-B + q) / (2 * A), fn);
    }
  }
  // 多角形（tone が [暗,明] なら左上が明るい）
  function poly(p, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of P) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1.02 - 0.5 * (X - a) / (e - a || 1) - 0.55 * (Y - b) / (f - b || 1), 0, 1);
    }
    for (let Y = Math.ceil(b); Y <= f; Y++) {
      const sy = Y + 0.013, xs = [];
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const u = P[i], v = P[j];
        if ((u[1] > sy) !== (v[1] > sy)) xs.push((v[0] - u[0]) * (sy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, xs[i], xs[i + 1], fn);
    }
  }
  // 角丸の箱（tone が [暗,明] なら円筒陰影）
  function box(x, y, w, h, tone, rad) {
    const x0 = OX + (x - 0.5) * K, y0 = OY + (y - 0.5) * K, W = w * K, H = h * K, q = (rad || 0) * K;
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1 - Math.abs((X - x0) / W - 0.3) * 1.4 - (Y - y0) / H * 0.15, 0, 1);
    }
    for (let Y = Math.ceil(y0); Y < y0 + H; Y++) {
      const dy = Math.max(y0 + q - Y, Y - (y0 + H - 1 - q), 0);
      const inset = q ? q - Math.sqrt(Math.max(0, q * q - dy * dy)) : 0;
      span(Y, x0 + inset, x0 + W - 0.6 - inset, fn);
    }
  }
  const rect = (x, y, w, h, tone) => box(x, y, w, h, tone, 0);
  // 太さが変わる曲線（管・腕・尾）
  let stampId = 0;
  const mark = new Int32Array(S * S);
  function curve(p, r0, r1, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]), n = P.length - 1;
    const shade = Array.isArray(tone), L = cur, id = ++stampId;
    for (let i = 0; i < n; i++) {
      const ax = P[i][0], ay = P[i][1], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay;
      const rr = (r0 + (r1 - r0) * i / n) * K;
      const m = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(1, rr * 0.3)));
      for (let j = 0; j <= m; j++) {
        const t = j / m, x = ax + dx * t, y = ay + dy * t, r = (r0 + (r1 - r0) * (i + t) / n) * K + 0.2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) {
          const w = Math.sqrt(Math.max(0, r * r - (Y - y) * (Y - y)));
          if (!shade) { span(Y, x - w, x + w, tone); continue; }
          if (Y < 1 || Y > S - 2) continue;
          const a = Math.max(1, Math.ceil(x - w)), b = Math.min(S - 2, Math.floor(x + w));
          if (b < a) continue;
          if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
          for (let X = a; X <= b; X++) {
            const k = Y * S + X, ox = (X - x) / r, oy = (Y - y) / r, d = ox * ox + oy * oy;
            if (mark[k] === id && near[k] <= d) continue;
            mark[k] = id; near[k] = d;
            L.t[k] = tone[0] + (tone[1] - tone[0]) * clamp(0.55 - 0.45 * ox - 0.6 * oy, 0, 1);
          }
        }
      }
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, tone) => curve([[x0, y0], [x1, y1]], r0, r1, tone);
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 線（w は実ピクセル幅）
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 2;
    const ax = OX + x0 * K - w / 2, ay = OY + y0 * K - w / 2, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(ax + dx * i / n), y = R(ay + dy * i / n);
      for (let j = 0; j < w; j++) span(y + j, x, x + w - 1, tone);
    }
  }
  function path(p, tone, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w); }
  const discs = [[], [[1, 0], [-1, 0], [0, 1], [0, -1]]];
  for (let r = 2; r <= 4; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    discs[r] = o;
  }
  // まとまりごとに黒い主線を付けて重ねる
  function layer(fn, ow) {
    if (ow === undefined) ow = 2;
    const L = pool[depth] || (pool[depth] = mk()), t = L.t, under = cur;
    for (let y = L.y0; y <= L.y1; y++) t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
    cur = L; depth++; fn(); depth--; cur = under;
    if (L.x1 < 0) return;
    const u = under.t, o = discs[ow];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        if (ow && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) {
          for (let k = 0; k < o.length; k++) {
            const X = x + o[k][0], Y = y + o[k][1];
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && t[Y * S + X] < 0) u[Y * S + X] = 0;
          }
        }
        u[i] = t[i];
      }
    }
    under.x0 = Math.max(1, Math.min(under.x0, L.x0 - ow)); under.y0 = Math.max(1, Math.min(under.y0, L.y0 - ow));
    under.x1 = Math.min(S - 2, Math.max(under.x1, L.x1 + ow)); under.y1 = Math.min(S - 2, Math.max(under.y1, L.y1 + ow));
  }
  function put(X, Y, v) { span(Y, X, X, v); }
  // きらめき（r は実ピクセルの腕の長さ）
  function spark(x, y, r) {
    const X = R(OX + x * K), Y = R(OY + y * K);
    for (let i = -r - 1; i <= r + 1; i++) { put(X + i, Y - 1, 0); put(X + i, Y + 1, 0); put(X - 1, Y + i, 0); put(X + 1, Y + i, 0); put(X + i, Y, 0); put(X, Y + i, 0); }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    put(X - 1, Y - 1, 1); put(X + 1, Y + 1, 1); put(X + 1, Y - 1, 1); put(X - 1, Y + 1, 1);
  }
  // 泡・粒（黒縁つきの丸）
  function bubble(x, y, r) {
    layer(() => ell(x, y, r, r, 1), 2);
    if (r >= 1.4) ell(x + r * 0.2, y + r * 0.2, r * 0.3, r * 0.3, 0.45);
  }
  // 模様：斜線・横縞・点
  const stripes = (a, b, period, width, sx, sy) => (X, Y) => (((X * sx + Y * sy) % period) + period) % period < width ? b : a;
  const dots = (a, b, p) => (X, Y) => (X % p < 2 && (Y + (Math.floor(X / p) % 2) * (p >> 1)) % p < 2) ? b : a;

  view(2.3, 34, 32.5);
  function scene(f, p) {
    const t = f / N;
    const amount = t < 0.7 ? 1 - t / 0.7 * 0.92 : 0.08 + (t - 0.7) / 0.3 * 0.92;
    const draining = t < 0.7;
    const low = amount < 0.3 && draining;
    const blink = low && f % 6 < 3;
    function drop(cx, cy, r, tip, c) {
      ell(cx, cy, r, r, c);
      poly([[cx, tip], [cx + r * 0.87, cy - r * 0.5], [cx, cy], [cx - r * 0.87, cy - r * 0.5]], c);
    }
    layer(() => drop(34, 39, 22, 5, blink ? stripes(1, 0.1, 6, 3, 1, 1) : [0.35, 1]));
    layer(() => drop(34, 39, 17, 12, 0.04), 2);
    const level = 56 - amount * 42;
    const top = lx => level + 1.6 * sin(lx * 0.3 + p * 4);
    const water = (X, Y) => {
      const lx = (X - OX) / K, ly = (Y - OY) / K, d = ly - top(lx);
      if (d < 0) return -1;
      if (d < 1) return 1;
      if (low) return ((X + Y) % 6 < 3) ? 0.9 : 0.15;
      if (d < 3.5) return 0.85;
      return ly > 50 || lx > 44 ? 0.45 : lx > 37 || ly > 43 ? 0.6 : 0.75;
    };
    drop(34, 39, 16, 13.5, water);
    for (let i = 0; i < 7; i++) {
      const u = (f / 24 + hash(i + 8)) % 1;
      const x = 24 + hash(i) * 20, y = 55 - u * (55 - level);
      if (y > level + 4) ell(x, y, 0.9, 0.9, 1);
    }
    for (let i = 0; i < 4; i++) { const y = 24 + i * 9; line(45, y, 50, y, 0, 4); line(45.4, y, 49.6, y, 1, 2); }
    path([[21, 33], [20, 38], [20.3, 42]], 1, 3); line(22, 30, 23.5, 27.5, 1, 2); ell(21, 46, 0.9, 0.9, 1);
    for (const q of [[34, 58], [14, 39], [54, 39]]) { layer(() => ell(q[0], q[1], 2.2, 2.2, [0.35, 1])); }
    if (low && blink) { spark(11, 14, 6); spark(57, 14, 6); }
    else if (!draining) { spark(11, 17 + sin(p * 4), 5); spark(57, 12, 3); }
    else spark(56, 16, 3);
  }

  const cache = [];
  function render(f) {
    base.t.fill(-1);
    base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1;
    scene(f, f / N * TAU);
    const t = base.t, buf = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const v = t[i];
        if (v >= 0) buf[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (t[i - 1] > 0 || t[i + 1] > 0 || t[i - S] > 0 || t[i + S] > 0) buf[i] = BLACK;
      }
    }
    return buf;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    data.set(cache[f] || (cache[f] = render(f)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thirst_gauge_mono;
},
function(){
const blue_ringed_octopus_mono = (() => {
  // ヒョウモンダコ 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const R = Math.round, sin = Math.sin, cos = Math.cos;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let K = 2.24, OX = 0, OY = 0;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }
  view(2.24, 34, 34);
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0;
  const near = new Float32Array(S * S);

  // 横一列を塗る。tone は 0(黒)〜1(白) または (X,Y)=>tone（負値は透過）
  function span(Y, a, b, tone) {
    if (Y < 1 || Y > S - 2) return;
    a = Math.max(1, Math.ceil(a)); b = Math.min(S - 2, Math.floor(b));
    if (b < a) return;
    const L = cur, t = L.t, row = Y * S;
    if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
    if (typeof tone === "number") t.fill(tone, row + a, row + b + 1);
    else for (let X = a; X <= b; X++) { const v = tone(X, Y); if (v >= 0) t[row + X] = v; }
  }
  // 楕円（tone が [暗,明] なら球面陰影）
  function ell(cx, cy, rx, ry, tone, rot) {
    const ex = OX + cx * K, ey = OY + cy * K, a = rx * K + 0.2, b = ry * K + 0.2;
    const c = cos(rot || 0), s = sin(rot || 0);
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => {
        const dx = X - ex, dy = Y - ey, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        const l = -0.45 * (u * c - v * s) - 0.55 * (u * s + v * c) + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + d * clamp((l + 0.5) / 1.35, 0, 1);
      };
    }
    const A = c * c / (a * a) + s * s / (b * b), m = Math.max(a, b);
    for (let Y = Math.ceil(ey - m); Y <= ey + m; Y++) {
      const dy = Y - ey, B = 2 * dy * c * s * (1 / (a * a) - 1 / (b * b));
      const C = dy * dy * (s * s / (a * a) + c * c / (b * b)) - 1, D = B * B - 4 * A * C;
      if (D < 0) continue;
      const q = Math.sqrt(D);
      span(Y, ex + (-B - q) / (2 * A), ex + (-B + q) / (2 * A), fn);
    }
  }
  // 多角形（tone が [暗,明] なら左上が明るい）
  function poly(p, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of P) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1.02 - 0.5 * (X - a) / (e - a || 1) - 0.55 * (Y - b) / (f - b || 1), 0, 1);
    }
    for (let Y = Math.ceil(b); Y <= f; Y++) {
      const sy = Y + 0.013, xs = [];
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const u = P[i], v = P[j];
        if ((u[1] > sy) !== (v[1] > sy)) xs.push((v[0] - u[0]) * (sy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, xs[i], xs[i + 1], fn);
    }
  }
  // 角丸の箱（tone が [暗,明] なら円筒陰影）
  function box(x, y, w, h, tone, rad) {
    const x0 = OX + (x - 0.5) * K, y0 = OY + (y - 0.5) * K, W = w * K, H = h * K, q = (rad || 0) * K;
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1 - Math.abs((X - x0) / W - 0.3) * 1.4 - (Y - y0) / H * 0.15, 0, 1);
    }
    for (let Y = Math.ceil(y0); Y < y0 + H; Y++) {
      const dy = Math.max(y0 + q - Y, Y - (y0 + H - 1 - q), 0);
      const inset = q ? q - Math.sqrt(Math.max(0, q * q - dy * dy)) : 0;
      span(Y, x0 + inset, x0 + W - 0.6 - inset, fn);
    }
  }
  const rect = (x, y, w, h, tone) => box(x, y, w, h, tone, 0);
  // 太さが変わる曲線（管・腕・尾）
  let stampId = 0;
  const mark = new Int32Array(S * S);
  function curve(p, r0, r1, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]), n = P.length - 1;
    const shade = Array.isArray(tone), L = cur, id = ++stampId;
    for (let i = 0; i < n; i++) {
      const ax = P[i][0], ay = P[i][1], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay;
      const rr = (r0 + (r1 - r0) * i / n) * K;
      const m = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(1, rr * 0.3)));
      for (let j = 0; j <= m; j++) {
        const t = j / m, x = ax + dx * t, y = ay + dy * t, r = (r0 + (r1 - r0) * (i + t) / n) * K + 0.2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) {
          const w = Math.sqrt(Math.max(0, r * r - (Y - y) * (Y - y)));
          if (!shade) { span(Y, x - w, x + w, tone); continue; }
          if (Y < 1 || Y > S - 2) continue;
          const a = Math.max(1, Math.ceil(x - w)), b = Math.min(S - 2, Math.floor(x + w));
          if (b < a) continue;
          if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
          for (let X = a; X <= b; X++) {
            const k = Y * S + X, ox = (X - x) / r, oy = (Y - y) / r, d = ox * ox + oy * oy;
            if (mark[k] === id && near[k] <= d) continue;
            mark[k] = id; near[k] = d;
            L.t[k] = tone[0] + (tone[1] - tone[0]) * clamp(0.55 - 0.45 * ox - 0.6 * oy, 0, 1);
          }
        }
      }
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, tone) => curve([[x0, y0], [x1, y1]], r0, r1, tone);
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 線（w は実ピクセル幅）
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 2;
    const ax = OX + x0 * K - w / 2, ay = OY + y0 * K - w / 2, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(ax + dx * i / n), y = R(ay + dy * i / n);
      for (let j = 0; j < w; j++) span(y + j, x, x + w - 1, tone);
    }
  }
  function path(p, tone, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w); }
  const discs = [[], [[1, 0], [-1, 0], [0, 1], [0, -1]]];
  for (let r = 2; r <= 4; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    discs[r] = o;
  }
  // まとまりごとに黒い主線を付けて重ねる
  function layer(fn, ow) {
    if (ow === undefined) ow = 2;
    const L = pool[depth] || (pool[depth] = mk()), t = L.t, under = cur;
    for (let y = L.y0; y <= L.y1; y++) t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
    cur = L; depth++; fn(); depth--; cur = under;
    if (L.x1 < 0) return;
    const u = under.t, o = discs[ow];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        if (ow && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) {
          for (let k = 0; k < o.length; k++) {
            const X = x + o[k][0], Y = y + o[k][1];
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && t[Y * S + X] < 0) u[Y * S + X] = 0;
          }
        }
        u[i] = t[i];
      }
    }
    under.x0 = Math.max(1, Math.min(under.x0, L.x0 - ow)); under.y0 = Math.max(1, Math.min(under.y0, L.y0 - ow));
    under.x1 = Math.min(S - 2, Math.max(under.x1, L.x1 + ow)); under.y1 = Math.min(S - 2, Math.max(under.y1, L.y1 + ow));
  }
  function put(X, Y, v) { span(Y, X, X, v); }
  // きらめき（r は実ピクセルの腕の長さ）
  function spark(x, y, r) {
    const X = R(OX + x * K), Y = R(OY + y * K);
    for (let i = -r - 1; i <= r + 1; i++) { put(X + i, Y - 1, 0); put(X + i, Y + 1, 0); put(X - 1, Y + i, 0); put(X + 1, Y + i, 0); put(X + i, Y, 0); put(X, Y + i, 0); }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    put(X - 1, Y - 1, 1); put(X + 1, Y + 1, 1); put(X + 1, Y - 1, 1); put(X - 1, Y + 1, 1);
  }
  // 泡・粒（黒縁つきの丸）
  function bubble(x, y, r) {
    layer(() => ell(x, y, r, r, 1), 2);
    if (r >= 1.4) ell(x + r * 0.2, y + r * 0.2, r * 0.3, r * 0.3, 0.45);
  }
  // 模様：斜線・横縞・点
  const stripes = (a, b, period, width, sx, sy) => (X, Y) => (((X * sx + Y * sy) % period) + period) % period < width ? b : a;
  const dots = (a, b, p) => (X, Y) => (X % p < 2 && (Y + (Math.floor(X / p) % 2) * (p >> 1)) % p < 2) ? b : a;

  view(2.3, 34, 33.5);
  function ring(x, y, rx, ry, on) {
    layer(() => ell(x, y, rx, ry, 0), 0);
    ell(x, y, rx - 0.7, ry - 0.7, on ? 1 : 0.45);
    ell(x, y, rx - 1.7, ry - 1.7, on ? 0 : 0.7);
  }
  function scene(f, p) {
    const bob = sin(p);
    const lit = Math.floor(f / 4) % 4;
    const skin = [0.45, 0.95];
    const arms = [
      [[25, 36], [13, 38], [9, 29]], [[43, 36], [55, 38], [59, 29]],
      [[26, 40], [15, 47], [7, 46]], [[42, 40], [53, 47], [61, 46]],
      [[29, 42], [22, 54], [11, 56]], [[39, 42], [46, 54], [57, 56]],
      [[32, 42], [33, 51], [23, 58]], [[36, 42], [35, 53], [45, 58]]
    ];
    arms.forEach((a, i) => {
      const w = sin(p * 2 + i * 1.6);
      const mid = [a[1][0] + 1.5 * sin(p * 2 + i * 1.6 + 1.5), a[1][1] + 2 * w];
      const end = [a[2][0] + 1.2 * cos(p * 2 + i * 1.6), a[2][1] - 2.2 * w];
      const way = bez(a[0], mid, end, 10);
      layer(() => curve(way, 4.6, 1.3, skin));
      const q = way[6];
      ring(q[0], q[1], 2.8, 2.8, (i + lit) % 4 === 0);
    });
    layer(() => ell(34, 22 + bob, 17, 16 - bob * 0.5, skin));
    layer(() => ell(34, 36 + bob, 14, 9, [0.55, 1]));
    [[34, 10.5, 4.6, 3.6], [23, 17, 3.8, 4.2], [45, 17, 3.8, 4.2], [34, 20, 3.2, 3], [28, 42.5, 3, 2.5], [41, 42.5, 3, 2.5]].forEach((r, i) => ring(r[0], r[1] + bob, r[2], r[3], (i + lit) % 2 === 1));
    for (const s of [[28, 11], [40, 9], [20, 25], [48, 24], [39, 24], [29, 24], [42, 13]]) line(s[0], s[1] + bob, s[0] + 1, s[1] + bob, 0, 2);
    const blink = f % 48 > 44;
    for (const x of [26, 42]) {
      layer(() => ell(x, 31 + bob, 5.4, 5.4, [0.85, 1]));
      if (blink) line(x - 3, 31 + bob, x + 3, 31 + bob, 0, 2);
      else {
        ell(x + (x < 34 ? 0.6 : -0.6), 32 + bob, 2.8, 3.4, 0);
        ell(x - 0.4, 30.4 + bob, 1.1, 1.1, 1);
      }
    }
    path([[32, 37 + bob], [34, 38.4 + bob], [36, 37 + bob]], 0, 2);
    for (const x of [19.5, 46.5]) for (let j = 0; j < 3; j++) line(x + j, 37 + bob, x + j + 0.5, 36 + bob, 0.05, 1);
    for (let i = 0; i < 3; i++) {
      const u = (f / 48 + i / 3) % 1;
      bubble(8 + i * 2 + (i === 2 ? 48 : 0), 24 - u * 18, 1.2 + (i % 2) * 0.4);
    }
  }

  const cache = [];
  function render(f) {
    base.t.fill(-1);
    base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1;
    scene(f, f / N * TAU);
    const t = base.t, buf = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const v = t[i];
        if (v >= 0) buf[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (t[i - 1] > 0 || t[i + 1] > 0 || t[i - S] > 0 || t[i + S] > 0) buf[i] = BLACK;
      }
    }
    return buf;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    data.set(cache[f] || (cache[f] = render(f)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_ringed_octopus_mono;
},
function(){
const cait_sith_mono = (() => {
  // 妖精猫ケットシー 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const R = Math.round, sin = Math.sin, cos = Math.cos;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let K = 2.24, OX = 0, OY = 0;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }
  view(2.24, 34, 34);
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0;
  const near = new Float32Array(S * S);

  // 横一列を塗る。tone は 0(黒)〜1(白) または (X,Y)=>tone（負値は透過）
  function span(Y, a, b, tone) {
    if (Y < 1 || Y > S - 2) return;
    a = Math.max(1, Math.ceil(a)); b = Math.min(S - 2, Math.floor(b));
    if (b < a) return;
    const L = cur, t = L.t, row = Y * S;
    if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
    if (typeof tone === "number") t.fill(tone, row + a, row + b + 1);
    else for (let X = a; X <= b; X++) { const v = tone(X, Y); if (v >= 0) t[row + X] = v; }
  }
  // 楕円（tone が [暗,明] なら球面陰影）
  function ell(cx, cy, rx, ry, tone, rot) {
    const ex = OX + cx * K, ey = OY + cy * K, a = rx * K + 0.2, b = ry * K + 0.2;
    const c = cos(rot || 0), s = sin(rot || 0);
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => {
        const dx = X - ex, dy = Y - ey, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        const l = -0.45 * (u * c - v * s) - 0.55 * (u * s + v * c) + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + d * clamp((l + 0.5) / 1.35, 0, 1);
      };
    }
    const A = c * c / (a * a) + s * s / (b * b), m = Math.max(a, b);
    for (let Y = Math.ceil(ey - m); Y <= ey + m; Y++) {
      const dy = Y - ey, B = 2 * dy * c * s * (1 / (a * a) - 1 / (b * b));
      const C = dy * dy * (s * s / (a * a) + c * c / (b * b)) - 1, D = B * B - 4 * A * C;
      if (D < 0) continue;
      const q = Math.sqrt(D);
      span(Y, ex + (-B - q) / (2 * A), ex + (-B + q) / (2 * A), fn);
    }
  }
  // 多角形（tone が [暗,明] なら左上が明るい）
  function poly(p, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of P) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1.02 - 0.5 * (X - a) / (e - a || 1) - 0.55 * (Y - b) / (f - b || 1), 0, 1);
    }
    for (let Y = Math.ceil(b); Y <= f; Y++) {
      const sy = Y + 0.013, xs = [];
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const u = P[i], v = P[j];
        if ((u[1] > sy) !== (v[1] > sy)) xs.push((v[0] - u[0]) * (sy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, xs[i], xs[i + 1], fn);
    }
  }
  // 角丸の箱（tone が [暗,明] なら円筒陰影）
  function box(x, y, w, h, tone, rad) {
    const x0 = OX + (x - 0.5) * K, y0 = OY + (y - 0.5) * K, W = w * K, H = h * K, q = (rad || 0) * K;
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1 - Math.abs((X - x0) / W - 0.3) * 1.4 - (Y - y0) / H * 0.15, 0, 1);
    }
    for (let Y = Math.ceil(y0); Y < y0 + H; Y++) {
      const dy = Math.max(y0 + q - Y, Y - (y0 + H - 1 - q), 0);
      const inset = q ? q - Math.sqrt(Math.max(0, q * q - dy * dy)) : 0;
      span(Y, x0 + inset, x0 + W - 0.6 - inset, fn);
    }
  }
  const rect = (x, y, w, h, tone) => box(x, y, w, h, tone, 0);
  // 太さが変わる曲線（管・腕・尾）
  let stampId = 0;
  const mark = new Int32Array(S * S);
  function curve(p, r0, r1, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]), n = P.length - 1;
    const shade = Array.isArray(tone), L = cur, id = ++stampId;
    for (let i = 0; i < n; i++) {
      const ax = P[i][0], ay = P[i][1], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay;
      const rr = (r0 + (r1 - r0) * i / n) * K;
      const m = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(1, rr * 0.3)));
      for (let j = 0; j <= m; j++) {
        const t = j / m, x = ax + dx * t, y = ay + dy * t, r = (r0 + (r1 - r0) * (i + t) / n) * K + 0.2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) {
          const w = Math.sqrt(Math.max(0, r * r - (Y - y) * (Y - y)));
          if (!shade) { span(Y, x - w, x + w, tone); continue; }
          if (Y < 1 || Y > S - 2) continue;
          const a = Math.max(1, Math.ceil(x - w)), b = Math.min(S - 2, Math.floor(x + w));
          if (b < a) continue;
          if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
          for (let X = a; X <= b; X++) {
            const k = Y * S + X, ox = (X - x) / r, oy = (Y - y) / r, d = ox * ox + oy * oy;
            if (mark[k] === id && near[k] <= d) continue;
            mark[k] = id; near[k] = d;
            L.t[k] = tone[0] + (tone[1] - tone[0]) * clamp(0.55 - 0.45 * ox - 0.6 * oy, 0, 1);
          }
        }
      }
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, tone) => curve([[x0, y0], [x1, y1]], r0, r1, tone);
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 線（w は実ピクセル幅）
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 2;
    const ax = OX + x0 * K - w / 2, ay = OY + y0 * K - w / 2, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(ax + dx * i / n), y = R(ay + dy * i / n);
      for (let j = 0; j < w; j++) span(y + j, x, x + w - 1, tone);
    }
  }
  function path(p, tone, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w); }
  const discs = [[], [[1, 0], [-1, 0], [0, 1], [0, -1]]];
  for (let r = 2; r <= 4; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    discs[r] = o;
  }
  // まとまりごとに黒い主線を付けて重ねる
  function layer(fn, ow) {
    if (ow === undefined) ow = 2;
    const L = pool[depth] || (pool[depth] = mk()), t = L.t, under = cur;
    for (let y = L.y0; y <= L.y1; y++) t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
    cur = L; depth++; fn(); depth--; cur = under;
    if (L.x1 < 0) return;
    const u = under.t, o = discs[ow];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        if (ow && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) {
          for (let k = 0; k < o.length; k++) {
            const X = x + o[k][0], Y = y + o[k][1];
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && t[Y * S + X] < 0) u[Y * S + X] = 0;
          }
        }
        u[i] = t[i];
      }
    }
    under.x0 = Math.max(1, Math.min(under.x0, L.x0 - ow)); under.y0 = Math.max(1, Math.min(under.y0, L.y0 - ow));
    under.x1 = Math.min(S - 2, Math.max(under.x1, L.x1 + ow)); under.y1 = Math.min(S - 2, Math.max(under.y1, L.y1 + ow));
  }
  function put(X, Y, v) { span(Y, X, X, v); }
  // きらめき（r は実ピクセルの腕の長さ）
  function spark(x, y, r) {
    const X = R(OX + x * K), Y = R(OY + y * K);
    for (let i = -r - 1; i <= r + 1; i++) { put(X + i, Y - 1, 0); put(X + i, Y + 1, 0); put(X - 1, Y + i, 0); put(X + 1, Y + i, 0); put(X + i, Y, 0); put(X, Y + i, 0); }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    put(X - 1, Y - 1, 1); put(X + 1, Y + 1, 1); put(X + 1, Y - 1, 1); put(X - 1, Y + 1, 1);
  }
  // 泡・粒（黒縁つきの丸）
  function bubble(x, y, r) {
    layer(() => ell(x, y, r, r, 1), 2);
    if (r >= 1.4) ell(x + r * 0.2, y + r * 0.2, r * 0.3, r * 0.3, 0.45);
  }
  // 模様：斜線・横縞・点
  const stripes = (a, b, period, width, sx, sy) => (X, Y) => (((X * sx + Y * sy) % period) + period) % period < width ? b : a;
  const dots = (a, b, p) => (X, Y) => (X % p < 2 && (Y + (Math.floor(X / p) % 2) * (p >> 1)) % p < 2) ? b : a;

  view(2.28, 34, 34.5);
  function scene(f, p) {
    const bow = Math.pow(Math.max(0, sin(p)), 0.7);
    const d = 6 * bow, w = sin(p * 2);
    const fur = [0, 0.36], cape = [0.3, 0.8];
    const tx = 52 + 3 * cos(p), ty = 30 + 4 * sin(p);
    const curl = [];
    for (let i = 0; i <= 12; i++) { const a = i / 12 * 4.4; curl.push([tx + Math.cos(a) * (6 - i * 0.3), ty + Math.sin(a) * (6 - i * 0.3)]); }
    layer(() => curve(bez([40, 52], [58, 56], curl[0], 10).concat(curl.slice(1)), 3.2, 2, fur));
    layer(() => poly([[25, 30 + d], [43, 30 + d], [53 + 2 * w, 55], [46, 53], [40, 58], [30, 56], [23, 58], [13 - w, 54]], cape));
    line(20, 52, 26, 37 + d, 0.1, 2); line(46, 51, 42, 39 + d, 0.05, 2);
    layer(() => { seg(29, 48, 28, 58, 4.4, 3.4, fur); seg(39, 48, 40, 58, 4.4, 3.4, fur); });
    layer(() => { ell(26, 60, 5.4, 3, fur); ell(42, 60, 5.4, 3, fur); });
    for (const x of [23, 26, 42, 45]) line(x, 60.5, x, 62, 1, 1);
    layer(() => curve([[34, 34 + d], [34, 49]], 7.5, 9, fur));
    layer(() => poly([[29, 33 + d], [39, 33 + d], [37, 40 + d / 2], [34, 46], [31, 40 + d / 2]], [0.85, 1]));
    layer(() => curve([[28, 36 + d], [22, 42 + d / 2], [30 - 2 * bow, 43 + d / 3]], 3.4, 2.8, fur));
    layer(() => curve([[40, 36 + d], [48 + 2 * bow, 40], [46 + 5 * bow, 46 - 4 * bow]], 3.4, 2.8, fur));
    const hy = 24 + d;
    layer(() => {
      poly([[21, hy - 1], [20, hy - 17], [32, hy - 9]], 0.15);
      poly([[47, hy - 1], [48, hy - 17], [36, hy - 9]], 0.1);
    });
    poly([[23, hy - 6], [22, hy - 13], [28, hy - 9]], 0.75);
    poly([[45, hy - 6], [46, hy - 13], [40, hy - 9]], 0.7);
    layer(() => { ell(34, hy, 14, 11.5, fur); poly([[22, hy], [18, hy + 6], [25, hy + 8]], 0.12); poly([[46, hy], [50, hy + 6], [43, hy + 8]], 0.08); });
    if (bow > 0.55) {
      path([[25, hy + 1], [27.5, hy + 3], [30, hy + 1]], 1, 2);
      path([[38, hy + 1], [40.5, hy + 3], [43, hy + 1]], 1, 2);
    } else {
      for (const x of [28, 40]) {
        layer(() => ell(x, hy + 1, 3.8, 4, 1));
        ell(x, hy + 1.6, 1.3, 3, 0);
        ell(x - 1.6, hy - 0.4, 0.8, 0.8, 0.3);
      }
    }
    layer(() => ell(34, hy + 7, 5.5, 3, [0.65, 1]));
    ell(34, hy + 5.6, 1.6, 1, 0); line(34, hy + 6, 34, hy + 8, 0, 1); path([[32, hy + 8.4], [34, hy + 8], [36, hy + 8.4]], 0, 1);
    for (const s of [-1, 1]) { line(34 + s * 8, hy + 6, 34 + s * 17, hy + 4, 1, 1); line(34 + s * 8, hy + 8, 34 + s * 16, hy + 9, 1, 1); }
    layer(() => ell(34, hy + 12, 2.4, 2.4, [0.5, 1]));
    layer(() => poly([[27, hy - 9], [27, hy - 18], [31, hy - 14], [34, hy - 19], [37, hy - 14], [41, hy - 18], [41, hy - 9]], [0.65, 1]));
    line(28, hy - 11, 40, hy - 11, 0, 1); ell(34, hy - 13, 1.4, 1.2, 0.15); ell(29.5, hy - 12.5, 0.7, 0.7, 0); ell(38.5, hy - 12.5, 0.7, 0.7, 0);
    if (f % 24 < 10) spark(11, 16, 5); else spark(58, 13, 5);
  }

  const cache = [];
  function render(f) {
    base.t.fill(-1);
    base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1;
    scene(f, f / N * TAU);
    const t = base.t, buf = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const v = t[i];
        if (v >= 0) buf[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (t[i - 1] > 0 || t[i + 1] > 0 || t[i - S] > 0 || t[i + S] > 0) buf[i] = BLACK;
      }
    }
    return buf;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    data.set(cache[f] || (cache[f] = render(f)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cait_sith_mono;
},
function(){
const casquette_cap_mono = (() => {
  // キャスケット帽 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const R = Math.round, sin = Math.sin, cos = Math.cos;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let K = 2.24, OX = 0, OY = 0;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }
  view(2.24, 34, 34);
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0;
  const near = new Float32Array(S * S);

  // 横一列を塗る。tone は 0(黒)〜1(白) または (X,Y)=>tone（負値は透過）
  function span(Y, a, b, tone) {
    if (Y < 1 || Y > S - 2) return;
    a = Math.max(1, Math.ceil(a)); b = Math.min(S - 2, Math.floor(b));
    if (b < a) return;
    const L = cur, t = L.t, row = Y * S;
    if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
    if (typeof tone === "number") t.fill(tone, row + a, row + b + 1);
    else for (let X = a; X <= b; X++) { const v = tone(X, Y); if (v >= 0) t[row + X] = v; }
  }
  // 楕円（tone が [暗,明] なら球面陰影）
  function ell(cx, cy, rx, ry, tone, rot) {
    const ex = OX + cx * K, ey = OY + cy * K, a = rx * K + 0.2, b = ry * K + 0.2;
    const c = cos(rot || 0), s = sin(rot || 0);
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => {
        const dx = X - ex, dy = Y - ey, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        const l = -0.45 * (u * c - v * s) - 0.55 * (u * s + v * c) + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + d * clamp((l + 0.5) / 1.35, 0, 1);
      };
    }
    const A = c * c / (a * a) + s * s / (b * b), m = Math.max(a, b);
    for (let Y = Math.ceil(ey - m); Y <= ey + m; Y++) {
      const dy = Y - ey, B = 2 * dy * c * s * (1 / (a * a) - 1 / (b * b));
      const C = dy * dy * (s * s / (a * a) + c * c / (b * b)) - 1, D = B * B - 4 * A * C;
      if (D < 0) continue;
      const q = Math.sqrt(D);
      span(Y, ex + (-B - q) / (2 * A), ex + (-B + q) / (2 * A), fn);
    }
  }
  // 多角形（tone が [暗,明] なら左上が明るい）
  function poly(p, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of P) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1.02 - 0.5 * (X - a) / (e - a || 1) - 0.55 * (Y - b) / (f - b || 1), 0, 1);
    }
    for (let Y = Math.ceil(b); Y <= f; Y++) {
      const sy = Y + 0.013, xs = [];
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const u = P[i], v = P[j];
        if ((u[1] > sy) !== (v[1] > sy)) xs.push((v[0] - u[0]) * (sy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, xs[i], xs[i + 1], fn);
    }
  }
  // 角丸の箱（tone が [暗,明] なら円筒陰影）
  function box(x, y, w, h, tone, rad) {
    const x0 = OX + (x - 0.5) * K, y0 = OY + (y - 0.5) * K, W = w * K, H = h * K, q = (rad || 0) * K;
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1 - Math.abs((X - x0) / W - 0.3) * 1.4 - (Y - y0) / H * 0.15, 0, 1);
    }
    for (let Y = Math.ceil(y0); Y < y0 + H; Y++) {
      const dy = Math.max(y0 + q - Y, Y - (y0 + H - 1 - q), 0);
      const inset = q ? q - Math.sqrt(Math.max(0, q * q - dy * dy)) : 0;
      span(Y, x0 + inset, x0 + W - 0.6 - inset, fn);
    }
  }
  const rect = (x, y, w, h, tone) => box(x, y, w, h, tone, 0);
  // 太さが変わる曲線（管・腕・尾）
  let stampId = 0;
  const mark = new Int32Array(S * S);
  function curve(p, r0, r1, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]), n = P.length - 1;
    const shade = Array.isArray(tone), L = cur, id = ++stampId;
    for (let i = 0; i < n; i++) {
      const ax = P[i][0], ay = P[i][1], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay;
      const rr = (r0 + (r1 - r0) * i / n) * K;
      const m = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(1, rr * 0.3)));
      for (let j = 0; j <= m; j++) {
        const t = j / m, x = ax + dx * t, y = ay + dy * t, r = (r0 + (r1 - r0) * (i + t) / n) * K + 0.2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) {
          const w = Math.sqrt(Math.max(0, r * r - (Y - y) * (Y - y)));
          if (!shade) { span(Y, x - w, x + w, tone); continue; }
          if (Y < 1 || Y > S - 2) continue;
          const a = Math.max(1, Math.ceil(x - w)), b = Math.min(S - 2, Math.floor(x + w));
          if (b < a) continue;
          if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
          for (let X = a; X <= b; X++) {
            const k = Y * S + X, ox = (X - x) / r, oy = (Y - y) / r, d = ox * ox + oy * oy;
            if (mark[k] === id && near[k] <= d) continue;
            mark[k] = id; near[k] = d;
            L.t[k] = tone[0] + (tone[1] - tone[0]) * clamp(0.55 - 0.45 * ox - 0.6 * oy, 0, 1);
          }
        }
      }
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, tone) => curve([[x0, y0], [x1, y1]], r0, r1, tone);
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 線（w は実ピクセル幅）
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 2;
    const ax = OX + x0 * K - w / 2, ay = OY + y0 * K - w / 2, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(ax + dx * i / n), y = R(ay + dy * i / n);
      for (let j = 0; j < w; j++) span(y + j, x, x + w - 1, tone);
    }
  }
  function path(p, tone, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w); }
  const discs = [[], [[1, 0], [-1, 0], [0, 1], [0, -1]]];
  for (let r = 2; r <= 4; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    discs[r] = o;
  }
  // まとまりごとに黒い主線を付けて重ねる
  function layer(fn, ow) {
    if (ow === undefined) ow = 2;
    const L = pool[depth] || (pool[depth] = mk()), t = L.t, under = cur;
    for (let y = L.y0; y <= L.y1; y++) t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
    cur = L; depth++; fn(); depth--; cur = under;
    if (L.x1 < 0) return;
    const u = under.t, o = discs[ow];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        if (ow && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) {
          for (let k = 0; k < o.length; k++) {
            const X = x + o[k][0], Y = y + o[k][1];
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && t[Y * S + X] < 0) u[Y * S + X] = 0;
          }
        }
        u[i] = t[i];
      }
    }
    under.x0 = Math.max(1, Math.min(under.x0, L.x0 - ow)); under.y0 = Math.max(1, Math.min(under.y0, L.y0 - ow));
    under.x1 = Math.min(S - 2, Math.max(under.x1, L.x1 + ow)); under.y1 = Math.min(S - 2, Math.max(under.y1, L.y1 + ow));
  }
  function put(X, Y, v) { span(Y, X, X, v); }
  // きらめき（r は実ピクセルの腕の長さ）
  function spark(x, y, r) {
    const X = R(OX + x * K), Y = R(OY + y * K);
    for (let i = -r - 1; i <= r + 1; i++) { put(X + i, Y - 1, 0); put(X + i, Y + 1, 0); put(X - 1, Y + i, 0); put(X + 1, Y + i, 0); put(X + i, Y, 0); put(X, Y + i, 0); }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    put(X - 1, Y - 1, 1); put(X + 1, Y + 1, 1); put(X + 1, Y - 1, 1); put(X - 1, Y + 1, 1);
  }
  // 泡・粒（黒縁つきの丸）
  function bubble(x, y, r) {
    layer(() => ell(x, y, r, r, 1), 2);
    if (r >= 1.4) ell(x + r * 0.2, y + r * 0.2, r * 0.3, r * 0.3, 0.45);
  }
  // 模様：斜線・横縞・点
  const stripes = (a, b, period, width, sx, sy) => (X, Y) => (((X * sx + Y * sy) % period) + period) % period < width ? b : a;
  const dots = (a, b, p) => (X, Y) => (X % p < 2 && (Y + (Math.floor(X / p) % 2) * (p >> 1)) % p < 2) ? b : a;

  view(2.3, 34, 34.5);
  function scene(f, p) {
    const u = (f % 24) / 24;
    const air = u < 0.6 ? sin(u / 0.6 * Math.PI) : 0;
    const sq = u < 0.6 ? 0 : sin((u - 0.6) / 0.4 * Math.PI);
    const dy = -8 * air + 2 * sq;
    const cx = 34, cy = 34 + dy + sq * 2, rx = 26 + sq * 2 - air, ry = 18 - sq * 3 + air;
    layer(() => ell(34, 60, 20 - air * 7 + sq * 3, 2.6, 0.5), 1);
    layer(() => ell(34, cy + 14, 23 + sq, 8 - sq, [0.02, 0.4]));
    // 千鳥柄のクラウン
    const tooth = ["##....#.", "###.....", "####....", "#####...", "...#....", "....#...", "#.......", ".#......"];
    const check = (X, Y) => {
      const x = X - R(OX + cx * K), y = Y - R(OY + cy * K);
      const nx = x / K / rx, ny = y / K / ry, edge = nx * nx + ny * ny;
      const lx = ((x % 8) + 8) % 8, ly = ((y % 8) + 8) % 8;
      if (tooth[ly][lx] === "#") return 0.04;
      return clamp(1.1 - edge * 0.35 - (nx + ny) * 0.3, 0.45, 1);
    };
    layer(() => {
      ell(cx, cy, rx, ry, check);
      ell(cx - 14, cy + 4, rx * 0.45, ry * 0.65, check);
      ell(cx + 14, cy + 4, rx * 0.45, ry * 0.65, check);
    });
    const bx = cx, by = cy - ry + 5;
    for (const q of [[-rx + 2, 4], [-rx * 0.72, ry * 0.72], [-rx * 0.3, ry - 1], [rx * 0.3, ry - 1], [rx * 0.72, ry * 0.72], [rx - 2, 4], [-rx * 0.7, -ry * 0.55], [rx * 0.7, -ry * 0.55]]) {
      const way = bez([bx, by], [cx + q[0] * 0.85, by + (cy + q[1] - by) * 0.15], [cx + q[0], cy + q[1]], 12);
      path(way, 1, 4); path(way, 0, 2);
    }
    layer(() => curve(bez([cx - 20, cy + 11], [cx, cy + 20], [cx + 20, cy + 11], 12), 2.4, 2.4, [0.02, 0.35]));
    layer(() => curve(bez([cx - 21, cy + 15], [cx, cy + 27], [cx + 21, cy + 15], 14), 2.6, 2.6, [0.25, 0.8]));
    path(bez([cx - 19, cy + 15], [cx, cy + 24.5], [cx + 19, cy + 15], 14), 1, 1);
    for (const s of [-1, 1]) layer(() => ell(cx + s * 19, cy + 12, 2.2, 2.2, [0.6, 1]));
    layer(() => ell(bx, by - 4 - air, 4, 3, [0.05, 0.6]));
    line(bx - 2.4, by - 5 - air, bx - 0.8, by - 6 - air, 1, 2);
    if (sq > 0.5) for (const s of [-1, 1]) { layer(() => { line(34 + s * 24, 58, 34 + s * 28, 56, 1, 2); line(34 + s * 25, 61, 34 + s * 29, 61, 1, 2); }, 1); }
    if (air > 0.7) spark(57, 12, 5);
  }

  const cache = [];
  function render(f) {
    base.t.fill(-1);
    base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1;
    scene(f, f / N * TAU);
    const t = base.t, buf = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const v = t[i];
        if (v >= 0) buf[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (t[i - 1] > 0 || t[i + 1] > 0 || t[i - S] > 0 || t[i + S] > 0) buf[i] = BLACK;
      }
    }
    return buf;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    data.set(cache[f] || (cache[f] = render(f)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return casquette_cap_mono;
},
function(){
const lurou_fan_mono = (() => {
  // ルーローハン 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const R = Math.round, sin = Math.sin, cos = Math.cos;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let K = 2.24, OX = 0, OY = 0;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }
  view(2.24, 34, 34);
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0;
  const near = new Float32Array(S * S);

  // 横一列を塗る。tone は 0(黒)〜1(白) または (X,Y)=>tone（負値は透過）
  function span(Y, a, b, tone) {
    if (Y < 1 || Y > S - 2) return;
    a = Math.max(1, Math.ceil(a)); b = Math.min(S - 2, Math.floor(b));
    if (b < a) return;
    const L = cur, t = L.t, row = Y * S;
    if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
    if (typeof tone === "number") t.fill(tone, row + a, row + b + 1);
    else for (let X = a; X <= b; X++) { const v = tone(X, Y); if (v >= 0) t[row + X] = v; }
  }
  // 楕円（tone が [暗,明] なら球面陰影）
  function ell(cx, cy, rx, ry, tone, rot) {
    const ex = OX + cx * K, ey = OY + cy * K, a = rx * K + 0.2, b = ry * K + 0.2;
    const c = cos(rot || 0), s = sin(rot || 0);
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => {
        const dx = X - ex, dy = Y - ey, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        const l = -0.45 * (u * c - v * s) - 0.55 * (u * s + v * c) + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + d * clamp((l + 0.5) / 1.35, 0, 1);
      };
    }
    const A = c * c / (a * a) + s * s / (b * b), m = Math.max(a, b);
    for (let Y = Math.ceil(ey - m); Y <= ey + m; Y++) {
      const dy = Y - ey, B = 2 * dy * c * s * (1 / (a * a) - 1 / (b * b));
      const C = dy * dy * (s * s / (a * a) + c * c / (b * b)) - 1, D = B * B - 4 * A * C;
      if (D < 0) continue;
      const q = Math.sqrt(D);
      span(Y, ex + (-B - q) / (2 * A), ex + (-B + q) / (2 * A), fn);
    }
  }
  // 多角形（tone が [暗,明] なら左上が明るい）
  function poly(p, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of P) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1.02 - 0.5 * (X - a) / (e - a || 1) - 0.55 * (Y - b) / (f - b || 1), 0, 1);
    }
    for (let Y = Math.ceil(b); Y <= f; Y++) {
      const sy = Y + 0.013, xs = [];
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const u = P[i], v = P[j];
        if ((u[1] > sy) !== (v[1] > sy)) xs.push((v[0] - u[0]) * (sy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, xs[i], xs[i + 1], fn);
    }
  }
  // 角丸の箱（tone が [暗,明] なら円筒陰影）
  function box(x, y, w, h, tone, rad) {
    const x0 = OX + (x - 0.5) * K, y0 = OY + (y - 0.5) * K, W = w * K, H = h * K, q = (rad || 0) * K;
    let fn = tone;
    if (Array.isArray(tone)) {
      const lo = tone[0], d = tone[1] - tone[0];
      fn = (X, Y) => lo + d * clamp(1 - Math.abs((X - x0) / W - 0.3) * 1.4 - (Y - y0) / H * 0.15, 0, 1);
    }
    for (let Y = Math.ceil(y0); Y < y0 + H; Y++) {
      const dy = Math.max(y0 + q - Y, Y - (y0 + H - 1 - q), 0);
      const inset = q ? q - Math.sqrt(Math.max(0, q * q - dy * dy)) : 0;
      span(Y, x0 + inset, x0 + W - 0.6 - inset, fn);
    }
  }
  const rect = (x, y, w, h, tone) => box(x, y, w, h, tone, 0);
  // 太さが変わる曲線（管・腕・尾）
  let stampId = 0;
  const mark = new Int32Array(S * S);
  function curve(p, r0, r1, tone) {
    const P = p.map(q => [OX + q[0] * K, OY + q[1] * K]), n = P.length - 1;
    const shade = Array.isArray(tone), L = cur, id = ++stampId;
    for (let i = 0; i < n; i++) {
      const ax = P[i][0], ay = P[i][1], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay;
      const rr = (r0 + (r1 - r0) * i / n) * K;
      const m = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(1, rr * 0.3)));
      for (let j = 0; j <= m; j++) {
        const t = j / m, x = ax + dx * t, y = ay + dy * t, r = (r0 + (r1 - r0) * (i + t) / n) * K + 0.2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) {
          const w = Math.sqrt(Math.max(0, r * r - (Y - y) * (Y - y)));
          if (!shade) { span(Y, x - w, x + w, tone); continue; }
          if (Y < 1 || Y > S - 2) continue;
          const a = Math.max(1, Math.ceil(x - w)), b = Math.min(S - 2, Math.floor(x + w));
          if (b < a) continue;
          if (a < L.x0) L.x0 = a; if (b > L.x1) L.x1 = b; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
          for (let X = a; X <= b; X++) {
            const k = Y * S + X, ox = (X - x) / r, oy = (Y - y) / r, d = ox * ox + oy * oy;
            if (mark[k] === id && near[k] <= d) continue;
            mark[k] = id; near[k] = d;
            L.t[k] = tone[0] + (tone[1] - tone[0]) * clamp(0.55 - 0.45 * ox - 0.6 * oy, 0, 1);
          }
        }
      }
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, tone) => curve([[x0, y0], [x1, y1]], r0, r1, tone);
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 線（w は実ピクセル幅）
  function line(x0, y0, x1, y1, tone, w) {
    w = w || 2;
    const ax = OX + x0 * K - w / 2, ay = OY + y0 * K - w / 2, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(ax + dx * i / n), y = R(ay + dy * i / n);
      for (let j = 0; j < w; j++) span(y + j, x, x + w - 1, tone);
    }
  }
  function path(p, tone, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w); }
  const discs = [[], [[1, 0], [-1, 0], [0, 1], [0, -1]]];
  for (let r = 2; r <= 4; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    discs[r] = o;
  }
  // まとまりごとに黒い主線を付けて重ねる
  function layer(fn, ow) {
    if (ow === undefined) ow = 2;
    const L = pool[depth] || (pool[depth] = mk()), t = L.t, under = cur;
    for (let y = L.y0; y <= L.y1; y++) t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
    cur = L; depth++; fn(); depth--; cur = under;
    if (L.x1 < 0) return;
    const u = under.t, o = discs[ow];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        if (ow && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) {
          for (let k = 0; k < o.length; k++) {
            const X = x + o[k][0], Y = y + o[k][1];
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && t[Y * S + X] < 0) u[Y * S + X] = 0;
          }
        }
        u[i] = t[i];
      }
    }
    under.x0 = Math.max(1, Math.min(under.x0, L.x0 - ow)); under.y0 = Math.max(1, Math.min(under.y0, L.y0 - ow));
    under.x1 = Math.min(S - 2, Math.max(under.x1, L.x1 + ow)); under.y1 = Math.min(S - 2, Math.max(under.y1, L.y1 + ow));
  }
  function put(X, Y, v) { span(Y, X, X, v); }
  // きらめき（r は実ピクセルの腕の長さ）
  function spark(x, y, r) {
    const X = R(OX + x * K), Y = R(OY + y * K);
    for (let i = -r - 1; i <= r + 1; i++) { put(X + i, Y - 1, 0); put(X + i, Y + 1, 0); put(X - 1, Y + i, 0); put(X + 1, Y + i, 0); put(X + i, Y, 0); put(X, Y + i, 0); }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    put(X - 1, Y - 1, 1); put(X + 1, Y + 1, 1); put(X + 1, Y - 1, 1); put(X - 1, Y + 1, 1);
  }
  // 泡・粒（黒縁つきの丸）
  function bubble(x, y, r) {
    layer(() => ell(x, y, r, r, 1), 2);
    if (r >= 1.4) ell(x + r * 0.2, y + r * 0.2, r * 0.3, r * 0.3, 0.45);
  }
  // 模様：斜線・横縞・点
  const stripes = (a, b, period, width, sx, sy) => (X, Y) => (((X * sx + Y * sy) % period) + period) % period < width ? b : a;
  const dots = (a, b, p) => (X, Y) => (X % p < 2 && (Y + (Math.floor(X / p) % 2) * (p >> 1)) % p < 2) ? b : a;

  view(2.3, 34, 33.5);
  function scene(f, p) {
    const t = f / N;
    layer(() => box(23, 56, 23, 7, [0.05, 0.55], 2));
    layer(() => ell(34, 36, 29, 10.5, [0.7, 1]));
    ell(34, 36, 26, 8.5, 0.3);
    layer(() => { ell(34, 33, 24, 11, [0.8, 1]); ell(24, 32, 11, 8, [0.8, 1]); ell(44, 31, 12, 9, [0.8, 1]); });
    for (let i = 0; i < 30; i++) { const x = 12 + hash(i) * 44, y = 27 + hash(i + 40) * 13; line(x, y, x + 1.2, y - 0.5, 0.2, 1); }
    // 青菜
    layer(() => { ell(15, 29, 5, 10, [0.02, 0.55], -0.75); ell(21, 24, 4.5, 9, [0.05, 0.6], -0.25); });
    line(19, 34, 12, 25, 1, 1); line(22, 32, 20, 18, 1, 1);
    layer(() => { seg(19, 35, 17, 33, 3, 2.4, [0.6, 1]); seg(23, 34, 22, 30, 2.8, 2, [0.6, 1]); });
    // 刻み豚肉
    const meat = [[28, 26, 4], [35, 23, 4.4], [31, 31, 4.6], [39, 29, 4], [24, 36, 4], [38, 37, 4.4], [31, 39, 4], [45, 39, 3.8], [26, 30, 3.4], [34, 34, 4.2]];
    meat.forEach((m, i) => {
      layer(() => poly([[m[0] - m[2], m[1] - 1], [m[0] - 1, m[1] - m[2]], [m[0] + m[2], m[1] - 2], [m[0] + m[2] - 1, m[1] + m[2] - 1], [m[0] - m[2] + 2, m[1] + m[2]]], [0.06, 0.55]));
      line(m[0] - 1.4, m[1] - m[2] + 2, m[0] + 0.4, m[1] - m[2] + 1.6, 1, 2);
      if (i % 2) line(m[0] - 2, m[1] + 1, m[0] + 1, m[1] + 2, 0.85, 1);
    });
    for (const s of [[20, 40], [42, 42], [27, 43], [49, 37], [35, 43]]) ell(s[0] + 1, s[1] + 0.5, 1.6, 1, 0.1);
    // 煮卵
    layer(() => ell(47, 27, 9.5, 11.5, [0.3, 0.75], 0.45));
    ell(47, 27, 7.4, 9.4, [0.85, 1], 0.45);
    layer(() => ell(46.5, 28, 4.8, 5.8, [0.2, 0.75], 0.45), 1);
    ell(44.6, 25.6, 1.4, 1.2, 1);
    // 碗の手前
    const rim = lx => 36 + 9.5 * Math.sqrt(Math.max(0, 1 - Math.pow((lx - 34) / 29, 2)));
    const front = [];
    for (let x = 5; x <= 63; x += 2) front.push([x, rim(x)]);
    for (let x = 61; x >= 7; x -= 3) front.push([x, 36 + 22 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 29, 2)))]);
    layer(() => poly(front, (X, Y) => {
      const nx = ((X - OX) / K - 34) / 29, ny = ((Y - OY) / K - 36) / 22;
      return clamp(0.82 - Math.abs(nx + 0.35) * 0.6 - ny * 0.35, 0.05, 0.75);
    }));
    path(front.slice(0, 30), 0, 5); path(front.slice(0, 30), 1, 3);
    for (let x = 14; x <= 52; x += 6) path([[x, rim(x) + 3.5], [x + 3, rim(x + 3) + 3.5], [x + 3, rim(x + 3) + 6], [x + 1, rim(x + 1) + 6]], 1, 1);
    path([[12, 49], [15, 52.5], [18, 54.5]], 1, 2);
    // 走る艶
    const gx = t * 40;
    for (const m of meat) {
      if (Math.abs(m[0] - 22 - gx + 8) < 5) spark(m[0] + 1, m[1], 3);
    }
    if (f % 24 < 9) spark(51, 21, 5);
    // 湯気
    for (let i = 0; i < 2; i++) {
      const way = [];
      for (let k = 0; k < 9; k++) {
        const v = (k + (f % 8) / 2) / 11;
        way.push([29 + i * 11 + sin(v * 8 + i * 2) * 2.4, 18 - v * 13]);
      }
      layer(() => { for (let k = 0; k < 8; k++) if ((k + i) % 4 !== 3) line(way[k][0], way[k][1], way[k + 1][0], way[k + 1][1], 1, 2); }, 1);
    }
  }

  const cache = [];
  function render(f) {
    base.t.fill(-1);
    base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1;
    scene(f, f / N * TAU);
    const t = base.t, buf = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const v = t[i];
        if (v >= 0) buf[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (t[i - 1] > 0 || t[i + 1] > 0 || t[i - S] > 0 || t[i + S] > 0) buf[i] = BLACK;
      }
    }
    return buf;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    data.set(cache[f] || (cache[f] = render(f)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lurou_fan_mono;
},
function(){
const bar_counter_mono = (() => {
  // 小さなバーカウンター　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  // 後ろの棚
  rect(10, 5.5, 48, 27, (x, y) => (Math.floor(y * 1.7) % 5 === 0 ? 0.45 : 0.22));
  rect(13, 8.5, 42, 21, (x, y) => 0.06 + 0.1 * (y - 8) / 21, 1);
  const on = Math.floor(f / 48 * 5);
  for (let i = 0; i < 5; i++) {
    const x = 14 + i * 8, h = i % 2 ? 2 : 0, lit = i === on;
    const tone = lit ? (u => (u < x + 4 ? 1 : 0.8)) : [cy(x, 7, 0.1, 0.55), cy(x, 7, 0.45, 0.95), cy(x, 7, 0.2, 0.75), cy(x, 7, 0.6, 1), cy(x, 7, 0.0, 0.4)][i];
    poly([[x + 2.2, 11 + h], [x + 4.8, 11 + h], [x + 4.8, 16 + h], [x + 7, 19 + h], [x + 7, 30], [x, 30], [x, 19 + h], [x + 2.2, 16 + h]], tone, 2);
    rect(x + 2, 9.6 + h, 3, 2, W, 1);
    rect(x + 0.8, 21.5, 5.4, 4.6, lit ? W : 0.9, 1);
    line(x + 2, 23, x + 5, 23, B);
    line(x + 2.5, 24.7, x + 4.5, 24.7, B);
    line(x + 1.2, 18.5 + h, x + 1.2, 20.5 + h, W, 2);
    if (lit) spark(x + 6.5, 12 + h, 3);
  }
  rect(9, 30, 50, 3, (x, y) => (y < 31 ? 1 : 0.55));
  // 腰板
  rect(8, 43, 52, 17, (x, y) => 0.36 + (Math.sin(x * 3.1 + Math.sin(y * 0.4) * 2) > 0.75 ? -0.2 : 0));
  for (let i = 0; i < 4; i++) {
    rect(11 + i * 12, 46.5, 10, 8.5, 0.6 - i * 0.08, 2);
    line(11.6 + i * 12, 47.2, 20.4 + i * 12, 47.2, W);
    line(11.6 + i * 12, 47.2, 11.6 + i * 12, 54.2, W);
  }
  // 磨いた天板
  rect(5, 37.5, 58, 6, (x, y) => (y < 39 ? 0.95 : y < 41.5 ? 0.66 + 0.16 * Math.sin(x * 0.5 + y * 3) : 0.3));
  line(8, 40, 28, 40, W, 2); line(38, 40.8, 52, 40.8, W);
  // 足掛け
  for (const x of [10, 33, 56]) rect(x, 54.5, 2, 5, 0.6, 1);
  rect(6, 56.6, 56, 2.4, (x, y) => (y < 57.6 ? 1 : 0.4), 2);
  // すべるグラス
  const gx = 34 + 19 * Math.sin(a);
  poly([[gx - 4.6, 29], [gx + 4.6, 29], [gx + 3.6, 40], [gx - 3.6, 40]], 0.93, 2);
  rect(gx - 3.3, 33, 6.6, 5.8, cy(gx - 3.3, 6.6, 0.1, 0.6), 0);
  rect(gx - 3.5, 31.8, 7, 1.8, W, 1);
  line(gx - 2, 34, gx - 2, 38, W, 2);
  const v = Math.cos(a) >= 0 ? -1 : 1;
  if (Math.abs(Math.cos(a)) > 0.5) for (let k = 0; k < 3; k++) seg(gx + v * (7 + k), 34 + k * 2, gx + v * (10 + k), 34 + k * 2, 0.45, 0.45, W, 2);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bar_counter_mono;
},
function(){
const tactile_paving_mono = (() => {
  // 点字ブロック　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const pt = (u, v) => [34 + (u - 0.5) * (40 + 14 * v), 9 + v * 46];
  poly([pt(0, 1), pt(1, 1), [60, 60.5], [8, 60.5]], (x, y) => (y < 58 ? 0.4 : 0.2));
  poly([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], (x, y, i, j) => {
    const n = (i * 7 + j * 13 + ((i * j) % 5)) % 23;
    return n === 0 ? 0.2 : 0.84 - (y - 8) / 47 * 0.14;
  });
  for (const v of [0.34, 0.66]) { line(...pt(0.01, v), ...pt(0.99, v), B, 2); line(...pt(0.01, v + 0.022), ...pt(0.99, v + 0.022), W, 1); }
  const pos = 1.15 - f / 48 * 1.35;
  const glow = v => Math.abs(v - pos) < 0.11;
  for (const [v0, v1] of [[0.05, 0.28], [0.4, 0.6]]) {
    for (let i = 0; i < 4; i++) {
      const u = 0.14 + i * 0.24, on = glow((v0 + v1) / 2);
      const p = pt(u, v0), q = pt(u, v1), w = 1.8 + v0;
      seg(p[0] + 1.5, p[1] + 1.5, q[0] + 1.5, q[1] + 1.5, w, w + 0.3, B, 0);
      seg(p[0], p[1], q[0], q[1], w, w + 0.3, on ? W : (x, y) => {
        const t = (y - p[1]) / (q[1] - p[1] || 1);
        const cx = p[0] + (q[0] - p[0]) * t;
        return x < cx ? 0.85 : 0.35;
      }, 2);
      line(p[0] - 0.7, p[1] - 0.3, q[0] - 0.8, q[1] - 0.3, W, 2);
    }
  }
  for (const v of [0.76, 0.91]) {
    for (let i = 0; i < 5; i++) {
      const p = pt(0.1 + i * 0.2, v), on = glow(v);
      ell(p[0] + 1.2, p[1] + 1.4, 3.6, 2.9, B, 0);
      ell(p[0], p[1], 3.5, 2.8, on ? W : sh(p[0], p[1], 3.5, 2.8, 0.15, 1), 2);
      dot(p[0] - 1.3, p[1] - 1, W, 3);
    }
  }
  if (pos > 0.02 && pos < 0.98) {
    const l = pt(0, pos), r = pt(1, pos);
    spark(l[0] + 0.5, l[1], 3.4);
    spark(r[0] - 0.5, r[1], 3.4);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tactile_paving_mono;
},
function(){
const great_aquarium_tank_mono = (() => {
  // 水族館の大水槽　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  rect(5, 6.5, 58, 55, (x, y) => (y > 50 ? 0.14 : 0.08));
  // 水面から深みへ
  const bx = 33 + 10 * Math.sin(a), by = 24 + Math.sin(a * 2);
  rect(9, 11, 50, 37, (x, y) => {
    let v = 0.92 - (y - 11) / 37 * 0.72;
    const beam = Math.sin((x - y * 0.45) * 0.55 + Math.sin(a) * 1.2);
    if (beam > 0.7 && y < 34) v += 0.18 * (34 - y) / 23;
    return v;
  }, 2);
  // 光の網目
  for (let x = 9.4; x < 58.6; x += 0.4) {
    dot(x, 13.5 + 1.4 * Math.sin(x * 0.45 + a) + 0.6 * Math.sin(x * 1.1 - a), W, 2);
    dot(x, 17.5 + 1.8 * Math.sin(x * 0.38 - a * 2 + 2), Math.sin(x * 0.7 + a) > -0.2 ? W : 0.7, 2);
  }
  // 奥の大きな魚影
  poly([[bx - 12, by], [bx - 8, by - 2.6], [bx - 2, by - 3.4], [bx + 2, by - 7.5], [bx + 3, by - 3], [bx + 8, by - 1], [bx + 13, by - 5], [bx + 11, by], [bx + 12.5, by + 4.5], [bx + 7, by + 1], [bx - 3, by + 3.5], [bx - 8, by + 2.4]], 0.04, 0);
  dot(bx - 8, by - 0.8, W, 2);
  path([[bx - 5, by - 1], [bx - 4, by + 1]], W);
  const inTank = x => x > 12 && x < 55;
  const fish = [[0, 29.5, 1], [7, 34, 0], [13, 27, 0], [17, 37, 1], [25, 31.5, 0], [31, 39, 0], [38, 29, 1]];
  for (const [o, y0, c] of fish) {
    const x = 9 + ((o + f) % 48) * 54 / 48 - 2, y = y0 + Math.sin(a * 2 + o);
    if (!inTank(x)) continue;
    poly([[x - 2.6, y - 2.2], [x, y], [x - 2.6, y + 2.2]], c ? B : W, 1);
    ell(x + 1.8, y, 3, 1.7, c ? sh(x + 1.8, y, 3, 1.7, 0.6, 1) : sh(x + 1.8, y, 3, 1.7, 0, 0.35), c ? 2 : 1);
    if (!c) line(x, y - 0.8, x + 3, y - 0.8, W);
    dot(x + 3.1, y - 0.3, c ? B : W, 2);
  }
  // 海藻
  for (let i = 0; i < 3; i++) {
    const x = [22, 45, 49.5][i], p = [];
    for (let y = 46; y >= 32 + i * 3; y -= 2) p.push([x + 1.6 * Math.sin(y * 0.45 + a * 2 + i) * (46 - y) / 12, y]);
    tube(p, 1.3, 0.6, B, 1);
    path(p, 0.6);
  }
  // 岩と砂
  rect(9, 45.6, 50, 2.6, (x, y, i, j) => ((i * 5 + j * 3) % 11 < 2 ? 0.2 : 0.85), 1);
  for (const [x, y, rx, ry] of [[14, 43.5, 5, 6], [20, 45.5, 6, 3.4], [53, 42.5, 6, 7], [46.5, 46, 6, 3]]) {
    ell(x, y, rx, ry, (u, v, i, j) => sh(x, y, rx, ry, 0.02, 0.8)(u, v) - ((i * 3 + j * 5) % 13 < 2 ? 0.25 : 0), 2);
    path([[x - rx * 0.3, y - ry * 0.4], [x, y], [x - 1, y + ry * 0.5]], B);
  }
  for (let i = 0; i < 6; i++) {
    const p = (f / 48 + i * 0.37) % 1;
    const x = [15, 18, 41, 43, 30, 52][i] + Math.sin(p * 12 + i), y = 44 - p * 30;
    const r = i % 2 ? 1.2 : 0.8;
    ell(x, y, r, r, W, 1);
    if (i % 2) dot(x + 0.2, y + 0.2, B, 1);
  }
  // 柱と手すりと床
  for (const x of [25.6, 41.6]) rect(x, 11, 1.1, 37, B, 0);
  rect(7.5, 48.5, 53, 2.4, (x, y) => (y < 49.5 ? 1 : 0.45));
  for (let y = 52.5; y < 60; y += 1.8)
    for (let x = 11; x < 56; x += 0.5)
      if (Math.sin(x * 0.55 + y * 1.9 + a) > 0.55 + (y - 52) * 0.04) dot(x + Math.sin(y * 3), y, W, 1);
  // 見上げる人影
  ell(34, 46.5, 3.6, 3.6, W, 0);
  ell(34, 47, 3.4, 3.4, B, 0);
  poly([[28.5, 60.5], [29.6, 53], [32, 50], [36.5, 50], [39, 53], [40, 60.5]], W, 0);
  poly([[29.5, 61], [30.5, 53.6], [32.6, 50.8], [36, 50.8], [38.2, 53.6], [39, 61]], B, 0);
  ell(42, 52, 2.6, 2.6, W, 0);
  ell(42, 52.5, 2.2, 2.2, B, 0);
  poly([[39.6, 61], [40, 55], [43.6, 55], [45, 61]], B, 1);
  line(40.2, 55.4, 43.6, 55.4, W);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return great_aquarium_tank_mono;
},
function(){
const sand_spit_mono = (() => {
  // 砂の岬　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  // 海
  ell(34, 42, 28.5, 18, (x, y) => 0.14);
  ell(34, 39, 28.5, 18.5, (x, y) => 0.34 + (y - 21) / 36 * 0.3);
  for (let i = 0; i < 12; i++) {
    const x = [11, 19, 13, 25, 52, 54, 45, 51, 31, 12, 57, 24][i], y = [33, 26, 41, 34, 38, 46, 53, 30, 23, 47, 37, 54][i];
    const o = 2 * Math.sin(a + i * 1.7);
    path([[x + o, y], [x + o + 1.6, y - 0.8], [x + o + 3.2, y], [x + o + 4.8, y - 0.6]], W, 1);
  }
  const bez = t => {
    const u = 1 - t;
    return [u * u * 18 + 2 * u * t * 50 + t * t * 31, u * u * 49 + 2 * u * t * 49 + t * t * 22];
  };
  const wid = t => 6.5 * (1 - t) + 1.3;
  const pts = [];
  for (let i = 0; i <= 9; i++) pts.push(bez(i / 9));
  const band = (ex, dy, c, h) => tube(pts.map(p => [p[0], p[1] + dy]), wid(0) + ex, wid(1) + ex, c, h);
  const w = 1.7 + 1.5 * Math.sin(a * 2);
  band(4, 1, (x, y, i, j) => ((i + j * 2) % 4 === 0 ? 1 : 0.35), 0);
  band(w + 0.9, 0.6, W, 1);
  band(w - 0.6, 0.6, 0.45, 0);
  band(0.2, 1.3, 0.3, 2);
  band(-0.5, -0.2, (x, y, i, j) => ((i * 7 + j * 11) % 19 === 0 ? 0.15 : (i * 3 + j * 5) % 13 === 0 ? 0.6 : 0.95), 0);
  // 松
  const sw = Math.sin(a);
  tube([[40, 30], [40.6, 24], [42.6, 18], [42, 13]], 1.8, 1, (x, y) => (Math.floor(y * 1.4) % 3 === 0 ? 0.05 : 0.45), 2);
  path([[40.8, 22], [36, 19.5]], B, 3);
  const leaf = (x, y, rx, ry) => {
    const p = [[x - rx, y + 1]];
    for (let i = 0; i <= 8; i++) {
      const t = Math.PI + i * Math.PI / 8;
      p.push([x + rx * Math.cos(t), y + ry * Math.sin(t) - (i % 2 ? 0.9 : 0)]);
    }
    for (let i = 4; i >= -4; i--) p.push([x + i * rx / 4.6, y + 1 + (i % 2 ? 1 : 0)]);
    poly(p, (u, v) => (v < y - ry * 0.35 ? 0.62 : 0.14) - (u - x) / rx * 0.1, 2);
    for (let i = -2; i <= 2; i++) path([[x + i * rx * 0.34 - 1, y - ry * 0.25], [x + i * rx * 0.34, y - ry * 0.6 + Math.abs(i) * 0.4], [x + i * rx * 0.34 + 1, y - ry * 0.25]], W);
  };
  leaf(36 + sw, 20, 7, 3.6);
  leaf(48 + sw, 17, 7.5, 3.6);
  leaf(42 + sw, 11.5, 9, 4.6);
  for (let i = 0; i < 3; i++) {
    const t = 0.2 + i * 0.22, p = bez(t);
    ell(p[0], p[1], 0.8, 0.6, 0.5, 1);
    if ((f + i * 16) % 48 < 8) spark([10, 56, 21][i], [30, 33, 27][i], 2.6);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return sand_spit_mono;
},
function(){
const angklung_mono = (() => {
  // アンクルン　1bit 12fps 48コマ

  const S = 156, K = S / 68, N = 48, TAU = Math.PI * 2, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const T = new Float32Array(S * S), M = new Uint8Array(S * S);
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const DISC = [1, 2, 3].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 1 ? 1 : 0)) o.push(y * S + x);
    return o;
  });
  // 形を塗り、外側に h px の黒い主線を付ける
  const lo = v => Math.max(4, Math.floor(v * K)), hi = v => Math.min(S - 5, Math.ceil(v * K));
  function shape(x0, y0, x1, y1, inside, c, h) {
    const xa = lo(x0), xb = hi(x1), ya = lo(y0), yb = hi(y1);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) M[y * S + x] = inside((x + 0.5) / K, (y + 0.5) / K) ? 1 : 0;
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function paint(xa, ya, xb, yb, c, h) {
    const fn = typeof c === "function";
    const disc = h ? DISC[h - 1] : null;
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (!M[i]) continue;
        T[i] = fn ? clamp(c((x + 0.5) / K, (y + 0.5) / K, x, y), 0, 1) : c;
        if (disc && (x === xa || x === xb || y === ya || y === yb || !M[i - 1] || !M[i + 1] || !M[i - S] || !M[i + S])) {
          for (let k = 0; k < disc.length; k++) {
            const j = i + disc[k], jx = j % S, jy = (j - jx) / S;
            if (jx < xa || jx > xb || jy < ya || jy > yb || !M[j]) T[j] = 0;
          }
        }
      }
    for (let y = ya; y <= yb; y++) M.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 陰影
  function sh(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.3, 0, 1);
    };
  }
  function cy(x0, w, lo, hi) {
    return x => {
      const n = clamp((x - x0) / w * 2 - 1, -1, 1);
      return lo + (hi - lo) * clamp(Math.sqrt(1 - n * n * 0.85) * 0.85 - n * 0.3 + 0.1, 0, 1);
    };
  }
  function ell(cx, cy0, rx, ry, c, h) {
    shape(cx - rx, cy0 - ry, cx + rx, cy0 + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy0) / ry;
      return nx * nx + ny * ny <= 1;
    }, c, h);
  }
  function rect(x, y, w, hh, c, h) {
    shape(x, y, x + w, y + hh, (u, v) => u >= x && u < x + w && v >= y && v < y + hh, c, h);
  }
  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c, h) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), c, h);
  }
  function segHit(x, y, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const u = x - x0 - t * dx, v = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
    return u * u + v * v <= r * r;
  }
  function seg(x0, y0, x1, y1, r0, r1, c, h) {
    const r = Math.max(r0, r1);
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segHit(x, y, x0, y0, x1, y1, r0, r1), c, h);
  }
  // 折れ線を一つの形として塗る（内側に継ぎ目が出ない）
  function tube(p, r0, r1, c, h) {
    const n = p.length - 1;
    let xa = S, ya = S, xb = 0, yb = 0;
    for (let k = 0; k < n; k++) {
      const q = p[k], z = p[k + 1], a0 = r0 + (r1 - r0) * k / n, a1 = r0 + (r1 - r0) * (k + 1) / n, r = Math.max(a0, a1);
      const sx = lo(Math.min(q[0], z[0]) - r), ex = hi(Math.max(q[0], z[0]) + r);
      const sy = lo(Math.min(q[1], z[1]) - r), ey = hi(Math.max(q[1], z[1]) + r);
      for (let y = sy; y <= ey; y++)
        for (let x = sx; x <= ex; x++)
          if (!M[y * S + x] && segHit((x + 0.5) / K, (y + 0.5) / K, q[0], q[1], z[0], z[1], a0, a1)) M[y * S + x] = 1;
      xa = Math.min(xa, sx); xb = Math.max(xb, ex); ya = Math.min(ya, sy); yb = Math.max(yb, ey);
    }
    paint(xa, ya, xb, yb, c === undefined ? W : c, h === undefined ? 2 : h);
  }
  function arc(cx, cy0, rx, ry, t0, t1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      p.push([cx + rx * Math.cos(t), cy0 + ry * Math.sin(t)]);
    }
    return p;
  }
  // 細部の線と点（px指定の太さ、主線なし）
  function put(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 3 && y > 3 && x < S - 4 && y < S - 4) T[y * S + x] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = x0 * K, ay = y0 * K, bx = x1 * K, by = y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), c, w);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, w) {
    w = w || 2;
    put(Math.round(x * K - w / 2), Math.round(y * K - w / 2), c, w);
  }
  function spark(x, y, r) {
    const q = r * 0.22;
    poly([[x - r, y], [x - q, y - q], [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q]], W, 2);
  }
  function flush() {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const sw = Math.sin(a * 4) * 2.4;
  const dx = sw, lag = Math.sin(a * 4 - 1.3) * 1.6;
  const wood = (x, y) => 0.45 + (Math.sin(x * 2.4 + y * 0.7) > 0.6 ? -0.25 : 0);
  for (const x of [13, 53]) seg(x, 55, x + dx, 11, 2, 1.8, wood);
  seg(33 + dx, 9, 33, 55, 0.9, 0.9, wood);
  seg(11 + dx, 12, 55 + dx, 12, 2.5, 2.5, wood);
  line(12 + dx, 11, 54 + dx, 11, W, 1);
  const tubes = [[16.5, 17, 9.4], [28, 24, 8.4], [38, 30, 7.4], [46.5, 36, 6.4]];
  tubes.forEach(([x0, top, w], i) => {
    const x = x0 + (dx + lag) * 0.5;
    line(x0 + dx + 2, 13, x + 2, top + 1, B, 2);
    const half = Math.ceil(w / 2);
    const tone = cy(x, w, 0.25, 1);
    rect(x, top + 10, w, 43 - top, tone, 2);
    poly([[x + 1, top + 10], [x + 1, top + 3], [x + 2.5, top], [x + 1 + half, top + 2.5], [x + 1 + half, top + 10]], cy(x + 1, half, 0.3, 1), 2);
    rect(x + 2, top + 4, half - 2, 6, 0.08, 1);
    line(x + half + 2, top + 11, x + w - 1, top + 11, B, 3);
    rect(x, top + 16, w, 1.2, B, 0);
    line(x + 0.6, top + 17.8, x + w - 0.6, top + 17.8, W);
    line(x + 2, top + 19, x + 2, Math.min(49, top + 28), W, 2);
    rect(x, 49.6, w, 2.2, 0.15, 0);
  });
  rect(8 + dx, 52, 51, 6, wood);
  line(9 + dx, 53, 58 + dx, 53, W);
  for (const x of [14, 33, 51]) rect(x + dx, 53.8, 2, 3.4, B, 0);
  for (let i = 0; i < 4; i++) {
    const p = (f / 24 + i * 0.25) % 1;
    if (p > 0.85) continue;
    const s = i % 2 ? 1 : -1;
    const x = 32.4 + s * (20 + p * 4.5), y = 31 - p * 14 + (i > 1 ? 15 : 0);
    ell(x, y + 4, 2.6, 2, W, 2);
    seg(x + 1.9, y + 4, x + 1.9, y - 2.4, 0.7, 0.7, W, 2);
    seg(x + 1.9, y - 2.4, x + 3.8, y - 0.2, 0.8, 0.5, W, 2);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T.fill(-1);
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return angklung_mono;
}
]);
