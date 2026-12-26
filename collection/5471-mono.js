window.pixelBatch("5471-mono",[
function(){
const hakutaku_mono = (() => {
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
    const br = Math.round(Math.sin(ph * 2));
    function cloud(x, y, s) {
      part(() => {
        ell(x - 5 * s, y + 1, 4 * s, 3 * s, [0.6, 1.2]);
        ell(x, y - 1, 5 * s, 4 * s, [0.6, 1.25]);
        ell(x + 5 * s, y + 1, 4 * s, 2.8 * s, [0.55, 1.15]);
        line(arc(x, y, 2.2 * s, 1.8 * s, 0.4, 4.6, 10), 0.35, 0.35, "K");
        seg(x + 7 * s, y + 2, x + 12 * s, y + 2, 1, 0.4, "W");
      });
    }
    part(() => {
      const tx = 59 + Math.sin(ph) * 2;
      line(bez([52, 40], [66, 34], [tx, 21], 12), 2.1, 1.5, "W");
      ell(tx - 1, 19, 4.6, 6, [0.45, 1.15]);
      ell(tx - 3, 23, 2.6, 3.6, [0.35, 1]);
      line(bez([tx - 2, 24], [tx + 2, 19], [tx - 1, 14], 8), 0.3, 0.3, "K");
    });
    for (const x of [29, 52]) {
      part(() => {
        seg(x, 46, x - 1, 56, 3.6, 2.8, 0.6);
        ell(x - 2, 56, 4, 2.6, [0.45, 0.95]);
      });
    }
    part(() => {
      ell(41, 41 + br * 0.5, 17, 13, [0.55, 1.3]);
      for (const [x, y] of [[48, 47], [33, 47], [52, 37]]) line(arc(x, y, 3, 2.5, 0.3, 2.6, 8), 0.3, 0.3, "K");
    });
    for (const [x, hx] of [[20, 17], [45, 43]]) {
      part(() => {
        seg(x, 45, hx, 57, 4.2, 3, "W");
        seg(x + 2, 46, hx + 1.5, 55, 1, 0.8, 0.65);
        ell(hx - 1, 58, 4.8, 3, [0.7, 1.25]);
        for (let j = -2; j <= 2; j += 2) seg(hx - 2 + j, 59, hx - 2 + j, 61, 0.3, 0.3, "K");
      });
    }
    const lit = Math.floor(f / 8);
    [[36, 37], [46, 35], [52, 43], [41, 46]].forEach(([x, y], n) => {
      const open = f < 36 ? lit >= n : f < 44 ? n > 3 - (f - 36) / 2 : false;
      part(() => {
        if (open) {
          ell(x, y, 4, 3.1, "K");
          ell(x, y, 2.9, 2, "W");
          ell(x, y, 1.3, 1.6, "K");
          dot(x - 0.8, y - 0.8, "W", 1);
        } else {
          line([[x - 3, y], [x, y + 1.2], [x + 3, y]], 0.6, 0.6, "K");
          dot(x - 2, y + 2, "K", 1); dot(x + 2, y + 2, "K", 1); dot(x, y + 2.5, "K", 1);
        }
      }, 0);
    });
    part(() => {
      for (let n = 0; n < 11; n++) {
        const a = n * TAU / 11 + 0.3;
        const x = 20 + Math.cos(a) * 12, y = 29 + br + Math.sin(a) * 12;
        ell(x, y, 5.2, 5.2, [0.25, 0.95]);
        line(arc(x, y, 2.6, 2.6, a - 1, a + 1.6, 8), 0.3, 0.3, "K");
      }
    });
    part(() => {
      for (const s of [-1, 1]) {
        line(bez([20 + s * 6, 19 + br], [20 + s * 14, 14 + br], [20 + s * 11, 5 + br], 10), 2.3, 0.7, 0.75);
        line(bez([20 + s * 6, 18 + br], [20 + s * 13, 13 + br], [20 + s * 11, 6 + br], 10), 0.5, 0.4, "W");
        for (const [u, v] of [[10, 15], [11.5, 11]]) seg(20 + s * (u - 1), v + br, 20 + s * (u + 2), v + 0.5 + br, 0.3, 0.3, "K");
      }
    });
    part(() => {
      for (const s of [-1, 1]) {
        poly([[20 + s * 6, 22 + br], [20 + s * 14, 17 + br], [20 + s * 12, 27 + br]], "W");
        poly([[20 + s * 8, 22 + br], [20 + s * 12, 20 + br], [20 + s * 11, 25 + br]], 0.4);
      }
      ell(20, 30 + br, 11.5, 11, [0.85, 1.3]);
      ell(20, 36 + br, 7, 5, "W");
    });
    const blink = f > 30 && f < 34;
    for (const x of [15, 24]) {
      if (blink) rect(x - 1, 31 + br, 4, 1, "K");
      else {
        rect(x, 28 + br, 3, 5, "K");
        dot(x, 28.5 + br, "W"); dot(x + 1.5, 31.5 + br, "W", 1);
      }
      seg(x - 2, 26 + br, x + 3, 25 + br + (x < 20 ? 1 : 0), 0.6, 0.6, "K");
    }
    part(() => {
      ell(20, 22 + br, 2.8, 3.6, "K");
      ell(20, 22 + br, 1.8, 2.6, "W");
      rect(20, 21 + br, 1, 3, "K");
      if (lit >= 1 && f < 40) dot(19.5, 21 + br, "W");
    }, 1);
    if (f % 16 < 6) spark(20, 16 + br, 2);
    poly([[18, 34 + br], [22, 34 + br], [20, 36 + br]], "K");
    line([[16, 37 + br], [18, 39 + br], [20, 37 + br], [22, 39 + br], [24, 37 + br]], 0.4, 0.4, "K");
    for (const x of [11, 27]) for (let j = 0; j < 3; j++) dot(x + j * 1.2, 35.5 + br + (j % 2), "K", 1);
    part(() => {
      poly([[14, 41 + br], [20, 49 + br], [26, 41 + br], [20, 43 + br]], 0.3);
      seg(16, 43 + br, 20, 47 + br, 0.3, 0.3, "W");
      seg(24, 43 + br, 20, 47 + br, 0.3, 0.3, "W");
    });
    const d = Math.sin(ph) * 3;
    cloud(12 + d, 60, 0.85);
    cloud(33 - d, 61, 0.9);
    cloud(52 + d, 59, 0.9);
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
return hakutaku_mono;
},
function(){
const selkie_mono = (() => {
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
    const seal = f >= 24;
    const br = f % 12 < 6 ? 0 : 1;
    part(() => {
      poly([[8, 54], [13, 46], [24, 43], [44, 44], [56, 48], [61, 57], [54, 62], [16, 62]], 0.35);
      poly([[8, 54], [13, 46], [24, 43], [44, 44], [56, 48], [40, 50], [22, 49]], 0.7);
      poly([[16, 62], [22, 55], [36, 57], [54, 62]], 0.18);
      line([[28, 49], [33, 55], [31, 60]], 0.4, 0.4, "K");
      line([[48, 49], [50, 54], [56, 56]], 0.4, 0.4, "K");
      seg(17, 47, 26, 45, 0.5, 0.5, "W");
    });
    const wv = Math.sin(ph * 2) * 2;
    part(() => {
      poly([[3, 58], [9 + wv, 55], [15 + wv, 59], [22 + wv, 58], [30 + wv, 62], [38 + wv, 58], [46 + wv, 62], [54 + wv, 57], [60 + wv, 60], [65, 57], [64, 64], [4, 64]], 0.75);
      line([[3, 58], [9 + wv, 55], [15 + wv, 59], [22 + wv, 58], [30 + wv, 62], [38 + wv, 58], [46 + wv, 62], [54 + wv, 57], [60 + wv, 60]], 0.7, 0.7, "W");
      for (let x = 8; x < 60; x += 11) {
        line([[x + wv, 62], [x + 2 + wv, 61], [x + 5 + wv, 62]], 0.4, 0.4, "K");
      }
    });
    if (!seal) {
      part(() => {
        ell(32, 25 + br, 13, 15, 0.08);
        poly([[20, 24 + br], [17, 40], [13 + wv, 48], [24, 45], [28, 32]], 0.08);
        poly([[42, 24 + br], [48, 38], [52 + wv, 45], [42, 43], [38, 30]], 0.08);
        line(bez([21, 28 + br], [20, 40], [15 + wv, 46], 8), 0.35, 0.35, "W");
        line(bez([43, 28 + br], [45, 38], [50 + wv, 44], 8), 0.35, 0.35, "W");
      });
      part(() => {
        poly([[25, 37 + br], [39, 37 + br], [42, 49], [23, 49]], cyl(0.35, 1, 23, 42));
        poly([[24, 45], [42, 44], [52, 50], [48, 53], [30, 51]], 0.45);
        for (let x = 30; x < 48; x += 4) line(arc(x, 48, 2, 1.8, 0.2, 2.9, 6), 0.3, 0.3, "K");
        ell(52, 53, 3.5, 2.4, [0.7, 1.2]);
      });
      part(() => ell(32, 28 + br, 9.5, 9.5, [0.82, 1.25]));
      part(() => {
        poly([[21, 27 + br], [23, 17 + br], [33, 13 + br], [42, 18 + br], [43, 28 + br], [39, 23 + br], [35, 24 + br], [33, 20 + br], [29, 25 + br], [25, 24 + br]], 0.08);
        line(arc(32, 23 + br, 8, 7, 3.6, 5, 10), 0.5, 0.5, "W");
        ell(40, 19 + br, 2.2, 2.2, "W");
        dot(40, 19 + br, "K");
      });
      const blink = f % 24 > 14 && f % 24 < 17;
      for (const x of [27, 35]) {
        if (blink) rect(x, 30 + br, 3, 1, "K");
        else { rect(x, 28 + br, 2, 4, "K"); dot(x, 28 + br, "W", 1); }
      }
      for (const x of [25, 38]) { dot(x, 33.5 + br, "K", 1); dot(x + 1.2, 33.5 + br, "K", 1); }
      rect(31, 34.5 + br, 3, 1, "K");
      const up = f < 14 ? 0 : (f - 14) / 10;
      part(() => {
        poly([[19, 40 - up * 16], [25, 37 - up * 24], [39, 37 - up * 24], [46, 40 - up * 16], [49, 48 - up * 12], [43, 46 - up * 10], [39, 40 - up * 20], [25, 40 - up * 20], [21, 47 - up * 10], [15, 49 - up * 12]], 0.55);
        line([[21, 40 - up * 16], [26, 38 - up * 23], [38, 38 - up * 23], [45, 40 - up * 16]], 0.6, 0.6, "W");
        for (const [x, y] of [[20, 43], [44, 43], [23, 39], [42, 40], [18, 46]]) dot(x, y - up * 14, "K");
      });
      part(() => {
        seg(26, 40 + br, 29, 46, 1.9, 1.7, 0.95);
        seg(38, 40 + br, 34, 46, 1.9, 1.7, 0.95);
        ell(31.5, 46.5, 4, 2.2, [0.75, 1.2]);
        seg(31.5, 45, 31.5, 48, 0.3, 0.3, "K");
      });
    } else {
      const pop = f < 27 ? 2 : 0;
      part(() => {
        poly([[45, 46], [55, 36 - br], [60, 39], [56, 44], [61, 47], [52, 50]], 0.35);
        seg(52, 44, 57, 40, 0.5, 0.5, "W");
      });
      part(() => {
        ell(37, 43, 17 + pop, 12, [0.2, 0.95]);
        ell(30, 47, 11, 7, [0.75, 1.2], true);
      });
      part(() => {
        ell(27, 31 + br, 13 + pop, 12 + pop, [0.3, 1]);
        ell(26, 35 + br, 8, 5.5, [0.85, 1.25]);
        for (const [x, y] of [[33, 23], [37, 29], [30, 21], [44, 38], [48, 43], [40, 35]]) dot(x, y + br, "K");
      });
      const blink = f > 36 && f < 40;
      for (const x of [19, 30]) {
        if (blink) rect(x - 1, 31 + br, 5, 1, "K");
        else {
          ell(x + 1, 30 + br, 2.7, 3, "K");
          dot(x + 0.3, 29 + br, "W"); dot(x + 2, 31.5 + br, "W", 1);
        }
      }
      ell(26, 34 + br, 2.5, 1.8, "K");
      line([[23, 37 + br], [25, 38 + br], [26, 36 + br], [27, 38 + br], [29, 37 + br]], 0.4, 0.4, "K");
      for (const x of [16, 34]) for (let j = 0; j < 3; j++) dot(x + j * 1.2, 35.5 + br + (j % 2), "K", 1);
      for (const s of [-1, 1]) {
        seg(26 + s * 6, 36 + br, 26 + s * 14, 34 + br, 0.3, 0.3, "K");
        seg(26 + s * 6, 38 + br, 26 + s * 14, 39 + br, 0.3, 0.3, "K");
      }
      const flip = f % 16 < 8 ? 0 : -3;
      part(() => {
        seg(21, 45, 14, 51 + flip * 0.6, 3.3, 2.1, 0.45);
        seg(39, 49, 45, 53, 3.3, 1.9, 0.3);
      });
    }
    const tr = f >= 20 && f < 30 ? f - 20 : f >= 44 ? f - 44 : f < 4 ? f + 4 : -1;
    if (tr >= 0) {
      for (let n = 0; n < 10; n++) {
        const a = n * TAU / 10 + tr * 0.2;
        const rr = 12 + tr * 1.8;
        spark(32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr * 0.85, n % 2 ? 1 : 2);
      }
    }
    part(() => {
      poly([[52, 14], [54, 9], [56, 14], [61, 16], [56, 18], [54, 23], [52, 18], [47, 16]], f % 24 < 12 ? "W" : 0.8);
      ell(54, 16, 1.2, 1.2, f % 24 < 12 ? 0.5 : "W");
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
return selkie_mono;
},
function(){
const jack_frost_mono = (() => {
  const S = 74, DX = 3, DY = 3;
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
    const p = f < 32 ? Math.min(1, f / 28) : f < 40 ? 1 : 1 - (f - 40) / 8;
    part(() => {
      rect(35, 4, 29, 56, 0.55);
      rect(35, 4, 29, 1, "W");
      rect(62, 4, 2, 56, 0.25);
      for (let y = 10; y < 56; y += 9) line([[36, y], [36.6, y + 4], [36, y + 7]], 0.3, 0.3, "K");
    });
    part(() => {
      rect(38, 7, 23, 50, 0.04);
      rect(38, 7, 23, 24, 0.12);
      poly([[53, 7], [59, 7], [38, 40], [38, 31]], 0.25, true);
      dot(56, 14, "W"); dot(46, 11, "W", 1); dot(58, 44, "W", 1);
    });
    const ox = 40, oy = 34;
    for (let n = 0; n < 7; n++) {
      const a = -1.35 + n * 0.45;
      const len = [21, 24, 20, 20, 22, 24, 21][n] * p;
      const ex = ox + Math.cos(a) * len, ey = oy + Math.sin(a) * len;
      if (len < 1) continue;
      seg(ox, oy, ex, ey, 0.55, 0.35, "W", true);
      for (let d = 5; d < len; d += 5) {
        const bx = ox + Math.cos(a) * d, by = oy + Math.sin(a) * d;
        const bl = Math.min(5, (len - d) * 0.7);
        for (const s of [-0.8, 0.8]) seg(bx, by, bx + Math.cos(a + s) * bl, by + Math.sin(a + s) * bl, 0.3, 0.3, "W", true);
      }
      if (p > 0.6) dot(ex, ey, "W");
    }
    part(() => {
      rect(48, 7, 2, 50, 0.7);
      rect(33, 57, 32, 5, 0.6);
      rect(33, 57, 32, 1, "W");
      rect(33, 61, 32, 1, 0.2);
    });
    part(() => {
      for (const x of [42, 47, 55, 60]) poly([[x - 2.2, 7], [x + 2.2, 7], [x, 12 + (x % 4)]], "W");
      ell(50, 57, 14, 1.9, "W");
    });
    if (p > 0.3) for (let n = 0; n < 4; n++) {
      const q = (f + n * 6) % 24;
      if (q < 8) spark([48, 56, 52, 58][n], [20, 30, 48, 17][n], q > 2 && q < 6 ? 2 : 1);
    }
    const bob = Math.round(Math.sin(ph * 2) * 2);
    xf(0, 0, 0, 0, bob);
    part(() => {
      seg(16, 49, 10, 56, 2.5, 1.9, 0.6);
      poly([[7, 54], [13, 56], [10, 60], [3, 60]], 0.3);
      seg(22, 49, 24, 57, 2.5, 1.9, 0.75);
      poly([[21, 55], [27, 55], [32, 60], [23, 61]], 0.45);
    });
    part(() => {
      poly([[14, 36], [25, 36], [31, 50], [27, 48], [25, 53], [21, 49], [18, 54], [14, 49], [9, 52], [10, 46]], 0.72);
      poly([[14, 36], [19, 36], [14, 49], [9, 52], [10, 46]], "W");
      poly([[25, 36], [31, 50], [25, 45]], 0.45);
      seg(19, 43, 18, 52, 0.3, 0.3, "K");
      seg(22, 43, 25, 51, 0.3, 0.3, "K");
      poly([[13, 36], [19, 42], [26, 36]], "W");
      dot(19, 44, "K"); dot(19, 47, "K");
    });
    part(() => {
      seg(15, 39, 7, 44, 2.1, 1.7, 0.7);
      ell(6, 45, 2.5, 2.5, [0.75, 1.25]);
    });
    const hair = [[-10, -1, -18, 3], [-9, -6, -15, -12], [-5, -9, -8, -19], [0, -10, 1, -21], [5, -9, 10, -18], [9, -5, 16, -9]];
    part(() => {
      hair.forEach(([ax, ay, bx, by], n) => {
        poly([[20 + ax - 3, 27 + ay + 2], [20 + bx, 27 + by], [20 + ax + 3, 27 + ay - 1], [20, 27]], n % 2 ? "W" : 0.78);
        seg(20 + ax * 0.7, 27 + ay * 0.7, 20 + bx * 0.85, 27 + by * 0.85, 0.3, 0.3, "K");
      });
      ell(20, 25, 10.5, 9, [0.4, 1.1]);
    });
    part(() => {
      poly([[10, 24], [5, 21], [11, 30]], 0.85);
      ell(20.5, 28, 9, 8.5, [0.85, 1.3]);
    });
    part(() => poly([[11, 24], [13, 18], [21, 17], [29, 20], [30, 25], [26, 22], [23, 25], [21, 21], [16, 25], [14, 22]], 0.8));
    const wink = f > 34 && f < 40;
    for (const x of [18, 25]) {
      if (wink && x === 25) rect(x - 1, 29, 4, 1, "K");
      else { rect(x, 27, 2, 4, "K"); dot(x, 27.3, "W", 1); }
    }
    for (const x of [14, 27]) { dot(x, 32.5, "K", 1); dot(x + 1.2, 32.5, "K", 1); }
    line([[20, 33], [22, 35], [25, 33]], 0.4, 0.4, "K");
    part(() => {
      seg(24, 39, 32, 37 - bob, 2.3, 1.8, 0.7);
      ell(33, 36.5 - bob, 2.6, 2.4, [0.8, 1.25]);
      seg(34, 35.5 - bob, ox - 0.5, oy - bob, 1.1, 0.8, "W");
    });
    xf();
    if (p > 0.05) spark(ox + 1, oy, f % 8 < 4 ? 3 : 2);
    for (let n = 0; n < 5; n++) {
      const q = (t * 2 + n / 5) % 1;
      const x = [5, 31, 9, 33, 4][n] + Math.sin(q * TAU + n) * 2, y = [8, 6, 17, 48, 29][n] + q * 9;
      spark(x, y, 1);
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
return jack_frost_mono;
},
function(){
const garden_snow_scoop_mono = (() => {
  const S = 76, DX = 6, DY = 3;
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
    let dx = 0, ang = 0, load = 0;
    if (k < 18) { const q = k / 18; dx = -5 + q * 10; load = q; }
    else if (k < 24) { const q = (k - 18) / 6; dx = 5; ang = -0.42 * q; load = 1; }
    else if (k < 34) { dx = 5; ang = -0.42; }
    else { const q = (k - 34) / 14; dx = 5 - 10 * q; ang = -0.42 * (1 - Math.min(1, q * 1.6)); }
    function snow(x, y, rx, ry) {
      ell(x, y, rx, ry, [0.65, 1.3]);
    }
    part(() => {
      poly([[3, 59], [12, 57], [30, 59], [44, 57], [56, 55], [64, 59], [64, 64], [3, 64]], 0.86);
      line([[3, 59], [12, 57], [30, 59], [44, 57], [56, 55], [63, 59]], 0.8, 0.8, "W");
      for (let x = 8; x < 62; x += 7) seg(x, 62, x + 3, 62, 0.35, 0.35, "K");
    });
    if (k < 20 || k > 40) part(() => {
      const s = k < 20 ? 1 - load * 0.7 : Math.min(1, (k - 40) / 8);
      snow(55, 56, 3 + s * 6, 2 + s * 5);
      snow(60, 57, 2 + s * 3, 1.5 + s * 3);
    });
    xf(ang, 40, 55, dx, 0);
    part(() => {
      line([[24, 49], [10, 25]], 1.8, 1.8, 0.2);
      line([[23.5, 48.5], [9.5, 25]], 0.5, 0.5, "W");
    });
    part(() => {
      poly([[25, 37], [43, 35], [50, 52], [29, 55]], 0.3);
      poly([[28, 40], [42, 38], [47, 50], [31, 52]], 0.08);
      line([[25, 37], [43, 35], [50, 52]], 0.5, 0.5, "W");
    });
    if (load > 0.05) part(() => {
      snow(39, 47 - load * 4, 6 + load * 6, 3 + load * 7);
      snow(33, 49 - load * 3, 4 + load * 3, 2 + load * 4);
      snow(45, 49 - load * 2, 3 + load * 3, 2 + load * 4);
      for (const [x, y] of [[37, 45], [43, 47], [34, 49]]) dot(x, y - load * 4, "K", 1);
    });
    part(() => {
      poly([[20, 46], [29, 52], [50, 51], [49, 57], [28, 59], [20, 52]], 0.55);
      poly([[29, 52], [50, 51], [49, 57], [28, 59]], cyl(0.2, 0.85, 28, 50));
      poly([[20, 46], [29, 52], [28, 59], [20, 52]], 0.2);
      line([[29, 52], [50, 51]], 0.8, 0.8, "W");
      seg(30, 55, 46, 54, 0.4, 0.4, "K");
      rect(30, 58, 19, 1, "W");
    });
    part(() => {
      line([[29, 47], [17, 22]], 1.8, 1.8, 0.35);
      line([[28.4, 46.6], [16.4, 22]], 0.5, 0.5, "W");
    });
    part(() => {
      line(arc(12.5, 21, 7, 6, 0, TAU, 28), 2.1, 2.1, 0.25);
      line(arc(12.2, 20.6, 7, 6, 3.1, 4.9, 12), 0.6, 0.6, "W");
      line([[7, 19], [17, 16]], 1.7, 1.7, "K");
      for (const x of [9, 11.5, 14]) dot(x, 19 - (x - 7) * 0.3, "W", 1);
    });
    xf();
    if (k >= 22 && k < 46) {
      const a = k - 22;
      const burst = Math.max(0, a - 9);
      for (let n = 0; n < 7; n++) {
        const vx = 0.8 + (n % 3) * 0.3, vy = 3.6 - (n % 4) * 0.45;
        let x = 42 + n * 1.6 + vx * Math.min(a, 12) + burst * (n - 3) * 0.3;
        let y = 36 + (n % 3) * 3 - vy * a + 0.21 * a * a;
        y = Math.min(y, 56);
        x = Math.min(60, x);
        const r = Math.max(0, (n < 3 ? 5 : 3.4) - burst * 0.28);
        if (r > 1) part(() => snow(x, y, r, r * 0.9));
        if (a > 8) { mote(x - 3 - burst * 0.3, y - 3, 1); mote(x + 2, y - 4 - (n % 3), 0); }
      }
    }
    for (let n = 0; n < 6; n++) {
      const q = (t * 2 + n / 6) % 1;
      mote([7, 24, 36, 50, 60, 45][n] + Math.sin(q * TAU) * 2, 5 + q * 30 + (n % 3) * 5, 1);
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
return garden_snow_scoop_mono;
},
function(){
const potato_masher_mono = (() => {
  const S = 70, DX = 0, DY = 1;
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
    const press = k < 8 ? (k / 8) * (k / 8) : k < 15 ? 1 : 1 - (k - 15) / 9;
    const dy = Math.round(press * 8);
    const potato = [0.55, 1.2];
    part(() => ell(34, 52, 29, 11, [0.05, 0.6]));
    part(() => {
      ell(34, 48, 29, 8, [0.45, 0.95]);
      ell(34, 48.5, 26, 6.4, "W");
    });
    line(arc(34, 56, 24, 5, 0.3, 2.84, 24), 0.7, 0.7, "W");
    function spud(x, y, rx, ry) {
      ell(x, y, rx, ry, potato);
      for (const [u, v] of [[-0.4, 0.1], [0.3, -0.3], [0.45, 0.35], [-0.1, 0.5]]) dot(x + u * rx, y + v * ry, "K", 1);
    }
    part(() => spud(16, 47, 7, 5));
    part(() => spud(52, 47, 7, 5));
    part(() => spud(34, 50 + press, 17 + press * 4, 5 - press * 1.2));
    if (press < 0.6) {
      part(() => spud(27, 46 + dy * 0.6, 7, 6));
      part(() => spud(40, 46 + dy * 0.6, 7.5, 6.5));
    }
    const hy = 37 + dy;
    part(() => {
      line([[29, hy - 3], [32, 25 + dy], [34, 21 + dy]], 1.6, 1.6, 0.7);
      line([[39, hy - 3], [36, 25 + dy], [34, 21 + dy]], 1.6, 1.6, 0.35);
      seg(28.5, hy - 3, 31.5, 25 + dy, 0.4, 0.4, "W");
    });
    part(() => {
      const w = [[15, hy - 4], [19, hy + 4], [25, hy - 4], [31, hy + 4], [37, hy - 4], [43, hy + 4], [49, hy - 4], [53, hy + 3]];
      line(w, 1.9, 1.9, 0.6);
      line(w.map(q => [q[0] - 0.5, q[1] - 0.7]), 0.5, 0.5, "W");
      line([[15, hy - 4], [53, hy - 4]], 1.4, 1.4, 0.85);
      line([[29, hy - 4], [39, hy - 4]], 2.1, 2.1, 0.35);
    });
    if (press > 0.45) {
      const s = (press - 0.45) / 0.55;
      [[19, -2], [25, 2], [31, -2], [37, 2], [43, -2], [49, 2]].forEach(([x, o]) => {
        part(() => ell(x, hy + o - (o < 0 ? s * 1.5 : -s), 1.2 + s * 1.8, 1 + s * 2.2, [0.65, 1.25]));
      });
    }
    part(() => {
      rect(30, 20 + dy, 9, 4, cyl(0.2, 1.15, 30, 39));
      poly([[30, 6 + dy], [39, 6 + dy], [38, 20 + dy], [31, 20 + dy]], cyl(0.1, 0.9, 30, 39));
      ell(34.5, 7 + dy, 6, 4, [0.15, 1.05]);
      rect(31, 16 + dy, 8, 2, "K");
      seg(33, 9 + dy, 33.5, 15 + dy, 0.4, 0.4, "W");
      seg(36, 9 + dy, 36, 15 + dy, 0.3, 0.3, "K");
    });
    if (k >= 8 && k < 14) {
      const a = k - 8;
      for (const s of [-1, 1]) {
        speed(34 + s * (21 + a * 1.2), 38 - a, 34 + s * (25 + a * 1.2), 34 - a);
        spark(34 + s * (20 + a), 43 - a * 2, 1);
      }
    }
    for (let n = 0; n < 3; n++) {
      const q = (t * 2 + n / 3) % 1;
      const x = [9, 58, 52][n] + Math.sin(q * 7) * 2, y = 40 - q * 22;
      if (q < 0.85) {
        const p = [0, 1, 2, 3, 4].map(j => [x + Math.sin(j * 1.6 + ph * 2), y - j]);
        for (let j = 0; j < 4; j++) speed(p[j][0], p[j][1], p[j + 1][0], p[j + 1][1]);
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
return potato_masher_mono;
},
function(){
const netting_needle_mono = (() => {
  // 漁網を繕う網針
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 2, OX = 1, OY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const node = (i, j) => [7 + i * 10 + (j % 2) * 5, 30 + j * 8];
    const torn = [], mesh = [];
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 6; i++) {
        const a = node(i, j);
        for (const d of [-5, 5]) {
          const b = [a[0] + d, a[1] + 8];
          if (b[0] < 6 || b[0] > 62 || a[0] > 62) continue;
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          (Math.abs(mx - 33) < 11 && Math.abs(my - 46) < 9 ? torn : mesh).push([a, b]);
        }
      }
    }
    const done = Math.floor(((f + 12) % N) / N * (torn.length + 2));
    for (const [a, b] of mesh) seg(a[0], a[1], b[0], b[1], 0.8, 0.8, 1, { l: 1 });
    torn.forEach(([a, b], n) => { if (n < done) seg(a[0], a[1], b[0], b[1], 1, 1, 0.5, { l: 1 }); });
    const rope = (x, y) => ((((x * 2 + y * 2) | 0) % 6) < 2 ? 0.25 : 0.85);
    seg(6, 30, 62, 30, 1.9, 1.9, rope);
    seg(6, 62, 62, 62, 1.6, 1.6, rope);
    for (let j = 1; j < 4; j++) for (let i = 0; i < 6; i++) {
      const a = node(i, j);
      if (a[0] <= 62 && !(Math.abs(a[0] - 33) < 8 && Math.abs(a[1] - 46) < 6)) ell(a[0], a[1], 1.6, 1.6, [0.3, 1], { l: 1 });
    }
    torn.forEach(([a, b], n) => { if (n < done) ell(b[0], b[1], 1.7, 1.7, 0.1, { l: 1 }); });
    const cur = torn[Math.min(done, torn.length - 1)];
    const dip = Math.round(2.5 * Math.sin(ph * 6));
    const tx = Math.round((cur[0][0] + cur[1][0]) / 2) + 1 - dip;
    const ty = Math.round((cur[0][1] + cur[1][1]) / 2) - 2 + dip;
    const ux = 0.68, uy = -0.73;
    const at = (l, w) => [tx + ux * l - uy * w, ty + uy * l + ux * w];
    halo([at(29, 0), cur[0]], 2);
    group(() => {
      poly([at(0, 0), at(8, -5.5), at(30, -5.5), at(35, -3.5), at(28, 0), at(35, 3.5), at(30, 5.5), at(8, 5.5)], (x, y) => {
        const w = -(x - tx) * uy + (y - ty) * ux;
        return w < -3.5 ? 1 : w > 3 ? 0.35 : Math.abs(((w + 10) % 2.4) - 1.2) < 0.35 ? 0.5 : 0.9;
      });
      poly([at(5, 0), at(10, -2.4), at(16, 0), at(10, 2.4)], 0, { l: 0 });
      seg(...at(6, 0), ...at(14, 0), 0.7, 0.7, 0.85);
      for (let l = 17; l <= 26; l += 3) seg(...at(l, -5), ...at(l + 2, 5), 1.6, 1.6, [0, 0.75], { l: 1 });
    });
    if (done >= torn.length) { spark(22, 40, 2.5); spark(45, 52, 3.5); }
    const s = at(10, -5);
    spark(s[0] - 1, s[1] - 3, f % 24 < 8 ? 3 : 1.8);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return netting_needle_mono;
},
function(){
const surveyor_mono = (() => {
  // 測量士
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 2, OX = 5, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const bob = f % 24 < 12 ? 0 : 1;
    rect(56, 8, 6, 55, (x, y) => (Math.floor((y - 8) / 7) % 2 ? (x < 59 ? 1 : 0.75) : (x < 59 ? 0.15 : 0)));
    for (let y = 11; y < 62; y += 4) line(56, y, 58, y, Math.floor((y - 8) / 7) % 2 ? B : W);
    spark(61, 10 + (f % 24) * 2, f % 8 < 4 ? 3.5 : 2.2);
    group(() => {
      seg(41, 34, 33, 61, 1.6, 1.4, [0.2, 0.9]);
      seg(42, 34, 50, 61, 1.6, 1.4, [0.2, 0.9]);
      seg(41, 34, 42, 59, 1.4, 1.2, [0, 0.5], { l: 1 });
      rect(36, 32, 11, 4, 0.35, { l: 1 });
      line(37, 32, 45, 32, W);
    });
    group(() => {
      seg(17, 46, 14, 58, 3.6, 3, [0, 0.55]);
      seg(23, 46, 26, 58, 3.6, 3, [0, 0.55], { l: 1 });
      ell(14, 60, 5, 3, [0, 0.4], { l: 1 });
      ell(28, 60, 5, 3, [0, 0.4], { l: 1 });
    });
    group(() => {
      poly([[14, 30 + bob], [26, 29 + bob], [29, 48], [13, 48]], [0.35, 0.75]);
      for (const y of [37 + bob, 43]) { rect(13, y, 17, 2, 1, { clip: true }); line(13, y - 0.8, 29, y - 0.8, B, 1); line(13, y + 1.6, 29, y + 1.6, B, 1); }
      rect(20, 30 + bob, 2, 17, 0, { clip: true });
    });
    group(() => {
      ell(22, 21 + bob, 9, 9, [0.8, 1.15]);
      ell(14, 24 + bob, 2.5, 4.5, [0, 0.4], { l: 1 });
      eye(26.5, 19 + bob, f % 48 > 30 && f % 48 < 34);
      line(27, 26 + bob, 29.5, 26 + bob, B);
      ell(24, 24.5 + bob, 2, 1.2, 0.6, { l: 0 });
      ell(21, 14 + bob, 11, 7, [0.55, 1.2], { l: 1 });
      rect(9, 17 + bob, 26, 2, 0.7, { l: 1 });
      line(21, 8 + bob, 21, 15 + bob, B, 1);
    });
    group(() => {
      rect(36, 18, 11, 14, (x, y) => (x < 39.5 ? 0.95 : x > 43.5 ? 0.3 : 0.65));
      rect(31, 20, 5, 5, 0.2, { l: 1 });
      line(31, 21, 35, 21, W);
      rect(47, 19, 5, 8, 0.1, { l: 1 });
      ell(51, 23, 2.4, 4.4, [0.1, 1], { l: 1 });
      ell(41.5, 28, 2.6, 2.6, [0, 1], { l: 1 });
      rect(38, 16, 7, 2, 0.3, { l: 1 });
      line(37.5, 20, 45, 20, B, 1);
    });
    group(() => {
      seg(23, 34 + bob, 30, 39, 2.8, 2.4, [0.3, 0.7]);
      seg(30, 39, 37, 29, 2.3, 2, [0.3, 0.7]);
      ell(37, 29, 2.6, 2.6, [0.75, 1.1], { l: 1 });
    });
    const wave = Math.round(3 * Math.sin(ph * 4));
    group(() => {
      seg(16, 33 + bob, 8, 35, 3, 2.5, [0.35, 0.8]);
      seg(8, 35, 7 + wave * 0.5, 24, 2.5, 2.2, [0.35, 0.8]);
      ell(7 + wave, 20, 3.4, 3.8, [0.8, 1.15], { l: 1 });
      ell(10 + wave, 20, 1.4, 1.4, 0.9, { l: 1 });
    });
    if (f % 12 < 6) { halo([[11, 12], [13, 14]]); halo([[4, 13], [2, 15]]); }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return surveyor_mono;
},
function(){
const ventriloquist_mono = (() => {
  // 腹話術師と相棒人形
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 6, OX = 1, OY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const look = f >= 16 && f < 32 ? 1 : 0;
    const talking = !(f >= 22 && f < 28);
    const jaw = talking ? [0, 2, 3, 1][Math.floor(f / 2) % 4] : 0;
    const tilt = Math.round(1.5 * Math.sin(ph * 2));
    const wood = [0.2, 0.75];
    rect(12, 53, 24, 3, wood);
    seg(14, 56, 11, 62, 1.4, 1.4, wood);
    seg(34, 56, 37, 62, 1.4, 1.4, wood);
    group(() => {
      poly([[11, 30], [30, 30], [33, 53], [8, 53]], [0.05, 0.45]);
      poly([[16, 30], [26, 30], [21, 41]], 1, { l: 1 });
      path([[15, 31], [20, 43], [21, 50]], W, 1);
      dot(21, 46, W);
    });
    group(() => {
      poly([[15, 29], [21, 31.5], [15, 35]], 0.15);
      poly([[27, 29], [21, 31.5], [27, 35]], 0);
      ell(21, 32, 2, 2, [0.1, 0.8], { l: 1 });
    });
    group(() => {
      seg(16, 51, 40, 51, 4.5, 4, [0.05, 0.5]);
      seg(40, 51, 42, 60, 3.6, 3, [0.05, 0.4], { l: 1 });
      ell(44, 61, 5, 2.5, [0, 0.35], { l: 1 });
    });
    group(() => {
      ell(21, 18, 11, 11, [0.75, 1.15]);
      ell(10, 20, 2.4, 3.2, 0.9, { l: 1 });
      ell(20, 11, 12, 6.5, [0, 0.55], { l: 1 });
      ell(12, 15, 4, 6, [0, 0.45], { l: 0 });
      poly([[20, 8], [34, 13], [22, 14]], [0, 0.5], { l: 0 });
      path([[14, 9], [20, 7], [27, 10]], W, 1);
      const shut = !look && (f % 48 === 8 || f % 48 === 9);
      if (look) { eye(22, 17, false); eye(29, 17, false); } else { eye(19, 17, shut); eye(26, 17, shut); }
      ell(17, 23, 2, 1.2, 0.55, { l: 0 });
      ell(29, 23, 2, 1.2, 0.55, { l: 0 });
      path([[21, 24], [23, 25.3], [26, 24]], B);
    });
    group(() => {
      poly([[39, 40], [52, 40], [55, 50], [36, 50]], (x, y) => (((x + y) % 5 + 5) % 5 < 1.5 ? 0.15 : 0.7));
      seg(40, 48, 36, 54, 2.5, 2.2, wood, { l: 1 });
      seg(50, 48, 52, 56, 2.5, 2.2, wood, { l: 1 });
      ell(36, 56, 3.5, 2.5, [0, 0.4], { l: 1 });
      ell(53, 58, 3.5, 2.5, [0, 0.4], { l: 1 });
      rect(45, 41, 2, 8, 1, { l: 1 });
      seg(52, 42, 58, 47, 2.2, 1.8, 0.6, { l: 1 });
      ell(59, 49, 2.3, 2.3, [0.6, 1], { l: 1 });
    });
    const hx = 46 + tilt, hy = 27;
    group(() => {
      ell(hx, hy - 4, 11.5, 9, [0.15, 0.65]);
      ell(hx, hy + 1, 9.5, 9, [0.75, 1.15], { l: 1 });
      ell(hx - 5, hy - 7, 6, 4, [0.2, 0.7], { l: 1 });
      ell(hx + 5, hy - 6, 5, 3.5, [0.1, 0.55], { l: 1 });
      const off = look ? -1 : 0;
      for (const ex of [hx - 4, hx + 4]) {
        ell(ex, hy - 1, 3, 3.2, 1, { l: 1 });
        ell(ex - 0.2 + off, hy - 0.5, 1.4, 1.8, 0, { l: 0 });
        dot(ex - 0.7 + off, hy - 1.5, W);
      }
      ell(hx - 6.5, hy + 3, 2, 1.5, 0.5, { l: 0 });
      ell(hx + 6.5, hy + 3, 2, 1.5, 0.5, { l: 0 });
      line(hx, hy + 1, hx, hy + 3.5, B);
    });
    if (jaw) rect(hx - 3, hy + 5, 7, jaw + 1, 0, { l: 0 });
    group(() => {
      rect(hx - 4, hy + 5.5 + jaw, 9, 4, 0.9);
      rect(hx - 3, hy + 9.5 + jaw, 7, 1, 0.7);
      line(hx - 4, hy + 5.5 + jaw, hx + 4, hy + 5.5 + jaw, B);
    }, 1);
    line(hx - 5, hy + 5, hx - 5, hy + 10, B);
    line(hx + 5, hy + 5, hx + 5, hy + 10, B);
    group(() => {
      seg(28, 34, 34, 45, 3.2, 2.8, [0.1, 0.55]);
      seg(34, 45, 40, 44, 2.6, 2.4, [0.1, 0.55]);
      ell(41, 44, 3, 3, [0.75, 1.1], { l: 1 });
    });
    if (talking && f % 8 < 5) {
      halo([[58, 31], [60, 29]]); halo([[60, 33], [62, 33]]); halo([[58, 36], [60, 38]]);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return ventriloquist_mono;
},
function(){
const samba_dancer_mono = (() => {
  // 祝祭のサンバダンサー
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 6, OX = 3, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const hip = Math.round(3 * Math.sin(ph * 3));
    const hop = Math.abs(Math.cos(ph * 3)) > 0.7 ? 1 : 0;
    const top = 26 + hop;
    const tones = [0.15, 0.95, 0.45, 0.75, 0.25, 0.75, 0.45, 0.95, 0.15];
    for (let i = 0; i < 9; i++) {
      const a = (-180 + 22.5 * i) * Math.PI / 180 + 0.09 * Math.sin(ph * 3 + i * 0.8);
      const len = i === 0 || i === 8 ? 24 : 20;
      const bx = 34 + Math.cos(a) * 9, by = top + Math.sin(a) * 8;
      const ex = 34 + Math.cos(a) * len, ey = top + Math.sin(a) * len;
      const t = (tones[i] + Math.floor(f / 4 + i) % 3 * 0.1);
      seg(bx, by, ex, ey, 2.2, 3.8, t);
      line(bx, by, ex, ey, t < 0.5 ? W : B);
      for (let k = 0.35; k < 0.9; k += 0.2) {
        const px = bx + (ex - bx) * k, py = by + (ey - by) * k;
        line(px, py, px + Math.cos(a + 0.8) * 3, py + Math.sin(a + 0.8) * 3, t < 0.5 ? W : B, 1);
        line(px, py, px + Math.cos(a - 0.8) * 3, py + Math.sin(a - 0.8) * 3, t < 0.5 ? W : B, 1);
      }
      ell(ex, ey, 1.5, 1.5, 1, { l: 1 });
    }
    const lift = hip > 1 ? 4 : 0, lift2 = hip < -1 ? 4 : 0;
    const skin = [0.45, 1.05];
    group(() => {
      seg(31 + hip, 47, 28, 54 - lift, 3.2, 2.4, skin);
      seg(28, 54 - lift, 27 - lift / 2, 60 - lift, 2.4, 1.8, skin);
      ell(26 - lift / 2, 61 - lift, 3.5, 2, [0, 0.7], { l: 1 });
    });
    group(() => {
      seg(37 + hip, 47, 40, 54 - lift2, 3.2, 2.4, skin);
      seg(40, 54 - lift2, 41 + lift2 / 2, 60 - lift2, 2.4, 1.8, skin);
      ell(42 + lift2 / 2, 61 - lift2, 3.5, 2, [0, 0.7], { l: 1 });
    });
    group(() => {
      poly([[28, 33 + hop], [41, 33 + hop], [37 + hip, 44], [31 + hip, 44]], [0.7, 1.1]);
      ell(31, 36 + hop, 4, 3.2, [0, 0.7], { l: 1 });
      ell(38, 36 + hop, 4, 3.2, [0, 0.7], { l: 1 });
      dot(30, 35 + hop, W); dot(37, 35 + hop, W);
      dot(34 + hip, 41, B);
    });
    group(() => {
      poly([[29 + hip, 43], [40 + hip, 43], [42 + hip, 48], [27 + hip, 48]], (x, y) => (((x * 2 + y * 2) | 0) % 5 < 2 ? 0.2 : 0.95));
      for (let i = 0; i < 7; i++) {
        const x = 28 + i * 2 + hip, sway = Math.round(Math.sin(ph * 3 - 1 + i * 0.4) * 2);
        seg(x, 48, x + sway + (i - 3) * 0.6, 52 + (i % 2) * 2, 0.8, 0.8, i % 2 ? 0.2 : 1, { l: 1 });
      }
      ell(34 + hip, 45, 2.2, 2.2, [0, 1], { l: 1 });
    });
    const arm = Math.round(3 * Math.sin(ph * 3 + 1));
    group(() => {
      seg(29, 34 + hop, 19, 38 + arm * 0.5, 2.4, 2, skin);
      seg(19, 38 + arm * 0.5, 12, 31 + arm, 2, 1.7, skin);
      ell(12, 30 + arm, 2.3, 2.3, 0.9, { l: 1 });
      rect(14, 32 + arm, 2, 3, 0.15, { l: 1 });
    });
    group(() => {
      seg(40, 34 + hop, 50, 38 - arm * 0.5, 2.4, 2, skin);
      seg(50, 38 - arm * 0.5, 57, 31 - arm, 2, 1.7, skin);
      ell(57, 30 - arm, 2.3, 2.3, 0.9, { l: 1 });
      rect(53, 32 - arm, 2, 3, 0.15, { l: 1 });
    });
    group(() => {
      ell(34.5, 25 + hop, 9.2, 9.2, [0, 0.4]);
      ell(34.5, 26.5 + hop, 7, 7.2, [0.8, 1.15], { l: 1 });
      ell(34.5, 19.5 + hop, 8, 3.5, [0, 0.45], { l: 0 });
      eye(30, 24 + hop, f % 24 > 19);
      eye(37, 24 + hop, f % 24 > 19);
      ell(29.5, 29 + hop, 1.6, 1.1, 0.5, { l: 0 });
      ell(39.5, 29 + hop, 1.6, 1.1, 0.5, { l: 0 });
      ell(34.8, 30 + hop, 2.2, 1.4, 0, { l: 0 });
      line(34, 29.6 + hop, 35.5, 29.6 + hop, W, 1);
      rect(28, 18 + hop, 14, 2, 1, { l: 1 });
      ell(34.5, 17 + hop, 3, 3, [0, 1], { l: 1 });
      dot(33.5, 16 + hop, W, 3);
      ell(26, 30 + hop, 1.3, 1.3, 1, { l: 1 });
      ell(43, 30 + hop, 1.3, 1.3, 1, { l: 1 });
    });
    for (let i = 0; i < 12; i++) {
      const x = 4 + (i * 23) % 60, y = 6 + ((i * 17 + f * (i % 2 ? 1 : 2) * 56 / 48) % 56);
      const xx = x + Math.round(Math.sin(ph * 2 + i));
      halo([[xx, y], [xx + ((f + i) % 8 < 4 ? 1 : 0), y + 1]], i % 3 ? 2 : 3);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return samba_dancer_mono;
},
function(){
const voice_actor_mono = (() => {
  // 収録中の声優
  const S = 156, N = 48, TAU = Math.PI * 2;
  const M = 6, OX = 2, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = 1, W = 2; // 線の色
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TH = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = (BM[(((i / S) | 0) & 3) * 4 + ((i % S) & 3)] + 0.5) / 16;
  let g = new Uint8Array(S * S), LW = 2;
  const layer = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  const list = new Int32Array(S * S), tv = new Float32Array(S * S);
  const DISC = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const dx_ = x => (x + OX) * 2 + M, dy_ = y => (y + OY) * 2 + M;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // fn(x, y) が濃度(0=黒, 1=白)か null を返す
  function raster(x0, y0, x1, y1, fn, o) {
    const l = o && o.l !== undefined ? o.l : LW, clip = o && o.clip;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - M - 0.5) / 2 - OY;
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - M - 0.5) / 2 - OX, y);
        if (v === null) continue;
        mask[i] = 1; tv[n] = v; list[n++] = i;
      }
    }
    if (l && !clip) {
      const d = DISC[l];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let q = 0; q < d.length; q++) if (!mask[i + d[q]]) g[i + d[q]] = 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k];
      g[i] = tv[k] >= TH[i] ? 2 : 1;
      mask[i] = 0;
    }
  }
  // tone: 数値 / 関数 / [暗, 明]（左上からの光）
  function lit(tone, nx, ny, d, x, y) {
    if (typeof tone === "number") return tone;
    if (typeof tone === "function") return tone(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.5) / 1.3);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : lit(tone, nx, ny, d, x, y);
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const q = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const px = x - x0 - q * ax, py = y - y0 - q * ay, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : lit(tone, px / r, py / r, d, x, y);
    }, o);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, tone, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    raster(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(x, y);
      const v = 1 - 0.55 * (x - a) / (e - a || 1) - 0.45 * (y - b) / (f - b || 1);
      return tone[0] + (tone[1] - tone[0]) * clamp(v);
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h;
    raster(a, b, e, f, (px, py) => {
      if (px < a || px >= e || py < b || py >= f) return null;
      return typeof tone === "function" ? tone(px, py) : typeof tone === "number" ? tone : tone[0] + (tone[1] - tone[0]) * clamp(1 - (px - a) / w);
    }, o);
  }
  // 画面座標に w×w の点を打つ
  function stamp(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) g[(y + j) * S + x + i] = c;
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const a = dx_(x0) + 0.5, b = dy_(y0) + 0.5, e = dx_(x1) + 0.5, f = dy_(y1) + 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))));
    for (let i = 0; i <= n; i++) stamp(a + (e - a) * i / n, b + (f - b) * i / n, c, w || 2);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふちの白線（湯気・光・動きの線）
  function halo(p, w) {
    path(p, B, (w || 2) + 2);
    path(p, W, w || 2);
  }
  function dot(x, y, c, w) { stamp(dx_(x) + 0.5, dy_(y) + 0.5, c, w || 2); }
  function spark(x, y, r) {
    halo([[x - r, y], [x + r, y]]);
    halo([[x, y - r], [x, y + r]]);
    line(x - r + 0.5, y, x + r - 0.5, y, W);
    dot(x, y, W, 4);
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * N / 2 + seed) % N) / N;
      const top = y - q * rise, len = q < 0.6 ? 7 : q < 0.85 ? 5 : 2.5;
      const p = [];
      for (let i = 0; i <= len; i += 1) p.push([x + 1.6 * Math.sin((top - i) * 0.6 + seed), top - i]);
      if (p.length > 1) halo(p, 2);
    }
  }
  function eye(x, y, shut) {
    if (shut) { line(x - 0.8, y + 1.2, x + 1.8, y + 1.2, B); return; }
    ell(x + 0.5, y + 1, 1.5, 1.9, 0, { l: 0 });
    dot(x, y + 0.2, W, 2);
  }
  // 複数の部品を一つのかたまりとして輪郭を付ける
  function group(fn, l) {
    const base = g, lw = LW, d = DISC[l || 2];
    g = layer; g.fill(0); LW = 0;
    fn();
    g = base; LW = lw;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let q = 0; q < d.length; q++) if (!layer[i + d[q]]) g[i + d[q]] = 1;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) out[i] = 0;
      else out[i] = c === 2 && g[i - 1] && g[i + 1] && g[i - S] && g[i + S] ? PAPER : INK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const mouth = [1, 3, 4, 2, 1, 2, 4, 3][Math.floor(f / 3) % 8];
    const bob = Math.round(Math.sin(ph * 2));
    const lit_ = f % 16 < 11;
    group(() => {
      rect(5, 7, 10, 7, 0.25);
      ell(10, 9, 4.2, 4.2, lit_ ? [0.7, 1.3] : [0, 0.35], { l: 1 });
      rect(5, 11, 10, 3, 0.4, { l: 1 });
    });
    if (lit_) {
      halo([[10, 3], [10, 1.5]]); halo([[3, 8], [1, 7]]); halo([[5, 4], [3.5, 2.5]]); halo([[15, 4], [16.5, 2.5]]); halo([[17, 8], [19, 7]]);
      dot(9, 8, W, 3);
    }
    seg(62, 5, 50, 12, 1.2, 1.2, [0.4, 1]);
    seg(50, 12, 53, 22, 1.2, 1.2, [0.4, 1]);
    ell(50, 12, 2.2, 2.2, [0.2, 0.9], { l: 1 });
    group(() => {
      poly([[14, 41 + bob], [36, 41 + bob], [43, 62], [8, 62]], [0.25, 0.7]);
      ell(25, 41 + bob, 6, 2.5, 0.15, { l: 1 });
    });
    group(() => {
      ell(25, 27 + bob, 13, 13, [0.75, 1.15]);
      ell(23, 19 + bob, 14, 8, [0, 0.55], { l: 1 });
      ell(13, 27 + bob, 5, 10, [0, 0.4], { l: 0 });
      poly([[25, 14 + bob], [40, 23 + bob], [28, 22 + bob]], [0, 0.45], { l: 1 });
      path([[14, 18 + bob], [19, 14 + bob], [27, 13 + bob]], W, 1);
      eye(27, 25 + bob, mouth === 4);
      eye(34, 25 + bob, mouth === 4);
      line(26, 23 + bob, 29, 22 + bob - (mouth > 2 ? 1 : 0), B);
      line(33, 22 + bob - (mouth > 2 ? 1 : 0), 36, 23 + bob, B);
      ell(28, 32 + bob, 2.4, 1.4, 0.55, { l: 0 });
      ell(32.5, 34 + bob, 2.6, 0.6 + mouth * 0.7, 0, { l: 0 });
      if (mouth > 2) line(31.5, 35.5 + bob, 33.5, 35.5 + bob, W);
    });
    group(() => {
      for (let a = 180; a <= 330; a += 6) {
        const r = a * Math.PI / 180;
        ell(23 + Math.cos(r) * 14.5, 27 + bob + Math.sin(r) * 15, 2.2, 2.2, 0.15, { l: 0 });
      }
      ell(14, 29 + bob, 6, 8, [0, 0.55], { l: 1 });
      ell(14, 29 + bob, 3, 4.7, [0.4, 1.1], { l: 1 });
    });
    group(() => {
      rect(50, 22, 7, 14, 0.35);
      ell(53.5, 25, 4, 5, [0.3, 1.1], { l: 1 });
      for (let y = 22.5; y < 28; y += 2) line(50.5, y, 56.5, y, B, 1);
      line(51, 29, 56, 29, W);
    });
    group(() => {
      ell(45, 31, 7.6, 7.6, (x, y) => (x + y < 76 ? 1 : 0.6));
      ell(45, 31, 5.6, 5.6, (x, y) => ((((x * 2) | 0) % 3 === 0) || (((y * 2) | 0) % 3 === 0) ? 0 : 0.6), { l: 1 });
      seg(48, 37, 56, 40, 1, 1, 0.7, { l: 1 });
      seg(56, 40, 56, 34, 1, 1, 0.7, { l: 1 });
    });
    const tip = Math.round(Math.sin(ph * 2 + 1));
    group(() => {
      poly([[16, 46 + tip], [38, 44 + tip], [40, 61], [18, 62]], [0.85, 1.1]);
      for (let y = 50; y < 60; y += 3) line(21, y + tip, 35 - (y % 2) * 4, y - 1 + tip, B);
      rect(21, 47 + tip, 7, 1.5, 0.25, { l: 0 });
    });
    group(() => {
      seg(11, 49, 14, 56, 3.2, 2.8, [0.25, 0.7]);
      ell(17, 55 + tip, 3.2, 3.2, [0.7, 1.1], { l: 1 });
    });
    group(() => {
      seg(42, 52, 41, 58, 3.2, 2.8, [0.25, 0.7]);
      ell(39, 53 + tip, 3.2, 3.2, [0.7, 1.1], { l: 1 });
    });
    const w = Math.floor(f / 4) % 3;
    for (let k = 0; k <= w; k++) {
      const x = 48 + k * 5;
      halo([[x, 45 - k], [x + 1.5, 46.5], [x + 1.5, 48], [x, 49.5 + k]]);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return voice_actor_mono;
}
]);
