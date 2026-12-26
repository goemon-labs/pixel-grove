window.pixelBatch("5451-mono",[
function(){
const agogo_bells_mono = (() => {
  const S = 74, DX = 2, DY = 3;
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
    const left = f < 24, k = f % 24;
    const hit = k >= 8 && k < 14;
    const jl = left && hit ? (k & 1 ? 1 : -1) : 0;
    const jr = !left && hit ? (k & 1 ? 1 : -1) : 0;
    const bar = bez([22, 48], [22, 63], [34, 62]).concat(bez([34, 62], [47, 61], [46, 48]));
    part(() => {
      line(bar, 2.8, 2.8, 0.45);
      line(bez([21, 49], [21, 62], [34, 61]).concat(bez([34, 61], [46, 60], [45, 49])), 0.7, 0.7, "W");
      rect(29, 58, 11, 7, cyl(0.1, 0.9, 29, 39));
      for (let x = 31; x < 40; x += 2.5) seg(x, 58, x - 1, 64, 0.3, 0.3, "K");
    });
    function bell(cx, top, hw, bw, dx) {
      part(() => {
        poly([[cx - hw + dx, top], [cx + hw + dx, top], [cx + bw, 50], [cx - bw, 50]], cyl(0.05, 1.05, cx - hw, cx + hw));
        seg(cx - hw * 0.5 + dx, top + 6, cx - bw * 0.5, 43, 0.9, 0.5, "W");
        seg(cx + hw * 0.55 + dx, top + 6, cx + bw * 0.5, 43, 0.4, 0.4, "W");
        line(arc(cx + dx * 0.6, top + 8, hw * 0.86, 2.4, 0.25, 2.9, 14), 0.35, 0.35, "K");
        rect(cx - bw - 1, 46, bw * 2 + 3, 3, cyl(0.2, 1, cx - bw, cx + bw));
        seg(cx - bw - 1, 45.5, cx + bw + 1, 45.5, 0.4, 0.4, "K");
        ell(cx + dx, top, hw + 0.8, 3.8, "W");
        ell(cx + dx, top + 0.5, hw - 1, 2.6, "K");
        ell(cx + dx + 1.5, top + 1.4, hw - 3.5, 1.2, 0.3);
      });
    }
    bell(21, 24, 11, 4, jl);
    bell(47, 33, 9, 4, jr);
    const u = k < 8 ? k / 8 : k < 12 ? 1 : 1 - (k - 12) / 12;
    const e = u * u;
    const tx = left ? 33 + (30 - 33) * e : 36 + (50 - 36) * e;
    const ty = left ? 14 + (27 - 14) * e : 14 + (31 - 14) * e;
    part(() => {
      seg(tx, ty, tx + 11, ty - 10, 1.4, 1.7, 0.7);
      seg(tx, ty - 0.8, tx + 10, ty - 10, 0.5, 0.5, "W");
      ell(tx, ty, 3.2, 3.2, [0.2, 1]);
    });
    if (k >= 8 && k < 12) {
      spark(tx - (left ? 1 : 0), ty + 1.5, 4);
      for (const s of [-1, 1]) speed(tx + s * 6, ty - 2, tx + s * 9, ty - 4);
    }
    function note(x, y, solid) {
      part(() => {
        ell(x, y, 2.8, 2.3, solid ? "K" : "W");
        rect(x + 1, y - 8, 2, 8, solid ? "K" : "W");
        poly([[x + 2, y - 8], [x + 6.5, y - 5], [x + 5.5, y - 1.5], [x + 2, y - 5.5]], solid ? "K" : "W");
        if (solid) { dot(x - 1, y - 1, "W"); seg(x + 1.5, y - 7, x + 1.5, y - 1, 0.3, 0.3, "W"); }
        else ell(x, y, 1, 0.8, "K");
      });
    }
    for (let n = 0; n < 2; n++) {
      const age = (f - (n ? 32 : 8) + 48) % 48;
      if (age < 24) {
        const s = Math.sin(age * 0.5) * 2;
        if (n) note(54 + s, 27 - age * 0.7, true);
        else note(9 - s * 0.5, 17 - age * 0.3, false);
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
return agogo_bells_mono;
},
function(){
const shekere_mono = (() => {
  const S = 72, DX = 1, DY = -1;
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
    const sway = Math.sin(ph * 2);
    const slip = Math.round(2.4 * Math.sin(ph * 2 - 1));
    xf(0.14 * sway, 34, 40);
    part(() => {
      poly([[28, 28], [29, 13], [39, 13], [40, 28]], cyl(0.15, 0.95, 28, 40));
      ell(34, 43, 20, 19, [0.02, 0.95]);
      ell(34, 27, 9, 6, [0.3, 0.95], true);
      for (let k = -2; k <= 2; k++) line(bez([34 + k * 1.5, 14], [34 + k * 2.4, 19], [34 + k * 2.2, 25], 6), 0.3, 0.3, 0.2);
      ell(34, 13, 7.5, 4, [0.1, 1]);
      ell(34, 9, 3, 3, [0, 0.8]);
    });
    part(() => {
      seg(28, 24, 40, 24, 1.8, 1.8, "K");
      for (let x = 29; x <= 39; x += 2.5) dot(x, 23.5, "W");
    });
    const beads = [];
    for (let r = 0; r < 5; r++) {
      const yy = 30 + r * 6.5;
      const half = [9, 17, 19.5, 18, 12][r];
      const cnt = [3, 4, 5, 4, 3][r];
      const row = [];
      for (let c = 0; c < cnt; c++) {
        const u = c / (cnt - 1) * 2 - 1;
        row.push([34 + u * half + slip * (0.4 + r * 0.2), yy + (1 - u * u) * 2.5]);
      }
      beads.push(row);
    }
    for (let r = 0; r < 4; r++) {
      for (const a of beads[r]) {
        for (const b of beads[r + 1]) {
          if (Math.abs(a[0] - b[0]) < 9.5) {
            seg(a[0], a[1], b[0], b[1], 1, 1, "K");
            seg(a[0], a[1], b[0], b[1], 0.4, 0.4, "W");
          }
        }
      }
    }
    beads.forEach((row, r) => row.forEach((b, c) => {
      const kind = (r + c * 2) % 3;
      part(() => {
        ell(b[0], b[1], 2.8, 2.8, [[0.55, 1.2], [-0.3, 0.55], [0.15, 0.95]][kind]);
        dot(b[0] - 0.9, b[1] - 1, "W");
      });
    }));
    part(() => {
      for (let k = -2; k <= 2; k++) seg(34 + slip, 59, 34 + slip * 2 + k * 2.2, 64, 0.9, 0.7, k & 1 ? "W" : 0.4);
      ell(34 + slip, 59.5, 2.6, 1.8, 0.7);
    }, 1);
    xf();
    if (Math.abs(Math.cos(ph * 2)) > 0.6) {
      const s = Math.cos(ph * 2) > 0 ? -1 : 1;
      const x0 = 34 + s * 26;
      for (let k = 0; k < 3; k++) {
        const y0 = 34 + k * 9;
        speed(x0 + (k === 1 ? s * 2 : 0), y0, x0 + s * 4 + (k === 1 ? s * 2 : 0), y0 + (k - 1) * 2.4);
      }
      spark(34 + s * 20, 20, 2.5);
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
return shekere_mono;
},
function(){
const dodgeball_mono = (() => {
  const S = 76, DX = 1, DY = 2;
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
    const u = ((f + 6) % 48) / 48;
    const bx = 51 - 39 * u, by = 24 - 8 * u + Math.sin(u * Math.PI) * -2;
    const duck = Math.max(0, 1 - Math.abs(bx - 23) / 24);
    const d = Math.round(duck * 9);
    const lean = -Math.round(duck * 4);
    function shoe(x) {
      ell(x, 61, 4.8, 2.8, [0, 0.6]);
      seg(x - 4, 62.5, x + 4, 62.5, 0.5, 0.5, "W");
      seg(x - 1.5, 59.5, x + 1.5, 60, 0.4, 0.4, "W");
    }
    part(() => { seg(23, 52, 16, 60, 2.6, 2.4, 0.9); shoe(15); });
    part(() => { seg(28, 52, 37, 59, 2.6, 2.4, 0.96); shoe(39); });
    part(() => {
      poly([[18, 49], [32, 49], [34, 56], [28, 56], [25, 53], [21, 56], [16, 55]], cyl(0.05, 0.6, 16, 34));
      seg(19, 51, 31, 51, 0.4, 0.4, "W");
    });
    part(() => {
      seg(19 + lean, 42 + d, 9, 38 + d * 2, 2.3, 2, 0.92);
      ell(9, 38 + d * 2, 2.8, 2.8, [0.55, 1.1]);
    });
    part(() => {
      poly([[18 + lean, 39 + d], [30 + lean, 39 + d], [32, 51], [18, 51]], cyl(0.6, 1.2, 18, 32));
      seg(20 + lean * 0.6, 45 + d * 0.4, 29 + lean * 0.6, 44 + d * 0.4, 1.3, 1.3, "K");
      seg(21 + lean, 40 + d, 27 + lean, 40 + d, 0.4, 0.4, "K");
    });
    const hx = 24 + lean, hy = 30 + d;
    part(() => {
      ell(hx, hy, 10.8, 10.3, [0, 0.35]);
      ell(hx + 1.5, hy + 2, 8.6, 7.6, [0.75, 1.15]);
      poly([[hx - 9, hy - 3], [hx - 4, hy - 9], [hx + 6, hy - 8], [hx + 10, hy - 2], [hx + 4, hy - 4], [hx + 2, hy - 1], [hx - 1, hy - 4], [hx - 5, hy]], 0.12);
      line(bez([hx - 7, hy - 4], [hx - 3, hy - 10], [hx + 5, hy - 8], 8), 0.4, 0.4, "W");
      line(bez([hx - 4, hy - 4], [hx, hy - 7], [hx + 5, hy - 5], 8), 0.3, 0.3, "W");
    });
    for (const ex of [hx - 2, hx + 5]) {
      if (duck > 0.6) line([[ex - 1, hy + 1], [ex + 1, hy + 2.5], [ex - 1, hy + 4]], 0.5, 0.5, "K");
      else { rect(ex, hy, 2, 4, "K"); dot(ex, hy, "W"); }
    }
    for (const x of [hx - 4, hx + 8]) { dot(x, hy + 5, 0.3, 2); dot(x + 1, hy + 5, 0.3, 2); }
    if (duck > 0.3) { ell(hx + 2, hy + 7, 2.2, 2, "K"); dot(hx + 2, hy + 8, "W"); }
    else line([[hx, hy + 6], [hx + 2, hy + 7], [hx + 4, hy + 6]], 0.4, 0.4, "K");
    part(() => {
      seg(29 + lean, 41 + d, 38, 45 - d * 0.6, 2.3, 2, 0.95);
      ell(39, 45 - d * 0.6, 2.8, 2.8, [0.6, 1.15]);
    });
    for (let n = 2; n >= 1; n--) {
      const r = 9 - n * 2;
      const p = arc(bx + n * 6, by + n * 1.5, r, r, -1.2, 1.2, 10);
      for (let k = 0; k < 10; k += n) speed(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1]);
    }
    for (let k = 0; k < 4; k++) {
      const ly = by - 10 + k * 6.5, lx = bx + 9 + ((k * 5 + f * 2) % 5);
      speed(lx, ly, lx + 6 - (k % 2) * 2, ly + 1);
    }
    part(() => {
      ell(bx, by, 9.6, 9.6, [-0.05, 0.85]);
      line(arc(bx + 6, by, 9, 8.6, 2.3, 3.95, 10), 0.5, 0.5, "K");
      line(arc(bx - 8, by + 1, 10, 9, -0.6, 0.6, 8), 0.4, 0.4, "K");
      ell(bx - 3, by - 4, 2.6, 1.9, "W");
      dot(bx + 3, by + 6.5, "W");
    });
    if (u < 0.08) spark(bx, by - 10, 3);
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
return dodgeball_mono;
},
function(){
const safflower_cake_mono = (() => {
  const S = 74, DX = 3, DY = 0;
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
      for (let k = 0; k < 15; k++) {
        const y = 36 + k * 1.9, w = 29 * Math.sqrt(Math.max(0.1, 1 - Math.pow((k - 7) / 8.6, 2)));
        const off = (k * 7) % 5 - 2;
        seg(34 - w + off, y + (k % 3) - 1, 34 + w + off - 2, y - (k % 3) + 1, 1.4, 1.4, [0.95, 0.65, 0.82][k % 3]);
        seg(34 - w + off, y + (k % 3) + 0.2, 34 + w + off - 2, y - (k % 3) + 2.2, 0.35, 0.35, "K");
      }
    });
    function cake(x, y, r) {
      part(() => {
        ell(x, y + 4, r, r * 0.6, 0.1);
        rect(x - r + 0.5, y, r * 2 - 1, 4.5, cyl(0, 0.45, x - r, x + r));
        ell(x, y, r, r * 0.6, lin(x - r, y - r * 0.6, x + r, y + r * 0.6, 0.55, 0.12));
        for (let k = 0; k < 13; k++) {
          const an = k * 2.4, rr = (k % 4 + 1) / 5 * r;
          dot(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.55, k % 3 ? "K" : "W");
        }
        line(arc(x, y, r - 1.4, r * 0.6 - 1, 3.5, 4.6, 8), 0.4, 0.4, "W");
      });
    }
    const nod = Math.sin(ph) * 2;
    part(() => {
      line(bez([31, 38], [24, 30], [27 + nod, 18]), 1.3, 1.3, 0.55);
      poly([[27, 31], [17, 28], [20, 33]], 0.85);
      seg(26, 31, 19, 29, 0.3, 0.3, "K");
      poly([[28, 27], [39, 24], [35, 30]], 0.4);
      seg(29, 27.5, 37, 25, 0.3, 0.3, "W");
    });
    part(() => {
      const hx = 27 + nod;
      for (let k = -4; k <= 4; k++) seg(hx, 16, hx + k * 2.2, 8 + Math.abs(k) * 0.9, 1.2, 0.8, k & 1 ? 0.5 : "W");
      ell(hx, 18, 5.5, 4, [0.1, 0.95]);
      for (let k = -1; k <= 1; k++) line([[hx + k * 2.6 - 1, 17], [hx + k * 2.6, 19], [hx + k * 2.6 + 1, 17]], 0.3, 0.3, "K");
    });
    cake(43, 33, 9);
    cake(16, 42, 9);
    cake(23, 53, 10);
    part(() => {
      ell(47, 52, 17, 11, cyl(0.35, 1.1, 30, 64));
      ell(47, 50, 16, 9, "W");
      ell(47, 50.5, 14, 7.6, "K");
      ell(47, 51, 13, 6.5, lin(34, 45, 60, 57, 0.95, 0.8));
    });
    for (let n = 0; n < 3; n++) {
      const q = (t * 2 + n / 3) % 1;
      const rx = 6 + q * 8, ry = 3 + q * 4.4;
      const p = arc(47, 50.5, Math.min(12.6, rx), Math.min(6.2, ry), 0, TAU, 32);
      if (q < 0.4) line(p, 0.9, 0.9, 0.2);
      else for (let k = 0; k < 32; k += q < 0.75 ? 2 : 4) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], 0.4, 0.4, "K");
    }
    cake(47, 47, 6);
    line(arc(47, 50.5, 7, 3, 0.15, Math.PI - 0.15, 14), 0.8, 0.8, "W");
    const sp = Math.floor(f / 8) % 3;
    spark([37, 56, 52][sp], [52, 49, 55][sp], f % 8 < 4 ? 2 : 1);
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
return safflower_cake_mono;
},
function(){
const citrine_cluster_mono = (() => {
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
    const lit = Math.floor(t * 5);
    function crystal(bx, by, an, len, w, i) {
      const on = i === lit;
      xf(an, bx, by);
      const top = by - len - w * 1.2;
      part(() => {
        poly([[bx - w, by], [bx - w, by - len], [bx, top], [bx + w, by - len], [bx + w, by]], 0.4);
        poly([[bx - w, by], [bx - w, by - len], [bx - w * 0.3, by - len + 2], [bx - w * 0.3, by]], on ? "W" : 0.88);
        poly([[bx - w * 0.3, by], [bx - w * 0.3, by - len + 2], [bx + w * 0.45, by - len + 2], [bx + w * 0.45, by]], lin(bx, by - len, bx, by, on ? 1.2 : 0.95, on ? 0.6 : 0.3));
        poly([[bx + w * 0.45, by], [bx + w * 0.45, by - len + 2], [bx + w, by - len], [bx + w, by]], on ? 0.5 : 0.22);
        poly([[bx - w, by - len], [bx, top], [bx - w * 0.3, by - len + 2]], "W");
        poly([[bx - w * 0.3, by - len + 2], [bx, top], [bx + w * 0.45, by - len + 2]], on ? "W" : 0.75);
        poly([[bx + w * 0.45, by - len + 2], [bx, top], [bx + w, by - len]], on ? 0.8 : 0.5);
        for (const e of [-0.3, 0.45]) {
          seg(bx + w * e, by, bx + w * e, by - len + 2, 0.35, 0.35, "K");
          seg(bx + w * e, by - len + 2, bx, top, 0.35, 0.35, "K");
        }
        line([[bx - w, by - len], [bx - w * 0.3, by - len + 2], [bx + w * 0.45, by - len + 2], [bx + w, by - len]], 0.35, 0.35, "K");
        const gl = 0.5 + 0.5 * Math.sin(ph * 2 - i);
        if (gl > 0.5) seg(bx - w * 0.65, by - len * 0.75, bx - w * 0.65, by - len * (0.75 - 0.4 * gl), 0.6, 0.6, "W");
        seg(bx - w * 0.1, by - len * 0.5, bx + w * 0.25, by - len * 0.6, 0.35, 0.35, "W");
      });
      xf();
      const tip = [bx + Math.sin(an) * (len + w), by - Math.cos(an) * (len + w)];
      if (on) spark(tip[0], tip[1] + 1, 2 + (f % 10 > 2 && f % 10 < 7 ? 2 : 0));
    }
    crystal(22, 52, -0.95, 16, 5, 0);
    crystal(46, 52, 0.95, 16, 5, 4);
    crystal(27, 50, -0.45, 28, 6, 1);
    crystal(42, 51, 0.48, 26, 6, 3);
    crystal(34, 52, 0.02, 36, 8, 2);
    crystal(24, 56, -0.6, 8, 4, 2);
    crystal(45, 56, 0.55, 9, 4, 0);
    part(() => {
      poly([[7, 58], [12, 50], [21, 52], [28, 47], [36, 52], [46, 48], [55, 52], [61, 58], [55, 63], [34, 64], [14, 63]], 0.15);
      poly([[7, 58], [12, 50], [21, 52], [20, 59]], 0.55);
      poly([[20, 59], [21, 52], [28, 47], [36, 52], [34, 58]], 0.28);
      poly([[34, 58], [36, 52], [46, 48], [48, 57]], 0.45);
      poly([[48, 57], [46, 48], [55, 52], [61, 58]], 0.2);
      line([[12, 50.5], [21, 52.5], [28, 47.5], [36, 52.5], [46, 48.5], [55, 52.5]], 0.4, 0.4, "W");
      for (const l of [[20, 59, 21, 52], [34, 58, 36, 52], [48, 57, 46, 48]]) seg(l[0], l[1], l[2], l[3], 0.4, 0.4, "K");
      for (let k = 0; k < 9; k++) dot(14 + k * 5, 58 + (k * 3) % 5, k % 2 ? "W" : "K");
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
return citrine_cluster_mono;
},
function(){
const rattan_coil_mono = (() => {
  const S = 72, DX = 1, DY = 1;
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
    const boing = Math.sin(ph * 3) * (1 - (t % 1) * 0.6);
    xf(0.07 * Math.sin(ph), 34, 58);
    part(() => {
      rect(7, 15, 51, 47, (x, y) => {
        let c = null;
        for (let k = 0; k < 5; k++) {
          const rx = 24 - k * 2.3, ry = 22 - k * 2.3;
          const u = (x - 32 - (k % 2) * 1.2 + 0.6) / rx, v = (y - 38 - (k % 3) + 1) / ry;
          const q = Math.sqrt(u * u + v * v);
          const d = (q - 1) * Math.sqrt(rx * ry);
          if (Math.abs(d) > 1.7) continue;
          const lit = u + v < -0.3;
          if (Math.abs(d) > 1.05) c = "K";
          else {
            c = lit ? (d < 0 ? 1 : 0.85) : (d < 0 ? 0.65 : 0.38) - (u + v > 0.7 ? 0.14 : 0);
            if (Math.floor((Math.atan2(v, u) + k * 1.3 + 7) * 3.2) % 7 === 0) c = lit ? 0.6 : 0.15;
          }
        }
        return c;
      });
    });
    function tie(an) {
      const x = 32 + Math.cos(an) * 19.5, y = 38 + Math.sin(an) * 17.5;
      const dx = Math.cos(an) * 7, dy = Math.sin(an) * 7;
      part(() => {
        seg(x - dx, y - dy, x + dx, y + dy, 2.3, 2.3, "K");
        for (let k = -2; k <= 2; k++) {
          const cx = x + dx * k * 0.4, cy = y + dy * k * 0.4;
          seg(cx - dy * 0.2, cy + dx * 0.2, cx + dy * 0.2, cy - dx * 0.2, 0.45, 0.45, "W");
        }
      });
    }
    tie(2.2);
    tie(5.2);
    tie(0.55);
    part(() => {
      const tip = [58 + boing * 2, 9 + boing * 4];
      const p = bez([49, 27], [58, 24 + boing], tip, 12);
      tube(p, 1.9, 1.5, 0.6, "W");
      ell(tip[0], tip[1], 2, 2, [0.3, 1.1]);
      dot(tip[0], tip[1], "K");
    });
    part(() => {
      line(bez([14, 52], [8, 58], [8 - boing, 62]), 1.2, 0.8, 0.8);
      line(bez([14, 52], [16, 59], [15 + boing, 63]), 1.2, 0.8, 0.4);
      ell(14, 52, 2.4, 2, "K");
      dot(13.5, 51.5, "W");
    });
    xf();
    if (Math.abs(boing) > 0.55) {
      speed(51, 7, 54, 8);
      speed(61, 19, 62.5, 22);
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
return rattan_coil_mono;
},
function(){
const pot_trivet_mono = (() => {
  const S = 68, DX = -1, DY = -2;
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
      ell(34, 55, 28, 8, 0.2);
      rect(6, 49, 57, 7, cyl(0.08, 0.7, 6, 62));
      for (let x = 9; x < 62; x += 3.5) line([[x, 52 + (x % 3)], [x + 0.8, 56], [x, 60]], 0.4, 0.4, "K", true);
    });
    part(() => {
      ell(34, 49, 28, 9, 0.35);
      ell(34, 49, 26, 7.8, lin(10, 44, 58, 55, 1.05, 0.72));
      for (const r of [22, 16, 10, 4]) line(arc(34.5, 49.3, r, r * 0.29, 0, TAU, 36), 0.35, 0.35, "K");
      seg(45, 52, 58, 50, 0.4, 0.4, "K");
      seg(8, 49, 16, 48, 0.4, 0.4, "K");
    });
    const hop = Math.max(0, Math.sin(ph * 4));
    const lidY = -Math.round(hop * 3);
    const tilt = hop * 0.09 * (f % 24 < 12 ? 1 : -1);
    part(() => {
      for (const s of [-1, 1]) {
        seg(34 + s * 16, 34, 34 + s * 22, 34, 2.5, 2.5, 0.2);
        seg(34 + s * 17, 33, 34 + s * 22, 33, 0.5, 0.5, "W");
      }
    });
    part(() => {
      poly([[16, 29], [52, 29], [51, 44], [47, 49], [21, 49], [17, 44]], cyl(0, 0.62, 16, 52));
      seg(21, 33, 21.5, 42, 1.1, 0.8, "W");
      dot(22, 45, "W");
      seg(48, 34, 47, 43, 0.4, 0.4, "W");
      for (const x of [30, 38]) { ell(x, 39, 2.6, 2.6, "W"); ell(x + 0.5, 39.5, 1.1, 1.1, 0.5); }
    });
    part(() => ell(34, 29, 19, 4, cyl(0.2, 0.9, 15, 53)));
    ell(34, 29, 15, 2.4, "K");
    xf(tilt, 34, 28);
    part(() => {
      ell(34, 26 + lidY, 17, 5.5, [0, 0.75]);
      ell(34, 28 + lidY, 17.5, 2.2, cyl(0.1, 0.85, 17, 51));
      line(bez([22, 25 + lidY], [25, 22 + lidY], [31, 21.5 + lidY], 8), 0.6, 0.6, "W");
    });
    part(() => {
      rect(32, 18 + lidY, 5, 4, 0.25);
      ell(34, 18 + lidY, 4.6, 3, [0.1, 1]);
    });
    xf();
    for (let n = 0; n < 4; n++) {
      const q = (t * 3 + n / 4) % 1;
      const side = n % 2 ? 1 : -1;
      const x = 34 + side * (16 + q * 5 + Math.sin(q * 6) * 2), y = 24 - q * 16;
      const r = 1.6 + Math.sin(q * Math.PI) * 2.6;
      if (q < 0.9) part(() => {
        ell(x, y, r, r * 0.85, [0.75, 1.3]);
        line(arc(x, y, r * 0.5, r * 0.4, 0.3, 2.6, 8), 0.3, 0.3, "K");
      });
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
return pot_trivet_mono;
},
function(){
const spirit_orbs_mono = (() => {
  const S = 72, DX = 1, DY = 1;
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
    const rot = [0, 1.047, -1.047];
    function pos(k, a) {
      const th = a + k * TAU / 3;
      const x = 22 * Math.cos(th), y = 9 * Math.sin(th);
      return [34 + x * Math.cos(rot[k]) - y * Math.sin(rot[k]), 34 + x * Math.sin(rot[k]) + y * Math.cos(rot[k]), Math.sin(th)];
    }
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 40; j += 2) {
        const q = pos(k, TAU * j / 40);
        mote(q[0], q[1], 0);
      }
    }
    const pulse = 4 + Math.sin(ph * 3);
    part(() => {
      ell(34, 34, pulse, pulse, [0.7, 1.3]);
      ell(34, 34, 1.4, 1.4, "K");
      dot(34, 34, "W");
    });
    for (let j = 0; j < 8; j++) {
      const a = j * TAU / 8;
      const r = pulse + (j % 2 ? 3 : 5);
      speed(34 + Math.cos(a) * (pulse + 1.6), 34 + Math.sin(a) * (pulse + 1.6), 34 + Math.cos(a) * r, 34 + Math.sin(a) * r);
    }
    const lit = Math.floor(t * 6) % 3;
    const orbs = [0, 1, 2].map(k => ({ k, p: pos(k, ph) })).sort((a, b) => a.p[2] - b.p[2]);
    for (const { k, p } of orbs) {
      part(() => {
        const tail = [];
        for (let j = 10; j >= 0; j--) tail.push(pos(k, ph - j * 0.12));
        line(tail, 0.4, 3.4, [0.88, 0.55, 0.22][k]);
        line(tail.slice(4), 0.3, 0.6, k ? "W" : "K");
      }, 1);
      const on = k === lit;
      const r = on ? 7 : 5.4;
      part(() => {
        if (k === 0) {
          ell(p[0], p[1], r, r, [0.55, 1.3]);
          line(arc(p[0], p[1], r * 0.55, r * 0.55, 0, 3.6, 12), 0.45, 0.45, "K");
        } else if (k === 1) {
          ell(p[0], p[1], r, r, [-0.1, 1]);
          line(arc(p[0], p[1], r * 0.62, r * 0.62, 0.2, 2.2, 10), 0.4, 0.4, "W");
        } else {
          ell(p[0], p[1], r, r, [-0.3, 0.55]);
          line(arc(p[0], p[1], r * 0.62, r * 0.62, 0, TAU, 16), 0.35, 0.35, "W");
        }
        ell(p[0] - r * 0.32, p[1] - r * 0.36, 1.5, 1.3, "W");
      });
      if (on) {
        for (let j = 0; j < 8; j++) {
          const a = j * TAU / 8 + ph;
          mote(p[0] + Math.cos(a) * 9.6, p[1] + Math.sin(a) * 9.6, 1);
        }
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
return spirit_orbs_mono;
},
function(){
const steam_automobile_mono = (() => {
  const S = 72, DX = 3, DY = 2;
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
    const bob = f % 6 < 3 ? 0 : -1;
    for (let n = 0; n < 4; n++) {
      const q = (t * 3 + n / 4) % 1;
      const x = 47 - q * 34, y = 11 - Math.sin(q * 2) * 4 + Math.sin(q * 9);
      const r = 2.4 + q * 3 - (q > 0.8 ? (q - 0.8) * 8 : 0);
      part(() => {
        ell(x, y, r, r * 0.85, [0.7, 1.3]);
        line(arc(x, y, r * 0.55, r * 0.45, 0.2, 2.4, 8), 0.3, 0.3, "K");
      });
    }
    function wheel(x, y, r, spin) {
      part(() => {
        line(arc(x, y, r, r, 0, TAU, 40), 1.9, 1.9, "K");
        line(arc(x, y, r - 1.6, r - 1.6, 0, TAU, 40), 0.55, 0.55, "W");
        for (let k = 0; k < 8; k++) {
          const a = spin + k * TAU / 8;
          seg(x, y, x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), 0.7, 0.7, "W");
        }
        ell(x, y, 3.2, 3.2, [0.1, 1]);
        dot(x, y, "K");
        line(arc(x, y, r + 0.2, r + 0.2, 3.5, 4.7, 10), 0.35, 0.35, "W");
      });
    }
    part(() => {
      poly([[12, 30 + bob], [17, 30 + bob], [19, 43 + bob], [14, 43 + bob]], cyl(0, 0.5, 12, 19));
      ell(13, 30 + bob, 3.5, 4, [0, 0.6]);
    });
    part(() => {
      rect(14, 40 + bob, 18, 5, 0.3);
      rect(14, 40 + bob, 18, 1, "W");
      rect(14, 44 + bob, 18, 1, 0.8);
    });
    part(() => {
      poly([[20, 33 + bob], [27, 33 + bob], [29, 41 + bob], [18, 41 + bob]], cyl(0.15, 0.7, 18, 29));
      seg(23.5, 34 + bob, 23.5, 40 + bob, 0.3, 0.3, "K");
      seg(26, 35 + bob, 31, 36 + bob, 1.6, 1.4, 0.5);
      ell(32, 36 + bob, 1.9, 1.9, [0.7, 1.2]);
    });
    part(() => {
      ell(23, 27 + bob, 5.5, 5.5, [0.7, 1.15]);
      ell(22.5, 22.5 + bob, 6, 3, [0, 0.55]);
      seg(24, 24.2 + bob, 31, 24.2 + bob, 1, 1, "K");
      dot(26, 27 + bob, "K"); dot(26, 28 + bob, "K");
      seg(25, 31 + bob, 29, 30 + bob, 0.8, 0.8, "K");
    });
    part(() => seg(34, 40 + bob, 31, 34 + bob, 0.8, 0.8, 0.7));
    part(() => {
      rect(30, 42 + bob, 30, 5, 0.35);
      rect(30, 42 + bob, 30, 1, "W");
      for (let x = 33; x < 59; x += 5) dot(x, 45 + bob, "W");
      seg(54, 45 + bob, 61, 43 + bob, 1.4, 1.4, 0.6);
    });
    part(() => {
      rect(45, 10 + bob, 7, 15, cyl(0, 0.75, 45, 52));
      rect(43, 8 + bob, 11, 4, cyl(0.2, 1.1, 43, 54));
    });
    part(() => {
      rect(39, 26 + bob, 19, 17, cyl(0.25, 1.15, 39, 58));
      ell(48.5, 26 + bob, 10, 5, [0.3, 1.2]);
      seg(43, 30 + bob, 43, 41 + bob, 0.7, 0.7, "W");
      for (const y of [29, 39]) {
        rect(38, y + bob, 21, 2, cyl(0, 0.5, 38, 59));
        for (let x = 41; x < 58; x += 4) dot(x, y + bob + 0.5, "W");
      }
    });
    part(() => {
      ell(52, 34 + bob, 4, 4, "K");
      ell(52, 34 + bob, 2.7, 2.7, "W");
      seg(52, 34 + bob, 52 + Math.cos(ph * 3) * 2.2, 34 + bob + Math.sin(ph * 3) * 2.2, 0.45, 0.45, "K");
    });
    wheel(17, 49, 12.5, ph * 3);
    wheel(51, 52, 9.5, ph * 4);
    part(() => {
      const p = arc(17, 49 + bob, 15, 15, 3.75, 5.25, 14);
      line(p, 1.3, 1.3, 0.3);
      line(p, 0.35, 0.35, "W");
    });
    for (let k = 0; k < 3; k++) {
      const x = 8 - ((f + k * 4) % 12) * 0.5;
      speed(x, 62, x + 2, 62);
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
return steam_automobile_mono;
},
function(){
const pile_driver_mono = (() => {
  const S = 76, DX = 3, DY = 4;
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
    const k = f % 48;
    let lift, sink = 0, shake = 0;
    if (k < 28) lift = Math.min(1, k / 24);
    else if (k < 34) lift = 1 - Math.pow((k - 28) / 5, 2);
    else lift = 0;
    lift = Math.max(0, lift);
    if (k >= 33) { sink = 5; if (k < 40) shake = k & 1 ? 1 : -1; }
    else if (k < 20) sink = 5 - k / 4;
    const top = 40 + Math.round(sink);
    const hy = Math.round(top - 11 - lift * 18);
    part(() => {
      rect(3, 56, 62, 7, cyl(0.1, 0.6, 3, 65));
      for (let x = 6; x < 63; x += 6) { dot(x, 59, "W"); dot(x + 2, 61, "K"); dot(x + 4, 60, "K"); }
      rect(3, 56, 62, 1, "W");
    });
    xf(0, 0, 0, shake, 0);
    part(() => {
      poly([[30, 45], [42, 25], [45, 27], [33, 47]], 0.7);
      seg(31, 45, 43, 25, 0.5, 0.5, "W");
    });
    part(() => {
      rect(9, 32, 20, 16, cyl(0.3, 1.15, 9, 29));
      rect(7, 40, 6, 8, 0.45);
      rect(9, 30, 20, 3, 0.2);
      for (let x = 9; x < 29; x += 4) seg(x, 47, x + 3, 44, 0.8, 0.8, "K");
    });
    part(() => {
      rect(16, 34, 10, 9, 0.85);
      poly([[16, 34], [22, 34], [16, 41]], "W");
      rect(21, 37, 4, 6, 0.3);
      ell(22.5, 37, 2.6, 2.4, [0.7, 1.2]);
      dot(23.5, 37, "K");
      rect(20, 34, 6, 2, "K");
    });
    part(() => {
      rect(12, 25, 3, 7, 0.4);
      rect(11, 24, 5, 2, "K");
      dot(13, 27, "W");
    });
    if (f % 12 < 8) part(() => ell(12 - (f % 12) * 0.5, 20 - (f % 12) * 0.9, 2.8, 2.5, [0.7, 1.3]));
    part(() => {
      rect(5, 47, 34, 10, "K");
      ell(9, 52, 6, 5.5, "K");
      ell(36, 52, 6, 5.5, "K");
      for (let x = 9; x <= 36; x += 9) {
        ell(x, 52, 3.5, 3.5, [0.35, 1.15]);
        const a = x + ph * 2;
        dot(x + Math.cos(a) * 2, 52 + Math.sin(a) * 2, "K");
        dot(x, 52, "K");
      }
      for (let x = 6; x < 40; x += 4) { rect(x, 47.5, 2, 1, "W"); rect(x, 56, 2, 1, "W"); }
    });
    part(() => {
      for (const x of [41, 56]) {
        rect(x, 5, 3, 47, 0.4);
        rect(x, 5, 1, 47, "W");
      }
      for (let y = 8; y < 50; y += 8) {
        seg(43, y, 56, y + 8, 0.6, 0.6, "K");
        seg(56, y, 43, y + 8, 0.35, 0.35, "K");
      }
      rect(40, 4, 20, 4, 0.8);
      rect(40, 4, 20, 1, "W");
      rect(38, 50, 23, 4, 0.3);
      for (let x = 40; x < 60; x += 4) dot(x, 52, "W");
    });
    part(() => seg(50, 6, 50, hy, 0.5, 0.5, "K"), 1);
    part(() => {
      ell(50, 7, 3.2, 3.2, [0.2, 1.1]);
      dot(50, 7, "K");
    });
    part(() => {
      rect(46, top, 9, 56 - top, cyl(0.15, 0.95, 46, 55));
      for (let y = top + 3; y < 55; y += 4) seg(47, y, 49.5, y + 2, 0.35, 0.35, "K");
      seg(52, top + 3, 52, 54, 0.3, 0.3, "K");
      rect(46, top, 9, 2, "K");
      rect(47, top, 7, 1, "W");
    });
    part(() => {
      rect(43, hy, 15, 11, cyl(0, 0.65, 43, 58));
      rect(43, hy + 3, 15, 4, (x, y) => (Math.floor((x + y) / 2.6) % 2 ? "W" : "K"));
      rect(45, hy + 1, 4, 1, "W");
    });
    xf();
    if (k >= 33 && k < 46) {
      const a = k - 33;
      for (const s of [-1, 1]) {
        const x = 50 + s * (6 + a * 0.55), r = 4.5 - a * 0.25;
        part(() => {
          ell(x, 55 - a * 0.4, r, r * 0.8, [0.55, 1.15]);
          ell(x + s * 3, 57 - a * 0.2, r * 0.7, r * 0.6, [0.4, 1]);
        });
      }
      if (a < 4) { spark(42, top, 3); spark(60, top + 1, 2); }
      for (let j = 0; j < 4; j++) mote(50 + (j - 1.5) * (3 + a * 0.6), 50 - a * 1.6 + a * a * 0.12 + (j % 2) * 3, 1);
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
return pile_driver_mono;
}
]);
