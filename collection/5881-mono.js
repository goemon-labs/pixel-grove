window.pixelBatch("5881-mono",[
function(){
const sfogliatella_mono = (() => {
  // 貝殻形のスフォリアテッラ 1bit 12fps 48コマ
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
    const open = f < 12 ? 0 : f < 18 ? ease(f, 12, 18) : f < 38 ? 1 : 1 - ease(f, 38, 46);
    const gap = 5 * open;
    const squash = f >= 6 && f < 12 ? 1 : 0;
    const ax = 34, ay = 62;
    const shell = side => {
      const ox = side * gap;
      const edge = s => [[ax + s * 5 + ox, 59], [ax + s * 13 + ox, 51], [ax + s * 24 + ox, 40], [ax + s * 27 + ox, 29], [ax + s * 23 + ox, 20 + squash], [ax + s * 13 + ox, 13 + squash], [ax + ox, 11 + squash]];
      const pts = [[ax + ox, ay], ...edge(side || -1)];
      if (!side) pts.push(...edge(1).reverse().slice(1));
      else if (gap > 0.5) pts.push([ax + side * 2 + ox, 22], [ax - side + ox, 30], [ax + side * 2 + ox, 39], [ax - side + ox, 48]);
      part(() => {
        poly(pts, (x, y) => {
          const u = x - ox - ax, v = ay + 3 - y;
          const r = Math.sqrt(u * u + v * v), a = Math.atan2(u, v);
          const rr = r + Math.sin(a * 16) * 1.3 + hash(a * 30, 5) * 0.5;
          const band = ((rr % 6) + 6) % 6;
          const lit = clamp(0.44 - (u * 0.6 - v * 0.3) / 58, 0.14, 0.68);
          if (band < 0.95) return 0.02;
          if (band < 2.2) return lit + 0.4;
          if (band > 5 && Math.sin(a * 37 + r) > 0.2) return lit * 0.55;
          return lit;
        });
        // flaky ribs running up from the hinge
        for (let k = -3; k <= 3; k++) {
          if (side && k * side < 0) continue;
          const a = k * 0.27;
          curve([[ax + ox + Math.sin(a) * 9, ay - Math.cos(a) * 9], [ax + ox + Math.sin(a * 1.08) * 22, ay - Math.cos(a * 1.08) * 22], [ax + ox + Math.sin(a) * 32, ay - Math.cos(a) * 32]], 0.12, 1.2);
        }
      });
    };
    if (gap > 0.5) {
      part(() => {
        poly([[34, 58], [34 - gap - 3, 48], [34 - gap - 2, 28], [34, 15], [34 + gap + 2, 28], [34 + gap + 3, 48]], 0.85);
        for (const [x, y, r] of [[34, 22, 3.3], [33, 32, 4.4], [36, 41, 4.4], [33, 50, 3.4]]) {
          ell(x, y, r, r, 1);
          arc(x, y, r * 0.75, r * 0.75, 0.1, 2.2, 0.15, 1.4);
        }
      });
      shell(-1);
      shell(1);
    } else shell(0);
    // powdered sugar over the crown
    for (let y = 14; y < 34; y += 1.35) {
      for (let x = 12; x < 57; x += 1.35) {
        const side = x < 34 ? -1 : 1;
        if (gap > 0.5 && Math.abs(x - 34) < gap + 3) continue;
        const i = Math.round(DY(y)) * S + Math.round(DX(x));
        if (base.d[i] < 0.1) continue;
        const h = hash((x - side * gap) * 3.1 + 40, y * 3.1);
        if (h < (y < 22 ? 0.3 : y < 28 ? 0.15 : 0.05)) ell(x, y, h < 0.05 ? 1 : 0.55, 0.55, W);
      }
    }
    if (f >= 14 && f < 28) {
      const t = f - 14;
      for (let k = 0; k < 6; k++) {
        const s = k % 2 ? 1 : -1;
        const x = 34 + s * (5 + t * (0.6 + k * 0.2)), y = 18 - t * (1.4 - k * 0.15) + t * t * 0.14;
        dot(x, y, 1.6); dot(x + 1.2, y + 0.4, 0.8);
      }
    }
    if (f >= 18 && f < 36) spark(34, 26, f % 6 < 3 ? 4 : 2);
    if (f < 12 || f >= 46) spark(12, 18, f % 8 < 4 ? 3 : 1.8);
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sfogliatella_mono;
},
function(){
const mitochondrion_mono = (() => {
  // 細胞のミトコンドリア 1bit 12fps 48コマ
  const S16 = 70;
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

  let still = null;
  function membranes(bean) {
    part(() => {
      area(2, 6, 65, 62, (x, y) => {
        const d = bean(34, 35, 28.3, 19.3, x, y);
        if (d > 1) return null;
        const l = (x - 34) * 0.4 + (y - 35);
        let t = clamp(0.56 - l / 40, 0.14, 0.9);
        if (d > 0.82 && d < 0.93 && l < -6) t = 1;
        if (hash(x * 1.7, y * 1.7) > 0.93) t -= 0.3;
        return t;
      });
    });
    part(() => {
      area(2, 6, 65, 62, (x, y) => {
        const d = bean(34, 35, 23, 14, x, y);
        if (d > 1) return null;
        return hash(x * 2.1, y * 2.1) > 0.95 ? 0.2 : d > 0.8 ? 0.82 : 1;
      });
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    const bean = (cx, cy, rx, ry, x, y) => {
      const u = x - cx, v = y - cy + u * 0.18;
      const nx = u / rx, ny = (v - 6 * Math.max(0, 1 - nx * nx * 2.2) * (v > 0 ? 0.8 : 0.35)) / ry;
      return nx * nx + ny * ny;
    };
    if (still) base.d.set(still);
    else {
      membranes(bean);
      still = base.d.slice();
    }
    const inside = (xx, yy) => bean(34, 35, 23.6, 14.6, xx, yy) < 1;
    for (let k = 0; k < 6; k++) {
      const x = 17 + k * 7, top = k % 2 === 0;
      const baseY = 35 - (x - 34) * 0.18;
      const y0 = baseY + (top ? -15 : 17), y1 = baseY + (top ? 3 : -3);
      const pts = [];
      for (let s = 0; s <= 6; s++) {
        const t = s / 6;
        pts.push([x + Math.sin(t * 5 + ph * 3 + k) * 2.4 * t, y0 + (y1 - y0) * t]);
      }
      for (const [r, tone] of [[2.9, 0.02], [2.05, 0.48], [0.65, 1]]) {
        for (let s = 1; s < pts.length; s++) {
          seg(pts[s - 1][0], pts[s - 1][1], pts[s][0], pts[s][1], r, r, (xx, yy) => (inside(xx, yy) ? tone : null));
        }
      }
    }
    for (const [x, y] of [[13.5, 33], [20, 27], [13.5, 40], [53, 28], [40, 44], [27, 41]]) { ell(x, y, 1.1, 1.1, B); ell(x - 0.3, y - 0.3, 0.4, 0.4, W); }
    const src = [[18, 22, -0.6, -1], [34, 18, 0, -1], [50, 18, 0.6, -0.8], [22, 50, -0.6, 0.7], [44, 45, 0.3, 1], [56, 32, 1, -0.1]];
    src.forEach(([x, y, vx, vy], k) => {
      const t = (f + k * 8) % 24;
      if (t > 17) return;
      const d = 14 * Math.sin(Math.min(1, t / 17) * Math.PI / 2);
      const X = x + vx * d * 0.6, Y = y + vy * d * 0.7;
      const r = t < 4 ? 1.6 : t < 13 ? 2.5 : 1.2;
      part(() => { ell(X, Y, r, r, [0.55, 1]); }, 2.2);
      if (t >= 4 && t < 9) { dot(X - 4.4, Y, 1); dot(X + 4.4, Y, 1); dot(X, Y - 4.4, 1); }
    });
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mitochondrion_mono;
},
function(){
const judge_wig_mono = (() => {
  // 法廷の巻き毛かつら 1bit 12fps 48コマ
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
    const ph = f * TAU / 24;
    const b = k => 1.4 * Math.sin(ph - k * 0.9);
    const wood = (x, y) => clamp(0.55 - (x - 32) / 32 + (Math.sin(x * 2.1 + Math.sin(y * 0.35) * 2) > 0.75 ? -0.3 : 0), 0.08, 0.95);
    part(() => {
      ell(34, 60.5, 17.5, 3.6, wood);
      ell(34, 59.3, 14, 1.9, 0.82);
    });
    part(() => {
      rect(30, 46, 9, 13.5, wood);
      rect(29, 55, 11, 2.4, wood);
    });
    const curl = (x, y, r) => part(() => {
      ell(x, y, r, r, (u, v, nx, ny) => (nx * 0.6 + ny * 0.8 > 0.55 ? 0.55 : 1));
      const p = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, a = 0.3 + t * 8.4, rr = r * (0.7 - t * 0.6);
        p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
      }
      curve(p, 0.04, 1.4);
    }, 1.8);
    const hair = (x, y) => ((((x + Math.sin(y * 0.5) * 1.6) % 3.4) + 3.4) % 3.4 < 0.8 ? 0.25 : clamp(0.95 - (x - 30) / 45, 0.4, 1));
    part(() => {
      ell(34, 25 + b(0), 17, 16, hair);
      poly([[17, 25], [51, 25], [55, 45], [13, 45]], hair);
    });
    part(() => { ell(34, 36, 9.5, 12, [0.08, 0.6]); });
    curve([[31.5, 30], [30.5, 34], [30.5, 40]], 0.9, 2);
    for (let k = 0; k < 3; k++) {
      curl(17 - k, 29 + k * 8 + b(k + 1), 5.1);
      curl(51 + k, 29 + k * 8 + b(k + 1), 5.1);
    }
    for (let k = 0; k < 3; k++) {
      curl(22 - k, 34 + k * 8 + b(k + 2), 4.1);
      curl(46 + k, 34 + k * 8 + b(k + 2), 4.1);
    }
    part(() => {
      ell(34, 19 + b(0), 15.3, 11.3, (u, v, nx, ny) => clamp(0.95 - nx * 0.25 + Math.min(0, -ny) * 0.1, 0.55, 1));
      for (let x = 22; x <= 46; x += 3.4) {
        curve([[34 + (x - 34) * 0.25, 9 + b(0)], [x - (34 - x) * 0.05, 14 + b(0)], [x, 23 + b(0)]], 0.25, 1.2);
      }
    });
    for (let k = 0; k < 5; k++) curl(22 + k * 6, 24 + Math.abs(k - 2) * 0.8 + b(1 + (k % 2)), 3.9);
    for (let k = 0; k < 4; k++) curl(25 + k * 6, 13 + b(k % 2) + (k === 0 || k === 3 ? 2 : 0), 3.7);
    line(34, 8.5 + b(0), 34, 11 + b(0), B, 1.6);
    if (f % 24 < 8) spark(9, 14, f % 4 < 2 ? 4 : 2);
    else if (f % 24 >= 12 && f % 24 < 20) spark(59, 18, f % 4 < 2 ? 4 : 2);
  }


  // the loop repeats every 24 frames, so finished frames are reused
  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    if (memo[f]) {
      out.set(memo[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    base.d.fill(-1);
    post.length = 0;
    scene(f);
    flush();
    memo[f] = out.slice();
    return canvas;
  };
})();
return judge_wig_mono;
},
function(){
const agarwood_mono = (() => {
  // 香る沈香の木片 1bit 12fps 48コマ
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
    const ph = f * TAU / N;
    part(() => {
      poly([[8, 50], [12, 42], [19, 43], [23, 36], [33, 39], [40, 34], [47, 40], [56, 41], [60, 50], [53, 53], [55, 59], [44, 62], [33, 59], [22, 62], [17, 56]], (x, y) => {
        const top = y < 46 + Math.sin(x * 0.4) * 2;
        const gr = ((y + Math.sin(x * 0.25) * 3 + hash(x / 5, 3) * 1.6) % 3.6 + 3.6) % 3.6;
        const n = hash(x * 2, y * 2);
        if (top) return gr < 0.7 ? 0.3 : n > 0.94 ? 0.4 : x < 34 ? 0.92 : 0.72;
        if (gr < 0.9) return 0.04;
        return (x < 22 ? 0.62 : x < 44 ? 0.44 : 0.24) + (n > 0.9 ? 0.25 : 0);
      });
      curve([[9, 48], [14, 46], [21, 47], [29, 45], [36, 47], [44, 44], [52, 47], [59, 48]], B, 1.8);
      const vein = (pts, r) => {
        for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r * 0.55, B);
      };
      vein([[11, 51], [20, 49], [27, 52], [37, 49], [47, 53], [57, 49]], 1.5);
      vein([[24, 38], [28, 43], [36, 44], [41, 39]], 1);
      vein([[16, 56], [25, 57], [32, 55]], 0.9);
      vein([[39, 57], [46, 56], [52, 58]], 0.9);
      vein([[45, 45], [51, 43], [55, 45]], 0.7);
      vein([[29, 51], [32, 55], [39, 56]], 0.7);
      curve([[12, 49.6], [20, 47.4], [26, 50]], 1, 1.2);
      curve([[38, 47.4], [46, 51]], 1, 1.2);
      line(13, 44.5, 19, 44.5, W, 1.6);
      line(24, 39.5, 30, 40.5, W, 1.6);
    });
    for (const [x, y] of [[18, 49], [34, 51], [48, 52], [30, 43]]) { ell(x, y, 0.8, 0.8, W); }
    const wisp = (x0, y0, h, k, amp) => {
      let prev = null;
      for (let s = 0; s <= h; s += 1.5) {
        const t = s / h;
        const x = x0 + Math.sin(s * 0.28 - ph * 2 + k) * amp * t + t * 2;
        const y = y0 - s;
        const gapv = (((s - f + k * 7) % 24) + 24) % 24;
        const cur2 = [x, y];
        if (prev && !(gapv < 3.5 && s > 8)) fx(prev[0], prev[1], x, y, t < 0.4 ? 2 : t < 0.75 ? 1.4 : 0.8);
        prev = cur2;
      }
    };
    wisp(22, 36, 24, 0, 4);
    wisp(35, 33, 27, 2.2, 5);
    wisp(48, 36, 22, 4.1, 4);
    if (f % 16 < 8) spark(20, 49, f % 4 < 2 ? 3 : 1.8);
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return agarwood_mono;
},
function(){
const squid_boat_mono = (() => {
  // 集魚灯のイカ釣り船 1bit 12fps 48コマ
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
    const ph = f * TAU / 24;
    const bob = Math.sin(ph);
    part(() => {
      rect(5, 54, 58, 8.5, (x, y) => {
        const w = Math.sin(x * 0.55 - ph * 2 + y * 1.7);
        if (w > 0.82) return y < 58 ? 1 : 0.62;
        return w > 0.3 ? 0.22 : 0.05;
      });
    });
    for (let k = 0; k < 7; k++) {
      const x = 10 + k * 8;
      const y = 58 + (k % 2) * 2;
      const l = 2 + ((f + k * 5) % 8 < 4);
      line(x, y, x + l, y, (f + k * 3) % 12 < 6 ? W : 0.6, 2.2);
    }
    for (const [x, y, h] of [[13, 13, 32], [52, 13, 32]]) part(() => { rect(x, y + bob, 2, h, x < 30 ? 0.75 : 0.45); });
    part(() => { rect(32, 7 + bob, 3, 36, (x) => (x < 32.8 ? 1 : 0.25)); });
    part(() => { rect(36, 33 + bob, 14, 12, (x, y) => (x < 39 ? 1 : x < 46 ? 0.86 : 0.55)); });
    part(() => {
      rect(35, 31 + bob, 16, 3, (x, y) => (y < 32 + bob ? 0.45 : 0.18));
    }, 1.6);
    for (const x of [39, 44]) part(() => { rect(x, 36 + bob, 3, 4, (u, v) => (u - x + v - 36 - bob < 1.6 ? 1 : 0.3)); }, 1.8);
    part(() => {
      poly([[5, 43 + bob], [15, 45 + bob], [58, 44 + bob], [63, 42 + bob], [56, 55 + bob], [15, 55 + bob]], (x, y) => {
        const v = y - bob;
        if (v < 46.2) return 1;
        if (v < 47) return 0.04;
        if (v < 50.6) return x < 24 ? 0.72 : 0.55;
        if (v < 52) return 1;
        return x < 24 ? 0.3 : 0.16;
      });
      for (let x = 34; x < 56; x += 5) { ell(x, 48.8 + bob, 1.1, 1.1, B); ell(x - 0.2, 48.6 + bob, 0.45, 0.45, W); }
    });
    const a = f * TAU / 12;
    part(() => {
      ell(23, 39 + bob, 6.4, 6.4, [0.4, 1]);
      ell(23, 39 + bob, 4.4, 4.4, 0.05);
      for (let k = 0; k < 3; k++) {
        const t = a + k * TAU / 3;
        line(23, 39 + bob, 23 + Math.cos(t) * 5.6, 39 + bob + Math.sin(t) * 5.6, W, 2.2);
      }
      ell(23, 39 + bob, 1.6, 1.6, W);
      ell(23, 39 + bob, 0.6, 0.6, B);
    });
    line(29, 39 + bob, 31, 54, B, 2);
    for (const [y0, n, x0, step] of [[15, 6, 10, 9.5], [25, 5, 14, 9.8]]) {
      line(x0 - 1, y0 + bob - 2, x0 + (n - 1) * step + 1, y0 + bob - 2, B, 2.2);
      for (let k = 0; k < n; k++) {
        const x = x0 + k * step, y = y0 + bob + 1;
        const on = (k + Math.floor(f / 4) + (y0 > 20)) % 3;
        line(x, y - 4, x, y - 2, B, 3);
        part(() => {
          ell(x, y + 1, 3.1, 3.5, on ? (u, v, nx, ny) => (nx + ny > 0.45 ? 0.35 : nx + ny < -0.7 ? 1 : 0.7) : 1);
          if (on) ell(x - 1.1, y - 0.2, 0.8, 1, W);
          else curve([[x - 1, y + 2], [x, y], [x + 1, y + 2]], 0.2, 1.2);
        });
        if (!on) {
          fx(x - 4.6, y + 1, x - 5.6, y + 1, 1); fx(x + 4.6, y + 1, x + 5.6, y + 1, 1);
          fx(x, y + 6, x, y + 7, 1);
          dot(x - 3.8, y + 5, 1); dot(x + 3.8, y + 5, 1);
        }
      }
    }
    part(() => { poly([[35, 6.5 + bob], [44 + (f % 8 < 4 ? 0 : -1), 9 + bob], [35, 11.5 + bob]], 0.4); });
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return squid_boat_mono;
},
function(){
const drive_in_theater_mono = (() => {
  // 車で観る野外映画場 1bit 12fps 48コマ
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
    const reel = Math.floor(f / 12) % 4;
    backdrop(() => {
    part(() => {
      rect(12, 32, 4, 13, (x) => (x < 13.5 ? 0.8 : 0.3));
      rect(52, 32, 4, 13, (x) => (x < 53.5 ? 0.8 : 0.3));
    });
    part(() => {
      ell(34, 51, 30.3, 11.3, (x, y) => (hash(x * 1.6, y * 1.6) > 0.94 ? 0.6 : y < 46 ? 0.06 : 0.16));
    });
    part(() => {
      rect(6, 6, 56, 30, (x, y) => (x + y < 44 ? 0.72 : 0.4));
      rect(8, 8, 52, 26, B);
      rect(9, 9, 50, 24, W);
    });
    });
    part(() => {
      rect(10, 10, 48, 22, (x, y) => {
        if (reel === 0) {
          const d = (x - 34) * (x - 34) + (y - 23) * (y - 23);
          if (d < 52) return 1;
          if (y > 26 + Math.sin(x * 0.2) * 2) return Math.sin(y * 3.4 + x * 0.5) > 0.6 ? 0.6 : 0.08;
          return d < 80 ? 0.8 : clamp((y - 7) / 26, 0.2, 0.7);
        }
        if (reel === 1) {
          const ridge = 25 - Math.abs((((x + 4) % 20) + 20) % 20 - 10) * 0.8;
          if (y > ridge) return y > 28 ? 0.16 : y < ridge + 1.2 ? 0.02 : 0.38;
          if ((x - 46) * (x - 46) + (y - 16) * (y - 16) < 16) return 1;
          return clamp(0.5 + (y - 10) / 26, 0.5, 0.95);
        }
        if (reel === 2) {
          const u = x - 34, v = y - 21;
          const saucer = u * u / 90 + v * v / 16;
          if (saucer < 1) return saucer > 0.7 ? 0.95 : v < 0 ? 0.8 : ((u + 40) % 5 < 1.6 && v > 0.6 ? 1 : 0.45);
          if (u * u / 20 + (v + 4) * (v + 4) / 12 < 1) return u < -1 ? 1 : 0.65;
          return hash(x * 1.5, y * 1.5) > 0.93 ? 1 : 0.07;
        }
        if (y > 26) return Math.sin(x * 0.8 + y * 2.5) > 0.5 ? 1 : 0.62;
        if (Math.abs(x - 34) < (y - 12) * 0.9 && y > 13) {
          if (y < 17 + Math.sin(x * 2) * 1.2) return 1;
          return x < 34 ? 0.45 : 0.14;
        }
        return 0.86;
      });
    }, 1.6);
    if (f % 6 === 0) for (let y = 11; y < 32; y += 4) for (let x = 11 + (y % 3); x < 58; x += 5) ell(x, y, 0.55, 0.55, W);
    // projector beam
    for (let y = 37; y < 55; y++) {
      const t = (y - 36) / 20;
      const x0 = 10 + 22 * t, x1 = 57 - 21 * t;
      ell(x0, y, 0.75, 0.75, W);
      ell(x1, y, 0.75, 0.75, W);
      for (let x = Math.ceil(x0) + 1; x < x1 - 1; x++) {
        if ((((x + y + Math.floor(f / 2)) % 4) + 4) % 4 === 0 && (y + x * 3) % 3) ell(x, y, 0.55, 0.55, W);
      }
    }
    const car = (x, y, body) => part(() => {
      ell(x, y - 4, 6.7, 5.2, body);
      part(() => { rect(x - 4, y - 7, 9, 4, (u, v) => (u - x - (v - y + 5) * 0.8 < -1.4 ? 0.9 : 0.06)); }, 1.3);
      part(() => {
        rect(x - 9, y - 2, 19, 7, (u, v) => (v < y - 0.6 ? body[1] : v > y + 3.2 ? body[0] * 0.6 : u < x ? body[0] + (body[1] - body[0]) * 0.6 : body[0]));
      }, 1.5);
      rect(x - 8, y + 5, 4, 3, B); rect(x + 5, y + 5, 4, 3, B);
      for (const dx of [-7, 7]) {
        ell(x + dx, y + 2, 1.7, 1.5, B);
        ell(x + dx, y + 2, f % 24 < 12 ? 1.05 : 0.6, 0.8, W);
      }
      rect(x - 2, y + 1, 5, 3, B); rect(x - 1.4, y + 1.6, 3.8, 1.8, W);
    });
    car(16, 49, [0.55, 0.95]);
    car(52, 49, [0.34, 0.8]);
    part(() => {
      rect(31, 52, 7, 4, 0.4);
      ell(34, 52.4, 2, 1.4, W);
    });
    car(34, 56, [0.72, 1]);
    spark(8, 4, f % 16 < 8 ? 2.6 : 1.5);
    spark(60, 41, (f + 8) % 16 < 8 ? 2.6 : 1.5);
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return drive_in_theater_mono;
},
function(){
const plaster_saw_mono = (() => {
  // ギプス切りの丸刃 1bit 12fps 48コマ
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
    const cut = f < 26 ? ease(f, 2, 26) : 1;
    const split = f < 28 ? 0 : f < 42 ? ease(f, 28, 34) : 1 - ease(f, 42, 47);
    const gap = 5 * split;
    const half = side => part(() => {
      const ox = side * gap, oy = split * 2;
      const x0 = side < 0 ? 10 : 34, x1 = side < 0 ? 33 : 57;
      rect(x0 + ox, 40 + oy, x1 - x0 + 1, 18, (x, y) => {
        const v = y - 40 - oy, u = x - ox;
        const weave = (((u + v) % 4.4) + 4.4) % 4.4 < 0.8 && v > 2 && v < 16;
        const t = v < 3 ? 0.96 : v < 6 ? 1 : v < 11 ? 0.88 : v < 15 ? 0.66 : 0.4;
        if (Math.abs(v - 9 - Math.sin(u * 0.4)) < 0.4) return 0.25;
        return weave ? t - 0.38 : t;
      });
      const ex = side < 0 ? 10 + ox : 57 + ox;
      part(() => { ell(ex, 49 + oy, 4.6, 9.2, [0.5, 1]); }, 1.6);
      part(() => { ell(ex, 49 + oy, 2.6, 6, [0.25, 0.8]); }, 1.6);
      if (gap > 0.6) {
        const cx = side < 0 ? 33 + ox : 34 + ox;
        part(() => {
          ell(cx, 49 + oy, 3.7, 9.2, 1);
          ell(cx, 49 + oy, 2.2, 6.6, 0.4);
          ell(cx, 49 + oy, 1.2, 4, 0.72);
        }, 1.6);
      }
    });
    half(-1);
    half(1);
    const depth = 17.5 * cut;
    if (gap <= 0.6 && depth > 0.6) {
      const p = [];
      for (let y = 40; y <= 40 + depth; y += 2) p.push([33.6 + ((y % 4) < 2 ? -0.5 : 0.7), y]);
      p.push([34, 40 + depth]);
      curve(p, W, 4.4);
      curve(p, B, 2.2);
    }
    const sawing = f < 26;
    const vib = sawing ? (f % 2 ? 1 : -1) : 0;
    const lift = f < 26 ? Math.round(6 * cut) : Math.round(6 - 9 * ease(f, 26, 30) + 3 * ease(f, 44, 47)) - (f >= 44 ? Math.round(3 * ease(f, 44, 47)) : 0);
    const by = 31 + (f < 26 ? lift : f < 44 ? lift : Math.round(-3 * (1 - ease(f, 44, 47))));
    const bx = 33 + vib;
    part(() => {
      seg(bx + 17, by - 17, bx + 26, by - 23, 5.5, 5.5, (u, v) => ((((u - v) % 3) + 3) % 3 < 1 ? 0.55 : 0.12));
      seg(bx + 8, by - 10, bx + 18, by - 18, 5, 5.5, [0.3, 1]);
    });
    for (let k = 0; k < 3; k++) line(bx + 11 + k * 2.6, by - 17.4 - k * 2, bx + 15.4 + k * 2.6, by - 11.6 - k * 2, B, 2);
    part(() => { seg(bx + 2, by - 5, bx + 8.4, by - 10.4, 2.8, 4.2, [0.25, 0.85]); });
    part(() => {
      ell(bx, by - 1, 8.6, 8.6, (u, v) => {
        if (v < by - 1) return null;
        const d = Math.hypot(u - bx, v - by + 1);
        return d < 3.8 ? 0.35 : d < 4.8 ? 0.1 : d > 7.2 ? 0.8 : u < bx ? 1 : 0.72;
      });
      for (let a = 0.12; a < Math.PI; a += 0.29) {
        const t = a + (sawing && f % 2 ? 0.13 : 0);
        poly([[bx + Math.cos(t - 0.1) * 8, by - 1 + Math.sin(t - 0.1) * 8], [bx + Math.cos(t + 0.02) * 10, by - 1 + Math.sin(t + 0.02) * 10], [bx + Math.cos(t + 0.12) * 8, by - 1 + Math.sin(t + 0.12) * 8]], 0.55);
      }
      rect(bx - 8.4, by - 1.4, 18, 1.4, 0.2);
    });
    part(() => { ell(bx, by - 2, 2.7, 2.7, [0.2, 1]); }, 1.6);
    ell(bx, by - 2, 0.8, 0.8, B);
    if (sawing) {
      for (let k = 0; k < 6; k++) {
        const t = (f + k * 3) % 8, s = k % 2 ? 1 : -1;
        dot(33 + s * (3 + t * 1.6), 39 - t * 0.9 + t * t * 0.12, k % 3 ? 1.5 : 0.8);
      }
      for (const s of [-1, 1]) {
        fx(bx + s * 12.5, by + 1 + vib, bx + s * 12.5, by + 4.5 + vib, 1.2);
        fx(bx + s * 15.5, by + 2 - vib, bx + s * 15.5, by + 4 - vib, 0.8);
      }
    }
    if (f >= 30 && f < 40) spark(34, 36, f % 4 < 2 ? 4 : 2.6);
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return plaster_saw_mono;
},
function(){
const haptic_glove_mono = (() => {
  // 触感を返すVR手袋 1bit 12fps 48コマ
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
    const grip = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const fingers = [[24, 37, 17, 17], [30, 34, 27, 10], [37, 34, 38, 9], [43, 36, 48, 13]];
    const tips = [];
    const cloth = (u, v, t, s) => {
      const knit = (((u - v) % 2.4) + 2.4) % 2.4 < 0.7 ? -0.06 : 0;
      return s > 0.45 && s < 0.75 ? 0.72 : clamp(0.14 + s * 0.22 + knit, 0.02, 0.45);
    };
    part(() => { seg(34, 52, 34, 60, 9.2, 9.2, cloth); });
    for (const [bx, by, tx, ty] of fingers) tips.push([bx + (tx - bx) * (1 - 0.3 * grip), by + (ty - by) * (1 - 0.42 * grip)]);
    const thx = 11 + 7 * grip, thy = 38 - 3 * grip;
    part(() => { seg(27, 47, thx, thy, 6.1, 4.4, cloth); });
    fingers.forEach(([bx, by], k) => {
      part(() => {
        const [tx, ty] = tips[k];
        seg(bx, by + 4, tx, ty, 3.9, 3.7, cloth);
      });
    });
    part(() => {
      poly([[20, 36], [27, 32], [42, 32], [48, 36], [46, 50], [42, 55], [26, 55], [21, 49]], (x, y) => {
        const t = clamp(0.5 - (x + y - 64) / 70, 0.06, 0.5);
        return hash(x * 2, y * 2) > 0.94 ? t + 0.25 : t;
      });
    });
    fingers.forEach(([bx, by], k) => {
      const [tx, ty] = tips[k];
      const wire = [[tx, ty + 3], [(tx + bx) / 2 + 1, (ty + by) / 2 + 2], [bx, by + 3], [29 + k * 3.5, 48]];
      curve(wire, B, 3.8);
      curve(wire, W, 1.5);
      ell((tx + bx) / 2 + 1, (ty + by) / 2 + 2, 1.1, 1.1, W);
    });
    const tw = [[thx + 2, thy + 1], [20, 45], [28, 50]];
    curve(tw, B, 3.8);
    curve(tw, W, 1.5);
    part(() => {
      rect(24, 54, 21, 7, (x, y) => (y < 55.4 ? 1 : x < 33 ? 0.66 : 0.36));
    });
    part(() => { rect(27, 47.5, 15, 6, 0.08); }, 2);
    rect(28, 48.4, 13, 0.9, 0.7);
    for (let k = 0; k < 4; k++) {
      const on = Math.floor(f / 3) % 4 === k;
      ell(29.5 + k * 3.3, 51, on ? 1.3 : 0.75, on ? 1.3 : 0.75, W);
    }
    for (let x = 29; x <= 39; x += 2) line(x, 57, x, 59, (x - 29) / 2 === Math.floor(f / 3) % 6 ? W : B, 2);
    const all = [[thx, thy], ...tips];
    const lit = f < 40 ? Math.floor(f / 4) % 5 : -1;
    all.forEach(([x, y], k) => {
      const on = k === lit || (f >= 22 && f < 38 && f % 4 < 2);
      part(() => {
        ell(x, y, 3.4, 3.4, on ? 1 : [0.35, 0.9]);
        if (on) {
          ell(x, y, 2.1, 2.1, B);
          ell(x, y, 1.2, 1.2, W);
        } else {
          ell(x, y, 1.6, 1.6, 0.05);
          ell(x - 0.5, y - 0.5, 0.55, 0.55, W);
        }
      }, 2.2);
      if (on) {
        const r = 6.2 + (f % 4);
        const a0 = k === 0 ? Math.PI : -Math.PI / 2 + (k - 2.5) * 0.3;
        for (let a = a0 - 0.7; a < a0 + 0.55; a += 0.3) fx(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + 0.3) * r, y + Math.sin(a + 0.3) * r, 1);
      }
    });
    if (f >= 22 && f < 38) {
      const o = f % 4 < 2 ? 0 : 1;
      for (const s of [-1, 1]) {
        const p = [[34 + s * (20 + o), 40], [34 + s * (23 + o), 44], [34 + s * (20 + o), 48], [34 + s * (23 + o), 52]];
        for (let i = 1; i < p.length; i++) fx(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 1.2);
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
return haptic_glove_mono;
},
function(){
const western_town_mono = (() => {
  // 荒野の宿場町 1bit 12fps 48コマ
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
    part(() => {
      rect(5, 9, 58, 52, (x, y) => {
        const cloud = Math.sin(x * 0.19 + 1) + Math.sin(y * 0.9 + x * 0.04) * 0.8;
        let t = clamp(0.2 + (y - 9) / 30, 0.2, 0.94);
        if (y < 30 && cloud > 1.25) t += 0.28;
        return t;
      });
    });
    ell(34, 35, 10, 10, B);
    ell(34, 35, 9, 9, W);
    for (const [y, x0, x1] of [[34, 24, 44], [37, 25, 43], [39.4, 26, 42]]) line(x0, y, x1, y, 0.3, 2);
    part(() => { poly([[18, 41], [22, 35], [27, 35], [30, 41], [38, 41], [41, 37], [45, 37], [49, 41]], (x, y) => (y < 36.5 ? 0.4 : (((x + y * 0.4) % 3) + 3) % 3 < 0.8 ? 0.3 : 0.04)); });
    part(() => {
      rect(5, 41, 58, 20.5, (x, y) => {
        const d = Math.abs(x - 34) - (y - 41) * 1.1;
        const n = hash(x * 1.8, y * 1.8);
        if (n > 0.93) return 0.15;
        if (d < 3) return y < 46 ? 0.82 : 0.95;
        return y < 46 ? 0.5 : 0.7;
      });
    }, 1.6);
    line(31, 44, 22, 60, 0.3, 1.8);
    line(37, 44, 46, 60, 0.3, 1.8);
    });
    const house = (x, w, top, tone, stepL) => {
      part(() => {
        rect(x + (stepL ? 0 : 4), top - 5, w - 4, 6, (u, v) => (v < top - 4.4 ? 1 : ((u - x) % 3 < 0.6 ? tone - 0.4 : tone)));
        rect(x, top, w, 50 - top, (u, v) => {
          if ((((v - top) % 3.5) + 3.5) % 3.5 > 2.7) return 0.04;
          return v < top + 1.6 ? 1 : hash((u + v * 7) / 4, v / 3.5) > 0.82 ? tone - 0.25 : tone;
        });
      });
      // sign board with plank studs
      part(() => { rect(x + 3, top - 3.5, w - 6, 3.6, 0.92); }, 1.6);
      for (let u = x + 5; u < x + w - 5; u += 2.6) ell(u, top - 1.8, 0.7, 0.9, B);
      for (const wx of [x + 2, x + w - 6]) {
        part(() => {
          rect(wx, top + 4, 5, 6, B);
          rect(wx + 0.8, top + 4.8, 3.4, 4.4, f % 24 < 12 ? 1 : 0.78);
          line(wx + 2, top + 5, wx + 2, top + 9, B, 1.6);
          line(wx + 1, top + 6.8, wx + 3, top + 6.8, B, 1.4);
        }, 1.4);
      }
      part(() => { rect(x - 1, top + 12, w + 2, 3, (u) => ((((u % 2.8) + 2.8) % 2.8) < 0.8 ? 0.15 : 0.82)); });
      part(() => { rect(x + 1, top + 15, 1.6, 51 - top - 16, 0.7); rect(x + w - 2.6, top + 15, 1.6, 51 - top - 16, 0.7); }, 1.4);
      rect(x + 5, 40, w - 10, 10, B);
      const sw = f % 24 < 12 ? Math.abs(Math.sin(f * Math.PI / 6)) * 2 : 0;
      const half = Math.floor((w - 10) / 2);
      for (const dx of [x + 5, x + 5 + half + sw + 0.6]) {
        part(() => { rect(dx, 43, half - sw, 5, (u, v) => ((v % 1.8 + 1.8) % 1.8 < 0.7 ? 0.2 : 0.9)); }, 1.2);
      }
    };
    house(7, 17, 24, 0.55, true);
    house(45, 17, 21, 0.74, false);
    part(() => { rect(6, 50, 20, 2, 0.8); rect(43, 50, 20, 2, 0.8); }, 1.6);
    const t = f / N;
    const tx = 17 + 34 * t, hop = Math.abs(Math.sin(t * Math.PI * 3)) * 5;
    const ty = 53 - hop;
    line(tx - 4, 59.5, tx + 4, 59.5, 0.1, 3);
    part(() => {
      ell(tx, ty, 6.3, 6.3, (x, y) => (hash((x - tx) * 2 + 40, (y - ty) * 2 + 40) < 0.4 ? 0.25 : 0.7));
      const a = f * TAU / 12;
      for (let k = 0; k < 7; k++) {
        const u = a + k * TAU / 7;
        curve([[tx + Math.cos(u) * 5.4, ty + Math.sin(u) * 5.4], [tx + Math.cos(u + 1.6) * 3, ty + Math.sin(u + 1.6) * 3], [tx + Math.cos(u + 3) * 5.4, ty + Math.sin(u + 3) * 5.4]], k % 2 ? W : B, 1.5);
      }
    });
    for (let k = 0; k < 9; k++) {
      const x = 7 + ((k * 13 + f * 54 / N * (1 + (k % 2))) % 54);
      const y = 47 + (k * 5) % 12 + Math.sin(f * TAU / 16 + k);
      dot(x, y, 0.9); dot(x + 1.4, y, 0.7);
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
return western_town_mono;
},
function(){
const honey_floor_mono = (() => {
  // べたつく蜂蜜の床 1bit 12fps 48コマ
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
    const ph = f * TAU / N;
    const hex = [[6, 33], [19, 19], [49, 19], [62, 33], [49, 49], [19, 49]];
    part(() => {
      poly([[6, 33], [19, 49], [49, 49], [62, 33], [62, 41], [49, 57], [19, 57], [6, 41]], (x, y) => {
        const t = x < 19 ? 0.55 : x < 49 ? 0.34 : 0.14;
        return hash(x * 2, y * 2) > 0.9 ? t + 0.25 : t;
      });
      line(19, 50, 19, 56, B, 2); line(49, 50, 49, 56, B, 2);
    });
    part(() => {
      poly(hex, (x, y) => {
        const row = Math.floor(y / 6), ox = (row % 2) * 5;
        const u = (((x + ox) % 10) + 10) % 10, v = y - row * 6;
        const edge = Math.min(Math.abs(u - 5) , 5);
        if ((edge > 4.45 && v > 1 && v < 5) || Math.abs(v - (edge / 5) * 2) < 0.45) return 0.08;
        return v < 2.6 ? 1 : 0.86;
      });
    });
    const wob = k => Math.sin(ph + k) * 1.2;
    const pool = [[13, 32], [18, 25 + wob(0)], [28, 24], [35, 21 + wob(1)], [47, 23], [52, 29 + wob(2)], [58, 33], [50, 38], [52, 46], [43, 49], [33, 45 + wob(3)], [23, 48], [19, 41], [11, 37]];
    part(() => {
      poly(pool, (x, y) => {
        const l = (x - 34) * 0.5 + (y - 34) * 1.2;
        return clamp(0.62 - l / 48 + Math.sin(x * 0.3 + y * 0.45) * 0.06, 0.28, 0.9);
      });
    }, 2.4);
    curve([[17, 31], [22, 27], [30, 26]], W, 2.6);
    curve([[37, 24], [45, 25], [49, 29]], W, 2.6);
    curve([[40, 45], [47, 43], [48, 39]], 0.12, 2);
    curve([[18, 37], [23, 43]], 0.9, 2);
    ell(21, 29, 1.4, 0.9, W); ell(44, 27, 1, 0.8, W);
    for (const [x, y, o, R] of [[25, 34, 0, 5], [43, 32, 16, 4], [35, 40, 32, 4.5], [50, 34, 8, 2.5]]) {
      const t = (f + o) % N;
      if (t < 36) {
        const r = 1.5 + R * ease(t, 0, 34);
        part(() => {
          ell(x, y - r * 0.35, r, r * 0.76, (u, v, nx, ny, d) => (d > 0.6 ? (nx + ny > 0.3 ? 1 : 0.22) : 0.84 - (nx + ny) * 0.16));
        }, 1.8);
        ell(x - r * 0.4, y - r * 0.68, Math.max(0.6, r * 0.2), Math.max(0.5, r * 0.15), W);
      } else if (t < 42) {
        const d = 2 + (t - 36);
        for (let a = 0; a < 6; a++) dot(x + Math.cos(a) * d * 1.3, y - 2 + Math.sin(a) * d * 0.7, 1.2);
      }
    }
    for (const [x, y, o] of [[28, 47, 0], [44, 48, 20], [14, 39, 34]]) {
      const t = (f + o) % N;
      const len = 3 + 9 * ease(t, 0, 30);
      const fall = t > 30 ? (t - 30) * 1.1 : 0;
      part(() => {
        if (t <= 30) {
          seg(x, y - 1, x, y + len, 2.5, 0.9, [0.3, 0.85]);
          ell(x, y + len, 2.4, 2.9, [0.25, 0.9]);
        } else {
          seg(x, y - 1, x, y + Math.max(2, 9 - fall), 2.1, 0.7, [0.3, 0.85]);
          ell(x, Math.min(60.5, y + 12 + fall * 0.7), 2.1, 2.5, [0.25, 0.9]);
        }
      });
      ell(x - 0.9, y + (t <= 30 ? len - 0.8 : 1), 0.65, 0.8, W);
    }
    if (f % 24 < 10) spark(31, 29, f % 4 < 2 ? 4 : 2.6);
    else spark(52, 22, f % 6 < 3 ? 2.8 : 1.6);
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return honey_floor_mono;
}
]);
