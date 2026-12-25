window.pixelBatch("4661-mono",[
function(){
const surgical_robot_mono = (() => {
  // 手術支援ロボット 1bit 12fps 48コマ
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

  view(2.3, 34, 34);
  const shell = [0.45, 1];
  function joint(x, y, r, lit) {
    layer(() => ell(x, y, r, r, shell));
    ell(x, y, r * 0.55, r * 0.55, 0);
    if (lit) ell(x, y, r * 0.3, r * 0.3, 1);
    else ell(x, y, r * 0.3, r * 0.3, 0.3);
  }
  function scene(f, p) {
    layer(() => box(29, 7, 10, 18, [0.4, 1], 2));
    layer(() => box(15, 5, 38, 9, [0.5, 1], 4));
    layer(() => box(25, 7, 18, 5, 0.06, 1));
    for (let i = 0; i < 4; i++) rect(27 + i * 4, 9, 2, 2, (f + i * 6) % 24 < 12 ? 1 : 0.35);
    layer(() => box(8, 53, 53, 8, [0.05, 0.5], 3));
    layer(() => ell(34, 53, 19, 5, [0.3, 0.75]));
    layer(() => ell(34, 53, 7, 2.6, 0.95));
    for (const x of [13, 20, 47, 54]) line(x, 56, x - 1, 60, 0.75, 1);
    layer(() => box(20, 61, 29, 3, [0.3, 1]));
    const d1 = sin(p), d2 = sin(p + 2.1), d3 = sin(p + 4.2);
    const arms = [
      { s: [18, 11], e: [12 + 2 * d1, 27 + 2 * d1], w: [19 + 3 * d1, 39 + 2 * d2], tip: [29 + 2 * d1, 50 + d2] },
      { s: [50, 11], e: [56 + 2 * d3, 27 + 2 * d2], w: [49 + 3 * d3, 39 + 2 * d3], tip: [39 + 2 * d3, 50 + d1] },
      { s: [34, 14], e: [40 + 3 * d2, 23 + d2], w: [34 + 2 * d2, 33 + 3 * d3], tip: [34 + 2 * d2, 43 + 3 * d3] }
    ];
    arms.forEach((a, i) => {
      layer(() => curve([a.s, a.e], 3.4, 3, shell));
      layer(() => curve([a.e, a.w], 2.8, 2.4, shell));
      layer(() => seg(a.w[0], a.w[1], a.tip[0], a.tip[1], 1, 0.9, [0.2, 0.8]));
      joint(a.s[0], a.s[1], 3.6, (f + i * 8) % 24 < 12);
      joint(a.e[0], a.e[1], 4.2, (f + i * 8 + 6) % 24 < 12);
      joint(a.w[0], a.w[1], 3.4, (f + i * 8 + 12) % 24 < 12);
    });
    const open = 1.5 + 1.5 * sin(p * 3);
    const s = arms[0].tip, t = arms[1].tip, c = arms[2].tip;
    layer(() => { seg(s[0], s[1], s[0] + 4, s[1] + 2 - open, 1, 0.6, 1); seg(s[0], s[1], s[0] + 2 - open, s[1] + 4, 1, 0.6, 1); });
    layer(() => { seg(t[0], t[1], t[0] - 4, t[1] + 2 - open, 0.9, 0.9, 0.6); seg(t[0], t[1], t[0] - 2 + open, t[1] + 4, 0.9, 0.9, 0.6); });
    layer(() => box(c[0] - 3, c[1], 7, 6, [0, 0.4], 2));
    rect(c[0] - 1, c[1] + 4, 3, 2, 1);
    for (let k = 2; k < 5; k += 2) if (c[1] + 6 + k < 52) { bubble(c[0] - k, c[1] + 6 + k, 0.6); bubble(c[0] + k, c[1] + 6 + k, 0.6); }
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
return surgical_robot_mono;
},
function(){
const afro_hair_mono = (() => {
  // アフロヘア 1bit 12fps 48コマ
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

  view(2.22, 34, 34);
  function scene(f, p) {
    const b = sin(p * 2) * Math.exp(-((f % 24) / 14));
    const sq = b * 0.12, cy = 28 + sq * 14, rx = 21.8 * (1 + sq), ry = 21 * (1 - sq);
    // 肩
    layer(() => poly([[17, 63], [20, 58], [27, 55], [41, 55], [48, 58], [51, 63]], stripes(0.9, 0.25, 6, 2, 1, 0)));
    layer(() => box(30, 49, 9, 8, [0.6, 0.95]));
    // アフロ
    layer(() => {
      for (let i = 0; i < 18; i++) {
        const a = i * TAU / 18 + 0.1;
        ell(34 + cos(a) * rx * 0.86, cy + sin(a) * ry * 0.86, 6, 6, [0.02, 0.4]);
      }
      ell(34, cy, rx * 0.95, ry * 0.95, [0.02, 0.45]);
    });
    for (let i = 0; i < 60; i++) {
      const a = hash(i + 2) * TAU, d = Math.sqrt(hash(i + 80)) * 0.92;
      const x = 34 + cos(a) * rx * d, y = cy + sin(a) * ry * d;
      const lit = (x - 34) / rx + (y - cy) / ry, hi = lit < 0.2 ? 1 : 0.55;
      path([[x - 1.4, y + 0.3], [x - 0.6, y - 0.9], [x + 0.9, y - 0.8]], hi, lit < -0.4 ? 2 : 1);
      path([[x + 1.2, y + 0.4], [x + 0.2, y + 1.4], [x - 1, y + 1.2]], 0, 1);
    }
    // 顔
    const fy = 41 + sq * 8;
    layer(() => { ell(21, fy + 1, 3, 4, [0.65, 0.95]); ell(47, fy + 1, 3, 4, [0.65, 0.95]); });
    layer(() => ell(34, fy, 13, 13, [0.75, 1]));
    layer(() => {
      for (let i = 0; i < 6; i++) ell(23.5 + i * 4.2, fy - 11 + (i === 0 || i === 5 ? 2 : 0), 3.8, 3.4, [0.05, 0.4]);
    });
    const blink = (f + 12) % 24 < 3;
    for (const x of [29, 39]) {
      if (blink) line(x - 1.5, fy + 1, x + 1.5, fy + 1, 0, 2);
      else { ell(x, fy + 0.5, 1.5, 2, 0); put(R(OX + x * K) - 1, R(OY + (fy - 0.3) * K), 1); }
      line(x - 2, fy - 3.6, x + 2, fy - 4, 0, 2);
    }
    line(34, fy + 3.4, 34.6, fy + 4, 0, 1);
    path([[31, fy + 7], [32.5, fy + 9], [35.5, fy + 9], [37, fy + 7], [31, fy + 7]], 0, 2);
    for (const x of [24, 42]) for (let j = 0; j < 3; j++) line(x + j * 1.2, fy + 5.4, x + j * 1.2 + 0.6, fy + 4, 0.1, 1);
    // 黄色い櫛
    const kx = 34 + rx * 0.52, ky = cy - ry * 0.72;
    layer(() => {
      for (let i = 0; i < 6; i++) seg(kx - 6 + i * 2.6, ky - 1 + i * 1.5, kx - 10 + i * 2.6, ky + 5 + i * 1.5, 0.7, 0.7, 1);
    });
    layer(() => curve([[kx - 7, ky - 3], [kx + 9, ky + 6]], 2.4, 2.4, [0.6, 1]));
    if (f % 24 < 10) spark(10, 10, 5);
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
return afro_hair_mono;
},
function(){
const chinese_ring_puzzle_mono = (() => {
  // 知恵の輪 1bit 12fps 48コマ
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

  view(2.3, 34, 34);
  const SILVER = [0.3, 1], PEWTER = [0.02, 0.6];
  function piece(cx, cy, ang, dir, ramp) {
    const cs = cos(ang), sn = sin(ang);
    const tr = q => [cx + q[0] * cs - q[1] * sn, cy + q[0] * sn + q[1] * cs];
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const a = 0.55 + i / 32 * (TAU - 1.1);
      pts.push(tr([dir * Math.cos(a) * 13, Math.sin(a) * 17]));
    }
    layer(() => {
      curve(pts, 3.2, 3.2, ramp);
      for (const m of [1, -1]) {
        const s = m > 0 ? 0.55 : TAU - 0.55;
        const p0 = [dir * Math.cos(s) * 13, Math.sin(s) * 17];
        curve([tr(p0), tr([dir * 5, 8 * m]), tr([dir * 9, 3 * m])], 2.6, 2.4, ramp);
        const q = tr([dir * 9, 3 * m]);
        ell(q[0], q[1], 3.8, 3.8, ramp);
      }
    });
    const shine = pts.slice(12, 21).map(q => [q[0] - 1, q[1] - 0.8]);
    path(shine, 1, 2);
  }
  function scene(f, p) {
    const t = f / N;
    const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
    const twist = ease((t - 0.18) / 0.2) - ease((t - 0.78) / 0.18);
    const sep = ease((t - 0.36) / 0.16) - ease((t - 0.66) / 0.16);
    const wig = t < 0.18 ? 0.12 * sin(t / 0.18 * TAU * 2) : 0;
    const d = 7 + sep * 4, a1 = wig - twist * 0.65, a2 = -wig + twist * 0.65, dy = 3 * twist;
    const A = [34 - d, 33 - dy], B = [34 + d, 35 + dy];
    piece(A[0], A[1], a1, 1, SILVER);
    piece(B[0], B[1], a2, -1, PEWTER);
    if (sep < 0.35) {
      const cs = cos(a1), sn = sin(a1), pts = [];
      for (let i = 2; i <= 9; i++) {
        const a = 0.55 + i / 32 * (TAU - 1.1);
        pts.push([A[0] + Math.cos(a) * 13 * cs - Math.sin(a) * 17 * sn, A[1] + Math.cos(a) * 13 * sn + Math.sin(a) * 17 * cs]);
      }
      layer(() => curve(pts, 3.2, 3.2, SILVER));
    }
    if (sep > 0.9) { spark(34, 13, f % 8 < 4 ? 6 : 4); spark(34, 55, f % 8 < 4 ? 3 : 5); }
    else if (twist > 0.3 && f % 6 < 3) { spark(34, 9, 3); spark(34, 59, 3); }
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
return chinese_ring_puzzle_mono;
},
function(){
const home_beer_server_mono = (() => {
  // 家庭用ビールサーバー 1bit 12fps 48コマ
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

  view(2.3, 34.3, 33.5);
  function scene(f, p) {
    const t = f / N;
    const fill = t < 0.84 ? t / 0.84 : 1 - (t - 0.84) / 0.16;
    const pour = t < 0.84;
    const level = 50 - 13 * fill;
    layer(() => box(6, 57, 55, 6, [0, 0.45], 2));
    layer(() => box(7, 9, 27, 49, [0, 0.28], 6));
    layer(() => ell(20, 11, 11, 5, [0.4, 1]));
    line(10.5, 17, 10.5, 52, 1, 2); line(13, 16, 13, 28, 1, 1); line(31, 20, 31, 50, 0.6, 1);
    layer(() => box(16, 26, 13, 15, [0.4, 1], 3));
    layer(() => ell(22.5, 33.5, 4.5, 4.5, [0.35, 0.95]));
    ell(21, 32, 1.2, 1.2, 1);
    rect(17, 47, 3, 2, pour ? 1 : 0.4); rect(23, 47, 3, 2, 0.5);
    layer(() => curve([[32, 20], [42, 20], [46, 23], [46, 29]], 3.4, 2.4, [0.35, 1]));
    const lv = pour ? 3 : -2;
    layer(() => seg(40, 18, 40 + lv, 8, 1.6, 1.6, [0.4, 1]));
    layer(() => ell(40 + lv, 8, 3, 4, [0, 0.45]));
    // ジョッキ
    layer(() => curve([[55, 39], [62, 41], [62, 49], [55, 53]], 2.6, 2.6, [0.7, 1]));
    layer(() => box(36, 32, 21, 27, [0.8, 1], 3));
    box(38.6, level, 15.8, 56 - level, (X) => {
      const u = (X - OX - 39 * K) / (15 * K);
      return clamp(0.75 - Math.abs(u - 0.3) * 0.75, 0.12, 0.8);
    });
    for (let i = 0; i < 9; i++) {
      const u = (f / 24 + hash(i + 4)) % 1;
      const y = 54 - u * (54 - level);
      if (y > level + 1) ell(40 + hash(i) * 12, y, 0.7, 0.7, 1);
    }
    line(39.5, 36, 39.5, 54, 1, 2); line(51, 40, 51, 52, 1, 1);
    for (const x of [44, 49]) line(x, level + 4, x, 55, 0.2, 1);
    if (pour) {
      line(46, 29, 46, level, 0, 5); line(46, 29, 46, level, 0.65, 3);
      for (let y = 30 + (f % 5) / 2; y < level - 1; y += 3) line(45.8, y, 45.8, y + 1, 1, 1);
    }
    const foam = 0.35 + 0.65 * fill;
    layer(() => {
      for (let i = 0; i < 5; i++) {
        const w = sin(p * 3 + i * 2) * 0.5;
        ell(40 + i * 3.3, level - 1 - (i % 2) * 2 * foam + w, 3.4, 2 + 2.4 * foam, [0.82, 1]);
      }
      rect(39, level - 1, 15, 2, 1);
    });
    for (let i = 0; i < 6; i++) ell(40 + i * 2.6, level - 1 - (i % 3) * foam, 0.5, 0.5, 0.2);
    if (fill > 0.75) layer(() => ell(55, level + 1, 2.4, 3.4, [0.85, 1]));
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
return home_beer_server_mono;
},
function(){
const root_beer_float_mono = (() => {
  // ルートビアフロート 1bit 12fps 48コマ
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

  view(2.3, 33.8, 34.5);
  function scene(f, p) {
    // ストロー
    layer(() => curve([[37, 40], [46, 9], [54, 6]], 2.3, 2.3, 1));
    for (let k = 0; k < 6; k++) line(37.6 + k * 1.55, 33 - k * 5.2, 40.6 + k * 1.55, 31.4 - k * 5.2, 0, 3);
    layer(() => curve([[46, 34], [57, 35], [60, 45], [56, 53], [46, 55]], 4, 4, [0.6, 1]));
    layer(() => box(9, 29, 39, 34, [0.65, 1], 5));
    box(12.6, 36, 31.8, 23, (X, Y) => {
      const u = (X - OX - 13 * K) / (30 * K);
      return clamp(0.45 - Math.abs(u - 0.3) * 0.55 - (Y - OY - 36 * K) / (90 * K), 0.02, 0.5);
    }, 2);
    for (const x of [20, 29, 38]) line(x, 39, x, 57, 0.45, 1);
    line(15, 39, 15, 55, 1, 3); line(17.5, 42, 17.5, 50, 0.75, 1);
    for (let i = 0; i < 16; i++) {
      const u = (f / (i % 2 ? 24 : 48) + hash(i + 11)) % 1;
      ell(17 + hash(i + 2) * 24, 57 - u * 20, 0.6 + (i % 3 === 0 ? 0.4 : 0), 0.6, 1);
    }
    for (let i = 0; i < 22; i++) {
      const x = 10 + hash(i + 31) * 36, y = hash(i + 61) < 0.5 ? 58 + hash(i) * 4 : 31 + hash(i) * 28;
      if (x < 12 || x > 45 || y > 59) line(x, y, x + 0.8, y - 0.6, 0.15, 1);
    }
    // アイス
    const bob = sin(p);
    layer(() => {
      ell(27, 23 + bob, 13, 12, [0.6, 1]);
      for (let i = 0; i < 6; i++) ell(17 + i * 4, 31 + bob + (i % 2), 3.2, 2.8, [0.65, 1]);
    });
    for (const s of [[22, 21], [31, 19], [28, 27], [34, 25], [20, 27], [25, 16]]) ell(s[0], s[1] + bob, 0.7, 0.5, 0.15);
    line(20, 16.5 + bob, 23.5, 14.5 + bob, 1, 2);
    // 盛り上がる泡
    layer(() => {
      for (let i = 0; i < 8; i++) {
        const g2 = 0.5 + 0.5 * sin(p * 2 + i * 1.9);
        ell(13 + i * 4.4, 35 - g2 * 2, 3 + g2 * 1.6, 2.8 + g2 * 1.5, [0.5, 1]);
      }
    });
    layer(() => ell(11, 40, 2.6, 4 + sin(p), [0.55, 1]));
    layer(() => ell(32, 40, 2.2, 3 + sin(p + 2), [0.55, 1]));
    for (let i = 0; i < 6; i++) {
      const u = (f / 24 + i / 6) % 1;
      if (u < 0.7) bubble(5.5 + (i % 3) * 3 + (i > 2 ? 37 : 0), 24 - u * 14 + (i % 2) * 3, 1);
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
return root_beer_float_mono;
},
function(){
const herbarium_bottle_mono = (() => {
  // ハーバリウム 1bit 12fps 48コマ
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

  view(2.3, 34, 33.8);
  function bloom(x, y, dark, n) {
    layer(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 + n;
        ell(x + cos(a) * 2.8, y + sin(a) * 2.8, 2.5, 2.5, dark ? [0.02, 0.5] : [0.55, 1]);
      }
    });
    ell(x, y, 1.5, 1.5, dark ? 1 : 0);
  }
  function scene(f, p) {
    const t = f / N;
    layer(() => {
      box(27, 9, 15, 10, [0.6, 1]);
      box(19, 16, 31, 47, [0.75, 1], 7);
    });
    box(21, 18, 27, 43, 0.93, 5);
    line(23, 19, 45, 19, 0, 1);
    const d = k => 1.6 * sin(p + k);
    const stems = [[30, 59, 28, 22], [34, 60, 40, 28], [38, 58, 30, 36]];
    stems.forEach((s, i) => {
      const way = bez([s[0], s[1]], [(s[0] + s[2]) / 2 + 7 * (i === 1 ? -1 : 1), (s[1] + s[3]) / 2], [s[2] + d(i), s[3]], 10);
      path(way, 0, 2);
      for (let k = 2; k < 9; k += 2) {
        const side = k % 4 ? 1 : -1;
        layer(() => ell(way[k][0] + side * 3, way[k][1] - 1, 3, 1.4, 0.35, -side * 0.6), 1);
      }
    });
    const flowers = [[28, 25, true, 0], [40, 31, false, 1.4], [30, 39, false, 2.6], [39, 47, true, 4], [27, 52, true, 5]];
    flowers.forEach((q, i) => bloom(q[0] + d(q[3]), q[1] + 1.5 * sin(p + i * 2), q[2], i));
    for (let i = 0; i < 7; i++) {
      const u = (t + hash(i + 7)) % 1;
      bubble(23 + hash(i) * 22 + sin(u * TAU), 58 - u * 38, 0.6);
    }
    line(22.5, 24, 22.5, 52, 1, 3); line(46, 30, 46, 54, 0.35, 1);
    // ガラスを渡る光
    const sx = -18 + t * 66;
    for (const off of [0, 3]) {
      const pts = [];
      for (let y = 20; y <= 58; y += 2) { const x = sx + off + y * 0.45; if (x >= 22 && x <= 46) pts.push([x, y]); }
      path(pts, 1, off ? 1 : 2);
    }
    layer(() => box(25, 8, 19, 4, [0.4, 1], 1));
    layer(() => box(27, 4, 15, 5, [0.05, 0.6], 2));
    line(29, 5, 33, 5, 1, 1); ell(36, 6.5, 0.7, 0.7, 0);
    if (f % 24 < 8) spark(55, 22, 5); else spark(12, 44, 5);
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
return herbarium_bottle_mono;
},
function(){
const memorize_sheet_mono = (() => {
  // 暗記ペンと赤シート 1bit 12fps 48コマ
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

  view(2.3, 34, 33);
  function rows(fn) {
    for (let r = 0; r < 6; r++) {
      const y = 16 + r * 6;
      for (const col of [0, 1]) {
        const x0 = col ? 38 : 11, w = 19;
        let x = x0;
        for (let k = 0; x < x0 + w - 1; k++) {
          const len = 2 + Math.floor(hash(r * 7 + col * 31 + k) * 4);
          fn(x, Math.min(x0 + w, x + len), y, (r + col * 2 + k) % 3 === 1);
          x += len + 2;
        }
      }
    }
  }
  function scene(f, p) {
    layer(() => poly([[9, 12], [59, 12], [62, 53], [6, 53]], [0.05, 0.4]));
    layer(() => poly([[10, 10], [33, 12], [33, 50], [9, 49]], [0.9, 1]));
    layer(() => poly([[35, 12], [58, 10], [59, 49], [35, 50]], [0.85, 1]));
    for (let r = 0; r < 6; r++) { line(11, 19 + r * 6, 31, 19 + r * 6, 0.6, 1); line(37, 19 + r * 6, 57, 19 + r * 6, 0.6, 1); }
    const sx = 22 - 15 * cos(p);
    rows((a, b, y, marked) => {
      if (marked) box(a, y - 1.5, b - a, 5, 0.3);
      else { line(a, y, b - 0.5, y, 0, 2); line(a, y + 1.5, a + (b - a) * 0.6, y + 1.5, 0, 1); }
    });
    // 赤シート：下の緑の塗りは透け、黒い線は消える
    layer(() => box(sx, 7, 26, 39, 0.5, 1.5), 2);
    rows((a, b, y, marked) => {
      const l = Math.max(a, sx + 0.8), r = Math.min(b, sx + 24.2);
      if (r > l && marked) { box(l, y - 1.5, r - l, 5, 0); line(l, y, r - 0.5, y, 0.5, 1); }
    });
    line(34, 13, 34, 45, 0.15, 1);
    line(sx + 2, 10, sx + 2, 38, 1, 2); line(sx + 4, 9, sx + 11, 9, 1, 2);
    line(sx + 17, 43, sx + 22, 36, 1, 1); line(sx + 14, 43, sx + 22, 31, 1, 1);
    // 緑の太ペン
    layer(() => seg(22, 59, 50, 52, 4.4, 4.4, [0.05, 0.65]));
    layer(() => seg(20, 59.5, 14, 60, 3, 1.4, 0.05));
    layer(() => seg(50, 52, 57, 50, 4.8, 4.8, [0, 0.4]));
    layer(() => seg(51, 48, 59, 46, 0.9, 0.9, 1));
    line(25, 56, 45, 51, 1, 2);
    layer(() => seg(33, 56, 39, 55, 2.4, 2.4, 0.95));
    if (f % 24 < 8) spark(sx + 20, 13, 5);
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
return memorize_sheet_mono;
},
function(){
const kite_surf_mono = (() => {
  // カイトサーフィン 1bit 12fps 48コマ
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

  view(2.3, 34, 33.8);
  function scene(f, p) {
    const jump = Math.max(0, sin(p));
    const h = 8 * jump, sway = 2 * sin(p);
    const top = q => [38 + 22 * q + sway, 5 + q * q * 18];
    const bot = q => [38 + 20 * q + sway, 17 + q * q * 9];
    const bands = [0.25, 0.55, 1, 0.1, 1, 0.55, 0.25];
    layer(() => {
      for (let i = 0; i < 7; i++) {
        const a = -1 + i * 2 / 7, b = a + 2 / 7, m = a + 1 / 7;
        poly([top(a), top(m), top(b), bot(b), bot(m), bot(a)], bands[i]);
      }
    });
    layer(() => { const pts = []; for (let i = 0; i <= 20; i++) pts.push(top(-1 + i / 10)); curve(pts, 1.6, 1.6, 1); });
    for (let i = 1; i < 7; i++) { const q = -1 + i * 2 / 7; line(top(q)[0], top(q)[1] + 1, bot(q)[0], bot(q)[1], 0, 2); }
    const rx = 23, ry = 43 - h;
    const bx = rx + 13, by = ry - 2;
    const string = (a, x, y) => layer(() => line(a[0], a[1] + 1.5, x, y, 0, 1), 0);
    string(bot(-1), bx - 2, by - 3); string(bot(1), bx + 2, by + 3); string(bot(-0.3), bx, by);
    layer(() => { curve([[rx - 1, ry + 3], [rx - 8, ry + 7], [rx - 8, ry + 13]], 3.2, 2.2, [0, 0.4]); curve([[rx + 1, ry + 4], [rx + 7, ry + 8], [rx + 4, ry + 14]], 3.2, 2.2, [0, 0.4]); });
    layer(() => seg(rx + 1, ry - 5, rx - 2, ry + 3, 4.6, 4, [0.25, 0.9]));
    layer(() => ell(rx + 2, ry - 13, 5.2, 5.2, [0.65, 1]));
    layer(() => { ell(rx + 1, ry - 16, 5.8, 3.4, [0, 0.45]); seg(rx - 3, ry - 15, rx - 8, ry - 12 - jump * 3, 2.2, 0.8, 0.1); });
    ell(rx + 4.5, ry - 12.2, 0.9, 1.1, 0); line(rx + 3, ry - 10, rx + 5, ry - 10, 0, 1);
    layer(() => curve([[rx + 1, ry - 6], [rx + 7, ry - 1], [bx, by]], 2.2, 1.6, [0.65, 1]));
    layer(() => seg(bx - 2, by - 4, bx + 2, by + 4, 1.2, 1.2, 0.1));
    layer(() => ell(bx, by, 2, 2, 0.9));
    // 波
    const wy = x => 55 + 2 * sin(x * 0.28 - p * 2) + Math.pow((x - 34) / 30, 4) * 3;
    layer(() => {
      const way = [];
      for (let x = 6; x <= 62; x += 2) way.push([x, wy(x)]);
      for (let x = 62; x >= 6; x -= 4) way.push([x, 62.5 - Math.pow((x - 34) / 28, 6) * 4]);
      poly(way, (X, Y) => {
        const d = (Y - OY) / K - wy((X - OX) / K);
        return d < 1.3 ? 1 : d < 2.3 ? 0 : d < 4 ? 0.6 : 0.3;
      });
    });
    const tilt = 3 * jump;
    layer(() => curve([[rx - 16, ry + 15 + tilt], [rx - 10, ry + 17 + tilt / 2], [rx + 7, ry + 17 - tilt / 2], [rx + 14, ry + 14 - tilt]], 2.4, 2.4, [0.55, 1]));
    for (let i = 0; i < 8; i++) { const x = 9 + (i * 7 + f % 24 * 7 / 24) % 50; line(x, 60 + (i % 2), x + 2, 60 + (i % 2), 1, 1); }
    const power = 1 - jump;
    for (let i = 0; i < 14; i++) {
      const u = (f / 16 + hash(i)) % 1;
      const x = rx - 6 - u * 10 + hash(i + 5) * (i % 3 === 0 ? 26 : 6), y = 54 - sin(u * Math.PI) * (3 + hash(i + 9) * 9) * (0.4 + power * 0.6);
      bubble(x, y, u < 0.5 ? 1 : 0.6);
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
return kite_surf_mono;
},
function(){
const washi_stack_mono = (() => {
  // 手漉き和紙の束 1bit 12fps 48コマ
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
  function sheet(pts, seed, tone) {
    layer(() => {
      poly(pts, tone);
      for (let e = 0; e < pts.length; e++) {
        const a = pts[e], b = pts[(e + 1) % pts.length];
        const len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        const horizontal = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
        const out = e < 2 ? -1 : 1;
        for (let i = 1; i < len; i += 1.3) {
          const x = a[0] + (b[0] - a[0]) * i / len, y = a[1] + (b[1] - a[1]) * i / len;
          const d = hash(seed + e * 40 + i);
          if (d > 0.35) line(x, y, x + (horizontal ? d - 0.6 : -out * d * 1.2), y + (horizontal ? out * d * 1.2 : d - 0.6), 0.95, 2);
        }
      }
    });
  }
  function maple(cx, cy, r, tone) {
    const pts = [];
    const lens = [1, 0.45, 0.9, 0.4, 0.7, 0.25, 0.25, 0.25, 0.7, 0.4, 0.9, 0.45];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * TAU / 12 + 0.25;
      pts.push([cx + Math.cos(a) * r * lens[i], cy + Math.sin(a) * r * lens[i] * 0.85]);
    }
    layer(() => poly(pts, tone), 1);
    for (const i of [0, 2, 10, 4, 8]) line(cx, cy, cx + (pts[i][0] - cx) * 0.65, cy + (pts[i][1] - cy) * 0.65, 1, 1);
    line(cx, cy, cx - 3, cy + r * 0.8, 0, 2);
  }
  function scene(f, p) {
    for (let i = 4; i >= 1; i--) {
      const j = (i % 2) * 2 - 1, y = i * 4;
      sheet([[16 + j, 22 + y], [56 + j, 20 + y], [61 + j, 40 + y], [7 + j, 42 + y]], i * 100, i % 2 ? [0.4, 0.85] : [0.65, 1]);
    }
    const lift = 0.5 - 0.5 * cos(p);
    const a = lift * 11, flutter = sin(p * 3) * lift * 2;
    sheet([[16, 22], [56 - a * 0.5, 20 - a], [61 - a, 40 - a - flutter], [7, 42]], 7, [0.9, 1]);
    for (let i = 0; i < 34; i++) {
      const u = hash(i + 3), v = hash(i + 77);
      const x = 17 - 7 * v + u * 38, y = 24 + v * 15 - u * u * a * (1 - v * 0.3);
      line(x, y, x + 0.8 + hash(i) , y + hash(i + 9) - 0.5, 0.15, 1);
    }
    maple(23, 33, 11, [0.1, 0.6]);
    maple(46 - a * 0.45, 34 - a * 0.75, 9, [0.3, 0.75]);
    if (a > 7) maple(56, 10 + sin(p * 2) * 2, 5, 0.3);
    if (lift > 0.3) for (let i = 0; i < 3; i++) {
      const x = 8 + i * 3, y = 12 + i * 4 + sin(p + i) * 2;
      layer(() => line(x, y, x + 2.5, y - 1, 1, 2), 1);
    }
    if (f % 24 < 8) spark(60, 25, 5);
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
return washi_stack_mono;
},
function(){
const sunscreen_tube_mono = (() => {
  // 日焼け止め 1bit 12fps 48コマ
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

  view(2.3, 34, 33.8);
  function scene(f, p) {
    const t = f / N;
    const len = 0.5 - 0.5 * cos(p);
    const sx = 51, sy = 16;
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + t * TAU / 8;
      layer(() => seg(sx + cos(a) * 8, sy + sin(a) * 8, sx + cos(a) * 11, sy + sin(a) * 11, 1.4, 0.6, 1));
    }
    layer(() => ell(sx, sy, 6.5, 6.5, [0.55, 1]));
    layer(() => box(10, 24, 26, 38, [0.55, 1], 8));
    layer(() => box(10, 42, 26, 16, [0.1, 0.65], 1));
    layer(() => box(13, 59, 20, 4, [0.1, 0.65], 2));
    layer(() => box(16, 18, 14, 8, [0.15, 0.7], 2));
    for (let x = 18; x < 29; x += 3) line(x, 19, x, 24, 0, 1);
    layer(() => box(19, 13, 8, 6, [0.55, 1], 1));
    layer(() => ell(23, 41, 7, 7, [0.75, 1]));
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      line(23 + cos(a) * 8.8, 41 + sin(a) * 8.8, 23 + cos(a) * 10.5, 41 + sin(a) * 10.5, 1, 2);
    }
    ell(21, 40, 0.9, 1.1, 0); ell(25.4, 40, 0.9, 1.1, 0);
    path([[20.8, 43], [22, 44.4], [24.4, 44.4], [25.6, 43]], 0, 2);
    line(13.5, 29, 13.5, 39, 1, 2); line(31, 30, 31, 38, 0.35, 1);
    layer(() => {
      curve(bez([23, 12], [23, 12 - 9 * len], [23 + 11 * len, 10 - 2 * len], 8), 2.8, 2.2 + len, [0.7, 1]);
      ell(23 + 11 * len, 11 - 3 * len, 2 + 2.2 * len, 1.8 + 1.8 * len, [0.75, 1]);
    });
    const glow = f % 12 < 6;
    const pts = [];
    for (let i = 0; i <= 14; i++) { const a = Math.PI * 0.5 + i / 14 * Math.PI * 0.52; pts.push([54 + Math.cos(a) * 16, 13 + Math.sin(a) * 26]); }
    pts.reverse();
    layer(() => curve(pts, 2, 2, glow ? 1 : [0.5, 0.9]));
    for (let i = 0; i < 3; i++) {
      const u = (t * 3 + i / 3) % 1;
      const hx = 41 + i * 4, hy = 33 + i * 4;
      const x = sx - 1 + (hx - sx + 1) * u, y = sy + 9 + (hy - sy - 9) * u;
      if (u < 0.7) layer(() => line(x, y, x - 1.2, y + 2.4, 1, 2), 1);
      else { const v = (u - 0.7) / 0.3; bubble(hx + 4 + v * 9, hy + 3 - v * 2, 0.9); spark(hx + 2, hy + 3, 3); }
    }
    if (f % 24 < 8) spark(7, 18, 5);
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
return sunscreen_tube_mono;
}
]);
