window.pixelBatch("5891-mono",[
function(){
const gogatsu_kabuto_mono = (() => {
  // 端午の兜飾り 1bit 12fps 48コマ
  const S16 = 76;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // lacquered stand
    backdrop(() => {
      part(() => {
        rect(10, 54, 49, 4.4, (x, y) => (y < 54.4 ? 1 : x < 24 && (x + y * 2) % 9 < 2 ? 0.8 : 0.16));
        rect(13, 58, 6, 5, 0.14); rect(50, 58, 6, 5, 0.08);
        rect(19, 58, 31, 2, 0.06);
        line(14, 55.6, 30, 55.6, W, 1.8);
        for (const x of [20, 34, 48]) { ell(x + 0.5, 56.2, 1.5, 1.2, W); ell(x + 0.5, 56.2, 0.6, 0.5, B); }
      });
    });
    const iris = (x, s, o) => {
      const sw = Math.sin(f * TAU / 24 + o);
      part(() => {
        const leaf = (u, v) => (Math.abs(u - x) < 0.6 ? 0.75 : 0.34);
        seg(x, 54, x + sw, 33, 1.3, 1.1, leaf);
        poly([[x - s * 4, 54], [x - s * 6 + sw, 34], [x - s * 1, 54]], 0.5);
        poly([[x + s * 1, 54], [x + s * 5 + sw, 39], [x + s * 3, 54]], 0.26);
      }, 1.8);
      part(() => {
        ell(x + sw - 3, 34, 3, 3.6, [0.06, 0.5]);
        ell(x + sw + 3, 34, 3, 3.6, [0.04, 0.42]);
      }, 1.8);
      part(() => { ell(x + sw, 29, 2.7, 5.2, [0.12, 0.68]); line(x + sw, 27, x + sw, 33, W, 1.5); }, 1.8);
      for (const dx of [-3, 0, 3]) line(x + sw + dx, 32.5, x + sw + dx, 35, W, 2);
    };
    iris(9, 1, 0);
    iris(59, -1, 2);
    // neck guard rows with scarlet lacing
    for (let k = 2; k >= 0; k--) {
      const y = 38 + k * 5, w = 13 + k * 3;
      part(() => {
        poly([[34 - w, y + 2], [34 - w + 4, y - 2], [34 + w - 4, y - 2], [34 + w, y + 2], [34 + w - 1, y + 5], [34 - w + 1, y + 5]], (x, yy) => {
          if (yy >= y + 3.2) return x < 34 ? 1 : 0.72;
          if (yy < y - 1) return 0.5;
          const m = (((x - 34) % 3.6) + 3.6) % 3.6;
          if (m < 1.3) return ((yy % 1.8) + 1.8) % 1.8 < 0.9 ? 0.85 : 0.35;
          return 0.08;
        });
      });
    }
    part(() => {
      ell(34, 37, 13.2, 13.2, (x, y, nx, ny, d) => {
        if (y > 39) return null;
        const rib = Math.abs((Math.atan2(nx, -ny - 0.15) * 5.2 + 40) % 1 - 0.5);
        if (rib > 0.4) return x < 34 ? 0.82 : 0.45;
        return x < 27 ? 0.3 : 0.07;
      });
      rect(21, 38, 27, 3.2, (x, y) => (y < 38.4 ? 1 : (x % 3 + 3) % 3 < 0.8 ? 0.4 : x < 38 ? 0.94 : 0.62));
    });
    ell(27, 30, 1.8, 3, 0.7);
    part(() => {
      poly([[26, 41], [42, 41], [39, 47], [34, 45], [29, 47]], (x, y) => (x < 34 ? 0.3 : 0.14));
      line(28, 42.4, 40, 42.4, W, 1.6);
      line(34, 42, 34, 45, 0.7, 1.4);
    });
    const horn = s => {
      const pts = [[34 + s * 4, 31], [34 + s * 12, 27], [34 + s * 18, 19], [34 + s * 20, 12], [34 + s * 19, 6]];
      const rs = [2.7, 3.4, 3.4, 2.3, 0.8];
      part(() => {
        for (let i = 0; i < 4; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], [0.42, 1]);
        curve(pts, 0.22, 1.5);
      });
      const t = ((f + (s > 0 ? 8 : 0)) % 24) / 16;
      if (t < 1) {
        const i = Math.min(3, Math.floor(t * 4)), u = t * 4 - i;
        const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
        spark(x, y, 3);
      }
    };
    horn(-1);
    horn(1);
    part(() => {
      ell(34, 29, 6.2, 6.2, [0.5, 1]);
      ell(34, 29, 4, 4, B);
      ell(34, 29, 3, 3, [0.15, 0.7]);
      for (let k = 0; k < 6; k++) ell(34 + Math.cos(k * TAU / 6) * 1.9, 29 + Math.sin(k * TAU / 6) * 1.9, 0.6, 0.6, W);
    });
    for (const s of [-1, 1]) {
      part(() => {
        const sw = Math.sin(f * TAU / 16 + s);
        const cord = (u, v) => (((u * s + v) % 2.2 + 2.2) % 2.2 < 1 ? 1 : 0.3);
        seg(34 + s * 12, 41, 34 + s * 9, 48, 1.3, 1.3, cord);
        seg(34 + s * 9, 48, 34 + s * 2, 49, 1.3, 1.3, cord);
        seg(34 + s * 6, 49, 34 + s * 7 + sw, 54, 1, 2.3, (u) => (((u * 1.6) % 2 + 2) % 2 < 1 ? 0.95 : 0.35));
      }, 1.8);
    }
    part(() => { ell(34, 49, 2.7, 2.2, [0.4, 1]); }, 1.8);
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gogatsu_kabuto_mono;
},
function(){
const timbales_mono = (() => {
  // 金属胴のティンバレス 1bit 12fps 48コマ
  const S16 = 76;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const beat = f % 12;
    const hitL = beat < 3, hitR = beat >= 6 && beat < 9, hitBell = f % 24 >= 15 && f % 24 < 18;
    part(() => {
      seg(34, 40, 34, 58, 1.9, 1.9, [0.2, 1]);
      seg(34, 54, 20, 62, 1.6, 1.6, [0.2, 0.9]);
      seg(34, 54, 48, 62, 1.6, 1.6, [0.15, 0.8]);
      seg(34, 40, 34, 24, 1.3, 1.3, [0.25, 1]);
    });
    const drum = (cx, rx, hit) => {
      const cy = 36 + (hit ? 1 : 0);
      const chrome = (x) => {
        const u = (x - cx) / rx;
        return u < -0.75 ? 0.45 : u < -0.55 ? 0.8 : u < -0.36 ? 1 : u < 0.05 ? 0.68 : u < 0.3 ? 0.14 : u < 0.55 ? 0.4 : u < 0.8 ? 0.24 : 0.75;
      };
      part(() => {
        rect(cx - rx, cy, rx * 2 + 1, 12, chrome);
        ell(cx, cy + 12, rx + 0.3, 4, (x, y) => (y > cy + 11.4 ? chrome(x) : null));
      });
      line(cx - rx + 1, cy + 8, cx + rx - 1, cy + 8, B, 3);
      line(cx - rx + 1, cy + 7.6, cx + rx - 1, cy + 7.6, W, 1.6);
      for (const dx of [-rx + 3, 0, rx - 3]) {
        line(cx + dx, cy + 3, cx + dx, cy + 13, B, 3.6);
        line(cx + dx, cy + 3, cx + dx, cy + 13, 0.85, 1.4);
        ell(cx + dx, cy + 4.5, 1.2, 1.2, W); ell(cx + dx, cy + 13, 1.2, 1.2, W);
      }
      part(() => {
        ell(cx, cy, rx + 1.2, 5.7, [0.45, 1]);
        ell(cx, cy, rx - 0.7, 4.4, B);
        ell(cx, cy, rx - 1.6, 3.8, (x, y, nx, ny, d) => {
          if (hit && d > 0.18 && d < 0.34) return 0.4;
          if (hit && d > 0.55 && d < 0.7) return 0.55;
          return hash(x * 2.5, y * 2.5) > 0.94 ? 0.6 : nx + ny * 1.5 < -0.4 ? 1 : 0.88;
        });
      }, 1.8);
    };
    drum(19, 13, hitL);
    drum(50, 12, hitR);
    const bs = hitBell ? (f % 2 ? 1 : -1) : 0;
    part(() => {
      poly([[29 + bs, 14], [39 + bs, 14], [43 + bs, 27], [25 + bs, 27]], (x, y) => (x < 31 + (y - 20) * -0.3 ? 0.86 : x < 37 ? 0.52 : 0.22));
      rect(25 + bs, 25.4, 18.5, 2, 0.95);
      line(30 + bs, 16, 28 + bs, 23, W, 2);
    });
    part(() => { rect(32 + bs, 11, 5, 3, 0.3); }, 1.8);
    const stick = (bx, by, hx, hy, up, hit) => {
      const x = hx, y = hy - up;
      part(() => { seg(bx, by - Math.round(up * 0.3), x, y, 1.7, 1.1, [0.5, 1]); }, 2);
      part(() => { ell(x, y, 1.8, 1.8, [0.45, 1]); }, 1.8);
      if (hit) {
        spark(hx, hy + 1, beat % 6 === 0 ? 3 : 4.2);
        for (const [ox, oy] of [[-6, -3], [6, -3], [-4, -6], [4, -6]]) fx(hx + ox, hy + oy, hx + ox * 1.45, hy + oy * 1.45, 1);
      }
    };
    const lift = t => (t < 3 ? 0 : 12 * Math.sin((t - 3) / 9 * Math.PI));
    stick(6, 14, 18, 35, lift(beat), hitL);
    stick(63, 14, 50, 35, lift((beat + 6) % 12), hitR);
    if (hitBell) { spark(44, 18, 4); spark(23, 20, 3); }
    const ny = 10 - (f % 24) * 0.3;
    if (f % 24 < 16) {
      part(() => {
        ell(55, ny + 3, 2.2, 1.7, W);
        line(56.8, ny + 3, 56.8, ny - 3.4, W, 3);
        line(56.8, ny - 3.2, 59.8, ny - 0.8, W, 3.4);
      }, 2.4);
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return timbales_mono;
},
function(){
const colugo_mono = (() => {
  // 滑空するヒヨケザル 1bit 12fps 48コマ
  const S16 = 76;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(frame) {
    const f = (frame + 24) % N;
    backdrop(() => {
      part(() => {
        rect(4, 5, 10, 57, (x, y) => {
          if ((x > 6.5 && x < 7.6 && (y + 3) % 11 < 7) || (x > 10.4 && x < 11.5 && y % 9 < 5)) return 0.03;
          const n = hash(x * 2.4, y * 0.9);
          return (x < 6 ? 0.66 : x < 10 ? 0.44 : 0.22) + (n > 0.82 ? 0.25 : n < 0.15 ? -0.18 : 0);
        });
        seg(12, 58, 19, 61, 2.6, 1.6, [0.15, 0.6]);
      });
      part(() => {
        for (const [x, y, rx, ry] of [[16, 8, 7.4, 4.2], [8, 6, 4.2, 3.2]]) {
          part(() => {
            ell(x, y, rx, ry, [0.2, 0.85]);
            line(x - rx + 1.4, y + 0.6, x + rx - 1.4, y - 0.6, 0.05, 1.4);
          }, 1.6);
        }
      });
    });
    let spread, cx, cy;
    if (f < 9) { spread = 0; cx = 19; cy = 30; }
    else if (f < 18) { const t = ease(f, 9, 18); spread = t; cx = 19 + 20 * t; cy = 30 - 4 * Math.sin(t * Math.PI) + 2 * t; }
    else if (f < 37) { spread = 1; cx = 39 + 3 * Math.sin((f - 18) * Math.PI / 19); cy = 32 + 4 * ease(f, 18, 37); }
    else { const t = ease(f, 37, 47); spread = 1 - t; cx = 39 - 20 * t; cy = 36 - 6 * t; }
    const w = 8 + 13 * spread, hu = 9 + 8 * spread, hd = 11 + 8 * spread;
    const flap = spread > 0.9 ? Math.sin(f * TAU / 8) : 0;
    const L = [cx - w, cy - hu + 2 - flap], R = [cx + w, cy - hu + 2 - flap];
    const BL = [cx - w + 2, cy + hd - 4 + flap], BR = [cx + w - 2, cy + hd - 4 + flap];
    part(() => {
      const t = [[cx, cy + 8], [cx + 2, cy + hd], [cx - 2 + Math.sin(f * 0.5) * 2, cy + hd + 6]];
      seg(t[0][0], t[0][1], t[1][0], t[1][1], 2, 1.8, 0.45);
      seg(t[1][0], t[1][1], t[2][0], t[2][1], 1.8, 1, 0.45);
    });
    part(() => {
      poly([[cx - 4, cy - 9], L, [cx - w * 0.72, cy + 1], BL, [cx - 4, cy + hd - 5], [cx, cy + hd], [cx + 4, cy + hd - 5], BR, [cx + w * 0.72, cy + 1], R, [cx + 4, cy - 9]], (x, y) => {
        const n = hash((x - cx + 40) / 1.8, (y - cy + 40) / 1.8);
        if (n < 0.14) return 0.95;
        if (n < 0.3) return 0.14;
        return clamp(0.52 - (x - cx) / 60, 0.3, 0.74);
      });
      for (const p of [L, R, BL, BR]) curve([[cx + (p[0] - cx) * 0.2, cy + (p[1] - cy) * 0.2], p], 0.9, 1.7);
    });
    for (const p of [L, R, BL, BR]) {
      part(() => { ell(p[0], p[1], 2.7, 2.5, [0.55, 1]); }, 1.8);
      const s = p[0] < cx ? -1 : 1;
      line(p[0] + s * 1.2, p[1] - 1.8, p[0] + s * 2.2, p[1] - 3.2, B, 2);
      line(p[0] - s * 0.2, p[1] - 2.2, p[0], p[1] - 3.8, B, 2);
    }
    part(() => {
      ell(cx, cy + 3, 6.2, 10.2, (x, y, nx) => (hash(x * 2, y * 2) > 0.85 ? 0.85 : clamp(0.45 - nx * 0.25, 0.18, 0.7)));
      ell(cx, cy + 5, 3.1, 6.2, (x, y) => (hash(x * 2.6, y * 2.6) > 0.8 ? 0.6 : 0.95));
    });
    for (const [ox, oy] of [[-4, 0], [4, 2], [-3, 8], [3, 10]]) ell(cx + ox, cy + oy, 1, 1, W);
    const hy = cy - 11;
    part(() => {
      for (const s of [-1, 1]) { ell(cx + s * 7, hy - 4, 3.1, 3.6, 0.35); ell(cx + s * 7, hy - 3.8, 1.5, 2, 0.85); }
    }, 1.8);
    part(() => {
      ell(cx, hy, 9.2, 7.7, [0.34, 0.92]);
    });
    const blink = f >= 30 && f < 32;
    for (const s of [-1, 1]) {
      const ex = cx + s * 4, ey = hy;
      if (blink) { line(ex - 2.4, ey, ex + 2.4, ey, B, 2.4); continue; }
      ell(ex, ey, 3.6, 3.6, B);
      ell(ex, ey, 2.8, 2.8, W);
      ell(ex, ey, 1.9, 2.1, B);
      ell(ex - 0.7, ey - 0.8, 0.7, 0.7, W);
    }
    ell(cx, hy + 4.4, 3.1, 2.3, 1);
    ell(cx, hy + 3.4, 1.3, 0.9, B);
    line(cx, hy + 4, cx, hy + 5.6, B, 1.4);
    line(cx, hy - 7, cx, hy - 3.6, 0.08, 2);
    if (f >= 14 && f < 38) {
      for (let k = 0; k < 3; k++) {
        const x = cx - w - 3 - ((f * 2 + k * 5) % 7), y = cy - 6 + k * 9;
        fx(x - 2.4, y, x + 1, y, 1);
      }
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return colugo_mono;
},
function(){
const pizza_peel_mono = (() => {
  // ピザ窯の長柄べら 1bit 12fps 48コマ
  const S16 = 76;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const go = f < 8 ? 0 : f < 20 ? ease(f, 8, 20) : f < 30 ? 1 : 1 - ease(f, 30, 42);
    backdrop(() => {
      part(() => {
        ell(46, 33, 18.3, 22.3, (x, y) => {
          if (y > 40) return null;
          const row = Math.floor(y / 5), u = (((x + (row % 2) * 4) % 8) + 8) % 8;
          if (y - row * 5 < 0.9 || u < 0.9) return 0.08;
          const t = x < 38 ? 0.86 : x < 54 ? 0.64 : 0.38;
          return hash(x * 2, y * 2) > 0.88 ? t - 0.25 : t;
        });
        rect(28, 40, 37, 20, (x, y) => {
          const row = Math.floor((y + 0.5) / 5), u = (((x + (row % 2) * 5) % 10) + 10) % 10;
          if (y + 0.5 - row * 5 < 0.9 || u < 0.9) return 0.04;
          const t = x < 38 ? 0.66 : x < 54 ? 0.44 : 0.26;
          return hash(x * 2, y * 2) > 0.9 ? t + 0.22 : t;
        });
        part(() => { rect(26, 40, 40, 4, (x, y) => (y < 41.6 ? 1 : 0.7)); }, 1.6);
      });
      part(() => {
        rect(50, 6, 7, 8, (x) => (x < 53 ? 0.6 : 0.3));
        rect(49, 5, 9, 3, 0.85);
      });
      part(() => { ell(45, 36, 13.3, 15.3, (x, y) => (y < 40 ? 0.02 : null)); }, 2.4);
      arc(45, 36, 15.2, 17.2, Math.PI * 1.02, Math.PI * 1.98, B, 1.6);
      for (let a = 1.1; a < 1.95; a += 0.13) line(45 + Math.cos(a * Math.PI) * 13.5, 36 + Math.sin(a * Math.PI) * 15.5, 45 + Math.cos(a * Math.PI) * 17, 36 + Math.sin(a * Math.PI) * 19, B, 1.4);
    });
    // fire
    for (let k = 0; k < 6; k++) {
      const x = 36 + k * 4, h = 6 + 3 * Math.sin(f * TAU / 8 + k * 2.1), big = k === 2 || k === 3 ? 6 : 0;
      poly([[x - 3, 40], [x - 1.8, 40 - (h + big) * 0.45], [x, 40 - h - big], [x + 1.2, 40 - (h + big) * 0.5], [x + 3, 40]], 0.45);
      poly([[x - 2, 40], [x, 40 - (h + big / 2) * 0.65], [x + 2, 40]], 1);
      poly([[x - 0.8, 40], [x, 40 - h * 0.28], [x + 0.8, 40]], 0.2);
    }
    const ox = go * 22;
    const cx = 21 + ox, cy = 40;
    const wood = (u, v) => (Math.sin(v * 2.6 + u * 0.7) > 0.75 ? 0.4 : 0.86);
    part(() => { seg(5, 55 - go * 6, cx - 8, cy + 3, 2.1, 2.1, [0.3, 0.95]); });
    part(() => { ell(6, 55 - go * 6, 2.9, 2.9, [0.25, 0.9]); });
    part(() => {
      ell(cx, cy + 2, 13.2, 6.7, (x, y) => (y > cy + 5.6 ? 0.3 : x < cx - 4 ? 1 : wood(x - cx, y - cy)));
    });
    part(() => {
      ell(cx, cy, 11.2, 5.7, (x, y) => (hash((x - cx) * 2 + 30, (y - cy) * 2 + 30) > 0.85 ? 0.35 : 0.68));
      ell(cx, cy, 9, 4.3, (x, y) => (hash((x - cx) * 1.2 + 30, (y - cy) * 1.2 + 30) < 0.12 ? 0.75 : 1));
    });
    for (const [a, b] of [[-5, -1], [0, 1], [5, -1], [1, -2]]) {
      part(() => { ell(cx + a, cy + b, 1.5, 1.05, 0.3); ell(cx + a - 0.4, cy + b - 0.3, 0.55, 0.4, W); }, 1.2);
    }
    for (const [a, b] of [[-2, -1], [3, 2], [-4, 2], [6, 1]]) line(cx + a, cy + b + 0.3, cx + a + 1.2, cy + b - 0.3, B, 2.2);
    if (go > 0.6) {
      for (let x = cx - 10; x <= cx + 11; x += 3) dot(x, cy - 6 - ((x + f) % 3), 1);
      for (let x = 34; x < 58; x += 4) dot(x, 41 + (x + f) % 3, 1.2);
    } else {
      for (let k = 0; k < 2; k++) {
        const t = (f + k * 6) % 12;
        const x = cx - 4 + k * 8 + Math.sin(t * 0.8);
        fx(x, cy - 8 - t, x + Math.sin(t * 0.8 + 1.4), cy - 10.5 - t, 1);
      }
    }
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 6) % 24;
      dot(53.5 + Math.sin(t * 0.5 + k) * 2, 4.5 + (24 - t) * 0.1, t < 12 ? 1.6 : 0.8);
      dot(38 + k * 5, 34 - (t % 12), t % 12 < 6 ? 1.3 : 0.7);
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pizza_peel_mono;
},
function(){
const crepe_maker_mono = (() => {
  // 丸いクレープ焼き器 1bit 12fps 48コマ
  const S16 = 68;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const spin = ease(f, 6, 30);
    const R = f < 6 ? 8 : 8 + 14 * spin;
    const cook = ease(f, 28, 42);
    backdrop(() => {
      part(() => {
        ell(34, 47, 29.3, 12.3, [0.14, 0.8]);
        rect(5, 40, 59, 8, (x) => (x < 14 ? 0.8 : x < 22 ? 1 : x < 34 ? 0.82 : x < 46 ? 0.62 : x < 56 ? 0.36 : 0.2));
        arc(34, 47, 29, 11.6, 0.15, Math.PI - 0.15, B, 1.6);
        for (let x = 10; x < 24; x += 2.6) line(x, 49, x + 1, 53, B, 1.6);
        for (let x = 45; x < 60; x += 2.6) line(x + 1, 49, x, 53, B, 1.6);
      });
      part(() => {
        ell(34, 56, 4.8, 4.2, [0.3, 0.95]);
        line(34, 53, 34, 56, B, 2.2);
      });
      part(() => {
        ell(34, 39, 29.2, 13.2, (x, y) => ((x - 34) + (y - 39) * 2 < -10 ? 1 : (x - 34) > 16 ? 0.36 : 0.66));
        part(() => {
          ell(34, 39, 26, 11.4, (x, y) => {
            const s = (x - 34) + (y - 39) * 2.5;
            return s < -18 ? 0.34 : s > -10 && s < -6 ? 0.26 : 0.09;
          });
        }, 1.6);
      });
    });
    for (const [x, on] of [[18, f % 12 < 6], [50, true]]) {
      part(() => { ell(x, 55, 1.8, 1.8, on ? 1 : 0.3); }, 2);
    }
    part(() => {
      ell(34, 39, R, R * 0.43, (x, y, nx, ny, d) => {
        const n = hash(x * 1.1, y * 1.6);
        if (d > 0.74) return cook > 0.6 ? 0.22 : cook > 0.25 ? 0.55 : 0.92;
        if (cook > 0.7 && d > 0.52) return 0.6;
        if (cook > 0.4 && n < 0.18) return 0.42;
        return nx + ny < -0.4 && cook < 0.3 ? 1 : 0.9;
      });
    }, 2.2);
    const a = spin * TAU * 3 + 0.6;
    const up = f < 32 ? 0 : f < 40 ? ease(f, 32, 38) : 1 - ease(f, 42, 47);
    const rr = Math.max(9, R - 2);
    const ex = 34 + Math.cos(a) * rr * (1 - up), ey = 39 + Math.sin(a) * rr * 0.43 * (1 - up) - up * 12;
    const mx = 34 + up * 4, my = 37 - up * 14;
    if (f >= 6 && f < 30) {
      for (let k = 2; k < 12; k++) {
        const t = a - k * 0.14;
        ell(34 + Math.cos(t) * (R - 2.2), 39 + Math.sin(t) * (R - 2.2) * 0.43, 0.6, 0.6, k < 7 ? B : 0.4);
      }
    }
    const grain = (u, v) => (Math.sin((u + v) * 2.2) > 0.8 ? 0.35 : 0.8);
    part(() => { seg(mx, my, ex, ey, 1.9, 1.9, [0.3, 0.95]); });
    part(() => { seg(mx, my - 1, mx + 8, my - 16, 1.9, 2.4, (u, v, t, s) => clamp(grain(u, v) + s * 0.2, 0.2, 1)); });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      if (cook < 0.1 && f < 28) continue;
      let px = null;
      for (let s = 0; s < 6; s += 1.5) {
        const y = 30 - t * 0.8 - s, x = 16 + k * 15 + Math.sin((s + t) * 0.6) * 1.8;
        if (px && y > 6) fx(px[0], px[1], x, y, 1);
        px = [x, y];
      }
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crepe_maker_mono;
},
function(){
const scratch_art_mono = (() => {
  // 削り絵の黒い画用紙 1bit 12fps 48コマ
  const S16 = 76;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(frame) {
    const f = (frame + 35) % N;
    backdrop(() => {
      part(() => {
        poly([[10, 11], [56, 6], [61, 56], [15, 62]], (x, y) => (y > 57.5 - x * 0.12 && (x + y) % 3 < 1 ? 0.45 : 0.92));
      });
      part(() => {
        poly([[9, 9], [55, 5], [59, 54], [13, 59]], (x, y) => {
          if (x + y < 30) return 0.3;
          return hash(x * 2.2, y * 2.2) > 0.95 ? 0.34 : x + y < 46 ? 0.14 : 0.04;
        });
        line(11, 10, 54, 6, 0.6, 1.5);
        line(11, 10, 14.6, 57, 0.6, 1.5);
      });
    });
    const path = [];
    const cx = 33, cy = 28;
    for (let i = 0; i <= 150; i++) {
      const a = i / 150 * TAU, r = 7 + 11 * Math.abs(Math.sin(a * 3));
      path.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; path.push([cx + Math.cos(a) * 4, cy + Math.sin(a) * 4]); }
    for (let i = 0; i <= 26; i++) path.push([cx + Math.sin(i / 26 * 3) * 3, cy + 18 + i * 0.36]);
    for (let i = 0; i <= 24; i++) { const t = i / 24; path.push([cx + 2 + 13 * t, 52 - 8 * t - Math.sin(t * Math.PI) * 4]); }
    for (let i = 0; i <= 24; i++) { const t = 1 - i / 24; path.push([cx + 2 + 13 * t, 52 - 8 * t + Math.sin(t * Math.PI) * 3]); }
    const prog = f < 36 ? f / 36 : 1;
    const n = Math.max(2, Math.floor(path.length * prog));
    const erase = f < 43 ? 0 : (f - 42) / 6;
    // each hidden colour shows up as its own dot texture
    for (let i = 1; i < n; i++) {
      const [x, y] = path[i], [px, py] = path[i - 1];
      if (hash(i >> 2, 7) < erase) continue;
      if (Math.hypot(x - px, y - py) > 5) continue;
      const band = ((Math.floor((x + y * 0.6) / 6) % 3) + 3) % 3;
      line(px, py, x, y, band === 0 ? 1 : band === 1 ? 0.72 : 0.5, 3.8);
    }
    if (f >= 34 && f < 43) {
      ell(cx, cy, 2.2, 2.2, W);
      spark(15, 18, f % 4 < 2 ? 4 : 2.6);
      spark(50, 44, f % 4 < 2 ? 2.6 : 4);
    }
    let [tx, ty] = path[n - 1];
    const away = f < 36 ? 0 : f < 43 ? ease(f, 36, 41) : 1 - ease(f, 43, 47);
    if (f >= 43) [tx, ty] = path[0];
    tx += away * 8; ty += away * 6;
    const bx = Math.min(58, tx + 15), by = Math.max(9, ty - 17);
    part(() => {
      seg(tx + 4, ty - 5, bx, by, 2.8, 2.8, (u, v, t, s) => {
        if (t > 0.84 && t < 0.9) return 0.08;
        return clamp((Math.sin(s * 6 + t * 3) > 0.7 ? 0.45 : 0.76) + s * 0.25, 0.25, 1);
      });
    }, 2.6);
    part(() => {
      poly([[tx, ty], [tx + 2, ty - 6.2], [tx + 6.2, ty - 3]], (x, y) => (x - tx + (y - ty) > -1.5 ? 0.6 : 1));
      poly([[tx, ty], [tx + 0.7, ty - 2.1], [tx + 2.1, ty - 1.1]], B);
    }, 2.2);
    if (f < 36) {
      for (let k = 0; k < 7; k++) {
        const t = (f + k * 2) % 9, s = k % 2 ? 1 : -1;
        const x = tx + s * (2 + t * (0.7 + k * 0.12)), y = ty - 3 + t * t * 0.14 - t * 0.6;
        dot(x, y, k % 3 ? 1.4 : 0.9);
      }
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return scratch_art_mono;
},
function(){
const tower_parking_mono = (() => {
  // 機械式の立体駐車塔 1bit 12fps 48コマ
  const S16 = 68;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    backdrop(() => {
      part(() => { rect(10, 59, 49, 4, (x, y) => (y < 60.4 ? 1 : (x + y) % 5 < 1.2 ? 0.25 : 0.62)); });
      part(() => {
        const beam = (x0) => (x, y) => (x < x0 + 1.2 ? 0.9 : x > x0 + 2.8 ? 0.15 : ((y % 5) + 5) % 5 < 1 ? 0.15 : 0.55);
        rect(14, 8, 4, 52, beam(14));
        rect(51, 8, 4, 52, beam(51));
        rect(33, 9, 3, 37, (x) => (x < 33.8 ? 1 : 0.34));
        for (let y = 10; y < 46; y += 12) {
          line(18, y, 33, y + 12, 0.4, 2);
          line(50, y, 36, y + 12, 0.4, 2);
          line(18, y + 12, 50, y + 12, 0.7, 2.2);
        }
      });
      part(() => {
        poly([[12, 9], [20, 4], [49, 4], [57, 9]], (x, y) => ((((x + y * 1.4) % 3.4) + 3.4) % 3.4 < 1 ? 0.15 : x < 30 ? 0.75 : 0.45));
        rect(12, 9, 46, 2, 1);
      });
    });
    part(() => { ell(34.5, 5, 1.8, 1.4, f % 12 < 6 ? 1 : 0.35); }, 2);
    const H = 30, P = 2 * H + 34;
    const paints = [[1, 1], [0.5, 0.72], [0.82, 0.95], [0.34, 0.56], [0.66, 0.84], [0.92, 1]];
    for (let k = 0; k < 6; k++) {
      const q = k * P / 6 + f * P / 6 / N;
      const s = q % P;
      const col = paints[((k - Math.floor(q / P)) % 6 + 6) % 6];
      let x, y;
      if (s < H) { x = 24; y = 45 - s; }
      else if (s < H + 17) { const a = Math.PI + (s - H) / 17 * Math.PI; x = 34.5 + Math.cos(a) * 10.5; y = 15 + Math.sin(a) * 3; }
      else if (s < 2 * H + 17) { x = 45; y = 15 + (s - H - 17); }
      else { const a = (s - 2 * H - 17) / 17 * Math.PI; x = 34.5 + Math.cos(a) * 10.5; y = 45 + Math.sin(a) * 3; }
      part(() => {
        ell(x + 0.2, y - 1.2, 5, 3.8, (u, v) => (v > y - 0.6 ? null : col[1]));
        rect(x - 6, y - 1, 13, 4, (u, v) => (v < y - 0.6 ? 1 : v > y + 1.8 ? col[0] * 0.6 : col[1]));
        for (const dx of [-2.8, 0.9]) { rect(x + dx, y - 3, 2.4, 1.9, B); ell(x + dx + 0.1, y - 2.8, 0.55, 0.55, W); }
        ell(x - 4.8, y + 1, 0.9, 0.8, W); ell(x + 5.2, y + 1, 0.9, 0.8, W);
        rect(x - 5, y + 3, 3, 1.2, B); rect(x + 3, y + 3, 3, 1.2, B);
        rect(x - 8, y + 4, 17, 2, (u, v) => (v < y + 4.4 ? 1 : 0.4));
      }, 2);
    }
    const open = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 34 ? 1 : 1 - ease(f, 34, 44);
    part(() => {
      rect(19, 49, 31, 11, B);
      if (open > 0.5) {
        ell(34.5, 53.4, 5.4, 2.8, 0.82);
        rect(26, 54, 17, 3.6, (u, v) => (v < 54.6 ? 1 : 0.6));
        rect(30.6, 52, 3, 2, B); rect(35.4, 52, 3, 2, B);
        ell(28, 55.6, 1, 0.9, W); ell(41, 55.6, 1, 0.9, W);
        rect(28, 57.6, 3, 2, 0.3); rect(38, 57.6, 3, 2, 0.3);
      }
      const h = 11 * (1 - open * 0.9);
      rect(19, 49, 31, h, (x, y) => ((y - 49) % 3 > 2 ? 0.22 : x < 28 ? 0.96 : 0.76));
      rect(19, 48 + h, 31, 1.6, (x) => ((x % 5) + 5) % 5 < 2.5 ? 1 : 0);
    });
    part(() => { ell(56.5, 50, 2.1, 2.1, open > 0.5 ? 1 : 0.3); if (open > 0.5) ell(56.5, 50, 0.7, 0.7, B); }, 2);
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tower_parking_mono;
},
function(){
const chicken_leg_hut_mono = (() => {
  // 鶏脚で歩く魔女の小屋 1bit 12fps 48コマ
  const S16 = 68;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  const poses = [];
  function cabin(Y, sk, bob) {
    part(() => {
      for (let k = 0; k < 4; k++) {
        const y = 24 + k * 5, o = sk(y);
        part(() => {
          seg(16 + o, Y(y + 2), 52 + o, Y(y + 2), 2.7, 2.7, (u, v, t, side) => (Math.sin(u * 1.3 + Math.sin(v * 2 + k)) > 0.85 ? 0.12 : clamp(0.44 + side * 0.36, 0.1, 0.8)));
          for (const ex of [15, 53]) {
            part(() => { ell(ex + o, Y(y + 2), 2.7, 2.7, (u, v, nx, ny, d) => (d > 0.16 && d < 0.45 ? 0.25 : 0.92)); }, 1.5);
          }
        }, 1.8);
      }
    });
    const o = sk(14);
    part(() => {
      rect(43 + o, Y(6), 6, 12, (x, y) => (((y % 3) + 3) % 3 < 0.8 || (((x + (Math.floor(y / 3) % 2) * 2) % 4) + 4) % 4 < 0.8 ? 0.1 : 0.62));
      rect(42 + o, Y(5), 8, 3, 0.9);
    });
    part(() => {
      poly([[9 + o, Y(25)], [32 + o * 2, Y(6)], [59 + o, Y(23)], [56 + o, Y(26)], [32 + o, Y(13)], [13 + o, Y(28)]], 0.92);
      part(() => {
        poly([[11 + o, Y(25)], [32 + o * 2, Y(8)], [57 + o, Y(23)]], (x, y) => {
          const v = (((y - bob) % 4) + 4) % 4;
          const u = (((x + (Math.floor((y - bob) / 4) % 2) * 3) % 6) + 6) % 6;
          const scallop = v + Math.abs(u - 3) * 0.35;
          if (scallop > 3.4) return 0.85;
          return x < 30 ? 0.24 : 0.08;
        });
      }, 1.8);
    });
  }
  function scene(f) {
    const ph = f * TAU / 24;
    const liftL = Math.max(0, Math.sin(ph)) * 5, liftR = Math.max(0, -Math.sin(ph)) * 5;
    const face = f < 24 ? -1 : 1;
    const turning = (f >= 22 && f < 26) || f >= 46 || f < 2;
    const tilt = liftL > 2 ? 1 : liftR > 2 ? -1 : 0;
    const bob = liftL > 3 || liftR > 3 ? -1 : 0;
    const leg = (x, lift, s) => {
      const fy = 60 - lift;
      const scaly = (u, v, t, side) => ((((v + Math.abs(side) * 1.2) % 2.2) + 2.2) % 2.2 < 0.6 ? 0.25 : clamp(0.72 + side * 0.3, 0.35, 1));
      part(() => {
        const kx = x + s * 4 + face * 2, ky = 49 - lift * 0.5;
        seg(x, 41, kx, ky, 2.5, 2.4, scaly);
        seg(kx, ky, x, fy - 3, 2.4, 2.3, scaly);
        for (const t of [-7, 0, 7]) seg(x, fy - 3, x + (turning ? t * 0.6 : t + face * 2), fy, 2.1, 1.2, [0.4, 0.95]);
      });
      for (const t of [-7, 0, 7]) {
        const tx = x + (turning ? t * 0.6 : t + face * 2);
        line(tx + face * 0.4, fy + 0.4, tx + face * 1.8, fy + 1.4, B, 3);
      }
      part(() => {
        ell(x, 41, 5.2, 4.2, (u, v) => (((v + Math.abs((u - x) % 2.6 - 1.3)) % 2.4 + 2.4) % 2.4 < 0.8 ? 0.15 : 0.55));
      });
    };
    leg(24, liftL, -1);
    leg(45, liftR, 1);
    const Y = y => y + bob;
    const sk = y => (30 - y) / 14 * tilt;
    // the cabin only has a few lean/bob poses, so each one is rendered once
    const pose = (tilt + 1) * 2 - bob;
    part(() => {
      const saved = poses[pose];
      if (saved) for (let k = 0; k < saved.length; k += 2) put(saved[k] % S, saved[k] / S | 0, saved[k + 1]);
      else {
        cabin(Y, sk, bob);
        const list = [];
        for (let i = cur.y0 * S; i < (cur.y1 + 1) * S; i++) if (cur.d[i] >= 0) list.push(i, cur.d[i]);
        poses[pose] = list;
      }
    });
    const o = sk(14);
    const fx0 = turning ? 0 : face * 4;
    const blink = f % 24 >= 18 && f % 24 < 20;
    for (const s of [-1, 1]) {
      const wx = 34 + s * 8 + fx0;
      part(() => {
        ell(wx, Y(28), 5.4, 5.4, 0.8);
        ell(wx, Y(28), 4.2, 4.2, B);
        if (blink) line(wx - 3, Y(28), wx + 3, Y(28), W, 2.6);
        else {
          ell(wx, Y(28), 3.4, 3.4, (u, v, nx, ny, d) => (d > 0.6 ? 0.72 : 1));
          ell(wx + face - (turning ? face : 0), Y(28), 0.8, 2.8, B);
          ell(wx - 1.8, Y(26.4), 0.7, 0.7, W);
        }
      }, 2);
      line(wx - s * 4.4, Y(21.6), wx + s * 3, Y(19.8), W, 4);
      line(wx - s * 4.4, Y(21.6), wx + s * 3, Y(19.8), B, 2.2);
    }
    part(() => {
      part(() => {
        ell(34.5 + fx0, Y(36), 5.4, 3, 0.86);
        rect(30 + fx0, Y(36), 9.6, 8.4, 0.86);
      }, 1.8);
      rect(31 + fx0, Y(36), 7.6, 8, B);
      ell(34.8 + fx0, Y(36), 3.8, 2.2, B);
      for (let x = 31; x < 39; x += 2.6) {
        poly([[x + fx0, Y(34.6)], [x + 1.8 + fx0, Y(34.6)], [x + 0.9 + fx0, Y(36.8)]], W);
        poly([[x + fx0, Y(43.6)], [x + 1.8 + fx0, Y(43.6)], [x + 0.9 + fx0, Y(41.6)]], W);
      }
      ell(34.5 + fx0, Y(40), 1.8, 1.6, f % 8 < 4 ? 0.45 : 0.7);
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      const sx = 46 + o + t * 0.35, sy = 3 + Math.max(0, 6 - t) * 0.3;
      dot(sx, sy, 0.8 + t * 0.06);
    }
    for (const [x, l, ft] of [[24, liftL, f % 24 >= 12 && f % 24 < 16], [45, liftR, f % 24 < 4]]) {
      if (ft && !l) { dot(x - 12, 60, 1.4); dot(x - 14, 58, 0.9); dot(x + 12, 60, 1.4); dot(x + 14, 58, 0.9); }
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chicken_leg_hut_mono;
},
function(){
const ground_marshaller_mono = (() => {
  // 機体を導く誘導員 1bit 12fps 48コマ
  const S16 = 80;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (1 - Math.cos(f * TAU / 24)) / 2;
    const bob = Math.round(t);
    part(() => {
      seg(29, 45, 26, 58, 3.9, 3.3, [0.08, 0.5]);
      seg(39, 45, 42, 58, 3.9, 3.3, [0.06, 0.4]);
    });
    part(() => {
      seg(26, 59, 22, 60, 3.1, 2.7, [0.02, 0.45]);
      seg(42, 59, 46, 60, 3.1, 2.7, [0.02, 0.4]);
    });
    part(() => {
      poly([[24, 30 + bob], [28, 27 + bob], [40, 27 + bob], [44, 30 + bob], [42, 47], [26, 47]], (x, y) => {
        const tape = (y >= 38.6 && y <= 41.6) || (((x >= 27.6 && x <= 29.6) || (x >= 38.6 && x <= 40.6)) && y < 39);
        if (tape) return (((x + y) % 2) + 2) % 2 < 0.7 ? 0.55 : 1;
        return x < 29 ? 0.72 : x < 39 ? 0.52 : 0.3;
      });
      part(() => { poly([[31, 27 + bob], [37, 27 + bob], [34, 33.6 + bob]], 0.1); }, 1.2);
      line(34, 33 + bob, 34, 46, B, 1.8);
    });
    line(27, 45.4, 41, 45.4, B, 3.4);
    ell(34, 45.4, 1.4, 1.1, W);
    part(() => { ell(34, 19 + bob, 8.2, 8.2, (x, y, nx, ny, d) => (nx + ny > 0.7 ? 0.72 : d > 0.85 && nx > 0 ? 0.6 : 1)); });
    part(() => {
      ell(34, 15 + bob, 9.3, 6.8, (x, y) => (y > 15.4 + bob ? null : x < 30 ? 0.55 : x < 39 ? 0.3 : 0.14));
      rect(25.6, 14.6 + bob, 17.6, 2.2, 0.22);
    });
    ell(30, 11.6 + bob, 1.8, 1.2, W);
    const blink = f >= 40 && f < 42;
    for (const x of [30.5, 37.5]) {
      if (blink) line(x - 1, 21 + bob, x + 1, 21 + bob, B, 2.4);
      else { ell(x, 20.4 + bob, 1.4, 2, B); ell(x - 0.4, 19.6 + bob, 0.55, 0.55, W); }
    }
    for (const x of [27.6, 39]) for (let k = 0; k < 2; k++) line(x + k * 1.5, 24 + bob, x + 0.8 + k * 1.5, 22.8 + bob, 0.15, 1.4);
    arc(34, 23.4 + bob, 2, 1.8, 0.35, Math.PI - 0.35, B, 1.7);
    arc(34, 16 + bob, 9.6, 8, Math.PI * 1.1, Math.PI * 1.9, W, 4.6);
    arc(34, 16 + bob, 9.6, 8, Math.PI * 1.1, Math.PI * 1.9, B, 2);
    for (const x of [25, 43]) {
      part(() => { ell(x, 20 + bob, 3.6, 5.2, [0.04, 0.55]); }, 2);
      line(x - 1.2, 17.4 + bob, x - 1.2, 20.6 + bob, W, 2);
    }
    const tips = [];
    for (const s of [-1, 1]) {
      const ang = -0.15 + 1.45 * t;
      const sx = 34 + s * 9, sy = 31 + bob;
      const ex = sx + s * 6 * Math.cos(ang * 0.6 - 0.2), ey = sy - 8 * Math.sin(ang * 0.6 - 0.2) + 2;
      const hx = ex + s * 3 * Math.cos(ang + 0.2), hy = ey - 7 * Math.sin(ang + 0.2);
      const wa = ang + 0.75 * t + 0.1;
      const wx = hx + s * Math.cos(wa) * 11, wy = hy - Math.sin(wa) * 15;
      part(() => {
        seg(sx, sy, ex, ey, 3.3, 2.9, [0.1, 0.6]);
        seg(ex, ey, hx, hy, 2.9, 2.3, [0.1, 0.6]);
        line(ex - 1.6, ey, ex + 1.6, ey, W, 2.4);
      });
      part(() => { seg(hx, hy, wx, wy, 2.6, 2.6, (u, v, tt, side) => (tt < 0.24 ? 0.12 : tt < 0.31 ? 0.9 : Math.abs(side) > 0.42 ? 0.5 : 1)); }, 2.2);
      part(() => { ell(hx, hy, 2.9, 2.9, [0.3, 0.95]); }, 2);
      tips.push([wx, wy, s, hx, hy]);
    }
    for (const [wx, wy, s, hx, hy] of tips) {
      const d = f % 4 < 2 ? 3.6 : 4.2;
      for (const [ox, oy] of [[s, 0], [0, -1], [s * 0.75, -0.75]]) fx(wx + ox * (d - 0.4), wy + oy * (d - 0.4), wx + ox * (d + 1), wy + oy * (d + 1), 1);
    }
    if (t > 0.92) spark(34, 4, 3);
    for (const x of [9, 54]) {
      part(() => { rect(x, 61.4, 6, 1.8, 1); }, 2);
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ground_marshaller_mono;
},
function(){
const unicorn_horn_mono = (() => {
  // 螺旋の一角獣の角 1bit 12fps 48コマ
  const S16 = 76;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const tipX = 38, tipY = 6, baseX = 33, baseY = 52;
    part(() => {
      area(tipX - 16, tipY, tipX + 12, baseY + 3, (x, y) => {
        const t = (y - tipY) / (baseY - tipY);
        if (t < 0 || t > 1.05) return null;
        const cx = tipX + (baseX - tipX) * t;
        const half = 0.6 + 9.2 * Math.min(1, t);
        const u = (x - cx) / half;
        if (Math.abs(u) > 1) return null;
        const groove = (((y + (x - cx) * 0.75 + u * u * 2) % 8) + 8) % 8;
        const up = ((y + f * 40 / N) % 40 + 40) % 40;
        const glow = up < 12;
        if (groove < 1.1) return 0.02;
        if (groove < 2.1) return u < 0.4 ? 1 : 0.62;
        if (glow && groove < 4.6) return 1;
        if (groove > 6.2) return u < -0.3 ? 0.55 : 0.26;
        const base0 = u < -0.45 ? 1 : u < 0.1 ? 0.92 : u < 0.55 ? 0.72 : 0.46;
        return glow ? Math.min(1, base0 + 0.22) : base0;
      });
    });
    part(() => {
      ell(33, 56, 17.2, 6.2, [0.15, 0.9]);
      part(() => { ell(33, 54, 12, 4, [0.3, 1]); }, 1.8);
      for (let x = 21; x <= 45; x += 6) {
        ell(x, 57.6, 2, 2, B);
        ell(x, 57.6, 1.25, 1.25, W);
      }
    });
    for (const [x, y, r, o] of [[19, 52, 5, 0], [26, 55, 4, 1], [48, 52, 5, 2], [41, 55, 4, 3], [13, 57, 4, 4], [54, 57, 4, 5]]) {
      const dy = Math.sin(f * TAU / 24 + o);
      part(() => {
        ell(x, y + dy, r, r * 0.86, (u, v, nx, ny) => (nx * 0.5 + ny * 0.85 > 0.45 ? 0.6 : 1));
        arc(x, y + dy, r * 0.5, r * 0.45, 0.2, 3.4, 0.1, 1.4);
      });
    }
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 6) % 48) / 48;
      const a = t * TAU * 2 + k * 0.8;
      const y = 50 - t * 42;
      const r = 4 + 12 * t + 3;
      const cx = tipX + (baseX - tipX) * ((y - tipY) / (baseY - tipY));
      const x = cx + Math.cos(a) * r;
      if (Math.sin(a) > 0) spark(x, y, 1.6);
      else dot(x, y, 1);
    }
    if (f % 24 < 12) spark(tipX, tipY, f % 6 < 3 ? 4.6 : 2.6);
    else spark(tipX, tipY, 2.4);
    spark(14, 24, (f + 6) % 24 < 12 ? 3.6 : 1.4);
    spark(54, 35, (f + 18) % 24 < 12 ? 3.6 : 1.4);
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return unicorn_horn_mono;
}
]);
