window.pixelBatch("5781-mono",[
function(){
const bunyip_mono = (() => {
  // 沼の主バニップ　1bit 12fps・48コマ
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

  const swamp = make(() => {
    part(() => {
      ell(34, 52, 28, 10, 0.15); ell(34, 52, 26, 8.5, (x, y) => (y % 2.6 < 0.9 ? 0.9 : 0.45)); ell(34, 51, 20, 5.5, 0.1);
    });
  });
  const fur = make(() => {
    for (let k = 0; k < 13; k++) {
      const a = Math.PI * (0.95 + k / 12 * 1.1);
      poly([[34 + Math.cos(a - 0.17) * 16, 35 + Math.sin(a - 0.17) * 16], [34 + Math.cos(a) * 22.5, 35 + Math.sin(a) * 22.5], [34 + Math.cos(a + 0.17) * 16, 35 + Math.sin(a + 0.17) * 16]], k < 7 ? 0.5 : 0.22);
    }
    const lit = (x, y) => clamp(0.62 - (x - 26) * 0.012 - (y - 26) * 0.012, 0.18, 0.66);
    ell(34, 35, 18.5, 18.5, lit);
    rect(17, 35, 35, 16, (x, y) => lit(x, y) - 0.1);
    for (let k = 0; k < 46; k++) {
      const x = 19 + (k * 17) % 31, y = 20 + (k * 11) % 30;
      line(x, y, x - 1.4, y + 2.6, k % 3 ? 1 : 0, k % 3 ? 1.5 : 2);
    }
  }, 2);
  function scene(f) {
    const ph = f * TAU / N;
    const roar = Math.max(0, Math.sin(ph * 2 - 0.5));
    const y0 = Math.round(Math.sin(ph * 2) * 1.6 * K);
    const y = y0 / K;
    stamp(swamp);
    for (const [x, ry, h] of [[9, 50, 22], [13, 49, 15], [58, 50, 19]]) {
      const tx = x + Math.sin(ph * 2 + x);
      part(() => { line(x, ry, tx, ry - h, 0.35, 3); });
      part(() => { rect(tx - 1.3, ry - h - 1, 3.4, 6.5, cylX(tx - 1.3, 3.4, 0, 0.6)); });
    }
    stamp(fur, 0, y0);
    for (const s of [-1, 1]) {
      part(() => {
        poly([[34 + s * 9, 21 + y], [34 + s * 18, 10 + y], [34 + s * 17.5, 26 + y]], 0.3);
        poly([[34 + s * 12, 20 + y], [34 + s * 16, 14.5 + y], [34 + s * 15.5, 22 + y]], 0.9);
      }, 2);
    }
    for (const s of [-1, 1]) {
      const x = 34 + s * 7;
      part(() => { ell(x, 27 + y, 4.3, 4.3, [0.8, 1]); }, 2);
      ell(x - s * 0.4, 27.5 + y, 1.5, 2.6, 0); ell(x - s * 0.4 - 0.7, 26.3 + y, 0.7, 0.7, 1);
      part(() => { seg(x - s * 5, 24 + y, x + s * 4.5, 20.5 + y - roar, 1.5, 1.1, 0.05); });
    }
    const open = 2 + roar * 8;
    part(() => { ell(34, 36 + y, 11, 6, [0.55, 1]); }, 2);
    ell(34, 32 + y, 3.8, 2, 0); ell(33, 31.5 + y, 1.2, 0.6, 1);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ell(34 + s * (5 + k * 1.8), 36 + y + (k % 2), 0.5, 0.5, 0);
    part(() => {
      ell(34, 39 + y + open / 2, 9, 1 + open / 2, 0);
      if (open > 4) ell(34, 40 + y + open - 3, 5, 2, (X, Y) => (Math.abs(X - 34) < 0.5 ? 0.2 : 0.55));
    }, 2);
    for (const s of [-1, 1]) {
      part(() => { poly([[34 + s * 9.5, 38 + y], [34 + s * 3.5, 38 + y], [34 + s * 7, 47.5 + y]], 1); }, 2);
      part(() => { poly([[34 + s * 0.5, 38 + y], [34 + s * 3, 38 + y], [34 + s * 1.7, 41.5 + y]], 1); });
    }
    for (const s of [-1, 1]) {
      const lift = roar * 5;
      part(() => {
        seg(34 + s * 15, 41 + y, 34 + s * 23, 46 - lift, 4, 4, 0.3);
        ell(34 + s * 23, 46 - lift, 5.5, 4.5, [0.15, 0.85]);
        for (let k = -1; k <= 1; k++) line(34 + s * 23.5, 46 - lift + k * 1.8, 34 + s * 28, 46 - lift + k * 2.8, 0, 2);
      }, 2);
    }
    part(() => {
      shape(8, 49, 60, 61.5, (x, yy) => {
        const nx = (x - 34) / 27, ny = (yy - 52) / 9.5;
        const top = 50 + Math.sin(x * 0.45 + ph * 3);
        if (nx * nx + ny * ny > 1 || yy < top) return null;
        if (yy < top + 1.3) return 1;
        if ((yy - top) % 3.4 < 1 && hash(x / 4 + 9, yy / 3) > 0.35) return 0.9;
        return yy > 57 ? 0.12 : 0.35;
      });
    }, 2);
  }
  function fx(f) {
    const ph = f * TAU / N;
    const roar = Math.max(0, Math.sin(ph * 2 - 0.5));
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24, rx = 17 + u * 12, ry = 3 + u * 6.3;
      for (const side of [-1, 1]) {
        const p = [];
        for (let a = -0.1; a <= 0.95; a += 0.15) {
          p.push([34 + side * Math.cos(a) * rx, 52 + Math.sin(a) * ry]);
        }
        wisp(p, u < 0.5 ? 1 : 0.4);
      }
    }
    if (roar > 0.5) {
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        const x = 34 + s * (22 + k * 4.5), p = [];
        for (let d = -3; d <= 3; d++) p.push([x - s * d * d / 4, 31 + d * 1.2]);
        wisp(p, 0.6);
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
return bunyip_mono;
},
function(){
const portrait_artist_mono = (() => {
  // 街角の似顔絵描き　1bit 12fps・48コマ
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

  const easel = make(() => {
    for (const [a, b] of [[41, 37], [57, 62], [49, 49]]) part(() => { seg(a, 40, b, 61, 1.4, 1.4, 0.45); });
    part(() => { rect(35, 9, 28, 37, (x, y) => (x < 36.5 || y < 10.5 ? 0.85 : 0.35)); }, 2);
  });
  const clipTop = make(() => {
    part(() => { rect(46, 7, 6, 5, (x, y) => (y < 8.5 ? 1 : 0.4)); }, 2);
    part(() => { rect(34, 45, 30, 3, cylY(45, 3, 0.15, 0.9)); }, 2);
  });
  const stool = make(() => {
    part(() => { seg(7, 50, 22, 62, 1.2, 1.2, 0.55); seg(22, 50, 7, 62, 1.2, 1.2, 0.8); });
    part(() => { rect(5, 48, 20, 4, cylY(48, 4, 0.1, 0.7)); }, 2);
    part(() => { seg(16, 47, 27, 47, 3.5, 3, 0.2); seg(27, 47, 27, 58, 3, 2.5, 0.2); }, 2);
    part(() => { seg(13, 48, 23, 50, 3.5, 3, 0.4); seg(23, 50, 22, 59, 3, 2.5, 0.4); }, 2);
    part(() => { ell(24, 60, 4.5, 2.5, [0, 0.6]); }, 2);
    part(() => { ell(30, 59, 4, 2.3, [0, 0.45]); }, 2);
    part(() => {
      poly([[9, 33], [16, 29], [23, 32], [23, 48], [9, 48]], (x, y) => (y % 4 < 1.4 ? 0.2 : x < 12 ? 0.95 : x > 19 ? 0.55 : 0.75));
      rect(10, 46, 14, 2, 0);
    }, 2);
  });
  const strokes = [];
  (() => {
    const arc = (cx, cy, rx, ry, a0, a1, w) => {
      for (let a = a0; a <= a1; a += 0.12) strokes.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w]);
    };
    arc(49, 27, 8, 9, 0, TAU, 1);
    arc(49, 25, 9, 9, Math.PI, TAU, 1.5);
    arc(49, 24, 7, 6, Math.PI, TAU, 1.2);
    arc(45.5, 26, 1.6, 1.4, Math.PI, TAU, 1.1);
    arc(52.5, 26, 1.6, 1.4, Math.PI, TAU, 1.1);
    arc(49, 29, 4.5, 4, 0.25, Math.PI - 0.25, 1);
    arc(49, 29, 4.5, 1, 0.3, Math.PI - 0.3, 0.8);
    arc(49, 41, 10, 4, Math.PI * 1.1, Math.PI * 1.9, 1);
  })();
  function scene(f) {
    const ph = f * TAU / N;
    stamp(easel);
    const flap = Math.sin(ph * 4);
    part(() => {
      poly([[37, 12], [61, 12], [61, 41 + flap], [58 - flap, 43.5], [37, 43.5]], (x) => (x > 59 ? 0.82 : 1));
    }, 2);
    stamp(clipTop);
    const t = (f + 36) % N;
    const count = Math.min(strokes.length, Math.floor(strokes.length * t / 30));
    for (let k = 0; k < count; k++) { const s = strokes[k], r = s[2] * 0.55; ell(s[0], s[1], r, r, 0); }
    if (t >= 30) for (const x of [43.5, 54.5]) for (let k = 0; k < 3; k++) line(x - 1 + k * 1.1, 29.5, x - 1.6 + k * 1.1, 31, 0, 1.2);
    stamp(stool);
    const nod = f % 16 < 8 ? 0 : 1;
    part(() => { ell(17, 21 + nod, 9, 9, [0.75, 1]); }, 2);
    part(() => { ell(11, 21 + nod, 5, 8, [0, 0.45]); });
    part(() => { ell(16, 13 + nod, 11.5, 5, [0.05, 0.65]); rect(15, 6 + nod, 2, 3, 0.2); }, 2);
    ell(21, 20 + nod, 1.2, 1.7, 0); ell(20.7, 19.5 + nod, 0.5, 0.5, 1); ell(24.6, 20 + nod, 0.8, 1.6, 0);
    line(20, 17.4 + nod, 22.5, 17 + nod, 0, 2);
    ell(19.5, 24 + nod, 1.4, 0.9, 0.5);
    line(21, 26.5 + nod, 23.5, 26 + nod, 0, 2);
    part(() => { poly([[13, 30], [23, 30], [18, 36]], 0.15); }, 2);
    const hx = t < 30 ? 38 + Math.sin(f * 1.9) * 2.5 : 31;
    const hy = t < 30 ? 32 + Math.cos(f * 1.3) * 4 : 40;
    part(() => { seg(19, 35, 26, 40, 3, 2.6, 0.9); seg(26, 40, hx - 3, hy + 2, 2.6, 2, 0.75); }, 2);
    part(() => { seg(hx - 1, hy + 2, hx + 2, hy - 4, 0.8, 0.8, 1); ell(hx + 2.6, hy - 5, 0.8, 0.8, 0); }, 2);
    part(() => { ell(hx - 1, hy + 1, 2.6, 2.4, [0.6, 1]); }, 2);
  }
  function fx(f) {
    const t = (f + 36) % N;
    if (t >= 30) { spark(60, 14, t % 6 < 3 ? 7 : 5); spark(39, 37, t % 6 < 3 ? 3 : 5); }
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
return portrait_artist_mono;
},
function(){
const natural_sponge_mono = (() => {
  // 天然の海綿　1bit 12fps・48コマ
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

  const lumps = [[0, 0, 20, 17], [-15, 3, 10, 10], [14, -3, 11, 11], [-8, -11, 11, 9], [7, -12, 9, 8], [11, 9, 12, 9], [-10, 11, 11, 8], [1, 13, 10, 7], [19, 6, 7, 7]];
  const holes = [[-10, -7, 3.6, 3], [3, -13, 2.4, 2], [8, -3, 4.4, 3.8], [-3, 4, 3, 2.6], [-16, 5, 2.6, 3], [15, 6, 2.6, 2.4], [6, 11, 3, 2.2], [-9, 13, 2, 1.6], [16, -7, 2, 2], [-2, -5, 1.4, 1.2], [-13, -1, 1.2, 1.2], [1, 16, 1.4, 1], [12, -12, 1.2, 1], [19, 0, 1.2, 1.4]];
  function sizeAt(t) {
    let sx = 1, sy = 1, sq = 0;
    if (t < 22) { const u = t / 22; sx = sy = 0.9 + 0.12 * u; }
    else if (t < 28) sx = sy = 1.02;
    else if (t < 40) { sq = Math.sin((t - 28) / 12 * Math.PI); sx = 1.02 - 0.2 * sq - 0.12 * (t - 28) / 12; sy = 1.02 + 0.04 * sq - 0.12 * (t - 28) / 12; }
    else sx = sy = 0.9;
    return [sx, sy, sq];
  }
  function scene(f) {
    const t = f % N;
    const [sx, sy] = sizeAt(t);
    const X = (x) => 34 + x * sx, Y = (y) => 31 + y * sy;
    part(() => {
      for (const l of lumps) ell(X(l[0]), Y(l[1]), l[2] * sx, l[3] * sy, (x, y) => {
        const u = (x - 34) / sx, v = (y - 31) / sy;
        const light = 0.92 - (u + v * 1.4 + 10) * 0.011;
        const h = hash(Math.floor(u / 1.4) + 40, Math.floor(v / 1.4) + 40);
        return h < 0.12 ? light - 0.55 : h > 0.86 ? 1 : clamp(light, 0.3, 0.95);
      });
    }, 2);
    for (const h of holes) {
      const rx = h[2] * sx, ry = h[3] * sy, x = X(h[0]), y = Y(h[1]);
      ell(x, y + 0.7, rx + 0.5, ry + 0.5, 1);
      ell(x, y, rx, ry, 0);
      if (rx > 2) ell(x + rx * 0.2, y + ry * 0.3, rx * 0.55, ry * 0.45, 0.25);
    }
    const wet = t >= 36 ? Math.min(1, (t - 36) / 6) : t < 14 ? 1 - t / 14 : 0.05;
    const prx = 8 + wet * 18, pry = 1.6 + wet * 1.4;
    part(() => { ell(34, 59, prx, pry, (x, y) => (y < 58.6 && Math.abs(x - 30) < prx * 0.5 ? 1 : 0.4)); });
  }
  function drop(x, y, big) {
    const X = R(DX(x)), Y = R(DX(y)), r = big ? 4 : 2.6;
    for (let k = 0; k <= r + 3; k++) blob(X, Y - k, Math.max(0, r * (1 - k / (r + 3))) + 1.5, BLACK);
    blob(X, Y, r, WHITE);
    for (let k = 1; k <= r + 2; k++) blob(X, Y - k, Math.max(0, r * (1 - k / (r + 2))), WHITE);
    put(X + 1, Y + 1, BLACK); put(X + 1, Y, BLACK);
  }
  function fx(f) {
    const t = f % N;
    const [, sy, sq] = sizeAt(t);
    if (t < 20) {
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 7) % 20) / 20;
        drop(22 + k * 12, 6 + u * 8, false);
      }
    }
    if (t >= 30) {
      const list = [[20, 0, true], [34, 3, true], [47, 1, true], [27, 6, false], [42, 7, false]];
      for (const d of list) {
        const u = t - 30 - d[1];
        if (u >= 0 && u < 9) drop(d[0], 31 + 19 * sy + u * u * 0.14, d[2]);
      }
    }
    if (sq > 0.5) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) wisp([[34 + s * 25, 24 + k * 8], [34 + s * 28.5, 23 + k * 8]], 0.6);
    if (t >= 16 && t < 30) { spark(14, 16, t % 4 < 2 ? 7 : 5); spark(52, 15, 4); }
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
return natural_sponge_mono;
},
function(){
const tunnel_borer_mono = (() => {
  // トンネル掘進シールド機　1bit 12fps・48コマ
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

  const rubble = make(() => {
    for (let k = 0; k < 6; k++) part(() => { ell(7 + k * 3.6, 60 - (k % 2), 3, 2.3, k % 2 ? [0, 0.6] : [0.3, 1]); }, 2);
  });
  const hull = make(() => {
    part(() => {
      rect(21, 15, 37, 35, cylY(15, 35, 0.12, 0.9));
      for (const x of [34, 46]) { rect(x, 15, 2, 35, 0.08); for (let y = 19; y < 48; y += 5) ell(x + 3.5, y, 0.8, 0.8, 0); }
    }, 2);
    part(() => { rect(37, 24, 8.5, 8.5, 0.95); rect(39, 26, 4.5, 4.5, 0); rect(39.5, 26.5, 1.6, 1.6, 1); }, 2);
    part(() => { rect(22, 41, 35, 4.5, (x, y) => ((((x + y) % 6) + 6) % 6 < 3 ? 1 : 0)); });
    part(() => { rect(56, 19, 7, 27, cylY(19, 27, 0.05, 0.7)); for (let y = 23; y < 45; y += 5) rect(56, y, 7, 1, 0); }, 2);
  }, 2);
  const head = make(() => {
    part(() => { ell(24, 33, 13, 25, 0.3); });
    part(() => { ell(20, 33, 13, 25, [0.15, 0.75]); }, 2);
    part(() => { ell(20, 33, 11, 22, [0.45, 1]); });
  }, 2);
  function scene(f) {
    const ph = f * TAU / N;
    const shake = f % 4 < 2 ? 0 : 2;
    part(() => { rect(24, 49, 38, 9, cylY(49, 9, 0, 0.5)); }, 2);
    for (let k = 0; k < 6; k++) {
      part(() => { ell(28 + k * 6, 54, 2.6, 2.6, [0.4, 1]); });
      ell(28 + k * 6 + Math.cos(ph * 6) * 1.1, 54 + Math.sin(ph * 6) * 1.1, 0.8, 0.8, 0);
    }
    for (let x = 25; x < 61; x += 3) rect(x + (f % 3), 57, 1.2, 1.2, 1);
    stamp(hull, 0, shake);
    const sh = shake / K;
    for (const l of [[50, 12, 0], [57, 16, 1]]) {
      const on = Math.floor(f / 6) % 2 === l[2];
      part(() => { ell(l[0], l[1] + sh, 3.2, 3.2, on ? 1 : [0, 0.4]); rect(l[0] - 3, l[1] + 2 + sh, 7, 2.2, 0.3); }, 2);
    }
    stamp(head, 0, shake);
    const cx = 20, cy = 33 + sh;
    for (let k = 0; k < 6; k++) {
      const a = ph * 2 + k * TAU / 6;
      part(() => { seg(cx, cy, cx + Math.cos(a) * 10, cy + Math.sin(a) * 20.5, 2.1, 1.7, 0.2); });
      for (let j = 1; j <= 3; j++) {
        const x = cx + Math.cos(a) * 3.2 * j, y = cy + Math.sin(a) * 6.5 * j;
        part(() => { poly([[x - 1.8, y - 1], [x + 1.6, y - 1.4], [x + 0.4, y + 1.6]], 1); });
      }
      const b = a + TAU / 12;
      ell(cx + Math.cos(b) * 7, cy + Math.sin(b) * 14, 1.5, 2.8, 0);
    }
    for (let k = 0; k < 14; k++) {
      const a = ph + k * TAU / 14;
      ell(cx + Math.cos(a) * 11.8, cy + Math.sin(a) * 23.3, 0.9, 0.9, 0);
    }
    part(() => { ell(cx, cy, 4.2, 6.2, [0.4, 1]); ell(cx, cy, 1.7, 2.7, 0); }, 2);
    for (let k = 0; k < 9; k++) {
      const u = ((f + k * 5) % 16) / 16;
      const x = 12 - u * 7 + (k % 3) * 1.5, y = 16 + (k * 13) % 36 + u * u * 12 - u * 6;
      if (u > 0.05 && y < 58) {
        const r = k % 3 === 0 ? 2.2 : 1.5;
        part(() => { poly([[x - r, y], [x, y - r], [x + r, y - 0.3], [x + 0.3, y + r]], k % 2 ? 0.3 : 0.9); }, 2);
      }
    }
    stamp(rubble);
  }
  function fx(f) {
    const sh = (f % 4 < 2 ? 0 : 2) / K;
    for (const l of [[50, 12, 0], [57, 16, 1]]) if (Math.floor(f / 6) % 2 === l[2]) spark(l[0], l[1] - 5 + sh, 5);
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
return tunnel_borer_mono;
},
function(){
const beach_huts_mono = (() => {
  // 色とりどりの浜小屋　1bit 12fps・48コマ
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

  const huts = [[6, 0.3, 0], [25, 0.55, 1], [44, 0.08, 2]];
  const sand = make(() => {
    part(() => { ell(34, 57.5, 29, 5.5, (x, y) => (hash(x * 2, y * 2) > 0.86 ? 0.2 : 0.9)); });
  });
  function scene(f) {
    const ph = f * TAU / N;
    stamp(sand);
    for (const [x, tone, idx] of huts) {
      const top = idx === 1 ? 22 : 25, fy = top - 15;
      part(() => { rect(x + 8.6, fy, 1.5, 16, 0.2); ell(x + 9.3, fy, 1.2, 1.2, 1); });
      part(() => {
        const a = [], b = [];
        for (let k = 0; k <= 8; k += 2) {
          const wy = Math.sin(ph * 4 - k * 0.8 + idx) * (k / 5);
          a.push([x + 10 + k, fy + k / 4 + wy]); b.unshift([x + 10 + k, fy + 6.4 - k / 2.4 + wy]);
        }
        poly(a.concat(b), (X) => (Math.floor((X - x) / 2.4) % 2 ? tone : Math.min(1, tone + 0.45)));
      }, 2);
      part(() => {
        rect(x + 1, top + 10, 17, 47 - top, (X) => {
          const stripe = Math.floor((X - x - 0.5) / 3) % 2, side = X > x + 14;
          return stripe ? (side ? 0.75 : 1) : (side ? tone * 0.5 : tone);
        });
        rect(x + 1, top + 10, 17, 2, 0.15);
      }, 2);
      const t = (f + 48 - idx * 12) % N;
      const open = t > 6 && t < 30 ? Math.min(1, (t - 6) / 5, (30 - t) / 5) : 0;
      const dt = top + 17;
      part(() => {
        rect(x + 4, dt, 11, 56 - dt + 1, 0);
        if (open > 0.5) { rect(x + 5.5, dt + 2, 8, 1, 0.7); rect(x + 9, dt + 3, 1, 5, 1); poly([[x + 9.5, dt + 6], [x + 13, dt + 15], [x + 7, dt + 15]], 0.55); }
        const w = 11 - open * 7;
        part(() => {
          rect(x + 4, dt, w, 56 - dt + 1, (X) => (Math.floor(X - x) % 3 === 0 ? 0.25 : 0.55));
          if (w > 6) { rect(x + 6, dt + 3, w - 4, 4, 1); line(x + 6.5, dt + 6, x + 8.5, dt + 3.5, 0, 1.5); }
          ell(x + 2.6 + w, dt + 10.5, 0.9, 0.9, 1);
        });
      }, 2);
      part(() => {
        poly([[x - 1, top + 11], [x + 9, top - 0.5], [x + 19, top + 11], [x + 19, top + 12.5], [x - 1, top + 12.5]], (X, Y) => {
          if (Y >= top + 10) return 1;
          const lit = X < x + 9;
          const base = lit ? Math.min(0.95, tone + 0.2) : tone * 0.55;
          return (Y - top) % 3 < 0.9 ? base * 0.35 : base;
        });
      }, 2);
      part(() => { ell(x + 9, top + 7, 1.7, 1.7, 1); ell(x + 9, top + 7, 0.6, 0.6, 0); });
      part(() => { rect(x, 56, 19, 3, cylY(56, 3, 0.1, 0.7)); }, 2);
    }
    part(() => { ell(16, 61.5, 3, 2, (x) => (Math.floor(x * 1.2) % 2 ? 0.5 : 1)); }, 2);
    part(() => { poly([[50, 57.5], [51.3, 60.5], [55.5, 61], [52.2, 62.3], [53.3, 64.5], [50, 62.8], [46.7, 64.5], [47.8, 62.3], [44.5, 61], [48.7, 60.5]], 0.35); ell(50, 61.5, 0.8, 0.8, 1); }, 2);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beach_huts_mono;
},
function(){
const leech_jar_mono = (() => {
  // 医療用ヒルの白磁壺　1bit 12fps・48コマ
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

  const jar = make(() => {
    part(() => { rect(21, 57, 28, 5, cylY(57, 5, 0.45, 1)); }, 2);
    part(() => { ell(35, 42, 21, 17, [0.45, 1.15]); }, 2);
    const curve = (x) => -3 * Math.pow((x - 35) / 21, 2);
    for (const [base, w, tone] of [[35, 1.6, 0], [37.4, 0.9, 0.3], [55, 1.4, 0]]) {
      const p = [];
      const half = base > 50 ? 12.5 : 19.5;
      for (let x = 35 - half; x <= 35 + half + 0.1; x += half / 5) p.push([x, base + curve(x)]);
      path(p, tone, w * 2);
    }
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6; part(() => { ell(34 + Math.cos(a) * 4.8, 45 + Math.sin(a) * 4.8, 2.2, 2.2, [0.05, 0.6]); }); }
    ell(34, 45, 2.4, 2.4, 0); ell(34, 45, 1.2, 1.2, 1);
    for (const s of [-1, 1]) { line(34 + s * 8, 45, 34 + s * 14, 43, 0, 2); ell(34 + s * 11, 47.5, 2.2, 1.2, 0.15); ell(34 + s * 15, 42, 1.5, 1.5, 0.1); }
    rect(19, 37, 2, 6, 1);
    part(() => { rect(22, 22, 27, 7, cylX(22, 27, 0.4, 1)); }, 2);
    part(() => { ell(35, 22, 16, 4, 1); ell(35, 22, 13, 2.6, 0); ell(35, 23, 11, 1.4, 0.2); });
  });
  function scene(f) {
    const ph = f * TAU / N;
    const lift = 2 + Math.sin(ph);
    stamp(jar);
    const ly = 20 - lift;
    part(() => {
      ell(28, ly - 4, 12, 6, [0.55, 1.15]);
      poly([[15, ly + 1], [42, ly - 7], [44, ly - 4], [17, ly + 5]], (x, y) => (y > ly - 0.3 * (x - 28) ? 0.55 : 1));
      line(17, ly + 2, 42, ly - 6, 0, 2);
      for (const [a, b] of [[21, -3], [26, -6], [32, -7], [30, -3], [37, -8]]) ell(a + 1, ly + b + 1, 1.2, 1.2, 0);
    }, 2);
    part(() => { ell(26, ly - 11, 3.5, 2.8, [0.05, 0.8]); ell(24.8, ly - 12, 0.9, 0.7, 1); }, 2);
    const reach = (Math.sin(ph - 1) + 1) / 2;
    const tipx = 51 + reach * 7, tipy = 11 + Math.sin(ph * 2) * 3 - reach * 2;
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16, v = 1 - u;
      const x = v * v * 37 + 2 * v * u * 56 + u * u * tipx;
      const y = v * v * 23 + 2 * v * u * 24 + u * u * tipy;
      pts.push([x + Math.sin(u * 6 - ph * 3) * u * 1.2, y]);
    }
    part(() => {
      pts.forEach((p, k) => ell(p[0], p[1], 4.6 - k * 0.06, 4.6 - k * 0.06, 0.08));
      pts.forEach((p, k) => ell(p[0] - 0.8, p[1] - 0.8, 2.8, 2.8, k % 3 === 0 ? 0.08 : 0.32));
      pts.forEach((p, k) => { if (k % 3 === 2) ell(p[0] - 1.8, p[1] - 1.8, 0.9, 0.7, 1); });
    }, 2);
    const tip = pts[16];
    part(() => { ell(tip[0], tip[1], 4.2, 4.2, [0.02, 0.5]); }, 2);
    ell(tip[0] + 0.5, tip[1] - 0.3, 2.1, 2.3, 1);
    ell(tip[0] + 0.7, tip[1] - 0.3, 0.9, 1, 0);
    ell(tip[0] - 2, tip[1] - 2, 0.7, 0.7, 1);
    part(() => { poly([[36, 24.5], [49, 23], [48, 27], [37, 28]], 1); }, 2);
  }
  function fx(f) {
    if (f % 24 < 12) spark(16, 32, f % 24 < 6 ? 5 : 7);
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
return leech_jar_mono;
},
function(){
const pity_counter_mono = (() => {
  // 召喚の天井しるし　1bit 12fps・60コマ
  const N = 60;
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

  const base = make(() => {
    part(() => { rect(20, 55, 29, 6, cylY(55, 6, 0.2, 1)); }, 2);
    part(() => { poly([[26, 49], [42, 49], [46, 55.5], [22, 55.5]], (x) => (x < 30 ? 0.95 : x > 39 ? 0.3 : 0.65)); ell(34, 52, 2.5, 2.5, [0, 0.7]); }, 2);
  });
  const cup = make(() => {
    part(() => { poly([[23, 45], [28, 48], [40, 48], [45, 45], [43, 51], [25, 51]], (x, y) => (y < 48 ? 1 : 0.55)); }, 2);
  }, 2);
  const HUE = [0.12, 0.35, 0.95, 0.7, 0.5, 0.25];
  function star(x, y, r, c) {
    const p = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.5 : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    poly(p, c);
  }
  function scene(f) {
    const t = (f + 33) % N;
    const lit = Math.min(10, Math.floor(t / 4));
    const burst = t >= 42 ? t - 42 : -1;
    stamp(base);
    const r = 13 + (burst >= 0 && burst < 9 ? Math.sin(burst / 9 * Math.PI) * 2.5 : 0);
    part(() => {
      ell(34, 37, r, r, (x, y) => {
        const dx = x - 34, dy = y - 37, d = Math.sqrt(dx * dx + dy * dy);
        const light = (-dx - dy) / r;
        if (d > r - 1.5) return light > 0 ? 0.6 : 0.15;
        if (d < 3) return 1;
        const a = Math.atan2(dy, dx) + d * 0.28 - f * TAU / 60 * 2;
        const h = ((Math.floor(a / TAU * 6) % 6) + 6) % 6;
        return clamp(HUE[h] + light * 0.22, 0, 1);
      });
      ell(29, 31, 2.6, 1.6, 1); ell(27, 34.5, 1, 1.5, 1);
    }, 2);
    stamp(cup);
    for (let k = 0; k < 10; k++) {
      const a = Math.PI * (0.89 + k * 1.22 / 9);
      const x = 34 + Math.cos(a) * 24.5, y = 37 + Math.sin(a) * 24.5;
      const on = k < lit;
      const fresh = on && t - (k + 1) * 4 < 3;
      part(() => {
        star(x, y, fresh ? 5.6 : 4.8, on ? 1 : 0.25);
        if (!on) ell(x, y, 0.9, 0.9, 0.8);
        else ell(x + 0.3, y + 0.6, 1.2, 1.2, 0.65);
      }, 2);
    }
  }
  function fx(f) {
    const t = (f + 33) % N;
    const burst = t >= 42 ? t - 42 : -1;
    if (burst >= 0) {
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12 + 0.13, r = 17 + burst * 0.65;
        const x = 34 + Math.cos(a) * r, y = 37 + Math.sin(a) * r * 0.9;
        if (burst < 8) wisp([[34 + Math.cos(a) * (r - 3), 37 + Math.sin(a) * (r - 3) * 0.9], [x, y]], 0.8);
        else if (y < 62) spark(x, y, burst < 13 ? 5 : 3);
      }
    } else {
      spark(55, 50, f % 20 < 10 ? 5 : 3); spark(13, 49, f % 20 < 10 ? 3 : 5);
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
return pity_counter_mono;
},
function(){
const leather_holster_mono = (() => {
  // 刻印革のホルスター　1bit 12fps・48コマ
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

  const shift = (x) => (x - 5) * 4 / 58;
  const gun = make(() => {
    part(() => {
      poly([[6, 14], [62, 10], [62, 23], [6, 27]], (x, y) => {
        const yy = y + shift(x);
        if (yy < 16) return 0.65;
        if (yy > 24) return 0.05;
        return hash(x * 1.5, yy * 1.5) > 0.82 ? 0.1 : 0.28;
      });
      for (let x = 8; x < 61; x += 3) { ell(x, 17 - shift(x), 0.6, 0.6, 1); ell(x, 25 - shift(x), 0.6, 0.6, 1); }
      for (let x = 8; x < 20; x += 4) { ell(x, 21 - shift(x), 1.3, 1.3, 0); }
    }, 2);
    part(() => { rect(49, 9, 10, 16, (x, y) => (x < 51 || y < 11 ? 1 : 0.6)); rect(52, 12, 4, 10, 0.1); rect(50, 16, 8, 2.2, 1); }, 2);
    part(() => {
      poly([[23, 24], [20, 15], [11, 10], [13, 4], [24, 3], [32, 8], [38, 24]], (x, y) => (y < 6 || x + y < 30 ? 1 : x < 28 ? 0.82 : x > 32 ? 0.45 : 0.65));
    }, 2);
    part(() => {
      poly([[24, 19], [20, 11], [24, 8], [30, 13], [32, 20]], 0.85);
      line(21, 11, 27, 19, 1, 2); line(24, 10, 30, 18, 0, 2); line(27, 11, 31, 16, 0, 2);
      ell(19, 8, 2.2, 2.2, [0, 0.7]); ell(19, 8, 0.6, 0.6, 1);
    });
    part(() => { poly([[35, 17], [40, 15], [41, 19], [37, 22]], 0.6); }, 2);
    part(() => {
      poly([[17, 23], [44, 20], [46, 33], [41, 40], [39, 58], [34, 62], [25, 61], [22, 52], [16, 36]], (x, y) => {
        const e = x - (16 + Math.max(0, y - 36) * 0.34);
        if (e < 3) return 0.95;
        if (x > 40 - Math.max(0, y - 38) * 0.2) return 0.18;
        if (x < 26) return 0.72;
        return 0.52;
      });
    }, 2);
    const stitch = [[19, 27], [19, 36], [24, 51], [27, 59], [33, 59], [36, 54], [38, 40], [43, 32], [42, 24]];
    for (let k = 0; k + 1 < stitch.length; k++) {
      const [a, b] = stitch[k], [c, d] = stitch[k + 1];
      const len = Math.hypot(c - a, d - b);
      for (let j = 0; j < len - 1; j += 3) line(a + (c - a) * j / len, b + (d - b) * j / len, a + (c - a) * (j + 1.4) / len, b + (d - b) * (j + 1.4) / len, 0, 2);
    }
    const flower = (x, y, r) => {
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5;
        ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.65 + 0.7, r * 0.65 + 0.7, 0);
      }
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5;
        ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.65, r * 0.65, [0.4, 1.1]);
      }
      ell(x, y, 1.5, 1.5, 0); ell(x, y, 0.6, 0.6, 1);
    };
    flower(31, 39, 4);
    flower(29, 52, 2.4);
    for (const [a, b, c, d] of [[25, 33, 22, 39], [22, 39, 24, 46], [36, 43, 36, 50], [36, 50, 32, 46], [37, 34, 40, 31]]) line(a, b, c, d, 0, 2);
    ell(22, 44, 2, 1.2, 0); ell(36, 34, 2, 1.2, 0);
    part(() => { poly([[16, 23], [45, 20], [45, 25], [17, 28]], (x, y) => (y < 24 - (x - 16) / 10 ? 0.9 : 0.4)); }, 2);
  });
  const openAt = (t) => (t < 10 ? 0 : t < 16 ? (t - 10) / 6 : t < 38 ? 1 : t < 44 ? 1 - (t - 38) / 6 : 0);
  function scene(f) {
    const open = openAt(f % N);
    stamp(gun);
    const sx = 43 + open * 13, sy = 27 + open * 14;
    part(() => {
      seg(34, 9 + open * 4, 41 + open * 9, 13 + open * 8, 2.7, 2.7, 0.22);
      seg(41 + open * 9, 13 + open * 8, sx, sy, 2.7, 2.9, 0.22);
      line(35, 8 + open * 4, 41 + open * 9, 11 + open * 8, 0.9, 2);
    }, 2);
    part(() => { ell(sx, sy, 3.2, 3.2, [0.4, 1.1]); ell(sx, sy, 0.8, 0.8, 0); }, 2);
    if (open > 0.5) part(() => { ell(42, 29, 2.2, 2.2, [0.2, 1]); }, 2);
  }
  function fx(f) {
    const t = f % N, open = openAt(t);
    if (t >= 16 && t < 34) {
      const u = (t - 16) / 18;
      spark(17 + u * 17, 6 + u * 9, t % 6 < 3 ? 7 : 5);
    }
    if (t >= 14 && t < 18) spark(49 + open * 13, 22 + open * 14, 5);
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
return leather_holster_mono;
},
function(){
const uvula_mono = (() => {
  // のどの奥ののどちんこ　1bit 12fps・48コマ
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

  const mouth = make(() => {
    part(() => {
      ell(34, 35, 29, 26, [0.15, 0.85]);
      ell(21, 14, 7, 2.6, 1); ell(16, 19, 2.6, 2.6, 1);
    });
    part(() => { ell(34, 35, 24, 21, 0.22); }, 2);
    ell(34, 33, 17, 15, 0.1);
    ell(34, 31, 11, 11, 0);
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 2, 21, 34 + s * 11, 24, 2.5, 2.5, 0.45);
        seg(34 + s * 11, 24, 34 + s * 15, 41, 2.5, 3, 0.45);
        line(34 + s * 3, 20.5, 34 + s * 11, 22.5, 0.9, 2);
      });
    }
  });
  function scene(f) {
    const ph = f * TAU / N, t = f % N;
    const voice = t >= 16 && t < 40;
    const sw = voice ? Math.sin(t * Math.PI / 2) * 2.2 : Math.sin(ph * 2) * 1.4;
    const wob = voice ? (f % 4 < 2 ? 1 : 0) : 0;
    stamp(mouth);
    part(() => {
      ell(34, 51 + wob, 18, 9, [0.35, 0.95]);
      line(34, 45 + wob, 34, 54 + wob, 0.1, 3);
      for (const [a, b] of [[24, 48], [29, 46], [39, 46], [44, 49], [27, 52], [41, 53], [30, 50], [38, 51]]) ell(a, b + wob, 0.6, 0.5, 1);
    }, 2);
    const tipx = 34 + sw, tipy = 35 + (voice && f % 4 < 2 ? 1 : 0);
    part(() => {
      seg(34, 18, 34 + sw * 0.4, 28, 3.4, 2, 0.7);
      seg(34 + sw * 0.4, 28, tipx, tipy, 2, 2, 0.7);
      ell(tipx, tipy, 4.2, 5, [0.45, 1.15]);
      ell(tipx - 1.7, tipy - 1.8, 1, 1.5, 1);
    }, 2);
    const tooth = (x, y, w, h, up) => {
      part(() => {
        poly(up ? [[x, y], [x + w, y], [x + w, y + h - 2], [x + w - 1.3, y + h], [x + 1.3, y + h], [x, y + h - 2]]
          : [[x, y + 2], [x + 1.3, y], [x + w - 1.3, y], [x + w, y + 2], [x + w, y + h], [x, y + h]],
          (X) => (X > x + w - 1.6 ? 0.75 : 1));
      }, 2);
    };
    for (const [x, y, h] of [[14, 21, 6], [20, 17, 7], [27, 14, 8], [34, 14, 8], [41, 17, 7], [47, 21, 6]]) tooth(x, y, 6, h, true);
    for (const [x, y, h] of [[18, 49, 5], [24, 52, 5], [30, 54, 5], [36, 52, 5], [42, 49, 5]]) tooth(x, y + wob, 5, h, false);
  }
  function fx(f) {
    const t = f % N;
    if (!(t >= 16 && t < 40)) return;
    for (let k = 0; k < 2; k++) {
      const u = ((t - 16 + k * 6) % 12) / 12, r = 7 + u * 11;
      for (const s of [-1, 1]) {
        const p = [];
        for (let a = -0.6; a <= 0.61; a += 0.2) p.push([34 + s * Math.cos(a) * r, 34 + Math.sin(a) * r]);
        wisp(p, 0.8);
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
return uvula_mono;
},
function(){
const water_balloon_fight_mono = (() => {
  // 水風船合戦　1bit 12fps・48コマ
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

  const RED = [0.02, 0.55], BLUE = [0.45, 1.05];
  function balloon(x, y, rx, ry, tone) {
    part(() => {
      ell(x, y, rx, ry, tone);
      ell(x - rx * 0.4, y - ry * 0.45, rx * 0.22, ry * 0.16, 1);
      ell(x - rx * 0.58, y - ry * 0.1, 0.6, 0.6, 1);
    }, 2);
  }
  function knot(x, y, dx, dy, tone) {
    part(() => { poly([[x, y], [x + dx * 4 - dy * 3, y + dy * 4 + dx * 3], [x + dx * 4 + dy * 3, y + dy * 4 - dx * 3]], tone[1] * 0.8); }, 2);
  }
  const ground = make(() => {
    part(() => { ell(34, 58, 28, 5, (x, y) => (y % 2.4 < 0.8 && hash(x / 3, y) > 0.4 ? 1 : 0.55)); ell(27, 57, 9, 1.4, 0.95); });
    balloon(21, 54, 6.5, 6, RED); knot(21, 48.5, 0, -1, RED);
    balloon(48, 54, 6, 6.5, BLUE); knot(48, 48, 0, -1, BLUE);
    balloon(34, 56, 6, 5.5, [0.2, 0.85]);
  });
  function splash(x, y, u, tone) {
    const r = 6 + u * 8;
    if (u < 0.75) {
      part(() => {
        const c = tone === RED ? 0.55 : 0.85;
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + 0.2, len = r * (k % 2 ? 0.75 : 1);
          seg(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, 3, 0.8, c);
          ell(x + Math.cos(a) * len, y + Math.sin(a) * len, 2.5 - u * 1.5, 2.5 - u * 1.5, c);
        }
        ell(x, y, r * 0.55, r * 0.55, c);
        ell(x, y, r * 0.4 * (1 - u * 0.5), r * 0.4 * (1 - u * 0.5), 1);
      }, 2);
    }
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10, d = 7 + u * 10;
      const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d + u * u * 5;
      if (X > 6 && X < 60 && Y > 5 && Y < 60) part(() => { const q = u > 0.7 ? 0.8 : 1.2; ell(X, Y, q, q, 1); }, 2);
    }
  }
  function thrown(f, offset, dir, tone) {
    const t = (f + offset) % N;
    const x0 = 34 - dir * 19, x1 = 34 + dir * 13;
    if (t >= 30) { splash(x1, 42, (t - 30) / 18, tone); return null; }
    const u = t / 30;
    const x = x0 + (x1 - x0) * u;
    const y = 36 - Math.sin(u * Math.PI) * 22 + u * 6;
    const w = Math.sin(t * 1.3) * 1.3;
    const vx = dir, vy = -Math.cos(u * Math.PI) * 1.6 + 0.2, len = Math.sqrt(vx * vx + vy * vy);
    balloon(x, y, 8.5 + w, 8.5 - w, tone);
    knot(x - vx / len * 7.5, y - vy / len * 7.5, -vx / len, -vy / len, tone);
  }
  function scene(f) {
    stamp(ground);
    thrown(f, 12, 1, RED);
    thrown(f, 36, -1, BLUE);
  }
  function fx(f) {
    for (const [offset, dir] of [[12, 1], [36, -1]]) {
      const t = (f + offset) % N;
      if (t >= 30) continue;
      const u = t / 30, x = 34 - dir * 19 + dir * 32 * u, y = 36 - Math.sin(u * Math.PI) * 22 + u * 6;
      for (let k = 1; k < 4; k++) {
        const X = x - dir * (10 + k * 3);
        if (X > 5 && X < 62) bead(X, y + k + (k % 2), 1.6 - k * 0.3);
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
return water_balloon_fight_mono;
}
]);
