window.pixelBatch("4651-mono",[
function(){
const bathysphere_mono = (() => {
  // 深海潜水球 1bit 12fps 48コマ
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

  view(2.26, 33.5, 34);
  function scene(f, p) {
    const y = R(2 * sin(p)), cx = 29, cy = 37 + y;
    // 吊り鎖
    for (let i = 0; i < 4; i++) {
      const ly = 6 + i * 3.5 + (i * y) / 4;
      layer(() => {
        if (i % 2 === 0) { ell(cx, ly + 1, 3, 3, [0.3, 1]); ell(cx, ly + 1, 1, 1.4, 0); }
        else seg(cx, ly - 1, cx, ly + 3, 1.3, 1.3, [0.35, 1]);
      });
    }
    // 探照灯の光
    const a = 0.32 + 0.3 * sin(p * 2), lx = 50, ly = 43 + y;
    const fan = (r0, r1, da) => [[lx + cos(a - da * 0.4) * r0, ly + sin(a - da * 0.4) * r0], [lx + cos(a - da) * r1, ly + sin(a - da) * r1],
      [lx + cos(a) * (r1 + 1), ly + sin(a) * (r1 + 1)], [lx + cos(a + da) * r1, ly + sin(a + da) * r1], [lx + cos(a + da * 0.4) * r0, ly + sin(a + da * 0.4) * r0]];
    layer(() => poly(fan(4, 11.5, 0.42), (X, Y) => (X + Y) % 4 === 0 && X % 2 === 0 ? 0.3 : 1), 2);
    // 脚
    layer(() => { seg(18, cy + 15, 14, cy + 21, 2.2, 2.2, [0.2, 0.8]); seg(40, cy + 15, 44, cy + 21, 2.2, 2.2, [0.2, 0.8]); });
    layer(() => { seg(10, cy + 22, 18, cy + 22, 1.6, 1.6, [0.3, 1]); seg(40, cy + 22, 48, cy + 22, 1.6, 1.6, [0.3, 1]); });
    layer(() => box(cx - 6, cy - 24, 13, 6, [0.25, 1], 2));
    layer(() => ell(cx, cy, 20, 20, [0.04, 0.95]));
    ell(cx - 12, cy - 9, 2, 4.5, 1, 0.8);
    // 帯と鋲
    const band = [];
    for (let x = -19; x <= 19; x += 2) band.push([cx + x, cy + 10.5 + 4 * Math.sqrt(1 - x * x / 400)]);
    path(band, 0, 9); path(band, 0.78, 5);
    for (let x = -16; x <= 16; x += 6) { const by = cy + 10.5 + 4 * Math.sqrt(1 - x * x / 400); ell(cx + x, by, 1.3, 1.3, 0); ell(cx + x - 0.2, by - 0.3, 0.7, 0.7, 1); }
    // 丸窓
    layer(() => ell(cx, cy - 2, 12, 12, [0.45, 1]));
    layer(() => ell(cx, cy - 2, 8, 8, [0, 0.42]));
    path([[cx - 5.5, cy - 3], [cx - 4, cy - 6], [cx - 1, cy - 7.5]], 1, 3);
    ell(cx + 3, cy + 2, 1.2, 1.2, 1);
    for (let k = 0; k < 8; k++) {
      const q = k * TAU / 8 + 0.39;
      ell(cx + 10 * cos(q), cy - 2 + 10 * sin(q), 1.1, 1.1, 0);
    }
    layer(() => box(44, ly - 3, 6, 7, [0.2, 0.9], 1));
    layer(() => ell(50, ly, 3, 4.5, [0.5, 1]));
    ell(50.8, ly, 1.4, 2.8, 1);
    // 泡
    for (let i = 0; i < 6; i++) {
      const u = ((f / N) * (i % 2 + 1) + hash(i + 3)) % 1;
      const bx = [7, 11, 53, 58, 47, 14][i] + sin(u * TAU * 2 + i) * 2;
      bubble(bx, 58 - u * 50, 1.2 + (i % 3) * 0.4);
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
return bathysphere_mono;
},
function(){
const noh_stage_mono = (() => {
  // 能舞台 1bit 12fps 48コマ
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
  function pine(x, y, rx, ry) {
    layer(() => { ell(x, y, rx, ry, [0.02, 0.45]); ell(x - rx * 0.6, y + 1, rx * 0.55, ry * 0.8, [0.02, 0.4]); ell(x + rx * 0.6, y + 1, rx * 0.55, ry * 0.8, [0.02, 0.4]); });
    for (let k = -2; k <= 2; k++) line(x + k * rx * 0.42 - 0.8, y - ry * 0.35 + Math.abs(k) * 0.4, x + k * rx * 0.42 + 0.8, y - ry * 0.35 + Math.abs(k) * 0.4, 1, 1);
  }
  function scene(f, p) {
    const lift = R(6 * Math.max(0, sin(p)));
    // 鏡板と松
    layer(() => box(26, 20, 32, 29, 0.93));
    for (let x = 30; x < 58; x += 5) line(x, 21, x, 47, 0.3, 1);
    layer(() => curve([[39, 48], [40, 41], [45, 36], [42, 30], [43, 25]], 3.2, 1.2, [0.05, 0.55]));
    layer(() => seg(43, 36, 50, 33, 1.2, 0.8, 0.15), 1);
    pine(42, 25, 8, 4);
    pine(51, 33, 5, 3);
    pine(34, 34, 6, 3);
    pine(49, 41, 5, 2.6);
    // 橋掛かり
    layer(() => box(5, 30, 17, 19, stripes(0.3, 0.05, 8, 2, 1, 0)));
    layer(() => poly([[5, 23], [22, 25], [23, 30], [5, 29]], stripes(0.45, 0, 5, 2, 1, -1)));
    line(5, 23, 21, 25, 1, 2);
    // 揚幕
    layer(() => {
      const tones = [0.35, 0.95, 0.15, 1, 0.55];
      const bottom = 47 - lift;
      for (let x = 6; x <= 15; x++) {
        const wob = sin(p * 2 + x * 0.8) * (lift ? 1 : 0);
        box(x, 31, 1.3, bottom + wob - 31, tones[Math.floor((x - 6) / 2)]);
      }
    });
    line(5.5, 31, 15.5, 31, 0, 2);
    layer(() => box(5, 47, 20, 4, [0.15, 0.7]));
    for (const x of [6, 13, 20]) layer(() => rect(x, 43, 2, 5, 0.75), 1);
    layer(() => rect(5, 42, 18, 2, 0.95), 1);
    // 舞台床
    layer(() => poly([[22, 47], [60, 47], [63, 52], [20, 52]], [0.7, 1]));
    for (let x = 26; x < 60; x += 6) line(x, 48, x - 1, 51, 0, 1);
    layer(() => box(21, 53, 42, 6, 0.22));
    for (let x = 25; x < 61; x += 6) rect(x, 54, 2, 4, 0);
    line(22, 53, 62, 53, 1, 1);
    layer(() => box(6, 52, 3, 8, [0.15, 0.8]));
    layer(() => box(14, 52, 3, 8, [0.15, 0.8]));
    layer(() => box(30, 59, 24, 4, [0.35, 1], 1));
    // 柱
    for (const x of [23, 57]) layer(() => box(x, 20, 4, 31, [0.2, 1]));
    // 屋根
    layer(() => poly([[30, 7], [53, 7], [57, 14], [63, 16], [62, 21], [52, 20], [31, 20], [21, 21], [20, 16], [26, 14]], [0.05, 0.45]));
    for (let x = 27; x <= 57; x += 4) line(x + (x - 41) * -0.15, 10, x, 19, 0, 2);
    layer(() => box(29, 5, 26, 4, [0.4, 1], 1));
    line(22, 20, 61, 20, 1, 1);
    layer(() => box(24, 22, 36, 3, [0.15, 0.65]));
    // 灯り
    [27, 55].forEach((x, i) => {
      const hot = sin(p * 3 + i * 2) > 0;
      layer(() => {
        box(x - 2, 40, 6, 7, hot ? 1 : 0.72, 2);
        rect(x - 2, 39, 6, 2, 0); rect(x, 47, 2, 3, 0); rect(x - 2, 49, 6, 2, 0);
      });
      line(x + 0.5, 41.5, x + 0.5, 45, 0, 1);
      if (hot) { line(x - 5, 43, x - 3.5, 43, 1, 2); line(x + 4.5, 43, x + 6, 43, 1, 2); }
    });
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
return noh_stage_mono;
},
function(){
const nemophila_mono = (() => {
  // ネモフィラの花群れ 1bit 12fps 48コマ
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
  function scene(f, p) {
    const sway = (x, k) => 2 * k * sin(p - x * 0.11);
    layer(() => ell(34, 57, 22, 5, [0.1, 0.5]));
    // 葉の株
    const leaves = [];
    for (let i = 0; i < 34; i++) {
      const u = hash(i + 1), v = hash(i + 101);
      const x = 10 + u * 48, top = 33 + Math.pow((x - 34) / 25, 2) * 16;
      leaves.push([x, top + v * (56 - top), (x - 34) / 30 + (hash(i + 7) - 0.5) * 1.4]);
    }
    leaves.sort((a, b) => a[1] - b[1]);
    ell(34, 49, 22, 10, 0.18);
    leaves.forEach((l, i) => {
      const d = sway(l[0], (60 - l[1]) / 40), tone = [0.05, i % 3 ? 0.65 : 0.95];
      layer(() => {
        ell(l[0] + d, l[1], 2.2, 5, tone, l[2]);
        ell(l[0] + d - 3, l[1] + 2, 3.4, 1.6, tone, l[2]);
      }, 1);
    });
    // 花
    const flowers = [[20, 20, 7], [45, 16, 7], [33, 27, 7.5], [13, 35, 6], [55, 30, 6.5], [24, 41, 6.5], [46, 39, 7], [35, 12, 5.5], [56, 46, 5], [13, 49, 5], [36, 49, 6]];
    flowers.forEach((q, n) => {
      const d = sway(q[0], 1), x = 34 + (q[0] - 34) * 0.95 + d, y = q[1] + sin(p - q[0] * 0.11 + 1.3), r = q[2];
      layer(() => line(q[0] * 0.6 + 14, 54, x, y, 0.8, 2), 1);
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5 + n * 0.35 + d * 0.06;
        const px = x + cos(a) * r * 0.55, py = y + sin(a) * r * 0.55;
        layer(() => ell(px, py, r * 0.47, r * 0.47, (X, Y) => {
          const dd = Math.hypot(X - OX - x * K, Y - OY - y * K) / (r * K);
          return dd < 0.46 ? 1 : clamp(1.25 - dd * 0.75, 0.3, 0.75);
        }), 2);
      }
      ell(x, y, r * 0.4, r * 0.4, 1);
      for (let k = 0; k < 5; k++) {
        const a = Math.PI / 2 + k * TAU / 5 + n * 0.35;
        ell(x + cos(a) * r * 0.4, y + sin(a) * r * 0.4, 0.55, 0.55, 0);
      }
      ell(x, y, 1.1, 1.1, 0);
      put(R(OX + x * K) - 1, R(OY + y * K) - 1, 1);
    });
    spark(8, 18 + sin(p) * 2, f % 24 < 12 ? 5 : 3);
    spark(60, 14, f % 24 < 12 ? 3 : 5);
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
return nemophila_mono;
},
function(){
const temari_sushi_mono = (() => {
  // 手まり寿司 1bit 12fps 48コマ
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

  view(2.28, 34, 36);
  function ball(x, y, kind, hop) {
    y -= hop;
    layer(() => ell(x, y + 1, 8.6, 8.2, [0.6, 1]));
    for (let k = 0; k < 6; k++) { const gx = x - 6 + k * 2.4, gy = y + 4 + (k % 2) * 2 + (k === 2 || k === 3 ? 1.5 : 0); line(gx, gy, gx + 0.7, gy, 0.1, 1); }
    const tone = [[0.45, 0.9], [0.02, 0.36], [0.15, 0.62], [0.75, 1], [0.6, 0.95]][kind];
    layer(() => ell(x, y, 9.2, 8.6, (X, Y) => {
      const lx = (X - OX) / K, ly = (Y - OY) / K;
      const edge = y + 2 - Math.pow((lx - x) / 9, 2) * 4 + (kind === 2 ? ((Math.floor(lx / 2) & 1) ? 1 : -1) : 0);
      if (ly > edge) return -1;
      const nx = (lx - x) / 9.2, ny = (ly - y) / 8.6;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((l + 0.3) / 1.1, 0, 1);
    }));
    if (kind === 0) for (let k = -1; k <= 1; k++) line(x + k * 4 - 2, y - 6 + Math.abs(k), x + k * 4 + 2, y - 1, 1, 3);
    if (kind === 1) { line(x - 6, y - 1, x - 2, y - 6, 1, 2); line(x, y, x + 4, y - 5, 0.75, 2); }
    if (kind === 2) {
      line(x - 6, y - 1, x + 5, y - 6, 1, 2);
      line(x - 3, y - 2, x - 3, y - 5, 1, 1); line(x + 1, y - 4, x + 4, y - 2, 1, 1);
      layer(() => ell(x, y - 7, 2.6, 2.2, [0.6, 1]));
    }
    if (kind === 3) {
      layer(() => poly([[x - 2, y - 8.4], [x + 3, y - 8.4], [x + 3, y + 3.5], [x - 2, y + 3.5]], stripes(0.08, 0.5, 5, 1, 1, 1)));
      for (const d of [[-6, -3], [-5, 0], [6, -4], [5.5, -1]]) ell(x + d[0], y + d[1], 0.6, 0.6, 0.2);
    }
    if (kind === 4) {
      for (let k = -1; k <= 1; k++) line(x + k * 4 - 1, y - 6 + Math.abs(k), x + k * 4 + 1, y, 0, 1);
      layer(() => { seg(x, y - 7.5, x + 2, y - 10, 1, 0.8, 0.2); seg(x, y - 7.5, x - 2, y - 9.5, 1, 0.8, 0.2); }, 1);
    }
    line(x - 4.5, y - 4.5, x - 3, y - 6, 1, 3);
  }
  function scene(f) {
    layer(() => ell(34, 47, 29, 16, 0.08));
    layer(() => ell(34, 45, 29, 15, [0.3, 0.7]));
    layer(() => ell(34, 45, 26, 12.5, [0, 0.2]));
    for (let a = 0; a < TAU; a += 0.3) ell(34 + 27.5 * cos(a), 45 + 13.8 * sin(a), 0.7, 0.7, 1);
    const spots = [[18, 33, 0], [34, 29, 2], [50, 33, 3], [23, 46, 1], [43, 46, 4]];
    spots.forEach((s, i) => {
      const k = (f - i * 8 + N) % N;
      ball(s[0], s[1], s[2], k < 12 ? 7 * sin(k / 12 * Math.PI) : 0);
    });
    layer(() => ell(52, 49, 4, 2.6, [0.55, 1]));
    layer(() => ell(55, 46, 3.4, 2.4, [0.55, 1], 0.5));
    layer(() => poly([[7, 46], [14, 41], [12, 46], [16, 49], [9, 50]], 0.35));
    line(9, 46.5, 13, 43.5, 1, 1);
    if (f % 16 < 8) spark(59, 23, 5); else spark(9, 21, 5);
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
return temari_sushi_mono;
},
function(){
const yamata_orochi_mono = (() => {
  // 八岐大蛇 1bit 12fps 48コマ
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

  view(2.3, 33.5, 35);
  const scales = (X, Y) => { const r = Math.floor(Y / 4), u = (X + (r & 1) * 3) % 6, v = Y % 4; return (v === 3 && u > 0 && u < 5) || (v === 2 && (u === 0 || u === 5)) ? 0.05 : -1; };
  function head(x, y, dir, i, f) {
    layer(() => {
      seg(x - dir * 2, y - 3, x - dir * 5, y - 7, 1.5, 0.6, 1);
      ell(x, y, 5, 4.6, [0.2, 0.85]);
      ell(x + dir * 4, y + 1, 4, 3, [0.25, 0.85]);
    });
    line(x + dir * 1, y + 2, x + dir * 7, y + 2, 0, 2);
    line(x + dir * 6, y + 3, x + dir * 6, y + 3.4, 1, 2); line(x + dir * 3, y + 3, x + dir * 3, y + 3.4, 1, 2);
    ell(x + dir * 7, y, 0.6, 0.6, 0);
    if ((f + i * 11) % N < 2) line(x, y - 1, x + dir * 3, y - 1, 0, 2);
    else {
      ell(x + dir * 1.4, y - 1.4, 2.1, 1.9, 0);
      ell(x + dir * 1.4, y - 1.4, 1.3, 1.1, 1);
      ell(x + dir * 1.8, y - 1.3, 0.4, 1, 0);
      line(x - dir * 0.5, y - 4, x + dir * 3.5, y - 2.8, 0, 2);
    }
    if ((f + i * 7) % 16 < 6) {
      const tx = x + dir * 7, ty = y + 3;
      layer(() => { line(tx, ty, tx + dir * 2, ty + 1, 1, 2); line(tx + dir * 2, ty + 1, tx + dir * 3, ty, 1, 1); line(tx + dir * 2, ty + 1, tx + dir * 3, ty + 2, 1, 1); }, 1);
    }
  }
  function scene(f, p) {
    const heads = [[22, 15, -1], [42, 14, 1], [15, 28, -1], [51, 23, 1], [31, 23, -1], [16, 43, -1], [42, 33, 1], [51, 41, 1]];
    layer(() => curve([[46, 55], [54, 58], [59, 54], [57, 49]], 4, 1, [0.1, 0.7]));
    heads.forEach((h, i) => {
      const x = h[0] + 2 * sin(p + i * 1.7), y = h[1] + 2 * cos(p * (i % 2 ? 1 : 2) + i * 2.3);
      const bx = 34 + (h[0] - 34) * 0.28, mx = 34 + (h[0] - 34) * 0.35 - h[2] * 5 + 3 * sin(p + i * 2.1);
      const way = bez([bx, 52], [mx, (y + 52) / 2 - 4], [x - h[2] * 2, y + 1], 8);
      layer(() => curve(way, 4.6, 2.8, [0.05, 0.62]));
      for (let k = 1; k < 8; k++) line(way[k][0] + h[2] * 0.2, way[k][1] + 1, way[k][0] + h[2] * 2.2, way[k][1] + 0.4, 1, 1);
      head(x, y, h[2], i, f);
    });
    layer(() => ell(33, 54, 19, 9, [0.04, 0.7]));
    ell(33, 53, 17, 6, scales);
    layer(() => ell(33, 57, 12, 5.5, [0.7, 1]));
    for (let y = 54; y <= 61; y += 3) line(25, y, 41, y, 0, 1);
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
return yamata_orochi_mono;
},
function(){
const lederhosen_mono = (() => {
  // 革の半ズボン民族服 1bit 12fps 48コマ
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

  view(2.3, 34, 33.3);
  function edelweiss(x, y) {
    for (let k = 0; k < 6; k++) seg(x, y, x + cos(k * TAU / 6) * 2.6, y + sin(k * TAU / 6) * 2.6, 0.8, 0.5, 1);
    ell(x, y, 0.9, 0.9, 0.2);
  }
  function scene(f, p) {
    const hy = sin(p), sw = sin(p * 2);
    const skin = [0.6, 0.98], leather = [0.02, 0.5];
    // シャツ
    layer(() => { ell(17, 27, 8, 6.5, [0.65, 1], -0.5); ell(51, 27, 8, 6.5, [0.65, 1], 0.5); });
    layer(() => { seg(13, 30, 11, 37, 3, 2.6, skin); seg(55, 30, 57, 37, 3, 2.6, skin); });
    layer(() => { ell(11, 39, 3, 3, skin); ell(57, 39, 3, 3, skin); });
    layer(() => { seg(15, 30, 13, 32, 3.5, 3.5, 0.95); seg(53, 30, 55, 32, 3.5, 3.5, 0.95); });
    layer(() => poly([[19, 22], [28, 20], [40, 20], [49, 22], [47, 41], [21, 41]], [0.75, 1]));
    layer(() => { poly([[27, 19], [34, 24], [29, 27]], 1); poly([[41, 19], [34, 24], [39, 27]], 1); });
    ell(34, 28, 0.8, 0.8, 0); ell(34, 30, 0.8, 0.8, 0);
    // 半ズボン
    layer(() => poly([[20, 40], [48, 40], [52, 58], [37, 59], [34, 49], [31, 59], [16, 58]], leather));
    layer(() => poly([[16, 55], [31, 56], [31, 61], [16, 60]], [0.2, 0.65]));
    layer(() => poly([[37, 56], [52, 55], [52, 60], [37, 61]], [0.1, 0.5]));
    for (let x = 18; x <= 30; x += 3) { ell(x, 58.3, 0.7, 0.7, 1); ell(x + 21, 58.3, 0.7, 0.7, 1); }
    layer(() => box(20, 39, 29, 4, [0.15, 0.6]));
    // 吊り帯
    layer(() => { seg(24, 21, 26, 39, 2, 2, [0.1, 0.55]); seg(44, 21, 42, 39, 2, 2, [0.1, 0.5]); });
    layer(() => box(23, 30, 23, 8, 0.2, 2));
    line(25, 31.3, 43, 31.3, 1, 1); line(25, 36, 43, 36, 1, 1);
    edelweiss(34, 33.6);
    for (const x of [27.5, 40.5]) { ell(x - 1, 33, 1.6, 0.9, 1, 0.7); ell(x + 1, 34.4, 1.6, 0.9, 1, 0.7); }
    for (const x of [25, 43]) layer(() => ell(x, 40, 1.8, 1.8, [0.6, 1]));
    // 前当て
    path([[25, 44], [25, 48.3], [43, 48.3], [43, 44]], 1, 1);
    for (const x of [29, 34, 39]) ell(x, 45.3, 0.9, 0.9, 1);
    // 帽子
    layer(() => curve(bez([40, 10 + hy], [46 + sw * 2, 5 + hy], [52 + sw * 3, 4 + hy - sw], 8), 2.6, 0.8, 1));
    path(bez([41, 10 + hy], [46 + sw * 2, 5.4 + hy], [51 + sw * 3, 4 + hy - sw], 6), 0, 1);
    layer(() => ell(34, 10 + hy, 11, 7, [0.05, 0.6]));
    layer(() => ell(34, 15 + hy, 18, 3.5, [0.15, 0.7]));
    layer(() => box(24, 11 + hy, 21, 3, stripes(0.95, 0.2, 5, 2, 1, 1)));
    layer(() => ell(42, 11 + hy, 2.4, 2.4, [0.1, 0.6]));
    ell(41.3, 10.3 + hy, 0.8, 0.8, 1);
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
return lederhosen_mono;
},
function(){
const gecko_yamori_mono = (() => {
  // ヤモリ 1bit 12fps 48コマ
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

  view(2.3, 33, 33);
  const skin = [0.35, 0.96];
  function hand(x, y, dir) {
    layer(() => {
      for (let k = 0; k < 4; k++) {
        const a = dir + (k - 1.5) * 0.75, ex = x + cos(a) * 6, ey = y + sin(a) * 6;
        seg(x, y, ex, ey, 1.2, 1, skin);
        ell(ex, ey, 2, 2, [0.7, 1]);
      }
      ell(x, y, 3, 3, skin);
    });
  }
  function scene(f, p) {
    const tail = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      tail.push([33 + sin(u * 3.2) * 13 + sin(p - u * 4) * 5 * u, 43 + u * 19 - u * u * 6 * (1 + 0.4 * cos(p - 1))]);
    }
    layer(() => curve(tail, 5.5, 1.1, skin));
    for (let k = 3; k < 13; k += 2) line(tail[k][0] - 1.5, tail[k][1], tail[k][0] + 1.5, tail[k][1], 0.1, 2);
    layer(() => { curve([[28, 29], [18, 31], [13, 24]], 3.6, 2.2, skin); curve([[40, 29], [50, 31], [54, 24]], 3.6, 2.2, skin); });
    layer(() => { curve([[28, 42], [17, 41], [15, 50]], 4, 2.4, skin); curve([[40, 42], [50, 40], [53, 48]], 4, 2.4, skin); });
    hand(12, 22, -2.1); hand(55, 22, -1.0); hand(13, 52, 2.3); hand(55, 50, 0.7);
    layer(() => ell(34, 35, 10, 14, skin));
    for (const s of [[30, 29], [37, 31], [32, 37], [39, 39], [31, 43], [35, 46], [35, 34]]) { ell(s[0], s[1], 1.3, 1.1, 0.15); put(R(OX + s[0] * K) - 1, R(OY + s[1] * K) - 2, 1); }
    layer(() => ell(34, 17, 14, 11, skin));
    layer(() => { ell(22, 13, 7.5, 7.5, skin); ell(46, 13, 7.5, 7.5, skin); });
    const k = (f + 12) % N;
    const lick = k < 16 ? sin(k / 16 * Math.PI) : 0;
    for (const e of [22, 46]) {
      layer(() => ell(e, 13, 5.6, 5.6, [0.55, 1]));
      ell(e, 13, 2, 4.4, 0);
      ell(e - 1.6, 11, 1.4, 1.4, 1);
      ell(e + 1.2, 15.2, 0.6, 0.6, 1);
    }
    path([[27, 22], [34, 24], [41, 22]], 0, 2);
    ell(31, 17.5, 0.8, 0.8, 0); ell(37, 17.5, 0.8, 0.8, 0);
    for (const x of [27.5, 40.5]) for (let j = -1; j <= 1; j++) line(x + j * 1.5, 19.5, x + j * 1.5 - 0.6, 21, 0.1, 1);
    if (lick > 0.05) {
      const end = [34 + 14 * lick, 23 - 13 * lick];
      layer(() => curve(bez([35, 23], [35 + 16 * lick, 25], end, 8), 2, 2.4, [0.45, 0.8]));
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
return gecko_yamori_mono;
},
function(){
const poutine_mono = (() => {
  // チーズがけポテトのプーティン 1bit 12fps 48コマ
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

  view(2.3, 33.5, 35);
  function steam(x, y, i, f) {
    const way = [];
    for (let k = 0; k < 8; k++) {
      const u = (k + (f % 12) / 3) / 12;
      way.push([x + sin(u * 8 + i * 2) * 2.2, y - u * 14]);
    }
    layer(() => { for (let k = 0; k < 7; k++) if ((k + i) % 4 !== 3) line(way[k][0], way[k][1], way[k + 1][0], way[k + 1][1], 1, 2); }, 1);
  }
  function curd(x, y, r) {
    layer(() => { ell(x, y, r, r * 0.8, [0.72, 1]); ell(x + r * 0.6, y + 1, r * 0.6, r * 0.55, [0.65, 1]); });
  }
  function scene(f, p) {
    layer(() => ell(30, 43, 25, 7, 0.65));
    const fries = [[10, 44, 8, 28], [17, 40, 14, 22], [24, 40, 26, 20], [31, 40, 29, 24], [37, 40, 44, 22], [45, 42, 51, 27], [52, 46, 57, 34], [15, 46, 30, 30], [40, 44, 24, 28], [48, 46, 36, 29], [7, 47, 20, 37], [33, 46, 50, 34], [12, 48, 27, 44], [50, 48, 33, 40]];
    fries.forEach((q, i) => layer(() => seg(q[0], q[1], q[2], q[3], 2.5, 2.5, [0.4, i % 2 ? 0.95 : 1])));
    layer(() => {
      ell(29, 36, 13, 5.5, [0.05, 0.42]); ell(19, 40, 7, 4, [0.05, 0.4]); ell(40, 41, 9, 4.5, [0.05, 0.4]);
      [[20, 41, 49], [31, 38, 47], [44, 43, 50]].forEach((d, i) => {
        const len = d[2] - d[1] + 1.5 * sin(p + i * 2);
        seg(d[0], d[1], d[0], d[1] + len, 1.8, 1.6, 0.18);
      });
    });
    line(23, 34, 29, 32.5, 1, 2); line(38, 40, 43, 39, 1, 2); line(17, 39, 19, 38.5, 1, 2);
    curd(17, 36, 4.5); curd(30, 31, 5); curd(42, 37, 4.6); curd(25, 43, 4); curd(36, 45, 4); curd(50, 44, 3.6); curd(13, 45, 3.5);
    const lift = R(4 * sin(p));
    const fx = 47, fy = 19 - lift;
    layer(() => curve(bez([33, 31], [fx - 7 + lift * 0.5, 29], [fx - 1, fy + 3], 9), 2.4, 1.1, 0.95));
    layer(() => curve(bez([36, 32], [fx + 2, 30 - lift * 0.3], [fx + 2, fy + 3], 9), 1.3, 0.8, 0.95), 1);
    layer(() => seg(fx + 3, fy - 3, fx + 11, fy - 9, 1.6, 2.2, [0.3, 1]));
    curd(fx, fy + 1, 5);
    layer(() => { seg(fx - 2, fy + 1, fx + 4, fy - 3, 0.8, 1.4, [0.3, 1]); seg(fx + 1, fy + 3, fx + 5, fy - 2, 0.8, 1.4, [0.3, 1]); }, 1);
    // 紙皿の手前（赤白の縦縞）
    const stripe = (X, Y) => {
      const lx = (X - OX) / K, ly = (Y - OY) / K;
      const u = lx + (ly - 54) * (lx - 30) * 0.012;
      const shade = clamp((lx - 8) / 48, 0, 1);
      return Math.floor((u + 40) / 5) % 2 === 0 ? 0.34 - 0.24 * shade : 1 - 0.22 * shade;
    };
    layer(() => poly([[5, 45], [14, 49], [30, 50], [46, 49], [56, 45], [50, 60], [42, 62], [18, 62], [11, 60]], stripe));
    path([[6, 46], [14, 50], [46, 50], [55, 46]], 0, 4); path([[6, 46], [14, 50], [46, 50], [55, 46]], 1, 2);
    steam(12, 26, 0, f); steam(24, 22, 1, f); steam(58, 36, 2, f);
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
return poutine_mono;
},
function(){
const soba_master_mono = (() => {
  // 蕎麦打ち職人 1bit 12fps 48コマ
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

  view(2.22, 34, 35);
  function scene(f, p) {
    const roll = sin(p * 2), ry = 46 + 4 * roll, lean = 1.2 * roll;
    const skin = [0.6, 1], samue = [0.02, 0.45], wood = [0.2, 0.75];
    layer(() => poly([[22, 27 + lean], [46, 27 + lean], [50, 46], [18, 46]], samue));
    layer(() => poly([[28, 26 + lean], [34, 36 + lean], [40, 26 + lean]], 0.95));
    line(29, 27 + lean, 37, 40 + lean, 1, 1); line(39, 27 + lean, 34, 36 + lean, 0, 2);
    const hy = 17 + lean;
    layer(() => box(31, hy + 7, 7, 5, skin));
    layer(() => ell(34, hy, 11, 10.5, [0.7, 1]));
    layer(() => { ell(34, hy - 6, 11.5, 5.5, [0, 0.3]); rect(23, hy - 5, 3, 7, 0.08); rect(43, hy - 5, 3, 7, 0.08); });
    layer(() => box(23, hy - 6, 23, 4, [0.75, 1], 1));
    layer(() => { ell(46, hy - 4, 2.5, 2, 0.95); seg(47, hy - 3, 51, hy, 1.5, 1, 0.9); });
    line(28, hy - 1.5, 31, hy - 0.5, 0, 2); line(37, hy - 0.5, 40, hy - 1.5, 0, 2);
    for (const x of [29.5, 38.5]) { ell(x, hy + 1.6, 1.2, 1.4, 0); put(R(OX + x * K) - 1, R(OY + (hy + 1.2) * K), 1); }
    line(34, hy + 3, 34.5, hy + 3.5, 0, 1); line(32, hy + 6, 36, hy + 6, 0, 2);
    for (const x of [26.5, 41.5]) for (let j = 0; j < 2; j++) line(x - 0.5 + j, hy + 4.6, x + j, hy + 3.8, 0.1, 1);
    // 台
    layer(() => poly([[10, 41], [58, 41], [63, 56], [5, 56]], [0.55, 0.9]));
    for (const gy of [44, 52]) line(11, gy, 24, gy - 0.5, 0.2, 1), line(44, gy + 1, 58, gy, 0.2, 1);
    layer(() => box(5, 56, 59, 5, wood));
    layer(() => { box(8, 61, 6, 3, 0.2); box(54, 61, 6, 3, 0.2); });
    const wide = 16 + 5 * (0.5 - 0.5 * cos(p));
    layer(() => ell(34, 48, wide, 6.8, [0.75, 1]));
    for (let i = 0; i < 40; i++) {
      const x = 9 + hash(i) * 50, y = 43 + hash(i + 50) * 12;
      put(R(OX + x * K), R(OY + y * K), i % 3 ? 1 : 0.1);
    }
    // 麺棒と腕
    layer(() => box(13, ry - 2, 43, 5, (X, Y) => clamp(1.05 - (Y - OY - (ry - 2.5) * K) / (5 * K) * 0.55, 0, 1), 2));
    layer(() => { box(8, ry - 1, 6, 3, wood, 1); box(55, ry - 1, 6, 3, wood, 1); });
    layer(() => curve([[23, 30 + lean], [14, 36], [17, ry - 2]], 4.6, 3, samue));
    layer(() => curve([[45, 30 + lean], [54, 36], [51, ry - 2]], 4.6, 3, samue));
    for (const x of [18, 50]) {
      layer(() => ell(x, ry, 4.2, 3.6, [0.65, 1]));
      line(x - 1.3, ry + 1, x - 1.3, ry + 3, 0, 1); line(x + 1, ry + 1, x + 1, ry + 3, 0, 1);
    }
    // 打ち粉
    for (let i = 0; i < 14; i++) {
      const u = (f / 24 + hash(i + 9)) % 1, side = i % 2 ? 1 : -1;
      const x = 34 + side * (16 + hash(i) * 8 + u * 6), y = 50 - sin(u * Math.PI) * (6 + hash(i + 3) * 14);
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
return soba_master_mono;
},
function(){
const water_electrolysis_mono = (() => {
  // 水の電気分解装置 1bit 12fps 48コマ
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
  function tube(x, level, f, rate, seed) {
    layer(() => box(x, 8, 11, 45, [0.7, 1], 4));
    box(x + 1.6, level, 7.8, 51 - level, (X) => clamp(0.62 - (X - OX - (x + 2) * K) / (8 * K) * 0.4, 0, 1));
    line(x + 1.5, level, x + 9, level, 0, 2);
    for (let y = 12; y < 50; y += 5) line(x + 7.5, y, x + 9, y, 0, 1);
    line(x + 2.3, 12, x + 2.3, Math.max(12, level - 2), 0.3, 1);
    layer(() => box(x + 4, 44, 3, 9, [0, 0.6]));
    for (let i = 0; i < rate; i++) {
      const u = (f / 24 + i / rate + hash(seed + i) * 0.1) % 1;
      const by = 46 - u * (44 - level);
      const bx = x + 5 + sin(u * TAU * 2 + i) * 2.4;
      if (by > level + 1) bubble(bx, by, i % 2 ? 0.8 : 1.4);
    }
    layer(() => box(x - 1, 51, 13, 4, [0, 0.45], 1));
    layer(() => { box(x + 2, 5, 7, 4, [0.3, 1], 1); box(x, 6, 11, 2, 0.15); });
  }
  function scene(f, p) {
    const t = f / N;
    const u = t < 0.82 ? t / 0.82 : 1 - (t - 0.82) / 0.18;
    const lv1 = 17 + 18 * u, lv2 = 17 + 9 * u;
    layer(() => box(31, 16, 6, 28, [0.75, 1]));
    box(32.5, 27 - 7 * u, 3, 15 + 7 * u, 0.45);
    layer(() => ell(34, 13, 8, 7, [0.6, 1]));
    layer(() => ell(34, 15, 5.5, 3.5, 0.45), 1);
    ell(31, 10, 1.5, 1, 1, -0.6);
    layer(() => box(18, 38, 32, 6, [0.7, 1]));
    rect(19, 40, 30, 3, 0.45); line(19, 40, 48, 40, 1, 1);
    tube(11, lv1, f, 7, 3);
    tube(46, lv2, f, 4, 17);
    layer(() => curve([[16, 54], [10, 58], [14, 60], [21, 60]], 1.2, 1.2, 0.35));
    layer(() => curve([[52, 54], [58, 58], [54, 60], [47, 60]], 1.2, 1.2, 0));
    layer(() => box(21, 54, 27, 9, [0.55, 1], 2));
    layer(() => box(36, 54, 12, 9, [0, 0.35], 1));
    layer(() => box(18, 57, 3, 4, [0.3, 1]));
    line(25.5, 58.5, 30.5, 58.5, 0, 2); line(28, 56, 28, 61, 0, 2);
    line(39.5, 58.5, 44.5, 58.5, 1, 2);
    if (f % 8 < 4) spark(7, 45, 3); else spark(61, 45, 3);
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
return water_electrolysis_mono;
}
]);
