window.pixelBatch("4891-mono",[
function(){
const snowball_pile_mono = (() => {
  const S = 156, D = 72, OX = 2, OY = 2, N = 48, TAU = Math.PI * 2, K = S / D;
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

  function sack(x, y, w) {
    const bw = w - 2;
    part(() => {
      fill(x - 1 - bw - 0.5, y - 6.5, x - 1 + bw + 0.5, y + 6.5, (u, j0) => {
        const nx = (u - x + 1) / (bw + 0.5), ny = (j0 - y) / 6.4;
        if (nx * nx * nx * nx + ny * ny > 1) return null;
        const v = ny + nx * 0.3;
        return v < -0.55 ? 0.92 : v < 0.05 ? 0.68 : v < 0.55 ? 0.45 : 0.2;
      });
      poly([[x + bw - 2, y], [x + w + 1, y - 4], [x + w, y], [x + w + 1, y + 3]], 0.55);
      line(x + bw - 2.5, y - 2.5, x + bw - 2.5, y + 2.5, B, 1.3);
      line(x - bw + 3, y - 1, x - bw + 6, y + 2, B);
      for (let k = -bw + 5; k < bw - 5; k += 4) ell(x + k, y + 2, 0.5, 0.5, B);
    });
  }
  function ball(x, y, r) {
    part(() => {
      ell(x, y, r, r, (a, b, nx, ny) => (nx * 0.6 + ny > 0.75 ? 0.45 : nx * 0.6 + ny > 0.4 ? 0.8 : W));
      if (r > 4) { ell(x + 2, y + 1, 0.6, 0.6, 0.3); ell(x - 1, y + 3, 0.6, 0.6, 0.3); }
    });
  }
  function scene() {
    part(() => { rect(52, 6, 3, 44, 0.35); rect(52, 6, 1, 44, 0.85); });
    part(() => ell(53, 6, 2.5, 2.5, [0.45, 1]));
    const wave = x => sin(ph * 4 - x * 0.45) * (52 - x) * 0.14;
    part(() => {
      for (let x = 32; x < 52; x += 0.5) {
        const w = wave(x);
        const half = 8 * (x - 30) / 22;
        const slope = cos(ph * 4 - x * 0.45);
        rect(x, 17 - half + w, 0.8, half * 2, slope > 0.4 ? 0.55 : slope < -0.4 ? 0.05 : 0.25);
      }
    });
    const t = f < 8 ? -1 : (f - 8) / 40;
    ball(19, 41, 7);
    ball(31, 41, 7);
    ball(43, 41, 7);
    ball(25, 31, 7);
    ball(37, 31, 7);
    if (t < 0 || t > 0.75) {
      const r = t < 0 ? 7 : Math.min(7, (t - 0.75) * 34);
      if (r > 1.5) ball(31, 21, r);
    }
    sack(18, 49, 13);
    sack(44, 49, 13);
    sack(31, 57, 14);
    sack(10, 57, 7);
    sack(55, 57, 8);
    if (t >= 0 && t <= 0.35) {
      const u = t / 0.35;
      const x = 31 - u * 19, y = 21 - sin(u * Math.PI * 0.6) * 11;
      ball(x, y, 6);
      stroke(x + 8, y + 1, x + 12, y + 2);
      stroke(x + 7, y + 4, x + 10, y + 6);
    } else if (t > 0.35 && t < 0.62) {
      const u = (t - 0.35) / 0.27;
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + 0.3;
        const x = 13 + cos(a) * (2 + u * 8), y = 11 + sin(a) * (2 + u * 7) + u * u * 4;
        part(() => ell(x, y, 3 - u * 1.8, 3 - u * 1.8, W));
      }
      if (u < 0.3) part(() => ell(13, 11, 5, 5, W));
    }
    for (let k = 0; k < 6; k++) {
      const x = 5 + (k * 21) % 58, y = 4 + ((k * 17 + f) % 48);
      if (y < 24 && (x < 46 || x > 57)) dot(x, y, 2);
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
return snowball_pile_mono;
},
function(){
const auto_plant_waterer_mono = (() => {
  const S = 156, D = 70, OX = 1, OY = 2, N = 48, TAU = Math.PI * 2, K = S / D;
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

  function leaf(x0, y0, dx, droop, up) {
    const x1 = x0 + dx, y1 = y0 + droop;
    const mx = x0 + dx * 0.5, my = y0 + droop * 0.5 - up;
    part(() => {
      poly([[x0, y0], [mx - 1, my - 4], [x1, y1], [mx + 1, my + 4]], (x, y) => (y < my + (x - mx) * droop / (dx || 1) ? 0.68 : 0.32));
      line(x0, y0, mx, my, W, 0.8);
      line(mx, my, x1 - dx * 0.15, y1 - droop * 0.15, W, 0.8);
    });
  }
  function tube(c, r, dash) {
    for (let k = 0; k <= 60; k++) {
      const u = k / 60, v = 1 - u;
      const x = v * v * v * 18 + 3 * v * v * u * 18 + 3 * v * u * u * 45 + u * u * u * 45;
      const y = v * v * v * 18 + 3 * v * v * u * 2 + 3 * v * u * u * 2 + u * u * u * 22;
      if (!dash) ell(x, y, r, r, c);
      else if ((k + 60 - f % 12) % 12 < 4) ell(x, y, r, r, c);
    }
  }
  function scene() {
    const t = f % 16;
    const perk = f < 8 ? 0 : f < 28 ? (f - 8) / 20 : f < 40 ? 1 : (48 - f) / 8;
    const level = 36 + R(perk * 3);
    part(() => rect(5, 31, 24, 30, (x, y) => (x < 8 ? W : x > 26 ? 0.65 : 0.92)));
    rect(7, level, 20, 59 - level, (x, y) => (y < level + 0.8 ? W : x < 10 ? 0.65 : x > 23 ? 0.2 : 0.4));
    for (let k = 0; k < 3; k++) {
      const y = 56 - ((f + k * 16) % 48) * 0.35;
      if (y > level + 2) ell(11.5 + k * 5, y, 0.8, 0.8, W);
    }
    line(8.5, 34, 8.5, 52, W, 1.2);
    line(11, 34, 11, 40, W);
    part(() => { rect(4, 29, 26, 4, 0.4); rect(4, 29, 26, 1, 0.85); });
    part(() => {
      rect(8, 18, 19, 11, (x, y) => (y < 20 ? W : x > 23 ? 0.65 : 0.85));
      rect(8, 26, 19, 3, 0.45);
    });
    part(() => ell(14, 23, 3, 3, t < 8 ? W : 0.35));
    [[21, 22], [23.4, 22], [21, 24.4], [23.4, 24.4]].forEach(q => ell(q[0], q[1], 0.6, 0.6, B));
    if (t < 8) spark(14, 23, 2);
    part(() => tube(0.8, 1.6, false));
    tube(B, 0.6, true);
    part(() => { rect(43, 20, 5, 4, 0.3); rect(43, 20, 2, 4, 0.8); });
    const p = perk;
    seg(48, 46, 49, 31, 1.2, 0.3);
    leaf(48, 39, -15, 9 - p * 14, 3);
    leaf(49, 38, 13, 10 - p * 15, 3);
    leaf(48, 33, -12, 4 - p * 13, 3);
    leaf(49, 32, 13, 5 - p * 13, 3);
    leaf(49, 32, 4 - p * 3, -4 - p * 6, 2);
    part(() => poly([[37, 47], [61, 47], [57, 61], [41, 61]], cyl(37, 24, 0.1, 0.78)));
    part(() => rect(35, 44, 28, 5, cyl(35, 28, 0.25, 0.92)));
    rect(37, 44, 24, 1.8, B);
    rect(39, 44.4, 8, 0.8, 0.3);
    const dy = 25 + t * 1.3;
    if (t < 13) {
      part(() => { ell(45, dy + 1, 1.8, 2, W); poly([[43.4, dy + 0.4], [45, dy - 2.6], [46.6, dy + 0.4]], W); });
    } else {
      dot(42, 42, 1); dot(48, 42, 1); dot(45, 40, 1);
    }
    if (p > 0.9) { spark(58, 18, f % 8 < 4 ? 3 : 2); spark(34, 24, f % 8 < 4 ? 2 : 3); }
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
return auto_plant_waterer_mono;
},
function(){
const lactic_mini_bottle_mono = (() => {
  const S = 156, D = 70, OX = 0, OY = 2, N = 48, TAU = Math.PI * 2, K = S / D;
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
    const hw = y => (y < 27 ? 8 : y < 33 ? 8 + (y - 27) * 1.15 : y < 39 ? 15 : y < 51 ? 15 - sin((y - 39) / 12 * Math.PI) * 4 : y < 59 ? 15 : 13);
    const level = f < 10 ? 30 : f < 38 ? 30 + (f - 10) : f < 40 ? 58 : 58 - (f - 39) * 3.1;
    const lv = R(level);
    const down = f < 4 ? 0 : f < 8 ? (f - 4) / 4 : f < 40 ? 1 : f < 44 ? 1 - (f - 40) / 4 : 0;
    part(() => {
      fill(19, 25.5, 49, 61.5, (x, y) => {
        const w = hw(y) + 0.4;
        if (abs(x - 34) > w) return null;
        const t = (x - 34 + w) / (w * 2);
        if (y >= lv - 0.5 && y < lv + 0.8) return W;
        if (y > lv) return 0.12 + 0.6 * clamp(1 - abs(t - 0.32) / 0.68);
        return t > 0.85 ? 0.72 : t < 0.08 ? 0.8 : W;
      });
      for (let y = 29; y <= 57; y += 0.5) {
        const w = hw(y);
        px(34 - w + 3, y, W);
        px(34 + w - 2.5, y, y >= lv ? 0.2 : 0.6);
      }
      line(23, 58, 45, 58, B);
    });
    part(() => {
      rect(24, 20, 21, 7, cyl(24, 21, 0.25, 1));
      ell(34, 20, 10, 2.6, [0.6, 1]);
      for (let x = 26; x < 44; x += 3) line(x, 24, x, 26.5, B, 0.7);
      line(24, 23, 44, 23, B, 0.8);
    });
    const tipY = 17 + down * 37;
    const topX = 46, topY = 4 + down * 6;
    const sx = y => topX - (y - topY) * (12 / (tipY - topY + 6));
    const stripe = (x, y) => (mod(y + x * 0.5, 6) < 3 ? 0.15 : W);
    part(() => seg(topX, topY, sx(Math.min(tipY, 20)), Math.min(tipY, 20), 1.7, stripe));
    if (tipY > 22) {
      for (let y = 27; y <= tipY; y += 0.5) {
        const x = sx(20) - (y - 20) * 0.12;
        px(x - 1, y, B);
        px(x, y, y >= lv ? 0.9 : 0.6);
        px(x + 1, y, B);
      }
      part(() => ell(sx(20), 20, 3, 1.4, 0.3), 1);
      seg(topX, topY, sx(20), 19, 1.5, stripe);
    }
    if (f >= 7 && f < 12) {
      stroke(26, 14, 28.5, 16.5); stroke(41.5, 16.5, 44, 14); stroke(34, 11.5, 34, 14.5);
    }
    if (f >= 12 && f < 38) {
      for (let k = 0; k < 3; k++) {
        const t = (f + k * 4) % 12;
        const y = 50 - t * 1.6;
        if (y > lv + 2) { ell(29.5 + k * 5, y, 1.1, 1.1, W); }
      }
    }
    if (f % 24 < 10) spark(26, 34, f % 24 < 5 ? 2 : 3);
    spark(55, 30, [1, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 1][f % 12]);
    spark(13, 46, [3, 2, 2, 1, 1, 1, 1, 1, 2, 2, 3, 3][f % 12]);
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
return lactic_mini_bottle_mono;
},
function(){
const sand_art_bottle_mono = (() => {
  const S = 156, D = 68, OX = -2, OY = 0, N = 48, TAU = Math.PI * 2, K = S / D;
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
    const off = f * 24 / 48;
    const hw = y => (y < 19 ? 8 : y < 27 ? 8 + (y - 19) * 1.6 : y > 57 ? 21 - (y - 57) * 1.2 : 21);
    part(() => fill(12, 14.5, 56, 61.5, (x, y) => {
      const w = hw(y) + 0.3;
      if (abs(x - 34) > w) return null;
      return x < 34 - w + 3 ? W : x > 34 + w - 3 ? 0.7 : 0.92;
    }));
    const tones = [0.45, B, W, 0.72, 0.22, 0.88];
    fill(14, 29, 54, 58.5, (x, y) => {
      if (abs(x - 34) > hw(y) - 1.7) return null;
      const surface = 30 + abs(x - 34) * 0.18;
      if (y < surface) return null;
      const wv = sin(x * 0.27) * 2.6 + sin(x * 0.11 + 2) * 1.5;
      const d = mod(y - off + wv, 24);
      const k = floor(d / 4);
      if (d % 4 < 0.55) return k === 2 ? B : W;
      const grain = mod(x * 7 + floor(y - off + 48) * 5, 13) < 1;
      const t = tones[k];
      if (t === B) return grain ? W : 0.06;
      if (t === W) return grain ? 0.5 : W;
      return grain ? t - 0.3 : t;
    });
    for (let k = 0; k < 9; k++) {
      const y = 19 + ((k * 5 + f) % 12);
      const x = 34 + ((k * 3) % 3) - 1 + (k % 2) * 0.6;
      ell(x, y, 0.6, 0.8, B);
    }
    ell(31, 29 + (f % 4 < 2 ? 0 : 1), 0.7, 0.7, B);
    ell(37, 29 + (f % 4 < 2 ? 1 : 0), 0.7, 0.7, B);
    part(() => rect(23, 14, 23, 5, (x, y) => (y < 15 ? W : x < 27 ? 0.85 : x > 41 ? 0.45 : 0.68)));
    part(() => {
      poly([[26, 6], [43, 6], [41, 16], [28, 16]], (x, y) => (mod(x * 5 + y * 7, 11) < 1.6 ? 0.1 : x < 31 ? 0.78 : x > 38 ? 0.28 : 0.52));
      line(28, 7, 40, 7, 0.9);
    });
    line(17, 31, 17, 51, W, 1.5);
    line(18.6, 30, 18.6, 36, W, 1);
    line(50.5, 34, 50.5, 40, W, 1);
    part(() => { line(27, 20.3, 41, 20.3, 0.7, 1); line(27, 21.5, 41, 21.5, 0.25, 1); }, 1);
    part(() => { seg(40, 21, 46, 28, 0.8, 0.4); poly([[43, 27], [52, 29], [49, 39], [42, 34]], (x, y) => (x + y > 82 ? 0.45 : 0.82)); ell(46, 30, 0.9, 0.9, B); });
    if (f % 24 < 10) spark(21, 26, f % 24 < 5 ? 2 : 3);
    spark(55, 16, [1, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 1][f % 12]);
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
return sand_art_bottle_mono;
},
function(){
const field_hockey_stick_mono = (() => {
  const S = 156, D = 73, OX = -1, OY = 1, N = 48, TAU = Math.PI * 2, K = S / D;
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
    const ang = f < 14 ? -0.42 * (f / 14) : f < 18 ? -0.42 + (f - 14) / 4 * 0.54 : f < 30 ? 0.12 : f < 42 ? 0.12 * (1 - (f - 30) / 12) : 0;
    const a = -ang;
    const ox = 14, oy = 10;
    const rise = Math.max(0, a) * 14;
    const T = q => [ox + (q[0] - ox) * cos(a) - (q[1] - oy) * sin(a), oy - rise + (q[0] - ox) * sin(a) + (q[1] - oy) * cos(a)];
    const path = [[14, 10], [20, 18], [27, 29], [32, 39], [35, 47], [39, 52], [45, 53], [49, 49], [50, 44]].map(T);
    part(() => {
      for (let k = 0; k < path.length - 1; k++) {
        const p = path[k], q = path[k + 1];
        seg(p[0], p[1], q[0], q[1], k < 3 ? 2.6 : 3.6, k < 2 ? 0.25 : k < 3 ? 0.3 : 0.48, k < 2 ? 2.6 : 3.8);
      }
      for (let k = 3; k < path.length - 1; k++) line(path[k][0] - 1.2, path[k][1] - 1.2, path[k + 1][0] - 1.2, path[k + 1][1] - 1.2, W, 1);
      for (let k = 2; k < 5; k++) line(path[k][0] + 2, path[k][1], path[k + 1][0] + 2, path[k + 1][1], 0.12, 1.2);
      line(path[3][0] - 3, path[3][1] + 1.3, path[3][0] + 3, path[3][1] - 1.3, W, 1.3);
      line(path[4][0] - 3, path[4][1] + 1, path[4][0] + 3, path[4][1] - 1, B, 1.2);
      crop(0, 0, 72, 58);
    });
    for (let k = 0; k < 7; k++) {
      const p = T([14 + k * 1.7, 10 + k * 2.3]);
      line(p[0] - 2.2, p[1] + 1.2, p[0] + 2.2, p[1] - 1.2, 0.85, 1);
    }
    part(() => ell(path[0][0], path[0][1], 3, 3, [0.0, 0.5]));
    part(() => {
      poly([[5, 59], [12, 56], [58, 56], [63, 59], [60, 62], [8, 62]], (x, y) => (y < 58 ? 0.72 : y < 61 ? (mod(x * 2.3 + y, 4) < 1 ? 0.2 : 0.45) : 0.15));
      for (let x = 9; x < 60; x += 4) { line(x, 57, x, 54, 0.65); line(x + 1.4, 57, x + 2, 55, 0.35); }
    });
    let bx = 56, by = 50, br = true;
    if (f >= 17 && f < 30) {
      const u = (f - 17) / 13;
      bx = 56 + u * 3; by = 50 - sin(u * Math.PI * 0.62) * 40;
    } else if (f >= 30 && f < 36) {
      br = false;
    } else if (f >= 36 && f < 42) {
      bx = 56 + (41 - f) * 1.2;
    }
    if (br) {
      part(() => ell(bx, by, 5.2, 5.2, [0.5, 1.15]));
      [[1, 1], [-1, 3], [3, -1], [-0.5, 0]].forEach(q => ell(bx + q[0], by + q[1], 0.5, 0.5, 0.3));
    }
    if (f >= 17 && f < 20) spark(52, 50, 6);
    if (f >= 17 && f < 24) {
      stroke(bx - 3, by + 7, bx - 5, by + 12);
      stroke(bx + 1, by + 8, bx, by + 13);
    }
    if (f >= 17 && f < 31) {
      const u = (f - 17) / 14;
      [[-12, -14], [-5, -20], [3, -12], [7, -18], [-16, -6], [6, -5]].forEach((v, k) => {
        const x = 52 + v[0] * u, y = 55 + v[1] * u + u * u * 14;
        part(() => line(x, y, x + (k % 2 ? 2 : -2), y - 2, k % 2 ? 0.4 : 0.8, 1.2), 1);
      });
    }
    if (f < 14) spark(56, 40, [1, 2, 3, 2, 1, 1, 1][f % 7]);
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
return field_hockey_stick_mono;
},
function(){
const almiraj_mono = (() => {
  const S = 156, D = 76, OX = 3, OY = 8, N = 48, TAU = Math.PI * 2, K = S / D;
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

  function ear(bx, tx, ty, y, sq) {
    part(() => seg(bx, 26 + y + sq, tx, ty + y, 4.6, a => (a < (bx + tx) / 2 - 2 ? 0.95 : 0.75), 3));
    seg(bx + (tx - bx) * 0.2, 23 + y, tx - (tx - bx) * 0.12, ty + y + 3, 1.8, 0.35, 0.8);
  }
  function scene() {
    const t = f % 24;
    const up = [0, 0, 0, -1, 2, 4, 6, 7, 7, 6, 4, 2, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const y = -up;
    const sq = up < 0 ? 1 : 0;
    const air = up > 2;
    part(() => ell(34, 60, 18 - Math.max(0, up), 2.2, 0.25));
    part(() => ell(54, 46 + y, 7, 7, [0.6, 1.1]));
    ear(24, 12 - (air ? 1 : 0), 10 + sq * 2, y, sq);
    ear(44, 56 + (air ? 1 : 0), 10 + sq * 2 + (f % 48 >= 40 && f % 48 < 44 ? 3 : 0), y, sq);
    part(() => ell(36, 47 + y + sq, 18, 12 - sq, [0.35, 0.92]));
    part(() => ell(50, 51 + y, 8, 7.5, [0.4, 0.95]));
    part(() => ell(53, 57 + y + (air ? -1 : 0), 6, 2.8, [0.6, 1]));
    part(() => ell(31, 47 + y, 9, 8, [0.75, 1.1]), 1);
    for (const x of [24, 38]) {
      const dx = air ? 2 : 0, dy = air ? 3 : 0;
      part(() => {
        seg(x, 48 + y, x - dx, 56 + y - dy, 3.4, 0.78);
        ell(x - dx, 57 + y - dy, 4.2, 2.8, [0.7, 1.1]);
      });
      line(x - 1.2 - dx, 57.4 + y - dy, x - 1.2 - dx, 59.4 + y - dy, B, 0.7);
      line(x + 1.2 - dx, 57.4 + y - dy, x + 1.2 - dx, 59.4 + y - dy, B, 0.7);
    }
    part(() => {
      ell(33, 34 + y + sq, 15, 12.5, (a, b, nx, ny) => (nx + ny > 0.85 ? 0.55 : nx + ny > 0.3 ? 0.78 : 0.94));
      poly([[19, 34], [15, 40], [22, 40], [20, 45], [27, 43]].map(q => [q[0], q[1] + y + sq]), 0.9);
      poly([[47, 34], [51, 40], [44, 40], [46, 45], [39, 43]].map(q => [q[0], q[1] + y + sq]), 0.6);
    });
    part(() => ell(33, 40 + y + sq, 7, 4.5, W), 1);
    for (const ex of [25, 40]) {
      if (f % 48 >= 33 && f % 48 < 36) {
        line(ex - 2, 34 + y + sq, ex + 2, 34 + y + sq, B, 1.2);
      } else {
        ell(ex, 33.5 + y + sq, 3.6, 4.6, W);
        ell(ex, 33.5 + y + sq, 2.6, 3.6, B);
        rect(ex - 1, 35.6 + y + sq, 2.4, 1.2, 0.55);
        rect(ex - 1.8, 31.2 + y + sq, 2, 2, W);
      }
    }
    poly([[31.2, 37.8 + y + sq], [35.2, 37.8 + y + sq], [33.2, 40 + y + sq]], B);
    line(33.2, 39.6 + y + sq, 33.2, 40.8 + y + sq, B, 0.7);
    line(31, 41.6 + y + sq, 33.2, 40.8 + y + sq, B, 0.7);
    line(33.2, 40.8 + y + sq, 35.4, 41.6 + y + sq, B, 0.7);
    rect(19, 38 + y + sq, 3.5, 2, 0.45);
    rect(44.5, 38 + y + sq, 3.5, 2, 0.45);
    part(() => {
      poly([[29, 25], [33, 4.5], [34.4, 4.5], [38, 25]].map(q => [q[0], q[1] + y + sq]), (a, b) => {
        const s = mod((b - y - sq) + (a - 33) * 0.8, 5);
        return s < 1.2 ? W : s < 2.4 ? 0.4 : B;
      });
    });
    part(() => ell(33.5, 25 + y + sq, 5, 1.8, 0.82), 1);
    const g1 = f % 24;
    if (g1 >= 3 && g1 < 15) spark(34, 7 + y, g1 < 6 || g1 > 11 ? 2 : 4);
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
return almiraj_mono;
},
function(){
const loose_socks_mono = (() => {
  const S = 156, D = 72, OX = 2, OY = 5, N = 48, TAU = Math.PI * 2, K = S / D;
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

  function leg(x, dir, phase, slip, d) {
    part(() => seg(x, 6, x, 30, 6.4, a => (a < x - 3 ? W : a > x + 2 ? 0.6 : 0.82), 5.4));
    const top = 20 + d * phase;
    part(() => poly([[x - 9, 48], [x - 8, top + 3], [x + 8, top + 3], [x + 9, 48], [x + 6, 53], [x - 6, 53]], a => (a > x + 4 ? 0.75 : W)));
    part(() => {
      ell(x, top + 2, 8.2, 3, a => (a > x + 3 ? 0.8 : W));
      for (let a = x - 7; a <= x + 7; a += 2.4) line(a, top + 0.5, a, top + 3.5, 0.3, 0.7);
    });
    for (let k = 0; k < 4; k++) {
      const gap = (48 - top - 5) / 4;
      const y = top + 8 + k * gap + slip * (k < 2 ? 1 : 0);
      const w = 9.5 + k * 0.5 + slip;
      const tilt = (k % 2 ? 1 : -1) * dir;
      part(() => {
        ell(x + tilt, y, w, 3.6, (a, b) => {
          const v = (b - y) - (a - x) * 0.14 * tilt;
          if (v > 1.6) return 0.4;
          if (v > 0.4) return 0.72;
          return a > x + 5 && v > -1.4 ? 0.82 : W;
        });
      });
      line(x - 4 + k, y + 1, x + 1 + k, y, B, 0.7);
    }
    const fx = dir * 3;
    part(() => {
      poly([[x - 7, 50], [x + 7, 50], [x + 9 + fx, 55], [x + 9 + fx, 59], [x - 9 + fx, 59], [x - 9 + fx, 55]], (a, b) => (b > 57 ? 0.08 : b < 53 ? 0.35 : a > x + 4 + fx ? 0.15 : 0.3));
      ell(x + fx, 56, 9.5, 4.5, [0.05, 0.62]);
    });
    part(() => { rect(x - 6 + dir, 50, 12, 3, 0.2); rect(x - 6 + dir, 50, 12, 1, 0.65); }, 1);
    part(() => rect(x - 1 + dir, 50.8, 3, 1.4, W), 1);
    line(x - 6 + fx, 54.6, x - 3 + fx, 53.8, W, 1.3);
    line(x - 9 + fx, 60, x + 8 + fx, 60, B, 1.2);
  }
  function scene() {
    const t = f % 48;
    const slip = t < 8 ? 0 : t < 28 ? (t - 8) / 20 : t < 34 ? 1 : t < 40 ? 1 - (t - 34) / 6 : 0;
    const d = slip * 4;
    leg(20, -1, 1, slip, d);
    leg(47, 1, 0.8, slip, d);
    part(() => {
      poly([[14, 3], [53, 3], [61, 15], [6, 15]], (x, y) => {
        const k = mod(floor((x - 33) / (3 + (y - 3) * 0.12) + 20), 3);
        return y > 11.6 && y < 13.4 ? W : k === 0 ? 0.08 : k === 1 ? 0.3 : 0.55;
      });
    });
    if (t >= 40 && t < 47) {
      stroke(5, 26, 8, 28);
      stroke(5, 34, 8, 34);
      stroke(62, 26, 59, 28);
      stroke(62, 34, 59, 34);
    }
    if (t % 24 < 10) spark(33, 22, t % 24 < 5 ? 2 : 3);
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
return loose_socks_mono;
},
function(){
const takin_mono = (() => {
  const S = 156, D = 75, OX = 4, OY = 3, N = 48, TAU = Math.PI * 2, K = S / D;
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

  function leg(x, far) {
    part(() => {
      seg(x, 40, x, 54, 3.8, far ? 0.25 : 0.55, 3);
      if (!far) line(x - 2, 43, x - 2, 52, 0.9);
    });
    part(() => { rect(x - 3, 55, 7, 4, far ? 0.08 : 0.2); line(x + 0.4, 56.5, x + 0.4, 58.5, far ? 0.5 : 0.8, 0.7); });
  }
  function horn(pts, hy, lo) {
    part(() => {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        seg(a[0], a[1] + hy, b[0], b[1] + hy, 3.1 - k * 0.65, (x, y, t) => (t > 0.3 && t < 0.52 ? B : k % 2 ? lo + 0.25 : lo), 3.1 - (k + 1) * 0.65);
      }
    });
  }
  function scene() {
    const graze = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : 0;
    const chew = f >= 14 && f < 30 && f % 6 < 3 ? 1 : 0;
    const hy = R(graze * 11);
    leg(33, true);
    leg(57, true);
    part(() => seg(60, 29, 63, 38 + R(sin(ph * 3)), 2, 0.45, 1.4));
    part(() => {
      const coat = (x, y) => {
        const l = (x - 45) * 0.5 + (y - 34);
        const v = l < -12 ? 0.94 : l < -3 ? 0.78 : l < 6 ? 0.6 : 0.4;
        return mod(y + floor(x / 3) * 2.3 + sin(x) * 0.5, 5.5) < 1.1 && mod(x, 3) < 2 ? v - 0.32 : v;
      };
      ell(45, 34, 18, 14, coat);
      ell(34, 29, 14, 14, coat);
      line(30, 17, 56, 23, W, 1);
      for (let x = 28; x < 58; x += 4) line(x, 46, x + 1, 49.5, 0.35, 1.3);
    });
    leg(26, false);
    leg(50, false);
    part(() => {
      seg(32, 28, 21, 30 + hy, 10, (x, y) => (mod(x * 5 + y * 3, 17) < 2.4 ? 0.4 : y < 22 + hy * 0.6 ? 0.92 : 0.75), 8);
      poly([[24, 34 + hy * 0.6], [33, 40], [28, 41], [30, 46], [22, 41 + hy * 0.6], [20, 39 + hy]], 0.45);
    });
    part(() => {
      poly([[23, 20], [29, 22], [27, 26], [22, 25]].map(q => [q[0], q[1] + hy]), 0.55);
      line(24, 23 + hy, 26.5, 23.4 + hy, B);
    });
    part(() => {
      ell(18, 29 + hy, 10, 10, [0.45, 0.95]);
      poly([[9, 27], [18, 24], [21, 34], [17, 42], [9, 42], [6, 36]].map(q => [q[0], q[1] + hy]), x => (x < 12 ? 0.45 : 0.28));
    });
    part(() => ell(11, 38 + hy, 6.5, 5.5, [0.0, 0.5]));
    line(7.5, 35.5 + hy, 10, 35 + hy, W, 1);
    ell(8, 38.8 + hy, 1, 1.2, B); ell(13, 37.8 + hy, 1, 1.2, B);
    line(9, 42 + hy + chew, 14, 42 + hy + chew, B, 1);
    part(() => ell(17, 29 + hy, 2, 2, B), 1);
    ell(16.4, 28.4 + hy, 0.6, 0.6, W);
    line(14, 26 + hy, 19.5, 26.4 + hy, B, 1.1);
    horn([[14, 21], [8, 19], [5, 14], [7, 9]], hy, 0.35);
    horn([[20, 21], [21, 14], [28, 12], [35, 8]], hy, 0.45);
    line(19, 18 + hy, 23, 13.5 + hy, W, 1);
    line(23, 13.5 + hy, 30, 11 + hy, W, 1);
    part(() => ell(17, 21 + hy, 6, 3.5, [0.2, 0.9]));
    part(() => {
      for (const x of [3, 7, 11, 16, 20, 40, 44, 61]) {
        const s = sin(ph * 2 + x);
        poly([[x - 2, 61], [x + s, 52 + (x % 3)], [x + 2, 61]], x % 2 ? 0.7 : 0.4);
      }
      rect(3, 59, 60, 3, (x, y) => (y < 60 ? 0.6 : 0.25));
    });
    if (graze > 0.8) {
      part(() => { line(6, 52 + chew, 9, 55, W, 1.1); line(13, 53 + chew, 11, 55, W, 1.1); });
    }
    if (graze < 0.3) {
      const t = f >= 36 ? f - 36 : f + 12;
      if (t < 14) {
        const r = 1.5 + t * 0.14, x = 7 - Math.min(3, t * 0.25), y = 47 + t * 0.15;
        part(() => { ell(x, y, r, r * 0.8, W); ell(x + 3, y + 1, r * 0.6, r * 0.5, W); });
      }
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
return takin_mono;
},
function(){
const lamington_mono = (() => {
  const S = 156, D = 70, OX = 1, OY = -3, N = 48, TAU = Math.PI * 2, K = S / D;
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

  function choc(tone, x, y, n) {
    const fx = mod(x * 1.0 + floor(y / 3) * 4 + n, 7), fy = mod(y + floor(x / 4) * 2, 4.5);
    return fx < 1.3 && fy < 1.3 ? W : tone;
  }
  function half(x0, width, dy, cut) {
    const x1 = x0 + width, d = 11;
    part(() => {
      if (cut) {
        poly([[x1, 29 + dy], [x1 + d, 18 + dy], [x1 + d, 42 + dy], [x1, 53 + dy]], 0.12);
        poly([[x1 + 1.5, 31 + dy], [x1 + d - 1.5, 21 + dy], [x1 + d - 1.5, 40 + dy], [x1 + 1.5, 50 + dy]], (x, y) => {
          const s = y - dy + (x - x1);
          if (s > 39.5 && s < 45) return s < 40.5 || s > 44 ? B : 0.3;
          return mod(x * 5 + y * 7, 13) < 1.2 ? 0.55 : mod(x * 3 + y * 2, 11) < 1.5 ? W : 0.85;
        });
      } else {
        poly([[x1, 29 + dy], [x1 + d, 18 + dy], [x1 + d, 42 + dy], [x1, 53 + dy]], (x, y) => choc(0.08, x, y - dy, 3));
      }
      rect(x0, 29 + dy, width, 24, (x, y) => choc(x - x0 < 3 ? 0.42 : 0.22, x - x0, y - dy, 1));
      part(() => poly([[x0, 29 + dy], [x0 + d, 18 + dy], [x1 + d, 18 + dy], [x1, 29 + dy]], (x, y) => choc(0.52, x - x0, y - dy, 5)), 1);
      line(x0 + 1, 29.6 + dy, x1 - 1, 29.6 + dy, 0.8, 0.8);
    });
  }
  function scene() {
    const gap = R(6 + 6 * cos(ph));
    const hop = gap > 10 && f % 6 < 3 ? 1 : 0;
    part(() => ell(33, 55, 29, 7, (x, y, nx, ny) => (ny > 0.55 ? 0.45 : ny > 0.2 ? 0.75 : W)));
    ell(33, 54, 23, 5, 0.85);
    ell(33, 54.4, 22, 4.4, W);
    const gl = floor(gap / 2), gr = gap - gl;
    half(33 + gr - 6, 16, 0, false);
    half(17 - gl - 6, 16, -hop, true);
    [[8, 56], [22, 58.5], [45, 57.5], [56, 54], [35, 59.5]].forEach(q => ell(q[0], q[1], 1, 0.7, B));
    if (gap > 8) spark(17 - gl - 6 + 22, 24, f % 8 < 4 ? 3 : 2);
    if (gap >= 11) spark(55, 13, 2);
    spark(9, 17, [1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 1][f % 12]);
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
return lamington_mono;
},
function(){
const pelmeni_mono = (() => {
  const S = 156, D = 72, OX = 1, OY = 0, N = 48, TAU = Math.PI * 2, K = S / D;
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

  function dumpling(x, y, flip) {
    part(() => {
      poly([[x - 8.5, y + 2], [x - 6, y - 3], [x - 2, y - 6], [x + 3, y - 6], [x + 7, y - 2], [x + 8.5, y + 2], [x + 3, y + 5], [x - 3, y + 5]], 0.9);
      ell(x, y - 2, 5.5, 4.5, [0.7, 1.15]);
      ell(x, y + 2.5, 8, 3.2, (a, b, nx, ny) => (nx + ny > 0.6 ? 0.55 : ny > 0.3 ? 0.78 : W));
      line(x - 5, y + 0.8, x - 2, y + 2, B, 0.8);
      line(x - 2, y + 2, x + 2, y + 2, B, 0.8);
      line(x + 2, y + 2, x + 5, y + 0.8, B, 0.8);
      line(x - 5 * flip, y + 3, x - 4 * flip, y + 4.5, B, 0.7);
      ell(x + flip, y - 4, 1, 0.8, W);
    });
  }
  function herb(x, y) {
    part(() => { ell(x, y, 1, 0.8, 0.15); ell(x + 1.3, y + 0.8, 0.8, 0.6, 0.35); ell(x - 0.6, y + 1.2, 0.8, 0.6, B); }, 1);
  }
  function scene() {
    part(() => ell(31, 56, 17, 5, [0.3, 0.9]));
    part(() => {
      poly([[5, 37], [57, 37], [54, 47], [46, 55], [38, 58], [24, 58], [16, 55], [8, 47]], cyl(5, 52, 0.55, 1.15));
      for (let x = 6; x <= 56; x += 0.5) {
        const c = sin((x - 6) * 0.55) * 2.4;
        const b = (x - 31) * (x - 31) * -0.008;
        px(x, 47 + b + c, B);
        px(x, 48 + b + c, 0.25);
        px(x, 52 + b, B);
      }
      for (let x = 6; x <= 56; x += 6) {
        const b = (x - 31) * (x - 31) * -0.008;
        rect(x, 42.6 + b, 2.2, 2.2, B);
      }
    });
    part(() => {
      ell(31, 37, 27, 9, (x, y, nx, ny) => (nx + ny < -0.5 ? W : nx + ny > 0.6 ? 0.5 : 0.82));
      ell(31, 37, 23.5, 6.8, B);
      ell(31, 37.5, 22, 5.8, 0.4);
    });
    dumpling(31, 26, 1);
    dumpling(18, 33, -1);
    dumpling(44, 33, 1);
    dumpling(31, 36, -1);
    dumpling(20, 41, 1);
    dumpling(42, 41, -1);
    part(() => {
      ell(31, 23, 8, 3.8, W);
      ell(32, 19.5, 5, 3.2, W);
      ell(32.5, 16.5, 2.4, 2.4, W);
      ell(33.6, 14.4, 0.8, 1, W);
      line(27, 22.5, 33, 23.5, 0.5, 0.8);
      line(30, 19, 35, 19.5, 0.6, 0.8);
    });
    herb(27, 22); herb(36, 24); herb(33, 17); herb(19, 30); herb(45, 30); herb(25, 38); herb(38, 38);
    part(() => seg(50, 33, 62, 15, 1.6, (x, y) => (x + y < 80 ? 0.9 : 0.45), 2.2));
    part(() => ell(47, 37, 5, 3.8, [0.3, 1.1]));
    ell(47, 37, 2.8, 1.8, 0.6);
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const x = [12, 20, 48][k], y = 27 - t * 17;
      const n = t > 0.7 ? 3 : 6;
      for (let j = 0; j < n; j++) stroke(x + sin(j * 0.9 + t * 9) * 1.8, y - j, x + sin((j + 1) * 0.9 + t * 9) * 1.8, y - j - 1);
    }
    const s = f % 24;
    if (s < 12) spark(59, 17, s < 3 || s > 8 ? 2 : 4);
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
return pelmeni_mono;
}
]);
