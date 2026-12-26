window.pixelBatch("5531-mono",[
function(){
const quoll_mono = (() => {
  // 白斑のフクロネコ　1bit 12fps 48コマ
  const CX = 35.5, CY = 39, K = 2.14;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  function spot(x, y, big) {
    ell(x + 0.8, y + 0.6, big ? 1.7 : 1.05, big ? 1.5 : 0.95, 1);
  }
  function leaf(x, y, dx, dy) {
    part(() => {
      seg(x, y, x + dx * 0.5, y + dy * 0.5, 0.8, 2.5, 0.78);
      seg(x + dx * 0.5, y + dy * 0.5, x + dx, y + dy, 2.5, 0.3, 0.78);
      stroke(x, y, x + dx * 0.85, y + dy * 0.85, 0);
    });
  }
  function scene(f) {
    const ph = f * TAU / N, wag = Math.sin(ph * 2);
    const tail = (k) => [22 - Math.sin(k * 2.2) * 14 + wag * k * k * 2, 40 - k * 27 + wag * k * 1.5];
    part(() => {
      let p = [22, 40];
      for (let i = 1; i <= 16; i++) {
        const k = i / 16, q = tail(k);
        seg(p[0], p[1], q[0], q[1], 3.4 + Math.sin(k * 3) * 1.7, 3.4 + Math.sin(k * 3 + 0.3) * 1.3, 0.22);
        p = q;
      }
      for (let i = 1; i <= 15; i++) {
        const [x, y] = tail(i / 16);
        stroke(x - 2.6, y - 0.4, x - 1.2, y - 2, 0.85);
        stroke(x - 0.4, y + 0.8, x + 0.6, y - 0.6, 0.65);
        stroke(x + 2, y + 1.6, x + 3, y + 0.4, 0);
      }
    });
    part(() => { seg(21, 44, 19, 51, 3, 2.2, 0.15); seg(41, 45, 45, 51, 2.6, 2, 0.15); });
    part(() => {
      const br = Math.sin(ph) * 0.6;
      ball(33, 40, 16.2, 10.8 + br, 0.08, 0.48);
      seg(26, 46.4, 40, 46.4, 2.5, 2.5, 0.88);
      spot(22, 36, true); spot(30, 33, true); spot(38, 36); spot(27, 41);
      spot(35, 41, true); spot(19, 41); spot(42, 42); spot(26, 31); spot(34, 37);
    });
    part(() => { seg(27, 45, 29, 52, 3.7, 2.5, 0.4); seg(29, 52, 33, 52, 1.7, 1.5, 0.88); stroke(31.4, 51.4, 31.4, 53.4, 0); });
    part(() => { seg(44, 42, 50, 51, 3.1, 2.3, 0.4); seg(50, 52, 53, 52, 1.7, 1.5, 0.88); stroke(51.8, 51.4, 51.8, 53.4, 0); });
    const tw = f % 12 < 6 ? 0 : -1, ear = f % 24 >= 20 ? 1 : 0;
    part(() => { ell(41, 19 + ear, 4.2, 6.2, 0.3); ell(41.5, 20 + ear, 2.1, 4, 0.7); });
    part(() => {
      ball(47, 30, 10.7, 10.2, 0.12, 0.58);
      poly([[50, 24], [62, 32 + tw], [61, 35.4 + tw], [50, 39]], 0.55);
      poly([[47, 34], [60, 35 + tw], [52, 40.4], [45, 39]], 0.96);
      stroke(48, 39, 52, 39, 0.3);
      spot(41, 27); spot(45, 23, true); spot(39, 33);
      ell(51, 28.6, 4, 4.2, 0.96);
    });
    part(() => { ell(52, 20 - ear, 4.2, 6.2, 0.45); ell(52, 21 - ear, 2.2, 4.1, 0.82); stroke(52, 18.6 - ear, 52, 23 - ear, 0.3); });
    part(() => { ball(61.2, 32.5 + tw, 2.7, 2.5, 0.35, 0.9); }, 1);
    part(() => {
      const bl = f % 48;
      if (bl === 30 || bl === 31) { ell(51, 28.6, 3.2, 3, 0.4); stroke(48.4, 29, 53.6, 29, 0, 2); }
      else { ell(51.2, 28.6, 2.9, 3.2, 0); ell(50.4, 27.2, 1.1, 1.1, 1); ell(52.2, 30.2, 0.5, 0.5, 1); }
      stroke(55, 37 + tw, 59, 36 + tw, 0, 2);
    }, 0);
    part(() => {
      seg(5.4, 56, 62, 55, 3.2, 2.8, lin(0, 52.5, 0, 59.5, 0.82, 0.2));
      path([[7, 56], [15, 55.6], [21, 56.4]], 0, 1); path([[35, 55.4], [41, 54.8], [47, 55.6]], 0, 1);
      path([[10, 57.8], [28, 57.6]], 0.1); path([[38, 57.2], [56, 56.6]], 0.1);
      ell(25, 55.6, 1.8, 1, 0.1);
      seg(16, 57, 11, 62, 1.7, 1, 0.45);
    });
    leaf(57, 56, 5, 7);
    leaf(55, 57, -3, 7.4);
    leaf(11, 61, -5.4, 2.2);
    part(() => { ell(30.6, 53, 0.9, 1, 0.95); ell(33, 53, 0.9, 1, 0.95); ell(52.4, 53, 0.9, 1, 0.95); }, 1);
  }
  function fx(f) {
    const tw = f % 12 < 6 ? 0 : -1;
    wline([[57.6, 37.6 + tw * 0.5], [61, 39.4 + tw]], 0);
    wline([[59.6, 30 + tw * 2], [64.6, 27.8 + tw * 2]], 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quoll_mono;
},
function(){
const dialysis_machine_mono = (() => {
  // 人工透析装置　1bit 12fps 48コマ
  const CX = 35, CY = 33.5, K = 2.18;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  function tube(p, f) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[i + 1];
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let k = 0; k < n; k++) pts.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    pts.push(p[p.length - 1]);
    part(() => {
      for (let i = 0; i < p.length - 1; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 1.8, 1.8, 0.95);
      for (let i = 0; i < p.length - 1; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 1.05, 1.05, 0.12);
      pts.forEach(([x, y], i) => {
        const m = (((i - f) % 8) + 8) % 8;
        if (m < 3) ell(x, y, 0.75, 0.75, m === 0 ? 1 : 0.62);
      });
    }, 1);
  }
  const BASE = bake(() => {
    part(() => { ball(20, 60, 3.2, 3.2, 0, 0.6); ell(20, 60, 1, 1, 1); ball(44, 60, 3.2, 3.2, 0, 0.6); ell(44, 60, 1, 1, 1); });
    part(() => { rect(15, 54, 35, 4, (x, y) => (y < 55.4 ? 0.85 : 0.35)); });
    part(() => {
      rect(15, 7, 34, 46.4, (x) => (x > 44.6 ? 0.55 : x < 17 ? 1 : 0.93));
      rect(15, 51, 34, 2.4, 0.4);
      stroke(18, 27.4, 44, 27.4, 0.2);
      for (let i = 0; i < 4; i++) stroke(45.8, 36 + i * 3, 48, 36 + i * 3, 0.05);
      rect(19, 29, 6, 1.2, 0.2);
    });
    part(() => { rect(19, 10, 26, 14.4, 0); }, 2);
    part(() => { ball(28, 39, 10.2, 10.2, 0.45, 1); ell(28, 39, 7.8, 7.8, 0.08); });
  });
  function scene(f) {
    g.set(BASE);
    const ph = f * TAU / N;
    part(() => {
      let last = 17;
      for (let x = 21; x <= 42; x++) {
        const m = (x + f) % 12;
        const y = m === 4 ? 12.4 : m === 5 ? 20.4 : m === 6 ? 14.6 : 17;
        stroke(x - 1, last, x, y, 1, 2);
        last = y;
      }
      for (let x = 21; x <= 43; x += 4) ell(x, 17, 0.3, 0.3, 1);
      rect(21, 21.6, 6, 1.4, 0.7); rect(30, 21.6, 4 + (f % 24) / 4, 1.4, 1);
    }, 0);
    for (let i = 0; i <= 36; i++) {
      const a = Math.PI * 0.75 + i / 36 * Math.PI * 1.5;
      part(() => ell(28 + Math.cos(a) * 6.2, 39 + Math.sin(a) * 6.2, 1.1, 1.1, (((i - f) % 8) + 8) % 8 < 3 ? 1 : 0.3), 0);
    }
    part(() => {
      const a = ph * 3, c = Math.cos(a) * 4.5, s = Math.sin(a) * 4.5;
      seg(28 - c, 39 - s, 28 + c, 39 + s, 1.5, 1.5, 0.9);
      ball(28 + c, 39 + s, 2.3, 2.3, 0.35, 1);
      ball(28 - c, 39 - s, 2.3, 2.3, 0.35, 1);
      ell(28, 39, 1.9, 1.9, 0.3); ell(28, 39, 0.7, 0.7, 1);
    }, 1);
    tube([[22, 44], [20, 49], [13, 49], [10, 44], [10, 32], [13, 29], [16, 29]], f);
    tube([[34, 44], [37, 49], [50, 49], [55, 46]], f);
    tube([[55, 20], [55, 9], [52, 4.4], [45, 4.4], [42, 7]], f);
    part(() => {
      rect(51.6, 22, 8.8, 22, cyl(51.6, 8.8, 0.45, 1));
      rect(53.8, 25, 4.4, 16, (x, y) => (((y + f) % 6 + 6) % 6 < 1.6 ? 0.9 : 0.14));
      for (let y = 27; y < 40; y += 3) stroke(58.6, y, 60, y, 0);
    });
    part(() => { rect(51, 18, 10.4, 4.8, cyl(51, 10.4, 0.1, 0.75)); });
    part(() => { rect(51, 43, 10.4, 4.8, cyl(51, 10.4, 0.1, 0.75)); });
    const on = f % 12 < 6;
    part(() => { ball(41.8, 33, 2.8, 2.8, on ? 0.85 : 0, on ? 1 : 0.35); });
    part(() => { rect(39.6, 39, 4.6, 3, 0.75); rect(39.6, 44, 4.6, 3, f % 24 < 12 ? 0.25 : 1); }, 1);
  }
  function fx(f) {
    if (f % 12 < 6) {
      wline([[41.8, 29], [41.8, 28.2]], 0); wline([[45.6, 33], [46.6, 33]], 0); wline([[44.6, 30.2], [45.6, 29.2]], 0);
    }
    if (f % 24 < 8) spark(21.5, 12, 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dialysis_machine_mono;
},
function(){
const siphon_demo_mono = (() => {
  // サイフォンの原理実験　1bit 12fps 48コマ
  const CX = 34.5, CY = 33, K = 2.14;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  const PTS = [];
  for (let y = 32; y > 10; y--) PTS.push([20, y]);
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI + i / 40 * Math.PI;
    PTS.push([33 + Math.cos(a) * 13, 11 + Math.sin(a) * 6]);
  }
  for (let y = 11; y <= 52; y++) PTS.push([46 + clamp((y - 30) / 4, 0, 2), y]);
  function scene(f) {
    const refill = f >= 36, k = refill ? 1 - (f - 36) / 12 : f / 36;
    const hi = 17 + k * 13, lo = 55 - k * 8;
    part(() => { rect(7, 41, 4, 20.4, cyl(7, 4, 0.2, 0.85)); rect(26, 41, 4, 20.4, cyl(26, 4, 0.2, 0.85)); rect(11, 50, 15, 2.4, 0.25); });
    part(() => {
      rect(4, 37, 29, 4.4, (x, y) => (y < 38.4 ? 0.95 : 0.45));
      path([[8, 39.6], [17, 39.4]], 0.05); path([[21, 40], [30, 39.6]], 0.05);
    });
    part(() => {
      rect(6, 11, 25, 26.4, 0.75);
      rect(8, 13, 21, 22.4, (x, y) => {
        if (y < hi) return x > 9.2 && x < 11 && y < 32 ? 1 : 0.97;
        if (y < hi + 0.9) return 1;
        if (y < hi + 1.8) return 0;
        if (x > 9.2 && x < 11 && y < 32) return 0.9;
        return (x > 23 ? 0.2 : 0.44) - (y - hi) * 0.006 + (Math.sin(x * 0.9 + y * 2.2 - f * TAU / 12) > 0.93 ? 0.45 : 0);
      });
      rect(5, 11, 27, 2, 0.35);
      for (let y = 17; y < 34; y += 5) stroke(25.6, y, 29, y, 0, 2);
    });
    part(() => {
      area(38, 42, 64, 62, (x, y) => {
        const nx = (x - 51) / 12.6, ny = (y - 44) / 17.4;
        if (nx * nx + ny * ny > 1 || y < 44) return null;
        if (nx * nx + ny * ny > 0.82) return nx < -0.4 ? 1 : 0.7;
        if (y < lo) return nx < -0.6 ? 1 : 0.96;
        if (y < lo + 0.9) return 1;
        if (y < lo + 1.8) return 0;
        return (nx > 0.35 ? 0.2 : 0.44) + (Math.sin(x * 0.8 - y * 1.9 - f * TAU / 8) > 0.93 ? 0.45 : 0);
      });
      rect(37, 43, 28, 2, (x, y) => (y < 44 ? 1 : 0.4));
    });
    part(() => { rect(45, 60.6, 13, 3, 0.55); });
    part(() => { for (let i = 0; i < PTS.length - 1; i += 2) seg(PTS[i][0], PTS[i][1], PTS[Math.min(PTS.length - 1, i + 2)][0], PTS[Math.min(PTS.length - 1, i + 2)][1], 2.5, 2.5, 1); });
    part(() => {
      for (let i = 0; i < PTS.length - 1; i += 2) seg(PTS[i][0], PTS[i][1], PTS[Math.min(PTS.length - 1, i + 2)][0], PTS[Math.min(PTS.length - 1, i + 2)][1], 1.3, 1.3, 0.38);
      for (let i = 0; i < PTS.length; i++) {
        const m = (((i - f * 2) % 16) + 16) % 16, [x, y] = PTS[i];
        if (m === 0) ell(x, y, 1.15, 1.15, 1);
        if (m === 6) ell(x + 0.4, y, 0.6, 0.6, 1);
        if (m === 11 || m === 12) ell(x, y, 0.8, 0.8, 0.05);
      }
    }, 1);
    part(() => { rect(3, 3, 8.4, 3.2, 0.5); rect(8.6, 3, 3.4, 5.4, cyl(8.6, 3.4, 0.3, 1)); rect(5, 1.4, 3, 2, 0.2); });
    if (refill) {
      part(() => {
        rect(9.4, 8.6, 2.6, hi - 8.4, (x, y) => (((y - f * 2) % 4 + 4) % 4 < 1.4 ? 1 : 0.4));
      }, 1);
    }
  }
  function fx(f) {
    const refill = f >= 36, k = refill ? 1 - (f - 36) / 12 : f / 36;
    const hi = 17 + k * 13, lo = 55 - k * 8, q = (f % 8) / 8;
    dot(44 - q * 3, lo - 1 - q * 3, 1); dot(52 + q * 3, lo - 1 - q * 3, 1);
    if (f % 8 < 4) spark(46.6 + (f % 3), lo, 3);
    if (refill) { dot(8, hi - 1 - (f % 2), 1); dot(14, hi - 2 + (f % 2), 1); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return siphon_demo_mono;
},
function(){
const shuka_cloth_mono = (() => {
  // マサイの赤い格子布　1bit 12fps 48コマ
  const CX = 37, CY = 34, K = 2.14;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  function plaid(x, y, sx, sy, light) {
    const gx = (((x - sx) % 9) + 9) % 9, gy = (((y - sy) % 9) + 9) % 9;
    const vx = gx < 2.2, hy = gy < 2.2;
    if (vx && hy) return 0;
    if (vx || hy) return light > 0.3 ? 0.28 : 0.14;
    if ((gx > 5 && gx < 6.1) || (gy > 5 && gy < 6.1)) return 0.98;
    return clamp(0.66 + light * 0.3, 0.4, 0.86);
  }
  function scene(f) {
    const ph = f * TAU / N;
    const wave = (x) => Math.sin(x * 0.28 - ph * 3);
    part(() => {
      area(36, 20, 65, 66, (x, y) => {
        const k = Math.max(0, (x - 38) / 24);
        if (k > 1) return null;
        const top = 27 + k * 2 + wave(x) * 3.5 * k, bot = 56 - k * 12 + wave(x + 4) * 4 * k;
        if (y < top || y > bot) return null;
        return plaid(x, y - wave(x) * 3 * k, 40, 30, Math.cos(x * 0.28 - ph * 3) * (0.3 + k) - 0.15);
      });
    });
    part(() => { seg(27, 53, 25, 62, 3.1, 2.3, 0.34); seg(39, 53, 41, 62, 3.1, 2.3, 0.34); });
    part(() => { rect(20.6, 61, 8.6, 3.2, 0.8); rect(37.6, 61, 8.6, 3.2, 0.8); stroke(21, 63, 29, 63, 0.1, 2); stroke(38, 63, 46, 63, 0.1, 2); });
    const sw = Math.sin(ph * 2);
    part(() => {
      poly([[24, 25], [42, 25], [48, 34], [50 + sw, 56], [40, 58], [32, 56], [22, 58], [16 + sw, 55], [18, 35]], (x, y) => {
        const l = (x < 25 ? 0.6 : x > 42 ? -0.5 : 0) + Math.sin(x * 0.55 + y * 0.12) * 0.4;
        return plaid(x, y, 20, 29, l);
      });
      path([[24, 40], [23, 50], [22, 57]], 0, 1); path([[38, 44], [39, 51], [40, 57]], 0, 1);
    });
    part(() => {
      poly([[20, 28], [28, 25], [47, 46], [43, 52]], (x, y) => plaid(x + y, y - x, 2, 3, x + y < 68 ? 0.6 : 0.1));
      path([[20, 28], [43, 52]], 1, 2);
    });
    part(() => { seg(21, 30, 13, 43, 3.1, 2.3, lin(12, 30, 22, 42, 0.3, 0.58)); ball(13, 44, 2.7, 2.7, 0.2, 0.65); });
    part(() => { seg(12, 6, 10, 62, 1.25, 1.25, 0.8); });
    part(() => { poly([[12.4, 2.6], [14.4, 7], [12.2, 11], [10, 7]], 0.95); stroke(12.4, 3.4, 12.2, 10, 0.1); }, 1);
    part(() => { ball(12, 44, 2.6, 2.4, 0.25, 0.7); stroke(10, 43.4, 14, 43.4, 0); stroke(10, 45, 14, 45, 0); }, 1);
    part(() => { rect(30, 21, 8, 6, 0.3); });
    const bob = Math.sin(ph * 2) * 0.6;
    part(() => {
      ball(34, 14 + bob, 9.2, 10.2, 0.34, 0.9);
      ell(34, 8.6 + bob, 8.8, 5.2, (x, y, X, Y) => (hash(X >> 1, Y >> 1) > 0.76 ? 0.6 : 0.04));
    });
    part(() => { ell(25, 15 + bob, 1.7, 2.5, 0.55); ell(43, 15 + bob, 1.7, 2.5, 0.45); }, 1);
    part(() => {
      for (const x of [30.8, 37.4]) {
        if (f % 48 === 25 || f % 48 === 26) stroke(x - 1.4, 15.4 + bob, x + 1.4, 15.4 + bob, 0, 2);
        else {
          ell(x, 15.2 + bob, 2, 2, 1); ell(x, 15.3 + bob, 1.2, 1.6, 0); ell(x - 0.4, 14.6 + bob, 0.45, 0.45, 1);
        }
        stroke(x - 1.8, 12.6 + bob, x + 1.6, 12.4 + bob, 0, 2);
      }
      stroke(34.2, 16.6 + bob, 33.4, 18 + bob, 0.1);
      ell(34, 20.2 + bob, 3, 1.5, 0); ell(34, 19.8 + bob, 2.2, 0.7, 1);
    }, 0);
    for (let i = 0; i < 9; i++) part(() => ell(29.2 + i * 1.2 + (i - 4) * 0.2, 9 + bob + Math.abs(i - 4) * 0.12, 0.6, 0.8, i % 2 ? 1 : 0.5), 1);
    part(() => { ell(25, 18.6 + bob, 0.9, 0.9, 1); ell(25, 20.6 + bob, 0.8, 0.8, 0.8); ell(43, 18.6 + bob, 0.9, 0.9, 1); ell(43, 20.6 + bob, 0.8, 0.8, 0.8); }, 1);
    part(() => {
      [1, 0.55, 0.05, 0.8].forEach((c, r) => {
        const rx = 6 + r * 2.6, ry = 2 + r * 2.4;
        let p = [34 + rx, 24];
        for (let i = 1; i <= 16; i++) {
          const a = i / 16 * Math.PI, q = [34 + Math.cos(a) * rx, 24 + Math.sin(a) * ry];
          seg(p[0], p[1], q[0], q[1], 1.2, 1.2, c);
          p = q;
        }
      });
      for (let r = 0; r < 4; r++) {
        const rx = 6 + r * 2.6, ry = 2 + r * 2.4, n = 7 + r * 3;
        for (let i = 0; i <= n; i++) {
          const a = i / n * Math.PI;
          ell(34 + Math.cos(a) * rx, 24 + Math.sin(a) * ry, 0.55, 0.55, [0, 0, 1, 0][r]);
        }
      }
    }, 1);
  }
  function fx(f) {
    if (f % 16 < 6) spark(29 + Math.floor(f / 16) * 5, 32, f % 16 < 3 ? 5 : 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shuka_cloth_mono;
},
function(){
const tooth_section_mono = (() => {
  // 歯の断面　1bit 12fps 48コマ
  const CX = 34, CY = 34, K = 2.25;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  const OUTER = [[15, 11], [19, 6], [25, 5], [30, 9], [34, 11], [38, 9], [43, 5], [49, 6], [53, 11], [55, 20], [52, 29], [49, 36], [50, 46], [48, 57], [45, 62], [42, 59], [40, 49], [37, 41], [34, 39], [31, 41], [28, 49], [26, 59], [23, 62], [20, 57], [18, 46], [19, 36], [16, 29], [13, 20]];
  const DENTIN = [[20, 15], [24, 11], [29, 14], [34, 17], [39, 14], [44, 11], [48, 15], [49, 23], [46, 31], [46, 44], [45, 56], [43, 55], [41, 46], [37, 37], [34, 35], [31, 37], [27, 46], [25, 55], [23, 56], [22, 44], [22, 31], [19, 23]];
  const PATHS = [
    [[24, 55], [25, 46], [27, 37], [30, 31], [34, 29]],
    [[44, 55], [43, 46], [41, 37], [38, 31], [34, 29]],
    [[34, 29], [31, 25], [28, 22]],
    [[34, 29], [37, 25], [40, 22]]
  ];
  const BASE = bake(() => {
    part(() => {
      poly(OUTER, (x, y) => (y > 34 ? (x < 23 ? 0.92 : x > 45 ? 0.55 : 0.78) : x > 49 ? 0.72 : x > 45 ? 0.88 : 1));
      path([[16, 12], [20, 7.6], [25, 6.6]], 0.7); path([[50, 9], [53, 14], [53.4, 20]], 0.4);
      path([[15.4, 15], [15, 20], [17.4, 27]], 0.6);
      path(DENTIN.concat([DENTIN[0]]), 0.1);
    });
    poly(DENTIN, (x, y) => (x < 24 ? 0.84 : x > 43 ? 0.56 : 0.72));
    for (let i = 0; i < 7; i++) {
      stroke(21 + i * 0.6, 17 + i * 2.6, 24 + i * 0.6, 19 + i * 2.6, 0.15);
      stroke(47 - i * 0.6, 17 + i * 2.6, 44 - i * 0.6, 19 + i * 2.6, 0.1);
    }
    path(DENTIN.concat([DENTIN[0]]), 0.15);
  });
  function gums() {
    part(() => {
      const tone = (x, y, X, Y) => (y > 52 ? 0.18 : hash(X >> 1, Y >> 1) > 0.88 ? 0.9 : 0.42);
      poly([[5, 36], [10, 32.4], [18, 33], [20, 38], [19, 46], [21, 56.4], [5, 56.4]], tone);
      poly([[63, 36], [58, 32.4], [50, 33], [48, 38], [49, 46], [47, 56.4], [63, 56.4]], tone);
      path([[6.4, 36], [10.4, 33.8], [17, 34.4]], 1, 2); path([[61.6, 36], [57.6, 33.8], [51, 34.4]], 1, 2);
    });
  }
  function scene(f) {
    g.set(BASE);
    const t = f % 24, beat = t < 3 || (t >= 6 && t < 9);
    const pulp = beat ? 0.5 : 0.18;
    part(() => {
      poly([[26, 20], [29, 22], [34, 25], [39, 22], [42, 20], [43, 27], [40, 33], [37, 35], [34, 33], [31, 35], [28, 33], [25, 27]], pulp);
      seg(28, 31, 26, 38, 2.7, 2.1, pulp); seg(26, 38, 25, 46, 2.1, 1.7, pulp); seg(25, 46, 24, 55, 1.7, 1.1, pulp);
      seg(40, 31, 42, 38, 2.7, 2.1, pulp); seg(42, 38, 43, 46, 2.1, 1.7, pulp); seg(43, 46, 44, 55, 1.7, 1.1, pulp);
      stroke(27, 23.4, 28, 29, 1, 2);
      for (const p of PATHS) path(p, beat ? 1 : 0.82, beat ? 2 : 1);
      for (const [x, y, dx, dy] of [[31, 25, -2, 2], [37, 25, 2, 2], [27, 37, 1.6, -1], [41, 37, -1.6, -1]]) stroke(x, y, x + dx, y + dy, beat ? 1 : 0.7);
    });
    PATHS.forEach((p) => {
      const k = (t / 24) * (p.length - 1), i = Math.floor(k), q = k - i;
      const x = p[i][0] + (p[i + 1][0] - p[i][0]) * q, y = p[i][1] + (p[i + 1][1] - p[i][1]) * q;
      part(() => ell(x, y, 1.2, 1.2, 1), 2);
    });
    gums();
    part(() => { rect(19, 11.4, 2.6, 5.6, 1); ell(23.6, 9.4, 1.4, 0.8, 1); }, 0);
  }
  function fx(f) {
    const t = f % 24, beat = t < 3 || (t >= 6 && t < 9);
    if (beat) {
      spark(34, 29, 4 + (t % 6) * 2);
      for (const [x, y] of [[21, 26], [47, 26], [34, 20]]) spark(x, y, 3);
    }
    if (t >= 12 && t < 18) spark(52, 8, t < 15 ? 7 : 4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tooth_section_mono;
},
function(){
const senet_board_mono = (() => {
  // 古代エジプトのセネト盤　1bit 12fps 48コマ
  const CX = 34, CY = 37, K = 2.25;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  const SX = (i) => 9 + i * 5.6;
  function cone(x, y) {
    part(() => {
      poly([[x - 3.6, y + 1], [x - 0.8, y - 8], [x + 1, y - 8], [x + 3.8, y + 1]], cyl(x - 3.6, 7.4, 0.4, 1.05));
      rect(x - 3.2, y, 6.8, 1.8, 0.55);
      ball(x, y - 8.2, 1.9, 1.9, 0.3, 1.05);
    });
  }
  function spool(x, y) {
    part(() => {
      poly([[x - 3.7, y - 7.4], [x + 3.7, y - 7.4], [x + 1.3, y - 3], [x + 3.7, y + 1.4], [x - 3.7, y + 1.4], [x - 1.3, y - 3]], cyl(x - 3.7, 7.4, 0.02, 0.62));
      stroke(x - 3, y - 6.6, x + 2.6, y - 6.6, 1);
      stroke(x - 1.2, y - 3, x + 1.2, y - 3, 1, 2);
      stroke(x - 3, y + 0.4, x + 2.6, y + 0.4, 0.8);
    });
  }
  const BASE = bake(() => {
    part(() => {
      rect(5, 24, 58, 21.6, 0.3);
      rect(5, 45, 58, 5.4, 0.14);
      stroke(5.6, 24.6, 62.4, 24.6, 1);
      stroke(5.6, 45.4, 62.4, 45.4, 1);
      for (let x = 9; x < 60; x += 7) poly([[x, 46.6], [x + 1.6, 48], [x, 49.4], [x - 1.6, 48]], 0.92);
    });
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 10; i++) {
        const x = SX(i) - 2.5, y = 26 + r * 6;
        part(() => {
          rect(x, y, 5.1, 5.1, (i + r) % 2 ? 0.66 : 0.96);
          if ((r === 0 && i === 7) || (r === 2 && i === 4)) { ell(x + 2.5, y + 2.5, 1.9, 1.9, 0); ell(x + 2.5, y + 2.5, 0.8, 0.8, 1); }
          if (r === 1 && i === 1) { stroke(x + 1, y + 2.5, x + 4.2, y + 2.5, 0, 2); stroke(x + 2.5, y + 1, x + 2.5, y + 4.2, 0, 2); }
          if (r === 2 && i === 8) { stroke(x + 1.2, y + 1.6, x + 3.8, y + 1.6, 0); stroke(x + 1.2, y + 3.4, x + 3.8, y + 3.4, 0); }
        }, 1);
      }
    }
    part(() => { rect(7, 50, 5.4, 5.4, cyl(7, 5.4, 0.2, 0.85)); });
    part(() => { rect(56, 50, 5.4, 5.4, cyl(56, 5.4, 0.2, 0.85)); });
  });
  function scene(f) {
    g.set(BASE);
    spool(SX(8), 30); cone(SX(1), 30); spool(SX(3), 42); cone(SX(9), 42);
    const step = Math.floor(f / 8), q = (f % 8) / 8, stops = [2, 3, 4, 5, 6, 7, 2];
    const from = stops[step], to = stops[step + 1];
    const hx = SX(from) + (SX(to) - SX(from)) * q;
    const hy = 36 - Math.sin(q * Math.PI) * (step === 5 ? 15 : 8);
    part(() => ell(hx, 37.6, 2.8, 0.9, 0), 0);
    cone(hx, hy);
    for (let i = 0; i < 4; i++) {
      const x = 14 + i * 12, ph = (f + i * 5) * TAU / 16, rolling = f < 24;
      const hop = rolling ? Math.abs(Math.sin(ph)) * 3 : 0;
      const tilt = rolling ? Math.sin(ph + i) * 2.5 : (i % 2 ? 1 : -1);
      const face = rolling ? Math.floor((f + i * 3) / 3) % 2 : i % 2;
      part(() => {
        seg(x, 58 - hop - tilt, x + 8, 58 - hop + tilt, 2.3, 2.3, face ? 0.86 : 0.3);
        stroke(x, 57 - hop - tilt, x + 8, 57 - hop + tilt, face ? 1 : 0.75);
        if (!face) { ell(x + 2, 58.4 - hop - tilt / 2, 0.8, 0.8, 1); ell(x + 6, 58.4 - hop + tilt / 2, 0.8, 0.8, 1); }
        else stroke(x + 1, 58.8 - hop - tilt * 0.75, x + 7, 58.8 - hop + tilt * 0.75, 0.15);
      });
    }
  }
  function fx(f) {
    const step = Math.floor(f / 8), q = (f % 8) / 8;
    if (step === 5 && q > 0.5) spark(SX(7), 23, 7);
    if (f >= 40) spark(SX(2), 24, f % 4 < 2 ? 4 : 7);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return senet_board_mono;
},
function(){
const church_pew_mono = (() => {
  // 礼拝堂の木の長椅子　1bit 12fps 48コマ
  const CX = 34, CY = 34, K = 2.12;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  function side(x) {
    part(() => {
      poly([[x, 24], [x + 1, 19], [x + 3, 15], [x + 5.5, 13], [x + 8, 15], [x + 10, 19], [x + 11, 24], [x + 11, 60.4], [x, 60.4]], 0.4);
      rect(x, 23, 2, 37, 0.7);
      rect(x + 8.4, 23, 2.6, 37, 0.18);
      ell(x + 5.4, 20.6, 2.5, 2.5, 0); ell(x + 3, 24.2, 2.1, 2.1, 0); ell(x + 7.8, 24.2, 2.1, 2.1, 0);
      ell(x + 5.4, 20.6, 0.8, 0.8, 1); ell(x + 3, 24.2, 0.7, 0.7, 1); ell(x + 7.8, 24.2, 0.7, 0.7, 1);
      rect(x + 2.8, 30, 5.6, 22, 0.12);
      poly([[x + 2.8, 30], [x + 5.6, 26.6], [x + 8.4, 30]], 0.12);
      path([[x + 2.8, 52], [x + 8.4, 52], [x + 8.4, 30], [x + 5.6, 26.6]], 0.95);
      path([[x + 5.6, 32], [x + 5.6, 49]], 0.75, 2);
      path([[x + 3.6, 40.5], [x + 7.6, 40.5]], 0.75, 2);
      ell(x + 5.6, 40.5, 1.5, 1.5, 0.9);
      rect(x, 56, 11, 4.4, 0.55);
      stroke(x, 56.4, x + 11, 56.4, 1, 2);
    });
    part(() => { rect(x + 4, 12.4, 3, 2, 0.5); ball(x + 5.5, 11, 2.9, 2.9, 0.12, 1); });
  }
  const BASE = bake(() => {
    part(() => {
      rect(12, 19, 44, 24, 0.44);
      for (let y = 19; y < 43; y += 8) { stroke(12, y + 0.5, 56, y + 0.5, 0.8); rect(12, y + 6.4, 44, 1.6, 0.08); }
      for (let i = 0; i < 4; i++) {
        path([[15 + i * 11, 22.6], [18 + i * 11, 22], [23 + i * 11, 22.8]], 0.1);
        path([[18 + i * 9, 30], [21 + i * 9, 31], [25 + i * 9, 30.4]], 0.85);
        path([[14 + i * 11, 38], [20 + i * 11, 38.6]], 0.1);
      }
    });
    part(() => { rect(12, 16, 44, 4, (x, y) => (y < 17.2 ? 0.95 : y > 18.8 ? 0.15 : 0.55)); });
    part(() => {
      poly([[11, 40], [57, 40], [60.4, 48.4], [7.6, 48.4]], 0.72);
      stroke(12, 41, 56, 41, 1, 2);
      path([[11, 45], [26, 44.6], [34, 45.4], [57, 45]], 0.2);
      path([[14, 47], [24, 46.8]], 0.2); path([[44, 46.6], [55, 47]], 0.2);
    });
    part(() => { rect(8, 49, 52, 5.4, (x, y) => (y < 50 ? 1 : y > 53 ? 0.08 : 0.45)); });
    part(() => { rect(17, 54.4, 34, 3, 0.2); });
    part(() => {
      rect(32.6, 39, 11.6, 6, (x, y) => (y < 41 ? 0.42 : 0.14));
      stroke(36, 42.6, 40.6, 42.6, 1, 2); stroke(38.3, 40.4, 38.3, 44.6, 1, 2);
    }, 1);
    side(2.6);
    side(54.4);
  });
  function scene(f) {
    g.set(BASE);
    const pos = -18 + ((f + 22) % 48) * 2.2;
    for (let Y = 3; Y < S - 3; Y++) {
      for (let X = 3; X < S - 3; X++) {
        const i = Y * S + X, v = g[i];
        if (v < 0.05 || v > 0.99) continue;
        const k = CX + (X - H) / K + (CY + (Y - H) / K) * 0.6 - pos;
        if (k < 0 || k >= 18) continue;
        const band = k % 6;
        if (band < 0.8) continue;
        if (k >= 6 && k < 12) g[i] = Math.min(1, v + 0.45);
        else g[i] = (X + Y) % 6 < 2 ? Math.min(1, v + 0.5) : Math.min(1, v + 0.14);
      }
    }
  }
  function fx(f) {
    for (const [x, y, off] of [[20, 42, 0], [46, 44, 16], [28, 17, 32], [50, 27, 8], [16, 50, 24], [8, 11, 40]]) {
      const k = (f + off) % 48;
      if (k < 9) spark(x, y, k < 3 ? 3 : k < 6 ? 6 : 4);
    }
    for (let i = 0; i < 6; i += 2) dot(16 + i * 8 + Math.sin(f * TAU / N + i) * 2, 6 + ((i * 7 + f / 4) % 12), 1);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return church_pew_mono;
},
function(){
const teh_tarik_mono = (() => {
  // 高く注ぐ泡ミルクティー　1bit 12fps 48コマ
  const CX = 34, CY = 33.5, K = 2.16;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  function cup(cx, cy, tilt, foam, f) {
    const co = Math.cos(tilt), si = Math.sin(tilt);
    const at = (u, v) => [cx + u * co - v * si, cy + u * si + v * co];
    const side = cx > 34 ? 1 : -1;
    part(() => {
      const h = [at(side * 8, -4), at(side * 12, -2), at(side * 12, 3), at(side * 7, 5)];
      for (let i = 0; i < 3; i++) seg(h[i][0], h[i][1], h[i + 1][0], h[i + 1][1], 1.35, 1.35, [0.9, 0.55, 0.3][i]);
    });
    part(() => {
      poly([at(-9, -8), at(9, -8), at(7, 9), at(-7, 9)], (x, y) => {
        const u = (x - cx) * co + (y - cy) * si;
        return u < -6.6 ? 0.5 : u < -3.4 ? 1 : u < -0.5 ? 0.82 : u < 3 ? 0.56 : u < 5 ? 0.12 : u < 6.6 ? 0.85 : 0.3;
      });
      path([at(-8.6, -5), at(8.6, -5)], 0, 2);
      path([at(-8.3, -3.8), at(8.3, -3.8)], 1);
      path([at(-7.4, 5.6), at(7.4, 5.6)], 0, 2);
      path([at(-7.2, 7), at(7.2, 7)], 1);
    });
    part(() => {
      const p = [], q = [];
      for (let i = 0; i < 24; i++) {
        p.push(at(Math.cos(i * TAU / 24) * 9.7, -8 + Math.sin(i * TAU / 24) * 3));
        q.push(at(Math.cos(i * TAU / 24) * 7.8, -7.7 + Math.sin(i * TAU / 24) * 1.9));
      }
      poly(p, 1);
      poly(q, 0.4);
      path(q.concat([q[0]]), 0);
      path([at(-5, -7.6), at(-1, -7)], 0.95);
    }, 1);
    if (foam > 0) {
      const b = Math.floor(f / 3) % 2, [fx0, fy] = at(0, -9.4);
      part(() => ball(fx0 - 4, fy, 3.7 + b * 0.6, 2.8 * foam + 0.6, 0.55, 1.1), 1);
      part(() => ball(fx0 + 4, fy, 3.7 + (1 - b) * 0.6, 2.8 * foam + 0.6, 0.55, 1.1), 1);
      part(() => {
        ball(fx0, fy - 2 * foam, 4.6, 3.4 * foam + 0.6, 0.6, 1.15);
        ring(fx0 - 1.4, fy - 1.6 * foam, 0.9);
        ring(fx0 + 2, fy - 2.6 * foam + b, 0.7);
      }, 1);
    }
  }
  function ring(x, y, r) {
    ell(x, y, r, r, 0.2);
    ell(x - 0.15, y - 0.15, r * 0.55, r * 0.55, 1);
  }
  function scene(f) {
    const ph = f * TAU / N, c = Math.cos(ph);
    const yr = 34 - 19 * c, yl = 34 + 19 * c, rightHigh = c > 0;
    const amt = clamp((Math.abs(c) - 0.25) / 0.4, 0, 1);
    const tr = rightHigh ? -0.95 * amt : 0, tl = rightHigh ? 0 : 0.95 * amt;
    const lowX = rightHigh ? 20 : 48, lowY = rightHigh ? yl : yr;
    const hiX = rightHigh ? 48 : 20, hiY = rightHigh ? yr : yl;
    const dir = rightHigh ? -1 : 1;
    cup(20, yl, tl, rightHigh ? amt : 0, f);
    cup(48, yr, tr, rightHigh ? 0 : amt, f);
    if (amt > 0) {
      const sx = hiX + dir * 10, sy = hiY - 1, ex = lowX - dir, ey = lowY - 11;
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, mx = sx + dir * 8, my = sy + 1;
        pts.push([
          (1 - t) * (1 - t) * sx + 2 * t * (1 - t) * mx + t * t * ex + Math.sin(t * 9 - ph * 8) * t * 0.9,
          (1 - t) * (1 - t) * sy + 2 * t * (1 - t) * my + t * t * ey
        ]);
      }
      const r = 1.2 + amt * 1.2;
      part(() => {
        for (let i = 0; i < 24; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, 0.42);
        for (let i = 0; i < 24; i++) {
          if ((((i - f * 2) % 8) + 8) % 8 < 4) stroke(pts[i][0] - 0.8, pts[i][1], pts[i + 1][0] - 0.8, pts[i + 1][1], 1, 2);
        }
      });
    }
  }
  function fx(f) {
    const c = Math.cos(f * TAU / N), rightHigh = c > 0;
    if (Math.abs(c) > 0.25) {
      const ex = (rightHigh ? 20 : 48) + (rightHigh ? 1 : -1), ey = 34 + 19 * Math.abs(c) - 11;
      for (let i = 0; i < 4; i++) {
        const k = ((f + i * 3) % 12) / 12, side = i % 2 ? 1 : -1;
        dot(ex + side * (3 + k * 7), ey - Math.sin(k * Math.PI) * 6, i < 2 ? 2 : 1);
      }
    }
    for (let i = 0; i < 3; i++) {
      const k = ((f + i * 16) % 48) / 48;
      const x = 34 + (i - 1) * 4 + Math.sin(k * TAU) * 2, y = 62 - k * 6;
      if (k < 0.7) dot(x, y, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teh_tarik_mono;
},
function(){
const hammer_bench_mono = (() => {
  // とんとん大工さん台　1bit 12fps 48コマ
  const CX = 37, CY = 33.5, K = 1.88;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  const XS = [14, 27, 41, 54];
  function pattern(n, x0) {
    return (x, y, X, Y) => {
      const u = (x - x0 + 4.5) / 9;
      const sh = clamp(1 - Math.abs(u - 0.32) * 1.5, 0, 1);
      if (n === 0) return 0.55 + sh * 0.5;
      if (n === 1) return ((X + Y) % 7 < 3 ? 0.05 : 0.6 + sh * 0.4);
      if (n === 2) return (X % 4 < 2 && Y % 4 < 2 ? 1 : 0.12 + sh * 0.3);
      return (Y % 5 < 2 ? 0.08 : 0.65 + sh * 0.35);
    };
  }
  function scene(f) {
    const t = f % 12, cur = Math.floor(f / 12) % 4;
    const depth = (i) => {
      const since = (((f - i * 12 - 4) % 48) + 48) % 48;
      if (since < 2) return since === 0 ? 0.6 : 1;
      if (since < 30) return 1;
      if (since < 34) return 1 - (since - 29) / 4;
      return 0;
    };
    XS.forEach((x, i) => {
      const bot = 48 + depth(i) * 9;
      part(() => { rect(x - 4.3, 46, 8.6, bot - 46, pattern(i, x)); ell(x, bot, 4.3, 2, pattern(i, x)); });
    });
    part(() => {
      rect(6, 41, 57, 7.4, (x, y) => (y < 42 ? 0.9 : y > 47 ? 0.25 : 0.62));
      path([[10, 44], [17, 43.6], [24, 44.4]], 0.05); path([[30, 45.6], [40, 45], [50, 45.4]], 0.05); path([[52, 43.4], [59, 43.6]], 0.05);
    });
    part(() => {
      poly([[10, 34.6], [58, 34.6], [63.4, 41.4], [4.6, 41.4]], 0.84);
      stroke(11, 35.6, 57, 35.6, 1);
      path([[9, 39.6], [20, 39.2]], 0.35); path([[47, 39.4], [60, 39.8]], 0.35);
    });
    part(() => { rect(6, 48.4, 5.4, 14, cyl(6, 5.4, 0.15, 0.85)); });
    part(() => { rect(57.6, 48.4, 5.4, 14, cyl(57.6, 5.4, 0.15, 0.85)); });
    XS.forEach((x, i) => {
      const h = 11 - depth(i) * 9;
      part(() => ell(x, 38, 5.8, 2.4, 0), 0);
      part(() => {
        rect(x - 4.3, 38 - h, 8.6, h + 0.6, pattern(i, x));
        ell(x, 38.4, 4.3, 1.6, pattern(i, x));
      });
      part(() => { ell(x, 38 - h, 4.5, 2.3, [0.95, 0.7, 0.4, 0.82][i]); stroke(x - 2.6, 37.4 - h, x - 0.6, 36.8 - h, 1, 2); }, 1);
    });
    let mx, lift;
    if (t < 4) { mx = XS[cur]; lift = [0.6, 1, 0.45, 0][t]; }
    else if (t < 6) { mx = XS[cur]; lift = 0; }
    else {
      const k = (t - 5) / 7;
      mx = XS[cur] + (XS[(cur + 1) % 4] - XS[cur]) * k;
      lift = Math.sin(k * Math.PI) * 0.4 + k * 0.6;
    }
    const headY = (t >= 4 && t < 6 ? 30 : 21) - lift * 11;
    part(() => {
      const hy = headY, ey = hy - 9 + lift * 2;
      seg(mx + 4, hy, mx + 15, ey, 1.6, 2.1, 0.72);
      stroke(mx + 4, hy - 0.8, mx + 14.6, ey - 0.8, 1);
    });
    part(() => {
      rect(mx - 8, headY - 4.6, 16, 9.2, (x, y) => clamp(1.05 - Math.abs(y - headY + 1.6) * 0.14, 0.3, 1));
      rect(mx - 4.8, headY - 4.6, 1.8, 9.2, 0.05);
      rect(mx + 3, headY - 4.6, 1.8, 9.2, 0.05);
      path([[mx - 1.6, headY + 1], [mx + 1.6, headY + 1.4]], 0.15);
    });
    for (const s of [-1, 1]) part(() => { ell(mx + s * 8, headY, 2.2, 4.8, s < 0 ? 0.92 : 0.5); ell(mx + s * 8, headY, 0.9, 2.2, s < 0 ? 0.6 : 0.2); }, 1);
  }
  function fx(f) {
    const t = f % 12, cur = Math.floor(f / 12) % 4;
    if (t >= 4 && t < 8) {
      const r = t - 3;
      for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.7], [0.8, -0.7]]) {
        wline([[XS[cur] + dx * (8 + r), 33 + dy * (r + 2)], [XS[cur] + dx * (10 + r), 33 + dy * (r + 4)]], 1);
      }
    }
    if (t >= 4 && t < 9) spark(XS[(cur + 2) % 4], 60, 4);
    if (t >= 5 && t < 9) { dot(XS[cur] - 7, 56 + (t - 5), 1); dot(XS[cur] + 7, 56 + (t - 5), 1); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hammer_bench_mono;
},
function(){
const biathlon_target_mono = (() => {
  // バイアスロンの五連的　1bit 12fps 48コマ
  const CX = 34, CY = 33.5, K = 2.07;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  const BASE = bake(() => {
    part(() => { rect(13, 41, 5.4, 16, cyl(13, 5.4, 0.15, 0.85)); });
    part(() => { rect(50, 41, 5.4, 16, cyl(50, 5.4, 0.15, 0.85)); });
    part(() => {
      area(3, 50, 65, 65, (x, y) => {
        const w = Math.sin((x - 3) / 62 * Math.PI);
        const top = 55 - w * 3 - Math.sin(x * 0.33) * 1.2, bot = 58 + w * 5;
        if (y < top || y > bot) return null;
        if (y < top + 2.4) return 1;
        return y > bot - 2 ? 0.55 : y > top + 5 ? 0.8 : 0.95;
      });
      path([[10, 58], [14, 57], [19, 58.4]], 0.3); path([[44, 57], [50, 58.4], [57, 57.6]], 0.3);
    });
    part(() => {
      rect(4, 23, 60, 20.4, 0.25);
      rect(6, 25, 56, 16, 0.68);
      stroke(6, 25.6, 62, 25.6, 0.15, 2);
      stroke(4.6, 23.6, 63.4, 23.6, 0.9);
      for (const x of [7.4, 60.6]) { ell(x, 27, 0.8, 0.8, 0); ell(x, 39, 0.8, 0.8, 0); }
    });
    part(() => {
      rect(4, 19.6, 60, 3.6, 1);
      for (let x = 7; x < 62; x += 7) ball(x, 21, 4.2, 2.9, 0.65, 1.15);
    });
    part(() => { seg(8, 20, 8, 7.4, 0.9, 0.9, 0.7); ell(8, 7, 1.4, 1.4, 1); });
  });
  function lit(f, i) {
    return f - (4 + i * 7) >= 0 && f < 44;
  }
  function scene(f) {
    g.set(BASE);
    for (let i = 0; i < 5; i++) {
      const x = 12 + i * 11, y = 33, since = f - (4 + i * 7);
      let closed = 0;
      if (since >= 0 && f < 44) closed = since === 0 ? 0.4 : since === 1 ? 0.75 : 1;
      if (f >= 44) closed = 1 - (f - 43) / 4;
      part(() => {
        ell(x, y, 5.3, 5.3, 0);
        ell(x, y, 4.5, 4.5, 1);
        ell(x, y, 3.3, 3.3, 0);
        stroke(x - 1.8, y - 1.2, x - 0.8, y - 2.2, 1);
      }, 1);
      if (closed > 0) {
        const top = y + 4.4 - closed * 9;
        part(() => {
          ell(x, y, 4.4, 4.4, (a, b) => (b < top ? null : b < top + 1 ? 0.5 : a + b > x + y + 3 ? 0.72 : 1));
          if (closed === 1) { stroke(x - 2.4, y, x + 2.4, y, 0.15, 2); ell(x, y, 0.9, 0.9, 0); }
        }, 0);
      }
      part(() => { ball(x, 27.6, 1.5, 1.5, lit(f, i) ? 0.95 : 0, lit(f, i) ? 1 : 0.3); }, 1);
    }
    const w = Math.floor(f / 4) % 2;
    part(() => {
      poly([[9, 7.8], [19.6, 9 + w], [16, 12], [19.6, 15 - w], [9, 15.2]], (x) => (x > 14 ? 0.18 : 0.4));
      stroke(10, 9.2, 16, 10.2 + w, 1);
    });
  }
  function fx(f) {
    for (let i = 0; i < 5; i++) {
      const x = 12 + i * 11, y = 33, since = f - (4 + i * 7);
      if (since < 0 || since >= 5) continue;
      if (since < 2) spark(x, y, since * 3 + 6);
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + i;
        dot(x + Math.cos(a) * (3 + since * 1.8), y + Math.sin(a) * (3 + since * 1.8), k % 2 ? 1 : 2);
      }
    }
    for (let i = 0; i < 12; i++) {
      const x = 5 + (i * 17) % 58 + Math.sin(f * TAU / N + i) * 2;
      const y = 3 + ((i * 11 + f * (i % 2 ? 1 : 2) / 2) % 24);
      if (y < 17) dot(x, y, i % 3 ? 1 : 0);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return biathlon_target_mono;
}
]);
