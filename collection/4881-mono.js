window.pixelBatch("4881-mono",[
function(){
const toy_cash_register_mono = (() => {
  const S = 156, D = 68, OX = 0, OY = -2, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function scene() {
    const open = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.8, 0.5, 0.2][f % 32] || (f >= 32 ? (f - 32 < 8 ? 0 : (f - 40) / 8) : 0);
    const o = R((f < 16 ? open : f < 40 ? 0 : (f - 39) / 9) * 8);
    const press = f >= 34 && f < 40;
    part(() => {
      rect(32, 7, 24, 14, (x, y) => (y < 8.6 ? W : x > 52 ? 0.3 : 0.6));
      rect(35, 10, 18, 8, B);
      rect(36, 11, 16, 6, 0.82);
      for (let k = 0; k < 3; k++) {
        const x = 39 + k * 4;
        if (o > 0) { rect(x, 12, 3, 4, B); rect(x + 1, 13, 1, 2, W); }
        else rect(x, 14, 3, 1, B);
      }
    });
    part(() => { rect(39, 20, 10, 5, 0.3); rect(39, 20, 3, 5, 0.7); });
    part(() => {
      poly([[14, 23], [55, 23], [61, 45], [8, 45]], (x, y) => (y < 25 ? W : x + (y - 23) * 0.3 > 56 ? 0.32 : y > 42 ? 0.45 : 0.68));
      poly([[16, 27], [52, 27], [56, 40], [12, 40]], 0.42);
      line(17, 26, 51, 26, B);
    });
    const tones = [0.12, 0.92, 0.5, 0.25];
    for (let row = 0; row < 2; row++) {
      for (let k = 0; k < 4; k++) {
        const x = 19 + k * 9 - row * 2 + (row ? k : 0), y = 30 + row * 7;
        const down = press && row === 1 && k === 2 ? 1 : 0;
        const t = tones[(k + row) % 4];
        part(() => ell(x, y + 1.4, 3.6, 2.6, B), 1);
        part(() => ell(x, y + down - 0.5, 3.6, 2.6, (u, v, nx, ny) => (nx + ny < -0.6 ? W : t)), 1);
        ell(x - 1.4, y - 1.4 + down, 0.8, 0.5, W);
      }
    }
    part(() => { rect(13, 20, 3, 4, 0.5); ell(14, 17, 4, 4, [0.35, 1]); });
    if (o > 0) {
      rect(10, 45, 49, o, B);
      part(() => {
        poly([[10, 45], [59, 45], [61, 45 + o], [8, 45 + o]], 0.3);
        for (let k = 0; k < 6; k++) {
          const x = 14 + k * 8;
          rect(x - 1, 46, 1, o - 1, B);
          if (o > 3) { ell(x + 3, 45 + o - 3, 3, 2.4, W); ell(x + 3, 45 + o - 3, 1.8, 1.3, k % 3 === 2 ? 0.45 : 0.72); }
        }
      });
    }
    part(() => {
      rect(8, 45 + o, 53, 11, (x, y) => (y < 45.6 + o ? W : y > 53 + o || x > 55 ? 0.3 : 0.55));
      rect(12, 48 + o, 45, 5, (x, y) => (y < 48.6 + o ? B : 0.78));
      rect(29, 49 + o, 11, 3, B);
      rect(30, 49.5 + o, 9, 1, W);
    });
    ell(12.4, 15.8, 1.4, 1.4, W);
    if (f < 14 && o > 3) {
      spark(22, 45 + o - 4, f % 6 < 3 ? 3 : 2);
      if (f > 3) spark(46, 45 + o - 4, f % 6 < 3 ? 2 : 3);
    }
    if (f < 12) {
      const k = f % 4 < 2 ? 0 : 1;
      stroke(7 - k, 12 - k, 9, 14);
      stroke(14, 9 - k, 14, 11);
      stroke(21 + k, 12 - k, 19, 14);
    }
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_cash_register_mono;
},
function(){
const pedal_car_mono = (() => {
  const S = 156, D = 70, OX = 0, OY = -3, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function scene() {
    const bob = f % 12 < 6 ? 0 : 1;
    const spin = ph * 2;
    const crank = [34 + cos(ph * 4) * 3, 49 + sin(ph * 4) * 3];
    part(() => seg(34, 49, crank[0], crank[1], 1, 0.6));
    part(() => { rect(crank[0] - 2, crank[1] - 1, 6, 3, 0.25); rect(crank[0] - 2, crank[1] - 1, 6, 1, 0.85); });
    part(() => seg(27, 26 + bob, 24, 17 + bob, 3, x => (x < 24 ? 0.7 : 0.35)));
    part(() => seg(40, 33 + bob, 36, 23 + bob, 1.2, 0.55));
    part(() => {
      ell(35, 21 + bob, 3.5, 7, 0.2);
      ell(35, 21 + bob, 1.6, 4.8, W);
      line(35, 17 + bob, 35, 25 + bob, B, 0.8);
    });
    part(() => {
      poly([[5, 45], [5, 33], [9, 28], [20, 26], [24, 33], [36, 33], [40, 27], [52, 28], [60, 32], [63, 39], [62, 45], [55, 47], [12, 47]].map(q => [q[0], q[1] + bob]), (x, y) => {
        const yy = y - bob;
        return yy < 30 ? 0.85 : yy < 34 ? 0.6 : yy > 43 ? 0.12 : 0.38;
      });
      line(9, 30 + bob, 19, 28.4 + bob, W, 1.2);
      line(42, 29 + bob, 52, 30 + bob, W, 1.2);
      line(24, 34.4 + bob, 36, 34.4 + bob, B);
      rect(5, 39.5 + bob, 58, 2, (x, y) => (y < 40.6 + bob ? W : 0.8));
      line(8, 42 + bob, 61, 42 + bob, B);
      for (let k = 0; k < 3; k++) line(48 + k * 3, 33 + bob, 48 + k * 3, 37.5 + bob, B, 1.1);
    });
    part(() => ell(61, 36 + bob, 2.5, 3, [0.6, 1]));
    part(() => ell(29, 36 + bob, 4.5, 3.6, W));
    part(() => ell(29, 36 + bob, 1.8, 1.6, B), 1);
    for (const wx of [17, 50]) {
      part(() => ell(wx, 50, 10, 10, [0.0, 0.3]));
      part(() => ell(wx, 50, 7.2, 7.2, W));
      part(() => ell(wx, 50, 5, 5, [0.15, 0.6]), 1);
      for (let k = 0; k < 4; k++) {
        const a = spin + k * TAU / 4;
        line(wx, 50, wx + cos(a) * 4.6, 50 + sin(a) * 4.6, W, 1.2);
      }
      part(() => ell(wx, 50, 1.8, 1.8, W), 1);
    }
    for (let k = 0; k < 3; k++) {
      const u = (f + k * 8) % 24;
      if (u < 14) dot(8 - u * 0.25, 55 - k * 3 - u * 0.2, u < 7 ? 2 : 1);
    }
    if (f % 24 < 8) spark(13, 31 + bob, f % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedal_car_mono;
},
function(){
const gas_station_bldg_mono = (() => {
  const S = 156, D = 71, OX = 1, OY = 1, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function scene() {
    part(() => rect(4, 56, 60, 6, (x, y) => (y < 58 ? 0.8 : y < 60 ? 0.5 : 0.25)));
    for (let x = 8; x < 36; x += 8) rect(x, 58, 4, 1.2, W);
    part(() => {
      rect(40, 32, 21, 24, (x, y) => (y < 35 ? 0.65 : x > 57 ? 0.82 : W));
      rect(43, 37, 9, 9, B);
      rect(44, 38, 7, 7, (x, y) => (x + y < 87 ? 0.8 : 0.45));
      rect(47, 38, 1, 7, B);
      rect(53, 40, 6, 16, 0.3);
      rect(54, 42, 4, 6, 0.85);
      px(54, 50, W);
      rect(40, 52, 13, 4, (x, y) => (mod(x, 4) < 0.6 || mod(y, 2) < 0.6 ? B : 0.45));
    });
    part(() => { rect(39, 29, 23, 4, 0.3); rect(39, 29, 23, 1, 0.8); });
    part(() => rect(9, 20, 4, 36, x => (x < 11 ? 0.9 : 0.5)));
    part(() => rect(36, 20, 4, 36, x => (x < 38 ? 0.9 : 0.5)));
    part(() => {
      rect(4, 7, 60, 14, (x, y) => (y < 9 ? 0.6 : y < 13 ? 0.3 : y < 17 ? W : 0.3));
      rect(61, 7, 3, 14, (x, y) => (y < 13 ? 0.1 : y < 17 ? 0.6 : 0.1));
      line(4, 16.6, 61, 16.6, B);
      line(4, 12.6, 61, 12.6, B);
    });
    ell(34, 14, 6.8, 6.8, B);
    ell(34, 14, 5.6, 5.6, W);
    poly([[34, 9], [38, 16], [36, 18], [32, 18], [30, 16]], B);
    poly([[34, 12.5], [36, 16], [34, 17.6], [32, 16]], W);
    const lit = floor(f / 6) % 8;
    [8, 16, 24, 46, 54].forEach((x, k) => {
      const on = lit > k;
      part(() => { ell(x + 1, 22.4, 2.4, 1.9, on ? W : 0.2); if (!on) px(x, 22, W); });
      if (on) { dot(x + 1, 25.5, 1); if (lit === k + 1) spark(x + 1, 22, 2.5); }
    });
    part(() => {
      rect(17, 36, 14, 20, (x, y) => (x < 19 ? 0.75 : x > 28 ? 0.15 : 0.4));
      rect(19, 39, 10, 7, B);
      rect(20, 40, 8, 5, 0.82);
      rect(21, 41, 2, 3, B);
      rect(24, 41, 2, 3, B);
      rect(19, 49, 10, 2, W);
    });
    part(() => { rect(16, 33, 16, 4, W); line(16, 36, 31, 36, B); });
    part(() => { rect(15, 54, 18, 3, 0.3); rect(15, 54, 18, 1, 0.85); });
    const d = R(5 - 5 * cos(f / 48 * TAU));
    const ny = 30 + d;
    line(31, 21, 33, ny, B, 0.9);
    line(32.2, 21, 34.2, ny, W, 1);
    line(33.4, 21, 35.4, ny, B, 0.9);
    part(() => {
      rect(32, ny, 5, 6, 0.55);
      rect(32, ny, 2, 6, W);
      rect(30, ny + 4, 3, 3, 0.85);
      rect(34, ny + 6, 2, 3, B);
    });
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gas_station_bldg_mono;
},
function(){
const gentian_rindo_mono = (() => {
  const S = 156, D = 69, OX = 0, OY = 0, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function leaf(x0, y0, x1, y1, w) {
    part(() => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
      const nx = -dy / l * w, ny = dx / l * w;
      poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx, my]], 0.62);
      poly([[x0, y0], [mx, my], [x1, y1], [mx - nx, my - ny]], 0.3);
      line(x0, y0, x0 + dx * 0.8, y0 + dy * 0.8, W, 0.8);
    });
  }
  function flower(x, y, hw, h, open) {
    const tw = 2.5 + (hw - 2.5) * open, top = y - h;
    part(() => {
      const t = cyl(x - hw, hw * 2, 0.02, 0.7);
      poly([[x - 2, y], [x - hw * 0.75, y - h * 0.45], [x - tw, top], [x + tw, top], [x + hw * 0.75, y - h * 0.45], [x + 3, y]], t);
      if (open > 0.15) {
        const lift = 2 + 3 * open;
        part(() => poly([[x - tw - 2 * open, top - lift + 2], [x - tw * 0.3, top], [x - tw, top + 2]], 0.6), 1);
        part(() => poly([[x + tw + 2 * open, top - lift + 2], [x + tw * 0.3, top], [x + tw + 1, top + 2]], 0.45), 1);
        part(() => poly([[x, top - lift - 1], [x - 3, top + 1], [x + 3, top + 1]], 0.85), 1);
        ell(x, top + 1, tw * 0.8, 2 * open + 0.3, B);
        ell(x - 1, top + 1, 0.5, 0.5, W);
        ell(x + 1, top, 0.5, 0.5, W);
      } else {
        part(() => {
          poly([[x, top - 5], [x - 3, top + 1], [x + 3, top + 1]], 0.55);
          line(x - 2, y - 3, x + 1, top - 3, W);
          line(x + 1, y - 3, x + 3, top, B);
        }, 1);
      }
      line(x - hw * 0.45, y - h * 0.3, x - tw * 0.55, y - h + 3, W);
      line(x, y - h * 0.55, x, y - h + 4, B);
      line(x + hw * 0.4, y - h * 0.3, x + tw * 0.5, y - h + 3, B);
    });
    part(() => {
      poly([[x - 4, y - 5], [x - 1, y + 1], [x, y - 3]], 0.75);
      poly([[x + 4, y - 5], [x + 1, y + 1], [x, y - 3]], 0.4);
      ell(x, y, 3, 2.2, [0.2, 0.85]);
    }, 1);
  }
  function scene() {
    const sw = sin(ph), sw2 = sin(ph + 1.2);
    seg(34, 61, 33 + sw, 40, 1.6, 0.25);
    seg(33 + sw, 40, 33 + sw, 22, 1.4, 0.3);
    part(() => { seg(33, 52, 18 + sw2, 35, 1.2, 0.3); seg(34, 47, 49 + sw, 33, 1.2, 0.3); }, 1);
    leaf(34, 59, 7, 50, 5);
    leaf(34, 58, 61, 49, 5);
    leaf(33, 49, 10, 40 + sw2, 4);
    leaf(34, 43, 57, 39 + sw, 4);
    leaf(33, 36, 22, 29, 3);
    leaf(34, 33, 47, 22, 3);
    const bloom = f < 8 ? 0 : f < 22 ? (f - 8) / 14 : f < 40 ? 1 : (47 - f) / 8;
    flower(18 + sw2, 36, 7, 14, 1);
    flower(49 + sw, 34, 6.5, 13, bloom);
    flower(33 + sw, 25, 8, 15, 1);
    const dy = f % 24;
    part(() => { ell(13, 41 + sw2 + (dy > 16 ? dy - 16 : 0), 1.7, 1.9, W); }, 2);
    if (dy < 10) spark(13, 40 + sw2, dy < 3 || dy > 6 ? 2 : 3);
    if (bloom === 1) spark(55 + sw, 24, f % 8 < 4 ? 3 : 2);
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gentian_rindo_mono;
},
function(){
const tern_bird_mono = (() => {
  const S = 156, D = 76, OX = 2, OY = 4, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function scene() {
    const u = f < 24 ? 0 : (f - 24) / 24;
    const dive = sin(u * Math.PI);
    const x = R(dive * 3), y = R(dive * 8 + sin(ph * 2) * 1.5);
    const flap = dive > 0.4 ? 0.5 : [1, 1, 0.8, 0.6, 0.4, -0.5, -0.7, -0.5, 0.4, 0.6, 0.8, 1][f % 12];
    const P = q => [q[0] + x, q[1] + y];
    const lift = v => (v > 0 ? v : v * 0.45);
    const w = lift(flap);
    part(() => poly([[33, 33], [37, 33 - 14 * w], [34, 33 - 25 * w], [44, 33 - 14 * w], [46, 34]].map(P), (a, b) => (abs(b - y - 33) > 17 ? 0.2 : 0.5)));
    part(() => {
      poly([[22, 36], [3, 29], [13, 38], [4, 49], [24, 43]].map(P), W);
      line(5 + x, 30 + y, 20 + x, 38 + y, 0.6);
      line(6 + x, 48 + y, 21 + x, 42 + y, 0.45);
    });
    part(() => {
      ell(31 + x, 39 + y, 14, 7.5, (a, b, nx, ny) => (ny > 0.45 ? 0.7 : ny > 0.15 ? 0.9 : W));
      ell(44 + x, 34 + y, 8.5, 8, (a, b, nx, ny) => (ny > 0.6 ? 0.8 : W));
      poly([[36, 33], [46, 29], [49, 41], [38, 45]].map(P), (a, b) => (b - y > 42 ? 0.75 : W));
    });
    part(() => {
      poly([[36, 32], [38, 27], [44, 25], [50, 27], [53, 31], [52, 33], [47, 31], [41, 33]].map(P), B);
      line(41 + x, 27.5 + y, 47 + x, 26.5 + y, 0.45);
    });
    part(() => ell(48 + x, 33.4 + y, 2, 2, B), 1);
    ell(47.4 + x, 32.6 + y, 0.7, 0.7, W);
    part(() => poly([[52, 32], [65, 38], [63, 41], [51, 37]].map(P), (a, b) => ((b - y) - (a - x) * 0.5 < 8 ? 0.55 : 0.15)));
    const wig = f % 8 < 4 ? 1 : -1;
    part(() => {
      ell(59 + x, 43 + y, 2.8, 6, [0.2, 1]);
      poly([[59, 48], [56 + wig, 55], [63 + wig, 53]].map(P), 0.45);
      ell(58.4 + x, 40.4 + y, 0.8, 0.8, B);
      line(60.5 + x, 42 + y, 60.5 + x, 46 + y, B, 0.7);
    });
    line(56 + x, 36 + y, 62 + x, 39 + y, B, 0.8);
    part(() => {
      line(30 + x, 46 + y, 29 + x, 49 + y, 0.4, 1.2);
      line(35 + x, 46 + y, 35 + x, 49 + y, 0.4, 1.2);
      rect(27 + x, 49 + y, 3, 1.3, 0.6);
      rect(33 + x, 49 + y, 3, 1.3, 0.6);
    }, 1);
    const tx = 10, ty = 36 - 31 * w;
    part(() => {
      poly([[41, 39], [33, 39 - 20 * w], [tx, ty], [20, 39 - 15 * w], [21, 39 - 7 * w], [26, 41]].map(P), (a, b) => {
        const d = Math.hypot(a - x - 36, b - y - 38);
        return d > 25 ? 0.15 : d > 18 ? 0.5 : d > 10 ? 0.8 : W;
      });
      line(40 + x, 37 + y, 32 + x, 39 - 19 * w + y, W, 1.2);
      line(32 + x, 39 - 19 * w + y, tx + 2 + x, ty + 1 + y, W, 1.2);
      line(30 + x, 39 + y, 21 + x, 39 - 12 * w + y, 0.3);
    });
    if (dive > 0.6) {
      stroke(3, 16 + y, 9, 18 + y);
      stroke(8, 9 + y, 14, 12 + y);
    }
    if (f % 16 < 6) {
      dot(62 + x, 58, 2);
      dot(58 + x, 60, 1);
    }
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tern_bird_mono;
},
function(){
const goulash_bowl_mono = (() => {
  const S = 156, D = 69, OX = 0, OY = 0, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function flame(x, k) {
    const s = sin(ph * 4 + k * 2) * 2, l = sin(ph * 3 + k) * 1.4;
    part(() => {
      poly([[x - 4, 59], [x - 6, 54], [x - 5.5 + l * 0.5, 49 - s * 0.5], [x - 2.5, 53], [x + l, 43 - s], [x + 2.5, 53], [x + 5.5 + l * 0.5, 49 + s * 0.5], [x + 6, 54], [x + 4, 59]], W);
      poly([[x - 2, 59], [x - 3, 55.5], [x + l * 0.6, 49.5 - s * 0.6], [x + 3, 55.5], [x + 2, 59]], 0.5);
      ell(x, 57, 1.2, 1.8, W);
    });
  }
  function chunk(x, y, t, k) {
    const b = sin(ph * 3 + k) * 0.8;
    part(() => {
      poly([[x - 4, y - 2 + b], [x, y - 4 + b], [x + 4, y - 2 + b], [x + 4, y + 1 + b], [x, y + 3 + b], [x - 4, y + 1 + b]], t);
      poly([[x - 4, y - 2 + b], [x, y - 4 + b], [x + 4, y - 2 + b], [x, y + b]], t > 0.5 ? W : 0.75);
      poly([[x, y + b], [x + 4, y - 2 + b], [x + 4, y + 1 + b], [x, y + 3 + b]], t - 0.25);
    });
  }
  function scene() {
    part(() => {
      seg(16, 59, 52, 53, 3, (x, y) => (y < 55 ? 0.7 : 0.35));
      seg(16, 53, 52, 59, 3, (x, y) => (y < 55 ? 0.55 : 0.2));
    });
    part(() => { ell(16, 59, 2, 2, W); ell(52, 59, 2, 2, W); }, 1);
    part(() => {
      for (let k = 0; k <= 40; k++) {
        const a = Math.PI + k / 40 * Math.PI;
        ell(34 + cos(a) * 24, 27 + sin(a) * 20, 1.2, 1.2, k > 26 ? 0.2 : 0.55);
      }
    });
    part(() => rect(28, 5, 12, 5, (x, y) => (y < 7 ? 0.75 : y > 8 ? 0.25 : 0.45)));
    part(() => {
      poly([[10, 27], [58, 27], [56, 41], [50, 47], [40, 50], [28, 50], [18, 47], [12, 41]], cyl(10, 48, 0.0, 0.5));
      line(16, 32, 17, 41, W, 1.2);
      line(18, 40, 21, 44, 0.8);
      line(14, 43, 54, 43, B);
      line(14, 44.3, 54, 44.3, 0.6);
    });
    part(() => { ell(11, 28, 3, 3, [0.2, 0.9]); ell(57, 28, 3, 3, [0.05, 0.6]); });
    part(() => {
      ell(34, 27, 24, 9, (x, y, nx, ny) => (nx + ny < -0.5 ? 0.85 : nx + ny > 0.7 ? 0.2 : 0.45));
      ell(34, 27, 21.5, 7.2, B);
      ell(34, 28, 21, 6.2, (x, y, nx, ny) => (ny < -0.5 ? 0.08 : mod(x * 5 + y * 7, 17) < 2.5 ? 0.6 : 0.28));
    });
    chunk(24, 26, 0.55, 0);
    chunk(43, 25, 0.82, 2);
    chunk(34, 30, 0.55, 4);
    chunk(48, 30, 0.5, 1);
    chunk(20, 30, 0.82, 5);
    [[31, 24], [32.5, 25.5], [38, 27], [28, 31], [41, 31]].forEach(q => ell(q[0], q[1], 0.6, 0.6, W));
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 10) % 16;
      const bx = [30, 39, 15, 52, 27][k], by = [28, 24, 28, 27, 31][k];
      if (t < 10) {
        const yy = by - (t > 5 ? 1 : 0), r = 1 + t * 0.18;
        part(() => { ell(bx, yy, r, r, W); ell(bx + 0.3, yy + 0.3, r * 0.45, r * 0.45, 0.5); }, 1);
      } else if (t < 13) {
        dot(bx - 3, by - 2, 1); dot(bx + 3, by - 2, 1); dot(bx, by - 4, 1);
      }
    }
    flame(20, 0);
    flame(48, 2);
    flame(34, 4);
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const x = 22 + k * 12 + sin(t * 8 + k) * 2.5, y = 21 - t * 10;
      const n = t > 0.6 ? 2 : 4;
      for (let j = 0; j < n; j++) stroke(x + sin(j + t * 6), y - j, x + sin(j + 1 + t * 6), y - j - 1);
    }
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return goulash_bowl_mono;
},
function(){
const sakan_plasterer_mono = (() => {
  const S = 156, D = 71, OX = 2, OY = 2, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function scene() {
    const a = -cos(ph * 2);
    const tx = 47 + R(sin(ph * 2) * 4), ty = 29 + R(a * 13);
    part(() => {
      rect(40, 5, 23, 57, (x, y) => (mod(x * 7 + y * 11, 19) < 3 ? 0.25 : mod(x * 3 + y * 5, 23) < 2 ? 0.8 : 0.5));
      poly([[40, 16], [50, 12], [57, 17], [63, 15], [63, 52], [55, 57], [46, 53], [40, 55]], (x, y) => (x > 59 ? 0.75 : mod(x * 3 + y * 1.7, 13) < 0.8 ? 0.8 : W));
      const sx = tx - 3;
      for (let y = 16; y < 52; y++) {
        if (abs(y - ty) < 10) { px(sx - 1.5, y, 0.6); px(sx + 3, y, 0.7); px(sx + 7, y - 3, 0.7); }
      }
    });
    part(() => { rect(38, 4, 3, 59, 0.3); rect(38, 4, 1, 59, 0.75); });
    part(() => {
      poly([[11, 46], [20, 46], [18, 58], [11, 58]], 0.32);
      poly([[21, 46], [30, 46], [33, 58], [26, 58]], 0.18);
      line(12.5, 48, 12.5, 56, 0.8);
    });
    part(() => { rect(8, 57, 11, 5, B); rect(9, 57.5, 9, 1, 0.6); });
    part(() => { rect(26, 57, 11, 5, B); rect(27, 57.5, 9, 1, 0.6); });
    part(() => {
      poly([[10, 31], [15, 28], [27, 28], [31, 33], [30, 48], [10, 48]], cyl(10, 22, 0.05, 0.65));
      line(16, 29, 22, 40, W, 1.2);
      line(26, 29, 21, 40, W, 1.2);
      rect(10, 42, 21, 3, B);
      rect(10, 42.6, 21, 0.8, 0.8);
    });
    part(() => ell(20, 20, 9.5, 9.5, (x, y, nx, ny) => (nx < -0.65 || ny > 0.75 ? 0.75 : W)));
    part(() => {
      poly([[9, 18], [10, 11], [16, 8], [25, 8], [30, 12], [31, 17], [20, 15]], (x, y) => (y < 10 ? 0.6 : 0.4));
      for (let k = 12; k < 30; k += 5) { ell(k, 11, 0.7, 0.7, W); ell(k + 1, 12.2, 0.7, 0.7, W); ell(k + 2, 11, 0.7, 0.7, W); }
      line(10, 16, 30, 15, W);
    });
    part(() => { poly([[10, 15], [3, 12], [6, 17], [3, 22], [11, 19]], 0.45); ell(6, 14, 0.7, 0.7, W); ell(6, 19, 0.7, 0.7, W); });
    rect(22, 19, 2, 3, B);
    rect(27.6, 19, 1.6, 3, B);
    ell(22.2, 19.4, 0.5, 0.5, W);
    line(21, 17, 24.5, 17, B, 0.9);
    line(26.5, 23, 28, 23, 0.4);
    rect(19.5, 23, 3.5, 2, 0.62);
    line(24, 26, 26.5, 26, B, 0.9);
    part(() => { seg(14, 33, 17, 42, 3.4, 0.55); seg(17, 42, 27, 41, 2.6, 0.9); });
    part(() => {
      rect(22, 37, 15, 4, 0.5);
      rect(22, 37, 15, 1, 0.82);
      ell(29, 36, 5.5, 3, [0.7, 1]);
    });
    part(() => rect(27, 41, 3, 6, 0.3));
    part(() => ell(28, 43, 2.8, 2.4, 0.9), 1);
    part(() => seg(27, 32, 34, (35 + ty) / 2 + 1, 3.4, 0.5, 2.8));
    part(() => seg(34, (35 + ty) / 2 + 1, tx - 7, ty + 3, 2.4, 0.88));
    part(() => seg(tx - 7, ty + 3, tx - 2, ty, 1.5, 0.3), 1);
    part(() => ell(tx - 6, ty + 3, 2.8, 2.8, [0.65, 1]));
    part(() => {
      poly([[tx - 2.4, ty - 8], [tx + 2.4, ty - 7], [tx + 2.4, ty + 7], [tx - 2.4, ty + 8]], x => (x < tx ? 0.7 : 0.3));
      line(tx - 1.2, ty - 6, tx - 1.2, ty + 5, W);
    });
    if (f % 12 < 6) spark(tx + 8, ty - 5, f % 12 < 3 ? 2 : 3);
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sakan_plasterer_mono;
},
function(){
const barometer_aneroid_mono = (() => {
  const S = 156, D = 74, OX = 3, OY = 4, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function scene() {
    const sunUp = R(sin(ph) * 4), rainUp = R(-sin(ph) * 4);
    const sx = 14, sy = 17 - sunUp;
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + ph / 8;
      part(() => seg(sx + cos(a) * 10, sy + sin(a) * 10, sx + cos(a) * 11.5, sy + sin(a) * 11.5, 1, W));
    }
    part(() => ell(sx, sy, 8, 8, [0.55, 1]));
    ell(sx - 3, sy - 1, 0.8, 0.9, B); ell(sx + 2, sy - 1, 0.8, 0.9, B);
    line(sx - 2.5, sy + 2.5, sx - 0.5, sy + 3.5, B); line(sx - 0.5, sy + 3.5, sx + 1.5, sy + 2.5, B);
    const cx = 52, cy = 16 - rainUp;
    part(() => {
      ell(cx - 6, cy + 2, 6, 5, [0.15, 0.7]);
      ell(cx + 6, cy + 2, 6, 5, [0.15, 0.7]);
      rect(cx - 8, cy + 2, 17, 5, 0.35);
      ell(cx, cy - 2, 8, 7, [0.3, 0.9]);
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      const x = cx - 1 + k * 4, y = cy + 9 + R(t * 0.6);
      stroke(x, y, x - 0.5, y + 1.5);
    }
    part(() => ell(34, 39, 24, 24, [0.15, 0.95]));
    part(() => ell(34, 39, 20, 20, (x, y, nx, ny) => (nx + ny > 0.4 ? 0.8 : nx + ny > -0.5 ? 0.45 : 0.2)), 1);
    part(() => ell(34, 39, 17.5, 17.5, (x, y, nx, ny) => (nx + ny > 0.9 ? 0.82 : W)), 1);
    for (let k = 0; k <= 18; k++) {
      const a = Math.PI * 0.75 + k / 18 * Math.PI * 1.5;
      const len = k % 3 === 0 ? 4 : 2;
      line(34 + cos(a) * 15.5, 39 + sin(a) * 15.5, 34 + cos(a) * (15.5 - len), 39 + sin(a) * (15.5 - len), B, k % 3 === 0 ? 1.2 : 0.8);
    }
    for (let k = 0; k <= 24; k++) {
      const a = Math.PI * 1.75 + k / 24 * Math.PI * 0.5;
      ell(34 + cos(a) * 16.2, 39 + sin(a) * 16.2, 0.7, 0.7, B);
    }
    part(() => ell(28, 47, 2.4, 2.4, [0.5, 1]), 1);
    part(() => { ell(39, 47, 2, 1.8, 0.55); ell(42, 48, 2, 1.5, 0.55); }, 1);
    const n1 = -Math.PI / 2 + sin(ph) * 0.7 + sin(ph * 6) * 0.08;
    const n2 = -Math.PI / 2 - 0.9 + sin(ph * 2) * 0.12;
    seg(34, 39, 34 + cos(n2) * 9, 39 + sin(n2) * 9, 0.6, 0.3);
    part(() => {
      seg(34, 39, 34 + cos(n1) * 13.5, 39 + sin(n1) * 13.5, 1.4, B, 0.4);
      seg(34, 39, 34 - cos(n1) * 5, 39 - sin(n1) * 5, 1.2, B);
    }, 1);
    part(() => { ell(34, 39, 3, 3, [0.3, 1]); ell(34, 39, 0.8, 0.8, B); });
    line(22, 33, 26, 27, W, 1);
    if (f % 24 < 8) spark(18, 28, f % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barometer_aneroid_mono;
},
function(){
const finger_splint_mono = (() => {
  const S = 156, D = 70, OX = 1, OY = 1, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function tape(y, len) {
    part(() => {
      const x0 = 13 + (y - 10) * 0.075;
      poly([[x0 - 1, y + 2], [x0 - 1 + len, y - 1], [x0 - 1 + len, y + 4], [x0 - 1, y + 7]], (a, b) => (a > x0 + 14 ? 0.75 : W));
      for (let k = 2; k < len - 1; k += 3) ell(x0 - 1 + k, y + 3 - k * 0.2, 0.5, 0.5, 0.3);
    });
  }
  function curl(x, y, h) {
    part(() => {
      seg(x, y, x + 1, y + h, 4.4, (a, b) => (a - x > 2 ? 0.65 : b < y - 1 ? W : 0.85));
      line(x - 2, y + 4, x + 3, y + 4, 0.3);
    });
  }
  function scene() {
    part(() => rect(17, 55, 32, 8, (x, y) => (y < 58 ? 0.55 : x > 40 ? 0.15 : 0.3)));
    part(() => {
      poly([[17, 36], [25, 33], [47, 36], [50, 45], [46, 56], [20, 56], [15, 46]], (x, y) => (x > 44 || y > 52 ? 0.65 : 0.85));
      line(20, 40, 20, 46, W);
    });
    curl(35, 36, 9);
    curl(42, 39, 8);
    curl(48, 43, 6);
    part(() => { seg(17, 50, 29, 45, 4.5, 0.88, 3.6); seg(29, 45, 36, 46, 3.6, 0.88, 3); });
    part(() => ell(36, 45.5, 2.2, 1.8, W), 1);
    line(21, 46, 27, 43, W);
    part(() => {
      seg(16, 10, 18, 41, 4.6, (a, b) => (a - b * 0.065 < 13 ? 0.75 : a - b * 0.065 > 17 ? 0.2 : 0.4));
      for (let k = 14; k < 40; k += 5) line(16, k, 20, k, B);
    });
    part(() => seg(13.5, 7, 16, 43, 2.2, (a, b) => (a - b * 0.065 < 13 ? W : a - b * 0.065 > 14.6 ? 0.4 : 0.75)));
    part(() => seg(27, 40, 24.5, 13, 6.4, (a, b) => (a - b * 0.08 < 20 ? W : a - b * 0.08 > 27 ? 0.65 : 0.86), 5.4));
    part(() => ell(24, 12.5, 2.6, 3.4, (x, y, nx, ny) => (ny > 0.4 ? 0.6 : W)), 1);
    line(21, 30, 27, 30, B, 0.8);
    line(22, 31.6, 25, 31.6, 0.3);
    const w = f < 8 ? 0 : f < 24 ? (f - 8) / 16 : 1;
    const len = f >= 42 ? 0 : R(w * 19);
    tape(18, 19);
    tape(33, 20);
    if (len > 1) tape(25, len);
    const rx = f >= 42 ? 48 + (48 - f) : f < 8 ? 48 : f < 24 ? 13 + len + 7 : f < 30 ? 39 + (f - 24) * 1.5 : 48;
    const ry = f >= 8 && f < 24 ? 25 : f >= 24 && f < 30 ? 25 - (f - 24) : 19;
    if (f < 8 || f >= 30) part(() => poly([[rx - 6, ry + 1], [rx - 2, ry + 5], [rx - 9, ry + 12], [rx - 12, ry + 9]], 0.85));
    part(() => ell(rx, ry, 7, 7, [0.75, 1]));
    part(() => ell(rx, ry, 3.4, 3.4, 0.45), 1);
    ell(rx, ry, 1.5, 1.5, B);
    const glow = f % 24;
    if (f >= 24) {
      const r = 9 + (glow % 12) * 0.7;
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * TAU + ph;
        if (glow % 12 < 9) dot(21 + cos(a) * r, 26 + sin(a) * r * 1.6, k % 2 ? 2 : 1);
      }
    }
    spark(38, 11, [1, 1, 2, 2, 3, 3, 4, 4, 3, 2, 2, 1][f % 12]);
    spark(8, 34, [3, 3, 2, 2, 1, 1, 1, 1, 2, 2, 3, 3][f % 12]);
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return finger_splint_mono;
},
function(){
const drill_curls_mono = (() => {
  const S = 156, D = 73, OX = 2, OY = 0, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function drill(x, d, hop, step) {
    for (let k = 4; k >= 0; k--) {
      const y = 25 + hop + k * step;
      const w = 9.5 - k * 1.25;
      const sway = R(sin(ph * 2 - k * 0.7) * k * 0.35);
      part(() => {
        ell(x + sway, y, w, 4.8 - k * 0.25, (a, b) => {
          const s = (b - y) - (a - x - sway) * 0.4 * d;
          const t = (a - x - sway + w) / (w * 2);
          if (s > 2) return 0.15;
          if (s > 0.6) return 0.45;
          if (s < -1.4 && t > 0.15 && t < 0.65) return W;
          return t > 0.75 ? 0.5 : s < -0.5 ? 0.92 : 0.75;
        });
      });
    }
    const sway = R(sin(ph * 2 - 3.5) * 1.6);
    const ty = 25 + hop + 4 * step + 3;
    part(() => poly([[x - 4 + sway, ty], [x + 4 + sway, ty], [x + sway + 3 * d, ty + 6], [x + sway, ty + 3]], 0.55));
  }
  function scene() {
    const st = sin(ph * 2);
    const step = 7.2 + st * 0.9;
    const hop = f % 24 < 12 ? 0 : 1;
    part(() => ell(34, 23 + hop, 18, 18, [0.25, 0.85]));
    part(() => rect(28, 39 + hop, 12, 9, 0.75));
    part(() => {
      poly([[23, 55], [26, 48], [34, 45], [42, 48], [45, 55]].map(q => [q[0], q[1] + hop]), 0.3);
      poly([[29, 47], [34, 53], [39, 47]].map(q => [q[0], q[1] + hop]), W);
    });
    part(() => ell(34, 29 + hop, 12.5, 13, (x, y, nx, ny) => (nx > 0.72 || ny > 0.82 ? 0.8 : W)));
    for (const ex of [28, 39]) {
      if (f % 48 >= 30 && f % 48 < 33) {
        line(ex - 1, 31 + hop, ex + 2, 31 + hop, B, 1.2);
      } else {
        ell(ex + 0.5, 30.5 + hop, 1.9, 3, B);
        rect(ex, 32 + hop, 2, 1.2, 0.6);
        rect(ex - 0.6, 28.6 + hop, 1.6, 1.8, W);
        line(ex - 1.4, 27.4 + hop, ex + 2.4, 27.2 + hop, B, 1.2);
      }
    }
    rect(23.5, 35 + hop, 3.5, 2, 0.65);
    rect(41.5, 35 + hop, 3.5, 2, 0.65);
    line(32, 37.4 + hop, 34, 38.6 + hop, B, 0.9);
    line(34, 38.6 + hop, 36, 37.4 + hop, B, 0.9);
    part(() => {
      poly([[18, 27], [19, 14], [26, 8], [34, 6], [43, 8], [49, 14], [50, 27], [46, 23], [43, 16], [40, 24], [36, 18], [33, 25], [29, 18], [25, 24], [22, 20]].map(q => [q[0], q[1] + hop]), (x, y) => (y < 11 ? 0.92 : x > 43 ? 0.45 : 0.72));
      line(24, 14 + hop, 29, 10 + hop, W, 1.3);
      line(30, 10 + hop, 36, 9 + hop, W, 1.3);
      line(34, 9 + hop, 33, 20 + hop, B);
      line(27, 13 + hop, 25, 20 + hop, B);
      line(41, 12 + hop, 44, 18 + hop, B);
    });
    drill(13, -1, hop, step);
    drill(55, 1, hop, step);
    for (const q of [[15, 19, -1], [53, 19, 1]]) {
      const x = q[0], y = q[1] + hop;
      part(() => {
        poly([[x, y], [x - 8, y - 6], [x - 9, y + 2], [x - 6, y + 5]], a => (a < x - 5 ? 0.55 : 0.28));
        poly([[x, y], [x + 8, y - 6], [x + 9, y + 2], [x + 6, y + 5]], a => (a > x + 5 ? 0.12 : 0.28));
        poly([[x - 1, y + 1], [x - 4, y + 9], [x, y + 7]], 0.15);
        poly([[x + 1, y + 1], [x + 4, y + 9], [x, y + 7]], 0.15);
        line(x - 7, y - 3, x - 3, y - 1, W);
        line(x + 7, y - 3, x + 3, y - 1, 0.8);
      });
      part(() => ell(x, y + 1, 2.8, 2.8, [0.25, 0.95]));
    }
    if (f % 24 < 8) spark(27, 11 + hop, f % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drill_curls_mono;
}
]);
