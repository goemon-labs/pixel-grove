window.pixelBatch("5461-mono",[
function(){
const human_powered_plane_mono = (() => {
  const S = 72, DX = 2, DY = -1;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const bob = Math.round(2 * Math.sin(ph));
    const flex = Math.sin(ph - 0.8) * 1.5;
    xf(0, 0, 0, 0, bob);
    part(() => seg(29, 40, 9, 36, 1.4, 1.1, 0.8));
    part(() => {
      poly([[7, 37], [4, 25], [9, 25], [14, 36]], cyl(0.7, 1.2, 4, 14));
      poly([[4, 38], [15, 35], [18, 37], [8, 41]], 0.75);
      seg(5, 27.5, 9.5, 27.5, 1.2, 1.2, "K");
    });
    part(() => seg(34, 25, 34, 36, 1.2, 1.2, 0.5));
    part(() => {
      seg(14, 25 - flex * 0.6, 32, 39, 0.35, 0.35, "K");
      seg(55, 18 - flex * 0.6, 38, 39, 0.35, 0.35, "K");
    }, 0);
    part(() => {
      const l = [4, 29 - flex], m = [34, 23], r = [63, 14 - flex];
      poly([[l[0], l[1] - 2.4], [m[0], m[1] - 4.4], [r[0], r[1] - 1.4], [r[0], r[1] + 1.2], [m[0], m[1] + 3.4], [l[0], l[1] + 2.4]], "W");
      poly([[l[0], l[1] + 0.5], [m[0], m[1] + 0.5], [r[0], r[1] + 0.2], [r[0], r[1] + 1.2], [m[0], m[1] + 3.4], [l[0], l[1] + 2.4]], 0.72);
      for (let k = 1; k < 10; k++) {
        const x = 4 + k * 5.9, y = x < 34 ? l[1] + (m[1] - l[1]) * (x - 4) / 30 : m[1] + (r[1] - m[1]) * (x - 34) / 29;
        const h = x < 34 ? 2.2 + (x - 4) / 30 * 1.8 : 4 - (x - 34) / 29 * 2.8;
        seg(x, y - h, x + 1, y + h * 0.8, 0.3, 0.3, "K");
      }
      seg(l[0], l[1], l[0] + 3, l[1] - 0.5, 1.4, 1.4, "K");
      seg(r[0] - 3, r[1] + 0.5, r[0], r[1], 1.1, 1.1, "K");
    });
    part(() => {
      poly([[22, 42], [26, 34], [37, 32], [46, 36], [51, 44], [44, 52], [30, 53], [24, 49]], lin(30, 33, 44, 54, 1.15, 0.6));
      poly([[24, 41], [27, 35], [37, 33], [33, 37], [27, 40]], "W");
    });
    const a = ph * 3;
    const k1 = [42 + Math.cos(a) * 3, 46 + Math.sin(a) * 3];
    const k2 = [42 - Math.cos(a) * 3, 46 - Math.sin(a) * 3];
    part(() => {
      seg(33, 45, 39, 43 + Math.sin(a), 1.2, 1.1, 0.25);
      seg(39, 43 + Math.sin(a), k2[0], k2[1], 1, 0.9, 0.25);
    }, 1);
    part(() => seg(31, 39, 33, 45, 2.5, 2.3, 0.5), 1);
    part(() => seg(33, 39, 39, 41, 0.9, 0.9, 0.95), 1);
    part(() => {
      seg(33, 46, 39, 46 - Math.sin(a) * 1.5, 1.3, 1.2, 0.75);
      seg(39, 46 - Math.sin(a) * 1.5, k1[0], k1[1], 1.1, 1, 0.75);
    }, 1);
    ell(42, 46, 1.3, 1.3, "K");
    ell(32, 36, 3.5, 3.5, [0.7, 1.2]);
    ell(31.5, 34, 4.2, 2.4, 0.2);
    dot(34, 36, "K");
    line([[24, 41], [27, 35], [37, 32], [46, 36], [51, 44]], 0.6, 0.6, "K");
    seg(40, 34, 45, 38, 0.6, 0.6, "W");
    part(() => {
      seg(33, 53, 33, 56, 0.6, 0.6, "K");
      ell(33, 57, 2.8, 2.8, "K");
      dot(33, 57, "W");
    });
    const sp = ph * 2;
    const tipx = Math.cos(sp) * 8, tipy = Math.sin(sp) * 17;
    part(() => {
      for (const s of [-1, 1]) {
        const x = 54 + tipx * s, y = 41 + tipy * s;
        const mx = 54 + tipx * s * 0.5 + 0.5, my = 41 + tipy * s * 0.5;
        seg(54, 41, mx, my, 0.9, 2.2, 0.75);
        seg(mx, my, x, y, 2.2, 0.7, 0.75);
        seg(54, 41, x, y, 0.45, 0.45, "W");
        ell(x, y, 1.2, 1.2, "K");
      }
    });
    part(() => { ell(53.5, 41, 3.1, 3.1, [0.2, 1.1]); dot(53.5, 41, "K"); });
    xf();
    for (let n = 0; n < 3; n++) {
      const x = 30 - ((f + n * 16) % 24);
      const y = 56 + n * 3;
      speed(x - 2, y, x + 3, y);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return human_powered_plane_mono;
},
function(){
const encumbered_mark_mono = (() => {
  const S = 76, DX = 3, DY = -1;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const k = f % 24;
    const press = k < 10 ? (k / 10) * (k / 10) : k < 16 ? 1 : 1 - (k - 16) / 8;
    const dy = Math.round(press * 5);
    const sq = press * 2;
    part(() => {
      seg(18, 16 + dy, 13, 30 + dy, 2.2, 2.2, 0.3);
      seg(50, 16 + dy, 55, 30 + dy, 2.2, 2.2, 0.3);
    });
    part(() => {
      ell(34, 13 + dy, 17, 6, [0.3, 1.05]);
      for (let x = 22; x < 50; x += 4) seg(x, 9.5 + dy, x + 1, 16 + dy, 0.3, 0.3, "K", true);
      ell(19, 13 + dy, 3.8, 5.6, "W");
      line(arc(19, 13 + dy, 2, 3.4, 0, 5.4, 12), 0.35, 0.35, "K");
      for (const x of [27, 42]) { seg(x, 8 + dy, x, 18 + dy, 1.2, 1.2, "K"); seg(x, 8 + dy, x, 18 + dy, 0.4, 0.4, "W"); }
    });
    part(() => {
      ell(34, 28 + dy, 19 + sq, 14 - sq * 0.5, [0.05, 0.95]);
      ell(34, 32 + dy, 17 + sq, 10, [0.15, 0.9], true);
      for (const x of [22, 46]) line(bez([x, 30 + dy], [x + 1, 35 + dy], [x - 1, 39 + dy], 6), 0.3, 0.3, "K");
    });
    part(() => {
      poly([[18, 22 + dy], [23, 17 + dy], [45, 17 + dy], [50, 22 + dy], [47, 29 + dy], [34, 32 + dy], [21, 29 + dy]], cyl(0.4, 1.15, 18, 50));
      for (let x = 22; x < 48; x += 3) dot(x, 20 + dy + (x % 2), "K");
      line([[20, 27 + dy], [34, 30 + dy], [48, 27 + dy]], 0.4, 0.4, "K");
    });
    part(() => {
      rect(32, 27 + dy, 5, 8, "W");
      rect(33, 29 + dy, 3, 4, "K");
      dot(34, 30 + dy, "W");
    });
    for (const x of [14 - sq, 46 + sq]) {
      part(() => {
        rect(x, 30 + dy, 9, 9, cyl(0.25, 0.95, x, x + 9));
        rect(x, 30 + dy, 9, 3, 0.95);
        seg(x, 33 + dy, x + 8, 33 + dy, 0.4, 0.4, "K");
        dot(x + 4, 33.5 + dy, "W", 4);
        dot(x + 4, 33.5 + dy, "K");
      });
    }
    part(() => ell(21, 58, 14, 14, [0.2, 1]));
    part(() => {
      poly([[6, 59], [8, 51], [14, 46], [21, 44], [28, 46], [34, 51], [36, 59], [36, 63], [6, 63]], 0.45);
      ell(21, 59, 12.5, 12.5, "W");
      rect(7, 60, 29, 3, 0.3);
      rect(7, 60, 29, 1, "W");
    });
    line(arc(21, 59, 10, 10, Math.PI * 1.62, Math.PI * 1.97, 8), 1.6, 1.6, "K");
    line(arc(21, 59, 10, 10, Math.PI * 1.05, Math.PI * 1.35, 8), 1.6, 1.6, 0.5);
    for (let n = 0; n <= 6; n++) {
      const a = Math.PI + n * Math.PI / 6;
      dot(21 + Math.cos(a) * 9.5, 59 + Math.sin(a) * 9.5, "K");
    }
    const na = Math.PI * (1.2 + press * 0.65) + (k >= 10 && k < 16 ? (k & 1) * 0.08 : 0);
    part(() => {
      seg(21, 59, 21 + Math.cos(na) * 11, 59 + Math.sin(na) * 11, 1.3, 0.5, "K");
      ell(21, 59, 2.5, 2.5, [0.1, 1]);
    });
    const ay = Math.round(press * 3);
    part(() => {
      poly([[45, 43 + ay], [55, 43 + ay], [55, 51 + ay], [62, 51 + ay], [50, 62 + ay * 0.3], [38, 51 + ay], [45, 51 + ay]], lin(42, 44, 60, 60, 0.4, 0.02));
      seg(47, 45 + ay, 47, 51 + ay, 0.8, 0.8, "W");
      seg(42, 52.5 + ay, 48, 58 + ay * 0.5, 0.6, 0.6, "W");
    });
    for (let n = 0; n < 4; n++) {
      const q = ((f + n * 3) % 24) / 24;
      if (q > 0.35 && q < 0.95) {
        const s = n % 2 ? 1 : -1, u = (q - 0.35) / 0.6;
        const x = 34 + s * (19 + u * 8 - (n > 1 ? 4 : 0)), y = 14 + (n > 1 ? -2 : 6) - Math.sin(u * 2.4) * 8 + u * 6;
        part(() => {
          ell(x, y + 1, 2.3, 2.3, "W");
          seg(x, y, x - s, y - 3, 1.1, 0.3, "W");
          dot(x + 0.8, y + 1.8, "K");
        }, 1);
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return encumbered_mark_mono;
},
function(){
const loot_mailbox_mono = (() => {
  const S = 70, DX = 0, DY = -1;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const flagU = f < 6 ? 0 : f < 12 ? (f - 6) / 6 : f < 42 ? 1 : 1 - (f - 42) / 6;
    const openU = f < 12 ? 0 : f < 18 ? (f - 12) / 6 : f < 38 ? 1 : f < 44 ? 1 - (f - 38) / 6 : 0;
    const giftU = f < 16 ? 0 : f < 24 ? (f - 16) / 8 : f < 33 ? 1 : f < 39 ? 1 - (f - 33) / 6 : 0;
    part(() => {
      rect(22, 44, 9, 19, cyl(0.15, 0.95, 22, 31));
      for (const x of [24, 28]) line([[x, 47], [x + 0.6, 53], [x, 60]], 0.35, 0.35, "K");
    });
    part(() => {
      poly([[22, 50], [17, 44], [22, 44]], 0.5);
      poly([[31, 50], [36, 44], [31, 44]], 0.2);
    });
    part(() => {
      ell(17, 62, 9, 2.5, [0.3, 0.9]);
      ell(37, 62, 10, 2.5, [0.1, 0.7]);
      for (const x of [13, 19, 35, 42]) { poly([[x - 2, 62], [x, 57], [x + 2, 62]], 0.8); seg(x, 58.5, x, 62, 0.3, 0.3, "K"); }
    });
    part(() => {
      rect(7, 27, 30, 18, (x, y) => (y < 30 ? 0.75 : y < 33 ? 0.9 : y < 40 ? 0.65 : 0.45));
      ell(22, 27, 15, 10, [0.45, 1.1]);
      rect(7, 27, 30, 3, 0.75);
      seg(12, 22, 28, 20, 1, 1, "W");
      rect(7, 42, 30, 3, 0.2);
      for (let x = 10; x < 36; x += 5) dot(x, 43.5, "W");
    });
    part(() => {
      ell(39, 29, 10, 11, [0.3, 0.9]);
      rect(29, 29, 21, 16, 0.6);
      rect(29, 41, 21, 4, 0.3);
    });
    part(() => {
      ell(39, 30, 7.5, 8.5, "K");
      rect(32, 30, 15, 13, "K");
    });
    if (openU > 0.3) {
      ell(39, 34, 7.5, 9, 0.35, true);
      ell(39, 36, 5.5, 7, 0.65, true);
      ell(39, 39, 3.5, 4, "W", true);
    }
    if (openU < 1) {
      const h = Math.round(19 * (1 - openU));
      part(() => {
        ell(39, 43 - h + 8, 8, Math.min(8, h * 0.45), [0.6, 1.05]);
        rect(31, 43 - h + 8, 17, Math.max(0, h - 8), cyl(0.45, 1.1, 31, 48));
        ell(39, 43 - h * 0.45, 2.4, Math.min(2.4, h * 0.12 + 0.5), "K");
        dot(38.5, 43 - h * 0.45 - 0.5, "W");
      });
    } else {
      part(() => {
        poly([[30, 43], [48, 43], [53, 52], [35, 52]], 0.55);
        poly([[33, 45], [47, 45], [50, 50], [37, 50]], 0.85);
      });
    }
    const fa = (1 - flagU) * 1.55;
    const bounce = f >= 12 && f < 18 ? Math.sin((f - 12) * 1.2) * 0.18 : 0;
    xf(fa + bounce, 15, 34);
    part(() => {
      rect(14, 7, 3, 28, 0.85);
      rect(14, 7, 1, 28, "W");
    });
    part(() => {
      rect(16, 7, 13, 11, 0.12);
      rect(17, 8, 11, 1, "W");
      poly([[22.5, 9.5], [24, 12], [26.5, 12.5], [24.5, 14], [25, 16.5], [22.5, 15], [20, 16.5], [20.5, 14], [18.5, 12.5], [21, 12]], "W");
    });
    xf();
    part(() => { ell(15.5, 34, 3.2, 3.2, [0.2, 1.15]); dot(15.5, 34, "K"); });
    if (openU > 0.4) {
      for (let n = 0; n < 7; n++) {
        const a = -1.5 + n * 0.42;
        const len = 4 + (Math.floor(f / 2) + n) % 3 * 2;
        speed(48 + Math.cos(a) * 9, 30 + Math.sin(a) * 11, 48 + Math.cos(a) * (8 + len), 30 + Math.sin(a) * (10 + len));
      }
    }
    if (giftU > 0) {
      const x = 39 + giftU * 13, y = 36 - Math.sin(giftU * Math.PI * 0.5) * 17;
      const s = 3 + giftU * 4;
      part(() => {
        rect(x - s, y - s + 2, s * 2 + 1, s * 2 - 1, cyl(0.15, 0.7, x - s, x + s));
        rect(x - s - 1, y - s, s * 2 + 3, 4, 0.8);
        rect(x - s, y - s, s * 2 + 1, 1, "W");
        rect(x - 1, y - s, 3, s * 2 + 1, "W");
        seg(x + 2, y - s, x + 2, y + s, 0.3, 0.3, "K");
        ell(x - 3, y - s - 2, 3.2, 2.1, "W");
        ell(x + 3, y - s - 2, 3.2, 2.1, "W");
        ell(x - 3, y - s - 2, 1.4, 0.8, "K");
        ell(x + 3, y - s - 2, 1.4, 0.8, "K");
        rect(x - 1, y - s - 2, 3, 2, "W");
      });
    }
    for (let n = 0; n < 5; n++) {
      const q = (t * 2 + n / 5) % 1;
      const x = [42, 58, 50, 34, 60][n], y = [30, 36, 46, 12, 12][n];
      if (openU > 0.2 ? q < 0.7 : n < 2 && q < 0.4) spark(x, y - q * 5, q > 0.2 && q < 0.45 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return loot_mailbox_mono;
},
function(){
const yagura_turret_mono = (() => {
  const S = 76, DX = 5, DY = 5;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const sway = Math.sin(ph * 2) * 1.2;
    part(() => {
      poly([[16, 47], [56, 47], [62, 63], [10, 63]], 0.12);
      let row = 0;
      for (let y = 49; y < 63; y += 5) {
        const off = row++ % 2 * 4;
        for (let x = 10 + off; x < 64; x += 8) ell(x + 2, y + 1, 4, 2.6, (x + row) % 3 ? [0.4, 1] : [0.2, 0.75], true);
      }
    });
    part(() => {
      rect(19, 36, 35, 11, cyl(0.75, 1.3, 19, 54));
      rect(19, 44, 35, 3, 0.25);
      rect(19, 44, 35, 1, "W");
      for (const x of [24, 34, 44]) { rect(x, 38, 4, 5, "K"); rect(x + 1.5, 38, 1, 5, "W"); }
      for (const [x, y] of [[30, 41], [31, 40], [41, 40], [41, 41.5], [50, 41]]) dot(x, y, "K");
    });
    function roof(y, hw, top, h) {
      part(() => {
        poly([[36 - top, y], [36 + top, y], [36 + hw - 3, y + h - 3], [36 + hw + 2, y + h - 4], [36 + hw - 1, y + h], [36 - hw + 1, y + h], [36 - hw - 2, y + h - 4], [36 - hw + 3, y + h - 3]], 0.08);
        for (let x = 36 - hw + 3; x < 36 + hw - 1; x += 3.5) seg(36 + (x - 36) * top / hw, y + 1, x, y + h - 2, 0.35, 0.35, 0.8, true);
        seg(36 - top, y, 36 + top, y, 0.9, 0.9, "W");
        for (let x = 36 - hw + 2; x <= 36 + hw - 1; x += 3) dot(x, y + h - 1, "W");
        rect(36 - hw + 2, y + h, hw * 2 - 3, 1, "W");
      });
    }
    roof(30, 23, 14, 7);
    part(() => {
      rect(24, 22, 25, 9, cyl(0.75, 1.3, 24, 49));
      for (const x of [28, 35, 42]) { rect(x, 24, 3, 5, "K"); rect(x, 26, 3, 1, "W"); }
    });
    roof(14, 19, 8, 8);
    part(() => {
      poly([[28, 22], [36, 17], [44, 22]], "W");
      ell(36, 20.5, 1.4, 1.2, "K");
      line([[27, 23], [36, 16], [45, 23]], 1, 1, "K");
    });
    part(() => {
      poly([[27, 14], [26, 9], [29, 11], [30, 14]], 0.85);
      poly([[45, 14], [46, 9], [43, 11], [42, 14]], 0.85);
      dot(27, 11, "W"); dot(45, 11, "W");
    });
    part(() => {
      line(bez([3, 40], [8, 29], [16, 27 + sway * 0.4]), 1.9, 1.1, 0.3);
      line([[7, 34], [10, 39 + sway * 0.4]], 1, 0.8, 0.3);
    });
    for (const [x, y, rx] of [[9, 27, 7], [15, 23, 6], [9, 42, 6]]) {
      const sx = sway * (y < 30 ? 1 : 0.6);
      part(() => {
        ell(x + sx, y, rx, 3.7, [0.05, 0.75]);
        for (let n = -rx + 2; n < rx; n += 2.5) {
          seg(x + sx + n, y - 1, x + sx + n - 1, y - 2.8, 0.3, 0.3, "W", true);
          seg(x + sx + n, y - 1, x + sx + n + 1, y - 2.8, 0.3, 0.3, "W", true);
        }
      });
    }
    let bx, by, fly = false;
    if (f < 20) { bx = 43; by = 11; }
    else {
      const q = (f - 20) / 28;
      bx = 43 + Math.sin(q * TAU) * 15;
      by = 11 - Math.sin(q * Math.PI) * 5;
      fly = true;
    }
    const dir = f >= 27 && f < 41 ? -1 : 1;
    const flap = fly ? (f % 4 < 2 ? -4 : 2) : 0;
    const peck = !fly && f > 6 && f < 12 ? 1 : 0;
    part(() => {
      poly([[bx - dir * 2, by], [bx - dir * 7, by - 1], [bx - dir * 6, by + 2]], 0.25);
      ell(bx, by, 4, 3, [0.3, 1.05]);
      ell(bx + dir * 3, by - 2 + peck * 2, 2.6, 2.4, [0.55, 1.15]);
      seg(bx + dir * 5, by - 2 + peck * 2, bx + dir * 6.8, by - 1.5 + peck * 3, 0.8, 0.4, "K");
      dot(bx + dir * 3.6, by - 2.6 + peck * 2, "K");
      if (fly) poly([[bx - 2, by], [bx + 2, by], [bx - dir * 2, by + flap]], 0.45);
      else { dot(bx - 1, by + 3, "K"); dot(bx + 2, by + 3, "K"); seg(bx - 2, by, bx + 1, by + 1, 0.8, 0.8, 0.2); }
    });
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return yagura_turret_mono;
},
function(){
const salt_boiling_hut_mono = (() => {
  const S = 74, DX = 3, DY = 2;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    part(() => {
      rect(3, 55, 62, 8, 0.82);
      rect(3, 55, 62, 1, "W");
      for (let x = 6; x < 62; x += 3) dot(x, 57 + (x % 4), "K", 1);
    });
    const wav = Math.round(Math.sin(ph * 2) * 2);
    part(() => {
      poly([[3, 59], [9 + wav, 58], [15 + wav, 61], [24 + wav, 60], [30 + wav, 64], [3, 64]], 0.3);
      line([[3, 59], [9 + wav, 58], [15 + wav, 61], [24 + wav, 60], [30 + wav, 63]], 0.6, 0.6, "W");
      seg(5, 62, 10 + wav, 62, 0.4, 0.4, "W");
    });
    part(() => {
      rect(8, 26, 44, 30, 0.2);
      for (let x = 12; x < 50; x += 5) rect(x, 27, 1, 28, "K");
    });
    part(() => {
      for (const x of [6, 50]) {
        rect(x, 27, 4, 30, cyl(0.2, 1, x, x + 4));
        for (let y = 33; y < 55; y += 8) seg(x, y, x + 3, y + 1, 0.3, 0.3, "K");
      }
    });
    part(() => {
      poly([[22, 9], [38, 9], [58, 28], [53, 31], [7, 31], [2, 28]], lin(14, 10, 46, 32, 0.98, 0.62));
      for (let x = 4; x < 58; x += 2.6) {
        const top = 30 + (x - 30) * 0.3;
        seg(top, 10, x + 1, 30, 0.3, 0.3, "K", true);
      }
      line([[10, 22], [30, 20], [50, 22]], 0.6, 0.6, "K");
      line([[10, 23.5], [30, 21.5], [50, 23.5]], 0.4, 0.4, "W");
      for (let x = 4; x < 57; x += 4) poly([[x, 29], [x + 2, 34], [x + 4, 29]], x % 8 ? 0.55 : 0.85);
    });
    part(() => {
      seg(21, 8, 39, 8, 2.4, 2.4, 0.3);
      seg(22, 7, 37, 7, 0.5, 0.5, "W");
      for (const x of [24, 30, 36]) seg(x, 6, x + 1, 11, 0.8, 0.8, "K");
    });
    part(() => {
      poly([[11, 46], [43, 46], [46, 59], [9, 59]], cyl(0.35, 1.05, 9, 46));
      for (const y of [50, 55]) seg(10, y, 45, y, 0.3, 0.3, "K");
      for (let x = 14; x < 42; x += 8) { seg(x, 46, x, 50, 0.3, 0.3, "K"); seg(x + 4, 50, x + 4, 55, 0.3, 0.3, "K"); seg(x, 55, x, 59, 0.3, 0.3, "K"); }
    });
    part(() => {
      ell(27, 56, 7, 7, "K");
      rect(20, 56, 15, 3, "K");
    });
    for (let n = -2; n <= 2; n++) {
      const h = 4 + Math.abs(Math.sin(ph * 4 + n * 2)) * 4 - Math.abs(n);
      poly([[27 + n * 3 - 2.5, 58], [27 + n * 3 + Math.sin(ph * 6 + n), 57 - h], [27 + n * 3 + 2.5, 58]], n & 1 ? 0.6 : "W");
    }
    ell(27, 57, 3.5, 2.5, "W");
    part(() => {
      ell(27, 45, 20, 5.5, cyl(0.15, 0.85, 7, 47));
      ell(27, 43.5, 18, 3.8, "K");
      ell(27, 44, 16, 3, 0.85);
    });
    for (let n = 0; n < 4; n++) {
      const x = 15 + n * 8 + ((f + n * 5) % 12 < 6 ? 1 : 0);
      if ((f + n * 7) % 12 < 8) { dot(x, 43 + n % 2, "W", 4); dot(x, 43 + n % 2, "K", 1); }
    }
    for (let n = 0; n < 6; n++) {
      const q = (t * 2 + n / 6) % 1;
      const x = 18 + (n * 7) % 20 + Math.sin(q * 5 + n) * 3, y = 41 - q * 33;
      const r = 2.2 + Math.sin(q * Math.PI) * 3.4;
      if (q < 0.92) part(() => {
        ell(x, y, r, r * 0.85, [0.8, 1.3]);
        ell(x + r * 0.7, y + r * 0.3, r * 0.6, r * 0.55, [0.75, 1.3]);
        line(arc(x, y, r * 0.55, r * 0.45, 0.2, 2.2, 8), 0.3, 0.3, "K");
      }, 1);
    }
    part(() => {
      poly([[43, 59], [52, 44], [55, 43], [58, 45], [65, 59]], 0.85);
      poly([[43, 59], [52, 44], [55, 43], [52, 59]], "W");
      poly([[58, 45], [65, 59], [58, 59]], 0.6);
      ell(54, 59, 11, 3, [0.65, 1.2]);
      for (const [x, y] of [[50, 52], [56, 55], [60, 56], [53, 48], [48, 57]]) dot(x, y, "K", 1);
    });
    const sp = Math.floor(f / 8) % 3;
    spark([52, 59, 49][sp], [47, 53, 56][sp], f % 8 > 1 && f % 8 < 6 ? 3 : 1);
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return salt_boiling_hut_mono;
},
function(){
const fuchsia_flower_mono = (() => {
  const S = 76, DX = 3, DY = 8;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    function leaf(x, y, a, len) {
      xf(a, x, y);
      part(() => {
        poly([[x, y], [x + len * 0.35, y - len * 0.3], [x + len * 0.75, y - len * 0.2], [x + len, y], [x + len * 0.65, y + len * 0.28], [x + len * 0.3, y + len * 0.25]], 0.35);
        poly([[x, y], [x + len * 0.35, y - len * 0.3], [x + len * 0.75, y - len * 0.2], [x + len, y]], 0.78);
        seg(x, y, x + len * 0.85, y, 0.35, 0.35, "K");
        for (const u of [0.3, 0.55]) {
          seg(x + len * u, y, x + len * (u + 0.18), y - len * 0.17, 0.3, 0.3, "K");
          seg(x + len * u, y, x + len * (u + 0.18), y + len * 0.17, 0.3, 0.3, "W");
        }
      });
      xf();
    }
    const wind = Math.sin(ph) * 0.05;
    part(() => {
      line(bez([4, 14], [22, 2], [42, 9]), 2, 1.5, 0.25);
      line(bez([42, 9], [52, 11], [59, 17]), 1.4, 0.9, 0.25);
      line(bez([5, 13], [22, 2], [40, 8]), 0.4, 0.4, "W");
    });
    leaf(10, 11, 1.9 + wind, 14);
    leaf(30, 6, 2.6 - wind, 12);
    leaf(46, 10, -0.35 + wind * 2, 15);
    leaf(52, 13, 0.9 - wind, 12);
    function flower(x, y, a, s, stem) {
      xf(a, x, y);
      const y0 = y + stem;
      const P = (dx, dy) => [x + dx * s, y0 + dy * s];
      part(() => seg(x, y, x, y0, 0.7, 0.7, "K"), 1);
      part(() => {
        for (const [dx, dy] of [[-6, 27], [0, 31], [6, 27]]) {
          seg(x, y0 + 10 * s, ...P(dx * 0.7, dy), 0.5, 0.5, "K");
          ell(x + dx * 0.7 * s, y0 + dy * s, 1.7, 1.9, [0.4, 1.2]);
        }
      }, 1);
      part(() => {
        poly([P(-4, 8), P(4, 8), P(9, 17), P(8, 21), P(4, 19), P(0, 23), P(-4, 19), P(-8, 21), P(-9, 17)], cyl(0.05, 0.6, x - 9 * s, x + 9 * s));
        line([P(-3, 10), P(-6, 17)], 0.6, 0.6, "W");
        seg(...P(0, 12), ...P(0, 21), 0.35, 0.35, "K");
        seg(...P(3, 10), ...P(5, 18), 0.35, 0.35, "K");
        seg(...P(-2, 13), ...P(-3, 19), 0.3, 0.3, "W");
      });
      part(() => {
        poly([P(-2, 6), P(-8, 6.5), P(-15, 1), P(-11, 9), P(-4, 12)], 0.55);
        poly([P(2, 6), P(8, 6.5), P(15, 1), P(11, 9), P(4, 12)], 0.3);
        line([P(-3, 9), P(-8, 8), P(-13, 3.5)], 0.35, 0.35, "W");
        line([P(3, 9), P(8, 8), P(13, 3.5)], 0.35, 0.35, "W");
      });
      part(() => {
        poly([P(-4, 6), P(4, 6), P(3, 13), P(0, 17), P(-3, 13)], cyl(0.55, 1.2, x - 4 * s, x + 4 * s));
        seg(...P(0, 8), ...P(0, 15), 0.3, 0.3, "K");
      });
      part(() => {
        ell(x, y0 + 4 * s, 3 * s + 0.4, 3.6 * s + 0.4, [0.05, 0.85]);
        dot(x - 1, y0 + 3 * s, "W");
      });
      xf();
    }
    flower(18, 10, 0.2 * Math.sin(ph * 2) + 0.05, 0.85, 8);
    flower(43, 9, 0.2 * Math.sin(ph * 2 - 1.6) - 0.04, 1.15, 10);
    xf(0.3 * Math.sin(ph * 2 - 2.8), 59, 17);
    part(() => {
      seg(59, 17, 59, 24, 0.6, 0.6, "K");
      ell(59, 30, 3.1, 6.2, [0.1, 1]);
      seg(59, 27, 59, 35, 0.3, 0.3, "K");
      ell(59, 24, 1.9, 2.1, 0.3);
      dot(59, 37, "K");
    });
    xf();
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return fuchsia_flower_mono;
},
function(){
const cordyceps_fungus_mono = (() => {
  const S = 72, DX = 2, DY = 2;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    part(() => {
      poly([[4, 51], [10, 45], [22, 43], [34, 45], [46, 42], [57, 45], [64, 52], [62, 60], [52, 64], [16, 64], [6, 60]], 0.3);
      poly([[4, 51], [10, 45], [22, 43], [34, 45], [46, 42], [57, 45], [64, 52], [48, 47], [28, 49], [14, 48]], 0.55);
      poly([[6, 60], [20, 60], [34, 62], [52, 59], [62, 58], [52, 64], [16, 64]], 0.15);
      for (let n = 0; n < 30; n++) dot(9 + (n * 17) % 52, 48 + (n * 7) % 15, n % 3 ? "K" : "W");
      ell(13, 57, 3, 2, [0.6, 1.1]);
      ell(56, 56, 2.5, 2, [0.6, 1.1]);
    });
    part(() => ell(31, 55, 22, 7.5, "K"));
    for (let n = 0; n < 7; n++) {
      const x = 14 + n * 5.3, y = 56 - Math.sin(n / 6 * Math.PI) * 2;
      const r = 3.8 + Math.sin((n + 0.5) / 7 * Math.PI) * 2;
      part(() => {
        ell(x, y, 4, r, [0.3, 1.1]);
        line(arc(x - 1.5, y, 3.2, r * 0.8, -1, 1, 8), 0.3, 0.3, "K");
        dot(x + 1, y + 1.5, "K");
      });
      dot(x - 1, y + r, "W"); dot(x - 2, y + r + 1, "W"); dot(x + 1, y + r + 1, "W");
    }
    part(() => {
      ell(49, 54, 5.5, 5, [0.35, 1.1]);
      ell(51, 53, 2.1, 2.1, "K");
      dot(50.5, 52.5, "W");
      line([[53, 53], [58, 51], [60, 48]], 0.5, 0.4, "K");
    });
    const gr = (1 - Math.cos(ph)) / 2;
    const tip = [34 + Math.sin(ph) * 2, 22 - gr * 12];
    part(() => tube(bez([47, 51], [31, 40], tip, 14), 1.7, 2.3, 0.62, "W"));
    part(() => {
      xf(-0.1 + Math.sin(ph) * 0.05, tip[0], tip[1]);
      ell(tip[0], tip[1], 4.3, 8.1, [0.15, 1.05]);
      for (let n = 0; n < 9; n++) dot(tip[0] + (n % 3 - 1) * 2.2, tip[1] - 5 + Math.floor(n / 3) * 4 + (n % 3 === 1 ? 2 : 0), n % 2 ? "W" : "K");
      xf();
    });
    part(() => {
      const e = [53 + Math.sin(ph + 1), 27];
      tube(bez([49, 50], [59, 42], e, 10), 1.4, 1.6, 0.55, "W");
      ell(e[0], e[1], 2.9, 5.1, [0.15, 1.05]);
      dot(e[0], e[1], "K"); dot(e[0] + 1, e[1] + 2, "W");
    });
    part(() => {
      const e = [19 - Math.sin(ph), 31 - gr * 3];
      tube(bez([46, 52], [23, 48], e, 12), 1.3, 1.5, 0.55, "W");
      ell(e[0], e[1], 2.7, 4.5, [0.15, 1.05]);
      dot(e[0], e[1], "K"); dot(e[0] - 1, e[1] + 2, "W");
    });
    part(() => {
      for (const [x, y] of [[9, 46], [58, 46]]) {
        poly([[x - 3, y], [x - 4, y - 7], [x - 1, y - 2], [x, y - 9], [x + 2, y - 2], [x + 5, y - 6], [x + 3, y]], 0.35);
        seg(x, y - 7, x, y - 1, 0.35, 0.35, "W");
      }
    });
    for (let n = 0; n < 12; n++) {
      const q = (t + n / 12) % 1;
      const s = n % 2 ? 1 : -1;
      const x = tip[0] + s * (3 + q * 16) + Math.sin(q * 8 + n) * 2;
      const y = tip[1] - 4 - Math.sin(q * 2.6) * 7 + q * q * 12;
      mote(x, y, q < 0.55 ? 1 : 0);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return cordyceps_fungus_mono;
},
function(){
const jinbaori_mono = (() => {
  const S = 68, DX = -1, DY = 1;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const wv = i => Math.sin(ph * 2 - i * 0.9);
    const hem = [];
    for (let i = 0; i <= 8; i++) hem.push([10 + i * 6 + wv(i) * 1.6, 58 + wv(i) * 2.6]);
    part(() => {
      seg(34, 6, 34, 12, 1.3, 1.3, 0.4);
      seg(20, 9, 48, 9, 1.4, 1.4, 0.3);
      for (const x of [19, 49]) { ell(x, 9, 2.4, 2.4, [0.2, 1.15]); dot(x, 9, "K"); }
    });
    part(() => {
      poly([[22, 12], [46, 12], [48, 32], [hem[8][0], hem[8][1]]].concat(hem.slice(0, 8).reverse(), [[20, 32]]), 0.22);
      for (let i = 0; i < 8; i++) {
        const s = wv(i + 0.5);
        poly([[24 + i * 2.6, 30], [(hem[i][0] + hem[i + 1][0]) / 2 - 2, 62], [(hem[i][0] + hem[i + 1][0]) / 2 + 2, 62]], s > 0.3 ? 0.45 : s < -0.3 ? 0.06 : 0.22, true);
        seg(24 + i * 2.6, 30, (hem[i][0] + hem[i + 1][0]) / 2 - 2, 60, 0.3, 0.3, s > 0 ? "W" : "K", true);
      }
      poly([[30, 48], [34, 46], [38, 48], [39, 64], [29, 64]], "K", true);
      for (let i = 0; i < 8; i++) {
        seg(hem[i][0], hem[i][1] - 4, hem[i + 1][0], hem[i + 1][1] - 4, 2, 2, "K", true);
        seg(hem[i][0], hem[i][1] - 7, hem[i + 1][0], hem[i + 1][1] - 7, 0.5, 0.5, "W", true);
      }
      for (let i = 0; i < 8; i++) {
        const mx = (hem[i][0] + hem[i + 1][0]) / 2, my = (hem[i][1] + hem[i + 1][1]) / 2;
        poly([[hem[i][0], hem[i][1] - 3], [mx, my - 1], [hem[i + 1][0], hem[i + 1][1] - 3], [mx, my - 5]], "W", true);
        dot(mx, my - 3, "K");
      }
    });
    for (const s of [-1, 1]) {
      const lift = wv(s * 2);
      part(() => {
        poly([[34 + s * 11, 11], [34 + s * 28, 13 + lift], [34 + s * 24, 23 + lift], [34 + s * 17, 29], [34 + s * 12, 30]], s < 0 ? 0.5 : 0.18);
        line([[34 + s * 27, 14 + lift], [34 + s * 23, 22 + lift], [34 + s * 16, 28]], 1.4, 1.4, "K");
        line([[34 + s * 13, 12], [34 + s * 27, 13 + lift]], 0.6, 0.6, "W");
        line([[34 + s * 24.5, 15 + lift], [34 + s * 21, 21.5 + lift], [34 + s * 15, 26.5]], 0.35, 0.35, "W");
      });
    }
    part(() => {
      ell(34, 39, 11.2, 11.2, [0.45, 1.1]);
      ell(34, 39, 8.8, 8.8, "K");
      ell(34, 39, 7.6, 7.6, [0.75, 1.25]);
    });
    const gl = (f % 24) * 1.8 - 14;
    for (let y = -7; y <= 7; y++) {
      const x = gl - y * 0.5;
      if (x * x + y * y < 52) { dot(34 + x, 39 + y, "W"); dot(34 + x + 1, 39 + y, "W"); dot(34 + x - 1.5, 39 + y, "K", 1); }
    }
    if (f % 24 > 14 && f % 24 < 22) spark(41, 33, f % 24 > 16 && f % 24 < 20 ? 3 : 2);
    part(() => {
      for (const s of [-1, 1]) {
        for (let k = 0; k < 6; k++) {
          const x = 34 + s * (12 - k * 2), y = 11 + k * 3.4;
          ell(x, y, 3.8 - k * 0.2, 3.4, [0.75, 1.3]);
          seg(x + s * 1.5, y + 0.5, x + s * 3, y + 2, 0.3, 0.3, "K");
        }
      }
      for (let x = 24; x <= 44; x += 5) { ell(x, 11, 3.6, 3, [0.75, 1.3]); dot(x + 1, 12, "K", 1); }
    });
    part(() => {
      poly([[27, 13], [41, 13], [34, 24]], "K");
      seg(28, 13, 34, 22, 0.8, 0.8, "W");
      seg(40, 13, 34, 22, 0.8, 0.8, 0.6);
    });
    part(() => {
      seg(26, 23, 34, 26 + wv(1) * 0.5, 0.8, 0.8, "W");
      seg(42, 23, 34, 26 + wv(1) * 0.5, 0.8, 0.8, "W");
      ell(34, 26 + wv(1) * 0.5, 2.4, 2.4, [0, 0.8]);
    });
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jinbaori_mono;
},
function(){
const rattan_shield_mono = (() => {
  const S = 76, DX = 3, DY = 3;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const k = f % 24;
    const impact = k >= 10 && k < 16 ? (16 - k) / 6 : 0;
    const push = Math.round(impact * 4);
    const cx = 37 + push, cy = 35;
    part(() => ell(cx + 3, cy + 1, 24, 25, 0.15));
    part(() => {
      ell(cx, cy, 24, 25, 0.75);
      rect(cx - 25, cy - 26, 51, 53, (x, y) => {
        const dx = x - cx, dy = (y - cy) * 24 / 25;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > 23.5) return null;
        const a = Math.atan2(dy, dx);
        const band = (r + a / TAU * 3.6 + 36) % 3.6;
        const lightSide = -dx - dy > 8;
        if (band < 0.8) return "K";
        if (Math.floor((a + Math.PI) * r / 3.2) % 2 === 0) return lightSide ? "W" : 0.78;
        return lightSide ? 0.82 : 0.45;
      }, true);
    });
    line(arc(cx, cy, 23, 24, 0, TAU, 64), 1.3, 1.3, "K");
    line(arc(cx, cy, 23, 24, 3.2, 4.9, 16), 0.5, 0.5, "W");
    for (let n = 0; n < 12; n++) dot(cx + Math.cos(n * TAU / 12) * 22.5, cy + Math.sin(n * TAU / 12) * 23.5, "W");
    part(() => {
      for (const s of [-1, 1]) {
        ell(cx + s * 10, cy - 11, 5, 5, [0.5, 1]);
        ell(cx + s * 10, cy - 11, 2.4, 2.4, 0.25);
      }
      ell(cx, cy + 1, 15, 14, [0.55, 1.15]);
      ell(cx - 7, cy + 6, 6, 5, "W", true);
      ell(cx + 7, cy + 6, 6, 5, "W", true);
      ell(cx, cy + 9, 6, 5, "W", true);
    });
    poly([[cx - 3, cy - 13], [cx + 3, cy - 13], [cx, cy - 6]], "K");
    seg(cx - 6, cy - 11, cx - 3, cy - 8, 1, 0.5, "K");
    seg(cx + 6, cy - 11, cx + 3, cy - 8, 1, 0.5, "K");
    for (const s of [-1, 1]) {
      poly([[cx + s * 15, cy - 4], [cx + s * 9, cy - 1], [cx + s * 15, cy - 1]], "K");
      poly([[cx + s * 15, cy + 3], [cx + s * 10, cy + 4], [cx + s * 14, cy + 7]], "K");
      const ex = cx + s * 6, ey = cy - 3;
      if (impact > 0) line([[ex - s * 2.5, ey], [ex + s * 2.5, ey - 2]], 0.8, 0.8, "K");
      else {
        ell(ex, ey, 3.8, 3.2, "K");
        ell(ex, ey, 2.7, 2.3, "W");
        rect(ex - s, ey - 1, 2, 3, "K");
        dot(ex - 0.5, ey - 0.5, "W", 1);
      }
      dot(cx + s * 7, cy + 6, "K"); dot(cx + s * 9, cy + 7, "K"); dot(cx + s * 6, cy + 8, "K");
    }
    poly([[cx - 3, cy + 3], [cx + 3, cy + 3], [cx, cy + 6]], "K");
    dot(cx - 1, cy + 3.5, "W", 1);
    ell(cx, cy + 10.5, 4.6, 2.7, "K");
    ell(cx, cy + 11.5, 2.4, 1.1, 0.5);
    for (const s of [-1, 1]) poly([[cx + s * 4.2, cy + 8], [cx + s * 1.8, cy + 8], [cx + s * 3, cy + 13]], "W");
    let sx, sy;
    if (k < 10) { sx = 7.5 + k * 0.6; sy = 18 + k * 1.1; }
    else { const q = (k - 10) / 14; sx = 13.5 - q * 6; sy = 28 - Math.sin(q * 2.6) * 18 + q * q * 36; }
    part(() => {
      poly([[sx - 4, sy - 1], [sx - 1, sy - 4], [sx + 3, sy - 3], [sx + 4, sy + 1], [sx + 1, sy + 4], [sx - 3, sy + 3]], 0.35);
      poly([[sx - 4, sy - 1], [sx - 1, sy - 4], [sx + 3, sy - 3], [sx - 1, sy - 1]], 0.85);
    });
    if (k < 10) for (let j = -1; j <= 1; j += 2) speed(sx - 3 + j * 2, sy - 4 - j, sx - 5 + j * 2, sy - 8 - j);
    if (k >= 10 && k < 15) {
      const r = k - 8;
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) speed(14 + push + dx * 3, 29 + dy * 3, 14 + push + dx * (r + 2), 29 + dy * (r + 2));
      spark(14 + push, 29, Math.min(7, r + 2));
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rattan_shield_mono;
},
function(){
const jabberwock_mono = (() => {
  const S = 76, DX = 5, DY = 5;
  const W = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out32 = new Uint32Array(img.data.buffer);
  const INK = 0xff000000, PAPER = 0xffffffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = (W - S * 2) / 2;
  let g = new Uint8Array(W * W);
  const post = [];
  const pool = [];
  let depth = 0, L = 0, T = 0, R = -1, B = -1;
  function grow(a, b, c, d) {
    if (a < L) L = a;
    if (b < T) T = b;
    if (c > R) R = c;
    if (d > B) B = d;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  const PX = x => (x + DX + 0.5) * 2 + OFF;
  const PY = y => (y + DY + 0.5) * 2 + OFF;
  function tone(v, x, y) {
    if (v === "K") return 1;
    if (v === "W") return 2;
    return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX(OX + TX + cx * CA - cy * SA), Y = PY(OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(h) + 1);
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / 2 - DY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (over && !g[i]) continue;
        const dx = (x + 0.5 - OFF) / 2 - DX - 0.5 - OX - TX;
        const v = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, x, y);
        if (v !== null) g[i] = tone(v, x, y);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (Array.isArray(m)) {
        const k = clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.15);
        return m[0] + (m[1] - m[0]) * k;
      }
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function poly(p, m, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof m === "function" ? m(lx, ly, x, y) : m) : null;
    }, over);
  }
  function rect(x, y, w, h, m, over) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      if (lx < x - 0.5 || lx >= x + w - 0.5 || ly < y - 0.5 || ly >= y + h - 0.5) return null;
      return typeof m === "function" ? m(lx, ly, px, py) : m;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, over) {
    if (Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) > 6) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mr = (r0 + r1) / 2;
      seg(x0, y0, mx, my, r0, mr, m, over);
      seg(mx, my, x1, y1, mr, r1, m, over);
      return;
    }
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof m === "function" ? m(lx, ly, x, y) : m;
    }, over);
  }
  function line(p, r0, r1, m, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, m, over);
  }
  function tube(p, r0, r1, base, hi = 1) {
    line(p, r0, r1, base);
    line(p.map(q => [q[0] - r0 * 0.3, q[1] - r0 * 0.3]), r0 * 0.4, r1 * 0.4, hi);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return o;
  }
  function cyl(lo, hi, x0, x1) {
    return lx => lo + (hi - lo) * clamp(1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.65);
  }
  function lin(ax, ay, bx, by, v0, v1) {
    const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy || 1;
    return (lx, ly) => v0 + (v1 - v0) * clamp(((lx - ax) * ux + (ly - ay) * uy) / L2);
  }
  function mapXY(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.floor(PX(OX + TX + dx * CA - dy * SA)), Math.floor(PY(OY + TY + dx * SA + dy * CA))];
  }
  function dot(x, y, m, size = 2) {
    const [X, Y] = mapXY(x, y);
    grow(Math.max(0, X - size), Math.max(0, Y - size), Math.min(W - 1, X + size), Math.min(W - 1, Y + size));
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const a = X - (size >> 1) + i, b = Y - (size >> 1) + j;
        if (a >= 0 && b >= 0 && a < W && b < W) g[b * W + a] = tone(m, a, b);
      }
    }
  }
  function part(fn, w = 2) {
    const base = g, l = L, t = T, r = R, b = B;
    const top = pool[depth] || (pool[depth] = new Uint8Array(W * W));
    depth++;
    g = top;
    L = W; T = W; R = -1; B = -1;
    fn();
    g = base;
    depth--;
    const x0 = Math.max(0, L - w), x1 = Math.min(W - 1, R + w), y0 = Math.max(0, T - w), y1 = Math.min(W - 1, B + w);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (top[i]) { g[i] = top[i]; continue; }
        if (!base[i]) continue;
        if ((x > 0 && top[i - 1]) || (x < W - 1 && top[i + 1]) || (y > 0 && top[i - W]) || (y < W - 1 && top[i + W]) ||
          (w > 1 && ((x > 1 && top[i - 2]) || (x < W - 2 && top[i + 2]) || (y > 1 && top[i - 2 * W]) || (y < W - 2 && top[i + 2 * W])))) g[i] = 1;
      }
    }
    for (let y = T; y <= B; y++) top.fill(0, y * W + L, y * W + R + 1);
    const a0 = L, a1 = T, a2 = R, a3 = B;
    L = l; T = t; R = r; B = b;
    if (a2 >= a0) grow(a0, a1, a2, a3);
  }
  function mote(x, y, r = 1) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, r, 0]);
  }
  function spark(x, y, r) {
    const [X, Y] = mapXY(x, y);
    post.push([X, Y, Math.max(1, Math.round(r * 2)), 1]);
  }
  function speed(x0, y0, x1, y1) {
    const [a, b] = mapXY(x0, y0), [c, d] = mapXY(x1, y1);
    post.push([a, b, c, 2, d]);
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < W - 1 && y < W - 1) out32[y * W + x] = c;
  }
  function blob(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    out32.fill(0);
    const x0 = Math.max(0, L - 2), x1 = Math.min(W - 1, R + 2), y0 = Math.max(0, T - 2), y1 = Math.min(W - 1, B + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (g[i]) { out32[i] = g[i] === 1 ? INK : PAPER; continue; }
        if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W]) ||
          (x > 1 && g[i - 2]) || (x < W - 2 && g[i + 2]) || (y > 1 && g[i - 2 * W]) || (y < W - 2 && g[i + 2 * W]) ||
          (x > 0 && y > 0 && g[i - W - 1]) || (x < W - 1 && y > 0 && g[i - W + 1]) ||
          (x > 0 && y < W - 1 && g[i + W - 1]) || (x < W - 1 && y < W - 1 && g[i + W + 1])) out32[i] = INK;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], r = q[2];
      if (q[3] === 0) {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r) put(x + i, y + j, PAPER);
            else if (d <= (r + 1.3) * (r + 1.3)) put(x + i, y + j, INK);
          }
        }
      } else if (q[3] === 1) {
        blob(x - r - 1, y - 1, r * 2 + 3, 3, INK);
        blob(x - 1, y - r - 1, 3, r * 2 + 3, INK);
        blob(x - 2, y - 2, 5, 5, INK);
        blob(x - r, y, r * 2 + 1, 1, PAPER);
        blob(x, y - r, 1, r * 2 + 1, PAPER);
        blob(x - 1, y - 1, 3, 3, PAPER);
      } else {
        const c = q[2], d = q[4], n = Math.max(Math.abs(c - x), Math.abs(d - y), 1);
        for (let k = 0; k <= n; k++) {
          const a = Math.round(x + (c - x) * k / n), b = Math.round(y + (d - y) * k / n);
          blob(a, b, 2, 2, INK);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const sw = Math.sin(ph);
    const flapY = Math.sin(ph * 2) * 3;
    for (const s of [-1, 1]) {
      const X = v => 38 + s * v;
      part(() => {
        poly([[X(5), 38], [X(14), 16 + flapY], [X(25), 12 + flapY], [X(26), 26 + flapY], [X(22), 25 + flapY], [X(21), 37 + flapY], [X(16), 33 + flapY], [X(12), 43], [X(8), 40]], s < 0 ? 0.35 : 0.18);
        line([[X(5), 38], [X(14), 16 + flapY], [X(25), 12 + flapY]], 1.4, 0.8, 0.85);
        for (const [ax, ay] of [[25, 25 + flapY], [21, 36 + flapY], [12, 41]]) seg(X(14), 17 + flapY, X(ax), ay, 0.45, 0.45, "W");
        seg(X(14), 16 + flapY, X(14), 12 + flapY, 0.9, 0.3, "W");
      });
    }
    part(() => {
      line(bez([42, 52], [62, 62], [60 + sw, 47], 14), 3.3, 1.1, 0.4);
      line(bez([42, 51], [60, 60], [59 + sw, 48], 14), 0.8, 0.4, "W");
      poly([[60 + sw, 42], [64 + sw, 49], [60 + sw, 48], [57 + sw, 50]], 0.85);
    });
    part(() => {
      ell(37, 48, 11, 11, [0.05, 0.75]);
      for (const [x, y] of [[43, 43], [45, 48], [42, 52], [40, 45]]) line(arc(x, y, 1.6, 1.4, 0.3, 2.8, 6), 0.3, 0.3, "K");
      ell(34, 50, 6, 8, [0.6, 1.2], true);
      for (let y = 45; y < 58; y += 2.8) seg(29, y, 40, y, 0.35, 0.35, "K", true);
    });
    for (const [x, ex] of [[30, 25], [44, 48]]) {
      part(() => {
        seg(x, 52, ex, 58, 2.9, 2.3, 0.45);
        ell(ex, 60, 4.6, 2.7, [0.15, 0.9]);
        for (let j = -1; j <= 1; j++) seg(ex + j * 3, 61, ex + j * 4 - 1, 63.5, 1, 0.3, "W");
      });
    }
    const head = [20 + Math.sin(ph * 2) * 3, 19 + Math.cos(ph) * 3];
    part(() => {
      const p = bez([36, 43], [42 + sw * 5, 28], [31, 26], 10).concat(bez([31, 26], [24, 24 - sw * 3], [head[0] + 5, head[1] + 1], 8));
      for (let n = 2; n < p.length - 2; n += 3) poly([[p[n][0] + 2, p[n][1] - 3], [p[n][0] + 7, p[n][1] - 4], [p[n][0] + 3, p[n][1] + 1]], "W");
      tube(p, 4.1, 3.3, 0.4, 0.95);
      for (let n = 1; n < p.length - 1; n += 2) line(arc(p[n][0], p[n][1], 2.6, 2.6, 0, 1.8, 6), 0.3, 0.3, "K");
    });
    const [hx, hy] = head;
    const jaw = f % 8 < 4 ? 0 : 3;
    part(() => {
      line(bez([hx + 3, hy - 5], [hx + 6, hy - 15], [hx + 13, hy - 12 + sw], 8), 1.3, 0.6, "W");
      line(bez([hx - 2, hy - 5], [hx - 3, hy - 13], [hx + 2, hy - 15 - sw], 8), 1.3, 0.6, "W");
    });
    part(() => {
      poly([[hx - 13, hy + 5 + jaw], [hx + 2, hy + 4], [hx + 3, hy + 8], [hx - 8, hy + 8 + jaw]], 0.4);
      if (jaw) poly([[hx - 11, hy + 4], [hx + 2, hy + 4], [hx - 9, hy + 6 + jaw]], "K");
    });
    part(() => {
      ell(hx + 1, hy, 8.5, 7, [0.2, 1]);
      ell(hx - 7, hy + 2, 8, 4.5, [0.45, 1.1]);
      dot(hx - 13, hy, "K"); dot(hx - 11, hy - 1, "K");
    });
    part(() => {
      rect(hx - 13, hy + 5, 3, 5, "W");
      rect(hx - 9, hy + 5, 3, 5, "W");
    }, 2);
    for (const [x, r] of [[hx - 3, 2.8], [hx + 4, 3]]) {
      part(() => {
        ell(x, hy - 3, r + 0.6, r + 0.6, "K");
        ell(x, hy - 3, r - 0.5, r - 0.5, "W");
        rect(x - 1, hy - 4, 1.5, 3, "K");
      });
      if (f % 12 < 6) { speed(x, hy - 8, x, hy - 9.5); speed(x - r - 2.5, hy - 3, x - r - 1.8, hy - 3); }
    }
    part(() => line(bez([hx - 12, hy + 2], [hx - 17, hy + 6], [hx - 14 + sw * 2, hy + 14], 8), 0.6, 0.4, "K"), 1);
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    L = W; T = W; R = -1; B = -1;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jabberwock_mono;
}
]);
