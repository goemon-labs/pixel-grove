window.pixelBatch("5791-mono",[
function(){
const trunk_table_mono = (() => {
  // 旅行鞄のローテーブル　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const lower = make(() => {
    for (const [x, y] of [[15, 46], [49, 46]]) part(() => { poly([[x, y], [x + 4, y], [x + 3, 56], [x + 1, 56]], 0.2); }, 2);
    for (const [x, s] of [[7, -1], [56, 1]]) {
      part(() => { poly([[x, 49], [x + 5, 49], [x + 4 + s, 62], [x + 1 + s, 62]], (X) => (X < x + 2.2 ? 0.75 : 0.25)); }, 2);
      part(() => { rect(x + s, 60, 5, 3, (X, Y) => (Y < 61 ? 1 : 0.5)); }, 2);
    }
    part(() => {
      rect(6, 34, 56, 19, (x, y) => (y < 35.5 ? 0.8 : y > 50.5 ? 0.08 : (y % 5 < 1 || hash(x / 2, y) > 0.9) ? 0.12 : 0.34));
    }, 2);
    for (const x of [16, 47]) {
      part(() => { rect(x, 34, 5, 19, (X) => (X < x + 1.2 ? 0.45 : 0.04)); }, 2);
      part(() => { rect(x - 1, 36, 7, 5, (X, Y) => (Y < 37.5 ? 1 : 0.7)); rect(x + 1, 38, 3, 1.2, 0); }, 2);
    }
    for (let x = 9; x < 61; x += 5) ell(x + 0.5, 50, 0.9, 0.9, 1);
    for (const [x, y] of [[6, 34], [57, 34], [6, 48], [57, 48]]) part(() => { rect(x, y, 5, 5, (X, Y) => (X + Y < x + y + 4 ? 1 : 0.65)); ell(x + 2, y + 2, 0.8, 0.8, 0); }, 2);
    part(() => { rect(31, 34, 6, 6, 0.85); ell(34, 36.5, 1.1, 1.6, 0); }, 2);
    part(() => { ell(26, 44.5, 5, 5, [0.3, 1]); poly([[22.5, 46.5], [26, 40.5], [29.5, 46.5]], 1); line(23.5, 47.5, 28.5, 47.5, 0, 2); }, 2);
    part(() => { rect(36, 41, 9.5, 7.5, 0.85); rect(37, 43, 7.5, 1.2, 0); ell(40.5, 46, 1.3, 1.3, 0); }, 2);
  });
  function scene(f) {
    const ph = f * TAU / N;
    const gap = R(3 + Math.sin(ph) * 1.5);
    stamp(lower);
    part(() => { rect(8, 34 - gap, 52, gap, 1); if (gap > 2) rect(12, 33, 44, 1, (x) => (x % 2 < 1 ? 1 : 0.5)); });
    const ly = 34 - gap;
    part(() => {
      poly([[10, ly - 12], [58, ly - 12], [62, ly - 8], [62, ly], [6, ly], [6, ly - 8]], (x, y) => {
        if (y < ly - 10) return 0.85;
        if (y > ly - 3) return 0.18;
        return (x * 3 + y * 5) % 13 < 2 ? 0.75 : 0.48;
      });
    }, 2);
    for (const x of [16, 47]) part(() => { rect(x, ly - 12, 5, 12, (X) => (X < x + 1.2 ? 0.45 : 0.04)); }, 2);
    for (let x = 9; x < 61; x += 5) ell(x + 0.5, ly - 1.8, 0.8, 0.8, 1);
    for (const [x, y] of [[6, ly - 8], [57, ly - 5]]) part(() => { rect(x, y, 5, 5, 0.9); ell(x + 2, y + 2, 0.8, 0.8, 0); }, 2);
    part(() => { rect(30, ly - 3, 8, 6, (x, y) => (y < ly - 1 ? 1 : 0.6)); rect(32.5, ly - 0.5, 3, 1.2, 0); }, 2);
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 48 / 5) % N) / N;
      const s = k % 2 ? 1 : -1;
      const x = 34 + s * (4 + u * (14 + k * 2.5));
      const y = ly - 8 - Math.sin(u * Math.PI * 0.75) * 15 + (k % 3) * 2;
      const r = u < 0.15 ? 2.8 : u > 0.8 ? 2.8 : 4.3;
      part(() => {
        const p = [];
        for (let j = 0; j < 8; j++) {
          const a = j * Math.PI / 4 - Math.PI / 2, q = j % 2 ? r * 0.4 : r;
          p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
        }
        poly(p, k % 2 ? 0.75 : 1);
        ell(x, y, 0.8, 0.8, k % 2 ? 1 : 0.4);
      }, 2);
    }
  }
  function fx(f) {
    spark(10, 29 - 3, f % 16 < 8 ? 5 : 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return trunk_table_mono;
},
function(){
const basil_seed_drink_mono = (() => {
  // つぶつぶバジルシード飲料　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const BOTTLE = [[28, 11], [40, 11], [40, 19], [49, 28], [50, 32], [50, 59], [47, 63], [21, 63], [18, 59], [18, 32], [19, 28], [28, 19]];
  const glass = make(() => {
    part(() => { poly(BOTTLE, (x) => (x < 22 ? 1 : x > 46 ? 0.55 : 0.95)); });
  });
  const front = make(() => {
    part(() => { rect(27, 14, 15, 4, (x, y) => (y < 15 ? 0.8 : 0.3)); }, 2);
    part(() => {
      rect(26, 5, 17, 7, (x, y) => {
        const c = cylX(26, 17, 0.08, 0.85)(x);
        return y > 6.5 && (x - 28) % 3 < 1 ? c * 0.3 : c;
      });
    }, 2);
    part(() => { poly([[18, 46], [34, 49], [50, 46], [50, 55], [34, 58], [18, 55]], (x) => (x < 23 ? 0.8 : x > 44 ? 0.35 : 0.62)); }, 2);
    path([[18, 46], [34, 49], [50, 46], [50, 55], [34, 58], [18, 55], [18, 46]], 0, 3);
    for (const [x, y, rx, ry] of [[29, 53, 5, 2.6], [39, 53, 5, 2.6], [34, 51, 2.6, 3.6]]) part(() => { ell(x, y, rx, ry, [0.02, 0.65]); });
    line(26, 53, 32, 53, 1, 1.5); line(36, 53, 42, 53, 1, 1.5); line(34, 49, 34, 53.5, 1, 1.5);
    for (let y = 31; y < 45; y++) rect(20.5, y, 1.4, 1, 1);
    line(24, 26, 29, 21, 1, 3);
  }, 0);
  function scene(f) {
    const ph = f * TAU / N;
    stamp(glass);
    shape(20, 22, 48, 61.5, (x, y) => {
      const half = y < 31 ? 6 + (y - 20) * 0.85 : y > 59 ? 14.5 - (y - 59) : 14.5;
      if (Math.abs(x - 34) > half) return null;
      const s = 24 + Math.sin(x * 0.35 + ph * 2) * 0.8;
      if (y < s) return null;
      if (y < s + 1.2) return 0.1;
      if (x < 23) return 0.95;
      if (x > 44) return 0.55;
      return y > 54 ? 0.62 : 0.82;
    });
    for (let k = 0; k < 24; k++) {
      const h = 32;
      const base = (k * 23) % h;
      const y = 27 + ((base - f * h / N * (k % 4 === 0 ? 2 : 1)) % h + h) % h;
      const x = 24 + (k * 11) % 21 + Math.sin(ph * 2 + k) * 1.5;
      ell(x, y, 2, 2, 1);
      ell(x + 0.2, y + 0.2, 1.05, 1.05, 0);
    }
    stamp(front);
  }
  function fx(f) {
    if (f % 24 < 12) spark(45, 34, f % 24 < 6 ? 5 : 7);
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      spark(k ? 52 : 14, 30 - u * 16, u < 0.5 ? 5 : 3);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return basil_seed_drink_mono;
},
function(){
const finger_trap_mono = (() => {
  // 指が抜けない編み筒　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const half = 8 + pull * 4, rad = 10 - pull * 4, cy = 33;
    for (const s of [-1, 1]) {
      const fist = 34 + s * (half + 11), end = 34 + s * (half - 2);
      part(() => {
        const x0 = fist + s * 2 - 3;
        rect(x0, 46, 8, 14, cylX(x0, 8, s < 0 ? 0.05 : 0.25, s < 0 ? 0.55 : 0.85));
        rect(x0, 46, 8, 2.4, 1);
      }, 2);
      part(() => { ell(fist + s * 1, 40, 5.5, 8.5, [0.55, 1.15]); }, 2);
      part(() => {
        seg(end, cy, fist, cy + 1, 3.4, 4.1, 0.92);
        line(end, cy + 2.4, fist - s * 3, cy + 3.2, 0.55, 3);
      }, 2);
      for (let k = 0; k < 3; k++) part(() => { seg(fist + s * 1, 40 + k * 3.6, fist - s * 3, 40 + k * 3.6, 2, 2, 0.9); }, 2);
      line(fist - s * 1, cy - 2, fist - s * 1, cy + 2, 0.2, 2);
    }
    const L = 34 - half, Rr = 34 + half;
    part(() => {
      shape(L, cy - rad - 1, Rr, cy + rad + 1, (x, y) => {
        const v = (y - cy) / rad;
        if (Math.abs(v) > 1 || x < L || x > Rr) return null;
        const wrap = Math.asin(v) / (Math.PI / 2) * rad * (1.25 - pull * 0.5);
        const stretch = 0.85 + pull * 0.4;
        const a = (x - 34) / stretch + wrap, b = (x - 34) / stretch - wrap;
        const ia = Math.floor(a / 5), ib = Math.floor(b / 5);
        const darkTop = ((ia + ib) % 2 + 2) % 2 === 0;
        const across = darkTop ? ((b % 5) + 5) % 5 : ((a % 5) + 5) % 5;
        const light = v < -0.45 ? 0.15 : v > 0.55 ? -0.18 : 0;
        if (across < 1) return 0;
        return clamp((darkTop ? 0.24 : 0.92) + light + (across > 3.6 ? 0.12 : 0), 0, 1);
      });
    }, 2);
    for (const x of [L - 1, Rr - 1]) part(() => { rect(x, cy - rad, 3, rad * 2 + 1, cylX(x, 3, 0.2, 1)); }, 2);
  }
  function fx(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const pulling = Math.sin(ph * 2) > 0;
    for (const s of [-1, 1]) {
      const x = 34 + s * 12, d = pulling ? s : -s;
      const tip = x + d * 4;
      const arrow = [[x - d * 4, 12], [x, 12], [x, 9], [tip, 13.5], [x, 18], [x, 15], [x - d * 4, 15], [x - d * 4, 12]];
      stroke(arrow, 2.2, BLACK);
      stroke([[x - d * 4, 13.5], [tip - d, 13.5]], 1.4, WHITE);
      stroke([[x + d * 0.5, 11], [tip - d, 13.5], [x + d * 0.5, 16]], 0.7, WHITE);
    }
    if (pull > 0.85) spark(34, 33 - (10 - pull * 4) - 6, 7);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return finger_trap_mono;
},
function(){
const hurling_stick_mono = (() => {
  // ハーリングの打球　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const gx = 9, gy = 50;
  const turf = make(() => {
    part(() => { ell(34, 60, 25, 2.5, (x) => (x % 3 < 1 ? 0.6 : 0.2)); });
  });
  function pose(t) {
    let ang = -0.3, bx, by;
    if (t < 24) {
      const h = Math.abs(Math.sin(t / 8 * Math.PI));
      ang = -0.3 + (1 - h) * 0.07; bx = 49; by = 25 - h * 13;
    } else if (t < 32) {
      const u = (t - 24) / 8;
      ang = -0.3 - 0.75 * u; bx = 49; by = 25 - Math.sin(u * Math.PI / 2) * 15;
    } else if (t < 36) {
      const u = (t - 32) / 4;
      ang = -1.05 + u; bx = 49 + u * 2; by = 10 + u * 22;
    } else if (t < 42) {
      const u = (t - 36) / 6;
      ang = -0.05 - 0.55 * Math.sin(u * Math.PI / 2); bx = 51 + u * 6; by = 32 - u * 22;
    } else {
      const u = (t - 42) / 6;
      ang = -0.6 + 0.3 * u; bx = 49; by = 10 + u * u * 15;
    }
    return [ang, bx, by];
  }
  function scene(f) {
    const t = f % N;
    const [ang, bx, by] = pose(t);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (d, w) => [gx + ca * d - sa * w, gy + sa * d + ca * w];
    stamp(turf);
    for (let x = 12; x < 58; x += 5) {
      const sw = Math.sin(f * TAU / N * 2 + x);
      part(() => { line(x, 60.5, x + sw, 55.5 - (x % 3), 0.45, 3); line(x + 2, 61, x + 3, 57.5, 0.85, 2); });
    }
    part(() => {
      poly([P(0, -2.4), P(20, -2.2), P(29, -4), P(37, -8), P(45, -8.5), P(49, -5), P(49, 2), P(45, 6), P(38, 6), P(30, 3), P(20, 2.2), P(0, 2.4)], (x, y) => {
        const w = -(x - gx) * sa + (y - gy) * ca;
        const d = (x - gx) * ca + (y - gy) * sa;
        if (w < -5.5) return 1;
        if (w > 3) return 0.4;
        return ((w + Math.sin(d * 0.22) * 1.2 + 20) % 3.6) < 0.9 && hash(d / 6, 3) > 0.15 ? 0.3 : 0.78;
      });
    }, 2);
    part(() => {
      const a = P(43, -8), b = P(43, 5.5);
      seg(a[0], a[1], b[0], b[1], 1.5, 1.5, 0.45); line(a[0], a[1], b[0], b[1], 1, 1.5);
    });
    part(() => {
      const a = P(0, 0), b = P(13, 0);
      seg(a[0], a[1], b[0], b[1], 3.3, 3.1, 0.2);
      for (let d = 1; d < 13; d += 3) { const p = P(d, -3), q = P(d + 2, 3); line(p[0], p[1], q[0], q[1], 0.9, 2); }
    }, 2);
    part(() => { const a = P(-0.5, 0); ell(a[0], a[1], 3.6, 3.6, [0, 0.5]); }, 2);
    const h = P(7, 0);
    part(() => { seg(h[0] - 1, h[1] + 2, h[0] - 2, h[1] + 8, 2.8, 3.4, 0.25); }, 2);
    part(() => { ell(h[0], h[1], 3.9, 3.9, [0.65, 1.15]); }, 2);
    line(h[0] - 2, h[1], h[0] + 2, h[1] - 1, 0, 1.5); line(h[0] - 1, h[1] + 2, h[0] + 3, h[1] + 1, 0, 1.5);
    part(() => {
      ell(bx, by, 5.2, 5.2, [0.6, 1.2]);
      const r = t * 0.8, seam = [];
      for (let a = -1.2; a <= 1.21; a += 0.3) seam.push([bx + Math.cos(r) * Math.cos(a) * 2.5 - Math.sin(r) * Math.sin(a) * 4, by + Math.sin(r) * Math.cos(a) * 2.5 + Math.cos(r) * Math.sin(a) * 4]);
      path(seam, 0, 2);
    }, 2);
  }
  function fx(f) {
    const t = f % N;
    const [, bx, by] = pose(t);
    if (t >= 34 && t < 38) spark(56, 34, 9);
    if (t >= 36 && t < 42) for (let k = 2; k < 5; k++) bead(bx - k * 2, by + k * 4 + 2, 2.2 - k * 0.3);
    if (t >= 32 && t < 38) {
      const p = [];
      for (let a = -1.2; a < -0.1; a += 0.1) p.push([gx + Math.cos(a) * 47, gy + Math.sin(a) * 47]);
      wisp(p, 0.6);
    }
    if (t < 24 && t % 8 < 2) { wisp([[41, 25], [38, 22]], 0.6); wisp([[56, 21], [59, 18]], 0.6); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hurling_stick_mono;
},
function(){
const tortilla_espanola_mono = (() => {
  // 芋たっぷりスペインオムレツ　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const cx = 31, cy = 31, rx = 23, ry = 12, H = 12, a0 = 0.35, a1 = 1.35, am = (a0 + a1) / 2;
  const pt = (a, ox, oy) => [cx + ox + Math.cos(a) * rx, cy + oy + Math.sin(a) * ry];
  const inWedge = (x, y, ox, oy) => {
    const a = Math.atan2((y - cy - oy) / ry, (x - cx - ox) / rx);
    return a > a0 && a < a1;
  };
  function face(ox, oy, a) {
    const c = [cx + ox, cy + oy], e = pt(a, ox, oy);
    part(() => {
      poly([c, e, [e[0], e[1] + H], [c[0], c[1] + H]], (x, y) => {
        const u = (x - c[0]) / (e[0] - c[0] || 1);
        const d = y - (c[1] + (e[1] - c[1]) * u);
        if (d < 1.5) return 0.45;
        if (d > H - 1.5) return 0.2;
        const layer = (d > 3 && d < 5.2) || (d > 7 && d < 9.2);
        if (layer) return (x - ox + Math.floor(d / 4) * 3) % 6 < 4.4 ? 1 : 0.15;
        return 0.62;
      });
    }, 2);
  }
  function body(ox, oy, wedge) {
    part(() => {
      shape(cx + ox - rx, cy + oy - ry, cx + ox + rx, cy + oy + ry + H, (x, y) => {
        const nx = (x - cx - ox) / rx;
        if (nx * nx > 1 || y < cy + oy) return null;
        const ny0 = (y - cy - oy) / ry;
        if (nx * nx + ny0 * ny0 <= 1 && inWedge(x, y, ox, oy) === wedge) return null;
        let hit = false;
        for (let d = 0; d <= H && !hit; d++) {
          const ny = (y - d - cy - oy) / ry;
          if (nx * nx + ny * ny <= 1 && inWedge(x, y - d, ox, oy) === wedge) hit = true;
        }
        if (!hit) return null;
        if (y > cy + oy + Math.sqrt(1 - nx * nx) * ry + H - 2) return 0.1;
        return nx < -0.5 ? 0.7 : nx > 0.5 ? 0.22 : 0.45;
      });
      shape(cx + ox - rx, cy + oy - ry, cx + ox + rx, cy + oy + ry, (x, y) => {
        const nx = (x - cx - ox) / rx, ny = (y - cy - oy) / ry, d = nx * nx + ny * ny;
        if (d > 1 || inWedge(x, y, ox, oy) !== wedge) return null;
        if (d > 0.8) return ny < 0 ? 0.65 : 0.4;
        const u = x - ox, v = y - oy;
        if (Math.sin(u * 0.55 + v * 0.3) + Math.sin(u * 0.21 - v * 0.8) > 1.3) return 0.45;
        return nx + ny < -0.3 ? 1 : 0.85;
      });
    }, 2);
  }
  const dish = make(() => {
    part(() => { ell(34, 48, 29, 14, [0.4, 1]); }, 2);
    part(() => { ell(34, 47, 25, 11.5, 0.95); });
    for (let a = 0; a < TAU; a += 0.21) ell(34 + Math.cos(a) * 27, 48 + Math.sin(a) * 12.6, 0.7, 0.7, 0);
  });
  const main = make(() => {
    body(0, 0, false);
    face(0, 0, a0);
    face(0, 0, a1);
    for (const [x, y] of [[22, 27], [33, 24], [18, 33]]) part(() => { ell(x, y, 2.4, 1.7, [0, 0.55]); line(x + 1.5, y - 1, x + 3, y - 2, 0, 2); }, 2);
  });
  const cutlery = make(() => {
    part(() => { seg(57, 55, 62, 40, 1.3, 1.9, 0.75); });
    for (let k = -1; k <= 1; k++) part(() => { line(56 + k * 2.2, 61 + k, 57 + k * 2.2, 55.5 + k, 0.95, 2.5); });
  }, 2);
  function scene(f) {
    const pull = (1 - Math.cos(f * TAU / N)) / 2;
    stamp(dish);
    stamp(main);
    const d = 3 + pull * 7;
    const ox = R(Math.cos(am) * d), oy = R(Math.sin(am) * d * 0.75);
    body(ox, oy, true);
    face(ox, oy, a1);
    stamp(cutlery);
  }
  function fx(f) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      const bx = 19 + k * 12, y0 = 21 - u * 11;
      const len = u < 0.2 ? u * 40 : u > 0.75 ? (1 - u) * 32 : 8;
      const p = [];
      for (let j = 0; j < len; j += 1.5) p.push([bx + Math.sin((j + f) * 0.5 + k) * 1.8, y0 - j]);
      if (p.length > 1) wisp(p, 0.7);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tortilla_espanola_mono;
},
function(){
const andon_light_mono = (() => {
  // 三色の積層表示灯　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const stand = make(() => {
    part(() => { rect(18, 57, 33, 6, cylY(57, 6, 0, 0.6)); rect(21, 59, 2.5, 2.5, 1); rect(46, 59, 2.5, 2.5, 1); }, 2);
    part(() => { rect(28, 52, 13, 5, cylX(28, 13, 0.3, 1)); }, 2);
    part(() => { rect(31, 45, 7, 7, cylX(31, 7, 0.3, 1)); }, 2);
    part(() => { rect(22, 41, 25, 5, cylX(22, 25, 0, 0.6)); }, 2);
    for (const y of [19, 30]) part(() => { rect(22, y, 25, 1.4, cylX(22, 25, 0, 0.6)); });
    part(() => { rect(22, 7, 25, 3, cylX(22, 25, 0, 0.6)); }, 2);
    part(() => { ell(34, 7, 9, 3, [0.2, 1]); }, 2);
  });
  // lamps from top to bottom: red (dark), yellow (pale), green (middle)
  const LAMPS = [[9, 0.14], [20, 0.5], [31, 0.34]];
  function lampsOn(f) {
    const stage = Math.floor(f / 16), t = f % 16;
    return [stage === 2 && t % 8 < 5, stage === 1, stage === 0 && t % 8 < 5];
  }
  function scene(f) {
    const t = f % 16, on = lampsOn(f);
    LAMPS.forEach(([y, tone], k) => {
      part(() => {
        rect(23, y, 23, 10, (x) => {
          const c = cylX(23, 23, 0, 1)(x);
          if (on[k]) return clamp(0.55 + c * 0.55, 0, 1);
          return tone * (0.4 + c * 0.9);
        });
        for (let x = 25.5; x < 45; x += 3) rect(x, y + 1, 0.8, 8, on[k] ? 0.45 : 0);
        rect(27, y + 1, 1.6, 8, on[k] ? 1 : tone + 0.4);
      }, 2);
      if (k === 1 && on[1]) {
        const x = 23 + ((t * 3) % 21);
        part(() => { rect(x, y + 0.5, 3, 9, 1); }, 2);
      }
    });
    stamp(stand);
  }
  function fx(f) {
    const t = f % 16, on = lampsOn(f);
    LAMPS.forEach(([y], k) => {
      if (!on[k]) return;
      const cy = y + 5;
      if (k === 1) {
        const a = t * TAU / 16;
        const len = Math.abs(Math.cos(a)) * 7 + 4;
        const s = Math.cos(a) >= 0 ? 1 : -1;
        wisp([[34 + s * 15, cy], [34 + s * (15 + len), cy]], 1);
        wisp([[34 + s * 15, cy - 2.5], [34 + s * (15 + len), cy - 4.5]], 0.8);
        wisp([[34 + s * 15, cy + 2.5], [34 + s * (15 + len), cy + 4.5]], 0.8);
        wisp([[34 - s * 15, cy], [34 - s * 19, cy]], 0.8);
      } else {
        const e = 15 + (t % 4 < 2 ? 1 : 0);
        for (const s of [-1, 1]) {
          wisp([[34 + s * e, cy], [34 + s * (e + 6), cy]], 1);
          wisp([[34 + s * e, cy - 4], [34 + s * (e + 4), cy - 7]], 0.8);
          wisp([[34 + s * e, cy + 4], [34 + s * (e + 4), cy + 7]], 0.8);
        }
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return andon_light_mono;
},
function(){
const night_funfair_mono = (() => {
  // 夜の移動遊園地　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const sky = make(() => {
    part(() => {
      shape(5, 5, 62, 62, (x, y) => {
        const dx = Math.max(0, 15 - x, x - 52), dy = Math.max(0, 15 - y, y - 52);
        if (dx * dx + dy * dy > 101) return null;
        return y < 22 ? 0 : y < 30 ? 0.06 : y < 38 ? 0.12 : y < 46 ? 0.2 : 0.3;
      });
    });
    ell(52, 14, 4.8, 4.8, 1); ell(49.6, 12, 4.2, 4.2, 0);
  });
  const tent = make(() => {
    part(() => {
      rect(28, 41, 28.5, 15, (x) => {
        const s = Math.floor((x - 28) / 4) % 2;
        return s ? (x > 48 ? 0.65 : 1) : (x > 48 ? 0.12 : 0.3);
      });
      poly([[38, 56], [42, 44.5], [46, 56]], 0);
      poly([[40, 56], [42, 49], [44, 56]], 0.8);
    }, 2);
    part(() => {
      poly([[42, 22.5], [59.5, 41], [24.5, 41]], (x, y) => {
        const u = (x - 42) / (y - 21.5);
        const s = Math.floor((u + 1.2) * 3.2) % 2;
        return s ? (u > 0.35 ? 0.65 : 1) : (u > 0.35 ? 0.1 : 0.32);
      });
      for (let x = 25; x <= 56; x += 4) poly([[x, 41], [x + 4, 41], [x + 2, 44.5]], (x % 8) === 1 ? 0.35 : 1);
    }, 2);
    part(() => { rect(42, 17, 1.2, 6, 1); });
  });
  const ground = make(() => {
    part(() => { shape(6, 55, 61, 61, (x, y) => (y > 58 && (x < 10 || x > 57) ? null : y < 56 ? 1 : hash(x, y) > 0.82 ? 0.75 : 0.1)); });
    for (let x = 8; x < 36; x += 4) rect(x, 52.5, 1.2, 5.5, 1);
    rect(8, 54, 25, 1.1, 1);
  }, 0);
  const bulbs = [];
  (() => {
    for (let k = 1; k <= 8; k++) { bulbs.push([42 - k * 2.1, 23 + k * 2.25]); bulbs.push([42 + k * 2.1, 23 + k * 2.25]); }
    bulbs.push([42, 23]);
    for (let x = 7; x <= 27; x += 5) bulbs.push([x, 46.5 + Math.sin((x - 7) / 20 * Math.PI) * 4]);
  })();
  function scene(f) {
    const ph = f * TAU / N;
    stamp(sky);
    for (const [x, y, k] of [[10, 13, 0], [18, 7.5, 3], [30, 9, 1], [58, 22, 2], [58, 30, 4], [8, 28, 5], [44, 8, 6], [29, 18, 7]]) {
      const v = (Math.floor(f / 4) + k) % 6;
      if (v === 0) { line(x - 1.6, y, x + 1.6, y, 1, 1.5); line(x, y - 1.6, x, y + 1.6, 1, 1.5); }
      else ell(x, y, v < 2 ? 0.9 : 0.55, v < 2 ? 0.9 : 0.55, 1);
    }
    const wx = 20, wy = 28, wr = 13;
    line(wx, wy, wx - 9, 54, 0.75, 3); line(wx, wy, wx + 9, 54, 0.75, 3);
    const ring = [];
    for (let k = 0; k <= 24; k++) ring.push([wx + Math.cos(k * TAU / 24) * wr, wy + Math.sin(k * TAU / 24) * wr]);
    path(ring, 0.85, 2);
    for (let k = 0; k < 8; k++) {
      const a = ph / 4 + k * TAU / 8;
      const x = wx + Math.cos(a) * wr, y = wy + Math.sin(a) * wr;
      line(wx, wy, x, y, 0.55, 1.5);
      part(() => { rect(x - 2, y, 4.6, 3.2, 0.7); rect(x - 1.2, y - 1, 3, 1.2, 1); });
      ell(x + 0.3, y + 1.4, 0.7, 0.7, (k + Math.floor(f / 4)) % 2 === 0 ? 1 : 0);
    }
    part(() => { ell(wx, wy, 2.2, 2.2, 1); ell(wx, wy, 0.7, 0.7, 0); });
    stamp(tent);
    const w = Math.sin(ph * 4);
    part(() => { poly([[43, 16.5], [51, 19 + w], [43, 22]], 0.9); }, 2);
    path([[7, 45], [12, 48], [17, 49.2], [22, 48], [27, 45]], 0.6, 1.5);
    bulbs.forEach((b) => {
      const on = (Math.floor(b[1] / 3) + Math.floor(f / 3)) % 4;
      const r = on === 0 ? 1.5 : on === 1 ? 1.05 : 0.75;
      ell(b[0], b[1], r + 0.55, r + 0.55, 0);
      ell(b[0], b[1], r, r, on < 2 ? 1 : 0.5);
    });
    stamp(ground);
    const u = f / N;
    const bx = 12 + Math.sin(ph * 2) * 3 + u * 6, by = 50 - u * 40;
    const str = [];
    for (let j = 0; j <= 8; j += 2) str.push([bx + Math.sin(j * 0.9 + ph * 4), by + 5 + j]);
    path(str, 0, 4); path(str, 1, 1.5);
    part(() => { ell(bx, by, 5, 6, 0); });
    ell(bx, by, 4, 5, [0.3, 0.85]);
    ell(bx - 1.5, by - 2, 1, 1.3, 1);
  }
  function fx(f) {
    const u = f / N;
    const bx = 12 + Math.sin(f * TAU / N * 2) * 3 + u * 6, by = 50 - u * 40;
    const ring = [];
    for (let k = 0; k <= 20; k++) ring.push([bx + Math.cos(k * TAU / 20) * 4.7, by + Math.sin(k * TAU / 20) * 5.7]);
    stroke(ring, 0.6, WHITE);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return night_funfair_mono;
},
function(){
const swing_axe_hall_mono = (() => {
  // 振り子斧の罠通路　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const ox = 34, oy = 8;
  const hall = make(() => {
    for (const x of [5, 55]) {
      part(() => {
        rect(x, 8, 8, 47, (X, Y) => {
          const row = Math.floor((Y - 9) / 8);
          if ((Y - 9) % 8 < 1) return 0.05;
          if (Math.abs(X - (x + (row % 2 ? 3 : 5))) < 0.5) return 0.05;
          return X < x + 2 ? 0.8 : X > x + 6 ? 0.22 : 0.45;
        });
      }, 2);
    }
    part(() => { rect(5, 4, 58, 7, (X, Y) => ((X - 4) % 10 < 1 ? 0.05 : Y < 5.5 ? 0.85 : Y > 9 ? 0.2 : 0.45)); }, 2);
    for (const x of [9, 59]) part(() => { rect(x - 2, 27, 4.5, 5, 0.15); rect(x - 2.5, 26.5, 5.5, 1.5, 1); }, 2);
    part(() => {
      poly([[10, 49], [58, 49], [62, 56], [6, 56]], (x, y) => (y < 50.5 ? 1 : (Math.abs(y - 53) < 0.6 || (x + (y > 53 ? 5 : 0)) % 11 < 1) ? 0.25 : 0.8));
    }, 2);
    part(() => {
      rect(6, 56, 56, 6.5, (x, y) => (Math.abs(y - 59) < 0.6 || (x + (y > 59 ? 6 : 0)) % 12 < 1) ? 0 : y > 60 ? 0.2 : 0.4);
    }, 2);
    line(30, 50, 33, 52, 0, 2); line(33, 52, 32, 55, 0, 2);
  });
  function scene(f) {
    const ph = f * TAU / N;
    const th = 0.6 * Math.sin(ph + 0.5);
    const P = (d, w) => [ox + Math.sin(th) * d + Math.cos(th) * w, oy + Math.cos(th) * d - Math.sin(th) * w];
    stamp(hall);
    for (const x of [9, 59]) {
      const h = 5 + ((Math.floor(f / 3) + x) % 3);
      part(() => { poly([[x - 3, 26], [x - 1.5, 23], [x + (h % 2) - 0.5, 26 - h - 1], [x + 1.5, 23], [x + 3, 26]], 0.75); ell(x, 24.6, 2.3, 2.3, 1); ell(x, 25, 0.8, 1.2, 0.35); }, 2);
    }
    const sx = 34 + Math.sin(th) * 22;
    ell(sx, 52.5, 11 - Math.abs(th) * 3, 2, 0.08);
    const a = P(0, 0), b = P(25, 0);
    part(() => {
      seg(a[0], a[1], b[0], b[1], 1.7, 1.7, 0.55);
      for (let d = 6; d < 24; d += 7) { const p = P(d, -1.7), q = P(d, 1.7); line(p[0], p[1], q[0], q[1], 0, 2); }
    }, 2);
    const outline = [];
    for (let k = 0; k <= 16; k++) {
      const s = -1 + k / 8;
      outline.push(P(25 + 11 * Math.sqrt(Math.max(0, 1 - s * s * 0.85)), s * 13));
    }
    for (let k = 16; k >= 0; k--) {
      const s = -1 + k / 8;
      outline.push(P(23 + 4 * s * s, s * 13));
    }
    part(() => {
      poly(outline, (x, y) => {
        const d = (x - ox) * Math.sin(th) + (y - oy) * Math.cos(th);
        const w = (x - ox) * Math.cos(th) - (y - oy) * Math.sin(th);
        const s = w / 13, edge = 25 + 11 * Math.sqrt(Math.max(0, 1 - s * s * 0.85));
        if (edge - d < 2) return 1;
        if (edge - d < 3) return 0.1;
        return w < -4 ? 0.8 : w > 5 ? 0.3 : 0.55;
      });
    }, 2);
    part(() => { const c = P(25, 0); ell(c[0], c[1], 3.5, 3.5, [0.35, 1.1]); ell(c[0], c[1], 0.8, 0.8, 0); }, 2);
    part(() => { ell(ox, oy, 4, 4, [0.3, 1.1]); ell(ox, oy, 1, 1, 0); }, 2);
  }
  function fx(f) {
    const ph = f * TAU / N;
    const th = 0.6 * Math.sin(ph + 0.5);
    const s = ((f % 16) / 16) * 1.8 - 0.9;
    const d = 24 + 11 * Math.sqrt(1 - s * s * 0.85), w = s * 13;
    if (f % 16 < 11) spark(ox + Math.sin(th) * d + Math.cos(th) * w, oy + Math.cos(th) * d - Math.sin(th) * w, f % 16 > 3 && f % 16 < 8 ? 7 : 3);
    const v = Math.cos(ph + 0.5);
    if (Math.abs(v) > 0.6) {
      const dir = v > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const r = 27 + k * 4, p = [];
        for (let j = 0.34; j < 0.62; j += 0.05) {
          const q = th + dir * j;
          const x = ox + Math.sin(q) * r, y = oy + Math.cos(q) * r;
          if (x > 14 && x < 54 && y < 47) p.push([x, y]);
        }
        if (p.length > 1) wisp(p, 0.6);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swing_axe_hall_mono;
},
function(){
const tabletop_fountain_mono = (() => {
  // 卓上の石の噴水　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  function bowlShape(cx, cy, rx, ry, h) {
    part(() => {
      poly([[cx - rx, cy], [cx + rx, cy], [cx + rx * 0.7, cy + h], [cx - rx * 0.7, cy + h]], (x, y) => {
        const c = x < cx - rx * 0.4 ? 0.85 : x > cx + rx * 0.45 ? 0.25 : 0.55;
        return hash(x / 2, y / 2) > 0.85 ? c - 0.3 : c;
      });
      ell(cx, cy, rx, ry, 0.95);
    }, 2);
    part(() => { ell(cx, cy + 0.5, rx - 3, ry - 1.5, 0.3); ell(cx + 2, cy + 1, rx - 7, Math.max(1, ry - 3), 0.14); });
  }
  const tray = make(() => {
    part(() => { rect(8, 58, 52, 5, cylY(58, 5, 0.1, 0.75)); }, 2);
    bowlShape(34, 49, 29, 8, 9);
  });
  function bowlRipples(f, cx, cy, rx, ry) {
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      const a = 2 + u * (rx - 6), b = 0.5 + u * (ry - 2.5);
      for (let q = 0; q < TAU; q += 0.5) {
        if (Math.sin(q * 3 + k) <= -0.4) continue;
        line(cx + Math.cos(q) * a, cy + 0.5 + Math.sin(q) * b, cx + Math.cos(q + 0.4) * a, cy + 0.5 + Math.sin(q + 0.4) * b, 1, u < 0.5 ? 2 : 1.4);
      }
    }
  }
  function fall(f, x, y0, y1) {
    part(() => {
      rect(x, y0, 3.4, y1 - y0, (X, Y) => {
        const k = Math.floor(X - x + 0.5);
        const s = ((Y - f * 2 + k * 5) % 8 + 8) % 8;
        return s < 4 ? 1 : 0.55;
      });
    }, 2);
  }
  const column = (x, y, w, h) => part(() => { rect(x, y, w, h, cylX(x, w, 0.15, 0.95)); }, 2);
  function moss(x, y, rx) {
    part(() => {
      ell(x, y, rx, 2.8, (X, Y) => (hash(X * 1.5, Y * 1.5) > 0.6 ? 0.85 : 0.2));
      for (let k = -rx + 1; k < rx; k += 2) ell(x + k, y - 2.2 - (k & 2 ? 0.8 : 0), 1, 1, 0.3);
    }, 2);
  }
  function scene(f) {
    const ph = f * TAU / N;
    stamp(tray);
    bowlRipples(f, 34, 49, 29, 8);
    column(30, 34, 9, 14);
    fall(f, 17, 36, 49);
    bowlShape(25, 34, 17, 5, 6);
    bowlRipples(f, 25, 34, 17, 5);
    column(38, 19, 7, 12);
    fall(f, 31, 20, 33);
    bowlShape(39, 18, 13, 4, 5);
    part(() => { ell(43, 13, 6, 5, [0.2, 1.05]); }, 2);
    const jet = Math.sin(ph * 4);
    part(() => { rect(36, 10 - jet, 3.2, 8 + jet, (x) => (x < 37.2 ? 1 : 0.6)); ell(37.2, 10 - jet, 2.8, 1.8, 1); }, 2);
    moss(11, 34, 4);
    moss(52, 18, 3);
    moss(11, 53, 6);
    moss(55, 55, 4);
    part(() => { ell(52, 51, 3.5, 2.5, [0.2, 0.9]); }, 2);
    part(() => { ell(18, 56, 4, 2.6, [0.55, 1.15]); }, 2);
    part(() => { rect(50, 33, 9, 3, 0.55); }, 2);
    part(() => { rect(51, 36, 7, 7, 0.1); rect(52, 37, 5, 5, f % 16 < 10 ? 1 : 0.6); rect(54, 37, 1, 5, 0); }, 2);
    part(() => { rect(53, 43, 3, 6, 0.6); }, 2);
    part(() => { poly([[48, 33.5], [54.5, 27], [61, 33.5]], (x) => (x < 54.5 ? 0.75 : 0.25)); }, 2);
  }
  function fx(f) {
    for (const [x, y1] of [[18.5, 49], [32.5, 33]]) {
      for (let k = 0; k < 4; k++) {
        const u = ((f + k * 4) % 12) / 12;
        bead(x + (k - 1.5) * (1 + u * 4), y1 - Math.sin(u * Math.PI) * 3, 0.8);
      }
    }
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 6) % 24) / 24, s = k % 2 ? 1 : -1;
      bead(37 + s * u * 6, 9 - Math.sin(u * Math.PI) * 4 + u * 5, u < 0.5 ? 1.4 : 0.8);
    }
    if (f % 16 < 10) { wisp([[47, 39.5], [49, 39.5]], 0.6); wisp([[60, 39.5], [62, 39.5]], 0.6); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tabletop_fountain_mono;
},
function(){
const lap_steel_mono = (() => {
  // 膝置きのスチールギター　1bit 12fps・48コマ
  const N = 48;
  const S = 156, K = 2.18, O = 3.9, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = new Uint8Array(S * S);
  const layers = [];
  let depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const R = Math.round;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const DX = (v) => O + (v + 0.5) * K;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // tone: 0 = black, 1 = white, between = ordered dither. fn returns null to skip.
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(DX(x0 - 0.5))), xb = Math.min(S - 4, Math.ceil(DX(x1 + 0.5)));
    const ya = Math.max(3, Math.floor(DX(y0 - 0.5))), yb = Math.min(S - 4, Math.ceil(DX(y1 + 0.5)));
    if (xb < xa || yb < ya) return;
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
    const fixed = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const ly = (y - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const v = fixed ? fn : fn((x - O) / K - 0.5, ly, x, y);
        if (v === null) continue;
        g[y * S + x] = v > BM[((y & 3) << 2) | (x & 3)] ? 2 : 1;
      }
    }
  }
  const val = (c, x, y, px, py) => (typeof c === "function" ? c(x, y, px, py) : c);
  // c: tone, function, or [shadow, light] for round shading
  function ell(cx, cy, rx, ry, c) {
    const round = Array.isArray(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (round) return mix(c[0], c[1], clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35, 0, 1));
      return val(c, x, y, px, py);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y, px, py) =>
      X < x - 0.5 || X >= x + w - 0.5 || Y < y - 0.5 || Y >= y + h - 0.5 ? null : val(c, X, Y, px, py));
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, px, py) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : val(c, x, y, px, py);
    });
  }
  // line with width given in device pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(p, c, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
  }
  // lit cylinder tone across x (or y)
  const BANDS = [0.35, 0.7, 1, 1, 0.8, 0.6, 0.5, 0.3, 0.18, 0.1];
  const cylX = (x0, w, lo, hi) => (x) => mix(lo, hi, BANDS[clamp(Math.floor((x - x0 + 0.5) / w * 10), 0, 9)]);
  const cylY = (y0, h, lo, hi) => (x, y) => mix(lo, hi, BANDS[clamp(Math.floor((y - y0 + 0.5) / h * 10), 0, 9)]);
  // draw on a separate layer, then lay it over with a black contour
  function part(fn, rim) {
    const base = g, r = rim === undefined ? 1 : rim;
    const top = layers[depth] || (layers[depth] = new Uint8Array(S * S));
    const px0 = bx0, py0 = by0, px1 = bx1, py1 = by1;
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    depth++;
    fn();
    depth--;
    g = base;
    if (bx1 < bx0) { bx0 = px0; by0 = py0; bx1 = px1; by1 = py1; return; }
    const W2 = S * 2;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (r && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (r > 1 && (top[i - 2] || top[i + 2] || top[i - W2] || top[i + W2])))) base[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) top.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = Math.min(bx0, px0); by0 = Math.min(by0, py0); bx1 = Math.max(bx1, px1); by1 = Math.max(by1, py1);
  }
  // pre-rendered layer (built once, stamped every frame)
  function make(fn, rim) {
    const keep = g;
    g = new Uint8Array(S * S);
    fn();
    const s = g, p = [], v = [], ring = [], r = rim === undefined ? 1 : rim;
    g = keep;
    for (let i = S * 2; i < S * S - S * 2; i++) {
      if (s[i]) { p.push(i); v.push(s[i]); }
      else if (r && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S] ||
        (r > 1 && (s[i - 2] || s[i + 2] || s[i - S * 2] || s[i + S * 2])))) ring.push(i);
    }
    return { p: Int32Array.from(p), v: Uint8Array.from(v), r: Int32Array.from(ring) };
  }
  // dx, dy are device pixels
  function stamp(sp, dx, dy) {
    const off = (dy || 0) * S + (dx || 0), p = sp.p, v = sp.v, r = sp.r;
    for (let k = 0; k < r.length; k++) if (g[r[k] + off]) g[r[k] + off] = 1;
    for (let k = 0; k < p.length; k++) g[p[k] + off] = v[k];
  }
  function flush() {
    const W2 = S * 2;
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c === 2 ? WHITE : BLACK;
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - W2] || g[i + W2] ||
          g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = BLACK;
      }
    }
  }
  // ---- overlay drawn after the contour (device pixels) ----
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(x, y, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c);
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const ax = DX(p[k][0]), ay = DX(p[k][1]), bx = DX(p[k + 1][0]), by = DX(p[k + 1][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blob(R(mix(ax, bx, i / n)), R(mix(ay, by, i / n)), r, c);
    }
  }
  // white streak with black edge (w: core radius); readable on any background
  function wisp(p, w) {
    stroke(p, w + 1.5, BLACK);
    stroke(p, w, WHITE);
  }
  function bead(x, y, r) {
    blob(R(DX(x)), R(DX(y)), r + 1.5, BLACK);
    blob(R(DX(x)), R(DX(y)), r, WHITE);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const X = R(DX(x)), Y = R(DX(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, BLACK); put(X + k, Y + i, BLACK); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, BLACK);
    for (let i = -r; i <= r; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    put(X - 1, Y - 1, WHITE); put(X + 1, Y - 1, WHITE); put(X - 1, Y + 1, WHITE); put(X + 1, Y + 1, WHITE);
  }

  const T = (x) => -(x - 34) * 0.22;
  const guitar = make(() => {
    part(() => {
      const top = [[20, 32], [28, 34], [40, 32], [47, 27], [55, 26], [61, 29], [63, 37], [61, 47], [54, 51], [45, 49], [36, 45], [20, 45]];
      poly(top.map(([x, y]) => [x, y + T(x) + 3]), 0.05);
      poly(top.map(([x, y]) => [x, y + T(x)]), (x, y) => {
        const v = y - T(x);
        if (v < 35 && x < 46) return 0.95;
        if (v < 30) return 1;
        const d = Math.hypot((x - 46) / 18, (v - 39) / 11);
        if (d > 1) return 0.12;
        if (d > 0.75) return 0.3;
        if (d > 0.5) return 0.55;
        return 0.8;
      });
    }, 2);
    part(() => {
      const hd = [[5, 31], [10, 29], [21, 33], [21, 44], [10, 48], [5, 46]];
      poly(hd.map(([x, y]) => [x, y + T(x)]), (x, y) => (y - T(x) < 34 ? 0.9 : y - T(x) > 44 ? 0.2 : 0.5));
    }, 2);
    for (const x of [8, 13, 18]) {
      part(() => { ell(x, 27 + T(x), 2.3, 2.3, [0.3, 1.1]); }, 2);
      part(() => { ell(x, 50 + T(x), 2.3, 2.3, [0.3, 1.1]); }, 2);
    }
    part(() => {
      poly([[20, 34 + T(20)], [46, 34 + T(46)], [46, 44 + T(46)], [20, 44 + T(20)]], 0.1);
      for (let x = 23; x < 46; x += 4) line(x, 34.5 + T(x), x, 43.5 + T(x), 0.75, 1.5);
      for (const x of [29, 37]) ell(x, 39 + T(x), 1.1, 1.1, 1);
    }, 2);
    part(() => { poly([[47, 32 + T(47)], [52, 32 + T(52)], [52, 46 + T(52)], [47, 46 + T(47)]], (x) => (x < 49 ? 1 : 0.55)); }, 2);
    part(() => { poly([[55, 34 + T(55)], [58, 34 + T(58)], [58, 44 + T(58)], [55, 44 + T(55)]], (x) => (x < 56.5 ? 1 : 0.6)); }, 2);
    part(() => { ell(53, 49 + T(53), 2.7, 2.7, [0.3, 1.1]); }, 2);
    part(() => { ell(59, 46 + T(59), 2.3, 2.3, [0.3, 1.1]); }, 2);
  });
  function scene(f) {
    const ph = f * TAU / N;
    const bar = 32 + Math.sin(ph) * 9;
    stamp(guitar);
    for (let s = 0; s < 4; s++) {
      const y = 35 + s * 3;
      const p = [];
      for (let x = 8; x <= 56; x += 2) {
        const amp = x > bar + 2 && x < 55 ? Math.sin((x - bar - 2) / (53 - bar) * Math.PI) : 0;
        p.push([x, y + T(x) + amp * Math.sin(f * Math.PI / 2 + s * 1.7) * 1.3]);
      }
      path(p, 1, 1.2);
    }
    part(() => {
      seg(bar - 1, 31 + T(bar - 1), bar + 2, 47 + T(bar + 2), 2.7, 2.7, 0.65);
      seg(bar - 2, 31 + T(bar - 2), bar + 1, 46 + T(bar + 1), 1.1, 1.1, 1);
    }, 2);
    part(() => { seg(bar - 4, 25 + T(bar), bar - 1, 31 + T(bar), 1.9, 1.6, 0.88); }, 2);
    part(() => { seg(bar + 2, 25 + T(bar), bar + 1, 33 + T(bar), 1.9, 1.5, 0.75); }, 2);
    part(() => { ell(bar - 1, 23 + T(bar), 5, 3.4, [0.6, 1.15]); }, 2);
    const note = (x, y) => {
      part(() => { ell(x, y, 2.3, 1.8, 0.4); rect(x + 1, y - 7, 1.4, 7, 0.4); rect(x + 2, y - 7, 2.4, 2.2, 0.4); rect(x + 3.2, y - 5.5, 1.4, 1.6, 0.4); }, 2);
    };
    note(10, 17 - Math.sin(ph * 2) * 2);
    note(52, 61 + Math.sin(ph * 2));
  }
  function fx(f) {
    const ph = f * TAU / N;
    const bar = 32 + Math.sin(ph) * 9;
    for (let k = 0; k < 2; k++) {
      let p = [];
      for (let x = 8; x <= 61; x += 1.5) {
        const env = Math.sin((x - 6) / 55 * Math.PI);
        const y = (k ? 56 : 12) + Math.sin(x * 0.45 - ph * 4 * (k ? -1 : 1)) * 3.5 * env + T(x) * 0.3;
        if (k ? (x < 47 || x > 57) : (Math.abs(x - bar) > 9 && x > 17)) p.push([x, y]);
        else { if (p.length > 1) wisp(p, 0.7); p = []; }
      }
      if (p.length > 1) wisp(p, 0.7);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lap_steel_mono;
}
]);
