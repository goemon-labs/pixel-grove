window.pixelBatch("5541-mono",[
function(){
const fufu_soup_mono = (() => {
  // もちもちフフと辛味スープ　1bit 12fps 48コマ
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

  const BASE = bake(() => {
    part(() => {
      area(4, 40, 64, 63, (x, y) => {
        const nx = (x - 34) / 29.4, ny = (y - 41) / 21.4, d = nx * nx + ny * ny;
        if (d > 1 || y < 41) return null;
        const v = -0.5 * nx - 0.3 * ny + 0.75 * Math.sqrt(1 - d);
        return clamp(0.06 + v * 0.68, 0.06, 0.82);
      });
      for (let x = 10; x < 60; x += 6) {
        const y = 53 + 3 * Math.sin((x - 4) / 60 * Math.PI);
        stroke(x, y, x + 3, y + 2.4, 0, 2); stroke(x + 3, y + 2.4, x + 6, y, 1);
        ell(x + 3, y - 1.6, 0.7, 0.7, 0.95);
      }
      path([[8, 50], [14, 51.8], [24, 53], [34, 53.4], [46, 52.6], [56, 50.8], [60.6, 49]], 0);
    });
    part(() => { ell(34, 41, 29.4, 11.4, 0.55); });
    part(() => { ell(34, 40, 29, 10.4, (x, y) => (y < 40 ? 0.92 : 0.75)); }, 1);
    part(() => { ell(34, 41, 26, 8.6, 0); }, 0);
  });
  function scene(f) {
    g.set(BASE);
    const ph = f * TAU / N;
    part(() => {
      ell(34, 42, 25, 7.4, (x, y) => {
        const w = Math.sin(x * 0.45 + ph * 2) + Math.sin(y * 0.9 - ph);
        return w > 1.35 ? 0.85 : w > 0.6 ? 0.48 : w < -1.3 ? 0.04 : 0.22;
      });
    }, 0);
    const bob = Math.sin(ph * 2) * 0.8;
    const fufu = (x, y, rx, ry) => {
      part(() => { ball(x, y, rx, ry, 0.38, 1.16); });
      part(() => { path([[x - rx + 0.6, y + ry - 1], [x - rx * 0.4, y + ry], [x + rx * 0.4, y + ry], [x + rx - 0.6, y + ry - 1]], 0.9, 2); }, 1);
    };
    fufu(22, 37 + bob, 10.2, 8.7);
    fufu(34, 42 - bob, 8.7, 6.7);
    for (const [x, y, a] of [[47, 45, 0.5], [51, 41.6, -0.6], [15, 45, -0.3], [28, 47.4, 0.2]]) part(() => { ell(x, y, 1.9, 1, 0.82, a); stroke(x - 1.2, y, x + 1.2, y, 0.1); }, 1);
    const t = f % 48;
    const dip = t < 12 ? 0 : t < 22 ? (t - 12) / 10 : t < 30 ? 1 : t < 40 ? 1 - (t - 30) / 10 : 0;
    const hx = 47 - dip, hy = 21 + dip * 19;
    part(() => {
      ball(hx, hy + 1, 4.2, 3.6, 0.6, 1.15);
      if (dip > 0.95 || (t >= 30 && t < 40)) ell(hx, hy + 3, 3.4, 1.4, 0.2);
    });
    const skin = lin(hx - 3, hy - 14, hx + 14, hy - 2, 0.82, 0.42);
    part(() => { seg(hx + 6, hy - 7, hx + 13, hy - 14, 4.5, 4.1, skin); stroke(hx + 9.4, hy - 13.4, hx + 13.6, hy - 9.2, 0.15, 2); });
    part(() => { seg(hx + 2, hy - 8, hx + 8, hy - 8, 2.7, 2.7, skin); seg(hx + 7, hy - 4, hx + 4, hy + 1, 2.3, 1.7, skin); });
    part(() => { seg(hx + 2, hy - 8, hx - 3, hy - 2, 2.3, 1.7, skin); stroke(hx - 3.6, hy - 2.6, hx - 2.4, hy - 1.4, 1, 2); }, 1);
    if (dip > 0.9) {
      const q = f % 6;
      part(() => { stroke(hx - 6 - q, hy + 4, hx - 4 - q, hy + 3, 1, 2); stroke(hx + 5 + q, hy + 4, hx + 3 + q, hy + 3, 1, 2); }, 1);
    }
  }
  function fx(f) {
    const ph = f * TAU / N;
    for (const [x, off] of [[14, 0], [26, 16], [36, 32]]) {
      const k = ((f + off) % 48) / 48, len = 4 + Math.sin(k * Math.PI) * 9;
      const pts = [];
      for (let i = 0; i <= len; i += 1.5) {
        const y = 28 - k * 14 - i;
        if (y > 3) pts.push([x + Math.sin(y * 0.4 + ph * 2) * 2.4, y]);
      }
      if (pts.length > 1) wline(pts, 1);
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
return fufu_soup_mono;
},
function(){
const knife_sharpener_electric_mono = (() => {
  // 電動の包丁研ぎ器　1bit 12fps 48コマ
  const CX = 35.5, CY = 40, K = 2.12;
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

  function scene(f) {
    const ph = f * TAU / N, slide = Math.sin(ph * 2), bx = slide * 8;
    part(() => { poly([[10, 39], [13, 35], [55, 35], [58, 39]], 0.62); });
    part(() => { rect(13, 59.4, 8, 3, 0.12); rect(48, 59.4, 8, 3, 0.12); });
    part(() => {
      rect(10, 39, 49, 21, (x, y) => (y > 54 ? 0.25 : x < 12 ? 1 : x > 56 ? 0.4 : y < 41 ? 0.95 : 0.74));
      stroke(10.6, 53.6, 58.4, 53.6, 0, 2);
    });
    part(() => { rect(16, 35.6, 16, 2.6, 0); rect(38, 35.6, 14, 2.6, 0); }, 0);
    const x = 18 + bx;
    part(() => {
      poly([[x - 8, 35.4], [x - 4, 30.6], [x + 3, 26.8], [x + 13, 25], [x + 30, 24.8], [x + 30, 35.4]], (a, b) => (b > 32 ? 1 : 0.72));
      path([[x - 5, 31.6], [x + 3, 27.4], [x + 13, 25.8], [x + 29, 25.6]], 0.08, 3);
      stroke(x - 4, 32, x + 29, 32, 0);
      stroke(x + 6, 29.2, x + 16, 29.2, 1, 2); stroke(x + 19, 29.2, x + 22, 29.2, 1, 2);
    });
    const h = 48 + bx, he = h + 12 - Math.max(0, bx - 2);
    part(() => {
      seg(h, 28.6, he, 28.6, 3.5, 3.3, 0.14);
      stroke(h, 26.2, he - 2, 26.2, 0.85, 2);
      ell(h + 2.4, 29, 1.1, 1.1, 1); ell(h + 7, 29, 1.1, 1.1, 1);
    });
    part(() => { rect(h - 2.4, 24.2, 3.2, 10.8, cyl(h - 2.4, 3.2, 0.3, 1)); });
    part(() => { rect(14, 37, 21, 3, (a, b) => (b < 38.2 ? 1 : 0.5)); });
    part(() => { rect(37, 37, 17, 3, (a, b) => (b < 38.2 ? 1 : 0.5)); });
    part(() => { ball(27, 49, 9, 9, 0.45, 1.1); ell(27, 49, 7, 7, 0); });
    part(() => {
      ell(27, 49, 5.8, 5.8, (a, b, X, Y) => (hash(X, Y) > 0.7 ? 0.95 : 0.6));
      for (let i = 0; i < 4; i++) {
        const an = ph * 6 + i * TAU / 4;
        stroke(27 + Math.cos(an) * 2, 49 + Math.sin(an) * 2, 27 + Math.cos(an) * 5.4, 49 + Math.sin(an) * 5.4, 0, 2);
      }
      ball(27, 49, 2, 2, 0.25, 1);
    }, 1);
    part(() => { rect(41.6, 42.6, 12.6, 5.6, 0); rect(43, 44, 10, 3, 0.3); rect(43.4, 44.4, 2 + (f % 24) / 3, 2.2, 1); }, 1);
    part(() => { ball(45, 52.4, 2.4, 2.4, f % 16 < 10 ? 0.9 : 0, f % 16 < 10 ? 1 : 0.35); }, 2);
    part(() => { ball(52, 52.4, 2.4, 2.4, 0.15, 0.7); }, 2);
    part(() => { for (let i = 0; i < 3; i++) stroke(14, 56 + i * 1.4, 22, 56 + i * 1.4, 0.8); }, 0);
  }
  function fx(f) {
    const bx = Math.sin(f * TAU / N * 2) * 8;
    for (let i = 0; i < 9; i++) {
      const k = ((f * 2 + i * 5) % 12) / 12, dir = i % 2 ? 1 : -1;
      const x = 24 + dir * (2 + k * (9 + (i % 3) * 4));
      const y = 36 - Math.sin(k * 2.4) * (6 + (i % 4) * 4) + k * 4;
      if (k < 0.55) wline([[x, y], [x - dir * 1.6, y + 1.4]], k < 0.3 ? 1 : 0);
      else dot(x, y, 1);
    }
    const gx = 17 + bx + (f % 12) * 2.4;
    if (gx < 47 + bx) spark(gx, 33, 4);
    if (f % 6 < 3) spark(24, 36, 6);
    for (let i = 0; i < 3; i++) {
      const y = 44 + i * 5 + (f % 4 < 2 ? 0 : 1);
      wline([[7 - (i === 1 ? 2 : 0), y], [8.4 - (i === 1 ? 2 : 0), y]], 0);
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
return knife_sharpener_electric_mono;
},
function(){
const tape_glue_roller_mono = (() => {
  // ころがすテープのり　1bit 12fps 48コマ
  const CX = 34, CY = 36, K = 2.12;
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

  function gear(x, y, r, a, base, spoke) {
    part(() => {
      ell(x, y, r, r, base);
      ell(x, y, r - 1.5, r - 1.5, spoke);
      for (let i = 0; i < 3; i++) {
        const k = a + i * TAU / 3;
        seg(x, y, x + Math.cos(k) * (r - 1.2), y + Math.sin(k) * (r - 1.2), 1.1, 1.1, base);
      }
      ball(x, y, 2.3, 2.3, 0.6, 1.1);
      ell(x, y, 0.7, 0.7, 0);
    });
  }
  function scene(f) {
    const pull = f < 32 ? (1 - Math.cos(f / 31 * Math.PI)) / 2 : f < 38 ? 1 : (1 - Math.cos((48 - f) / 10 * Math.PI)) / 2;
    const lift = f < 34 ? 0 : Math.sin((f - 34) / 14 * Math.PI) * 7;
    const dx = pull * 13;
    part(() => {
      poly([[6, 50], [62, 50], [65.4, 62], [2.6, 62]], (x, y) => (y > 60.4 ? 0.7 : 1));
      stroke(8, 58.6, 60, 58.6, 0.55);
      for (let x = 10; x < 58; x += 4) stroke(x, 60, x + 1, 60, 0.3);
    });
    const end = f < 34 ? 17 + dx : 34;
    part(() => {
      rect(12, 52.6, end - 12, 4.6, (x, y, X) => (y < 53.6 ? 0.9 : y > 56.2 ? 0.15 : X % 6 < 2 ? 0.85 : 0.42));
    }, 1);
    const x = dx, y = -lift;
    part(() => {
      poly([[13 + x, 53 + y], [18 + x, 45 + y], [25 + x, 50 + y], [18 + x, 55 + y]], 0.35);
      ball(17 + x, 53 + y, 3.2, 3.2, 0.5, 1.1);
    });
    part(() => {
      poly([[16 + x, 44 + y], [15 + x, 33 + y], [20 + x, 22 + y], [30 + x, 15 + y], [40 + x, 15 + y], [46 + x, 22 + y], [47 + x, 33 + y], [42 + x, 41 + y], [28 + x, 47 + y], [21 + x, 50 + y]], (a, b) => {
        const v = (a - x) + (b - y);
        return v < 52 ? 1 : v > 80 ? 0.72 : 0.88;
      });
    });
    const spin = pull * TAU * 2.5;
    part(() => stroke(24 + x, 24 + y, 37 + x, 18 + y, 0.2, 2), 0);
    gear(33 + x, 27 + y, 10.2, spin, 0.18, 0.62);
    gear(25 + x, 39 + y, 6.8, spin * 1.6, 0.34, 0.92);
    part(() => { seg(27 + x, 36 + y, 20 + x, 46 + y, 1.3, 1.3, 0.45); }, 1);
    part(() => stroke(39 + x, 33 + y, 28 + x, 42 + y, 0.2, 2), 0);
    part(() => {
      seg(40 + x, 15 + y, 47 + x, 22 + y, 2.6, 2.6, 0.2);
      seg(47 + x, 22 + y, 48.2 + x, 33 + y, 2.6, 2.6, 0.2);
      path([[41 + x, 13.8 + y], [47.4 + x, 20 + y], [49 + x, 24 + y]], 1, 2);
      for (let i = 0; i < 4; i++) stroke(46.6 + x + i * 0.2, 24 + y + i * 2.4, 49.6 + x + i * 0.2, 23.8 + y + i * 2.4, 0.75);
    });
    part(() => {
      stroke(18.6 + x, 31 + y, 22.6 + x, 23 + y, 1, 2);
      stroke(18.4 + x, 35 + y, 18.4 + x, 37 + y, 1, 2);
      stroke(31 + x, 16.6 + y, 37 + x, 16.6 + y, 1, 2);
    }, 0);
  }
  function fx(f) {
    const pull = f < 32 ? (1 - Math.cos(f / 31 * Math.PI)) / 2 : f < 38 ? 1 : (1 - Math.cos((48 - f) / 10 * Math.PI)) / 2;
    const dx = pull * 13;
    if (f < 32 && f % 8 < 4) spark(10, 49, 4);
    if (f >= 30 && f < 40) spark(17 + dx, 46, f % 4 < 2 ? 6 : 3);
    if (f < 32 && pull > 0.1) { wline([[5 + dx, 27], [10 + dx, 27]], 1); wline([[7 + dx, 34], [11 + dx, 34]], 0); }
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
return tape_glue_roller_mono;
},
function(){
const speed_bump_mono = (() => {
  // 道路の減速帯　1bit 12fps 48コマ
  const CX = 34, CY = 35.5, K = 2.12;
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

  const bumpH = (x) => {
    const u = (x - 34) / 13;
    return Math.abs(u) < 1 ? Math.sqrt(1 - u * u) * 6 : 0;
  };
  const BASE = bake(() => {
    part(() => {
      poly([[8, 41], [60, 41], [65.4, 55.4], [2.6, 55.4]], (x, y, X, Y) => {
        const h = hash(X >> 1, Y >> 1);
        return h > 0.92 ? 0.95 : h < 0.1 ? 0.1 : 0.52;
      });
      rect(2.6, 55, 63, 6.4, 0.16);
      stroke(9, 42, 59, 42, 0.85);
      stroke(3.4, 55.4, 65, 55.4, 1, 2);
      for (let x = 6; x < 62; x += 12) rect(x, 48.6, 5.4, 1.6, 1);
    });
    part(() => {
      area(17, 34, 52, 57, (x, y) => {
        for (let k = 0; k <= 14; k += 0.5) {
          const xx = x - (k - 7) * 0.35, h = bumpH(xx);
          if (h > 0 && Math.abs(y - (42 + k - h)) < 0.45) {
            const stripe = Math.floor((xx - 19) / 4.8) % 2;
            const lit = xx < 27 ? 0 : xx < 38 ? 1 : 2;
            return stripe ? [0.28, 0.12, 0][lit] : [1, 0.93, 0.7][lit];
          }
        }
        return null;
      });
    });
    part(() => {
      area(20, 46, 51, 57, (x, y) => {
        const xx = x - 2.45, h = bumpH(xx);
        if (h <= 0 || y > 56 || y < 56 - h) return null;
        return Math.floor((xx - 19) / 4.8) % 2 ? 0 : 0.5;
      });
    });
  });
  function scene(f) {
    g.set(BASE);
    const ph = f * TAU / N;
    const wx = 34 - 18 * Math.cos(ph), dir = Math.sin(ph) >= 0 ? 1 : -1, past = (wx - 34) * dir;
    const hop = past > 7 && past < 21 ? Math.sin((past - 7) / 14 * Math.PI) * 7 : 0;
    let ground = 51;
    for (let d = -8; d <= 8; d++) ground = Math.min(ground, 49 - bumpH(wx + d - 1) + 2 - Math.sqrt(Math.max(0, 81 - d * d)) + 9);
    const cy = ground - 9 - hop, cx = wx, rot = wx / 9;
    const squash = past >= 21 ? Math.max(0, 1 - (past - 21) / 4) : 0;
    part(() => {
      ell(cx, cy, 9.6 + squash, 9.6 - squash, 0.08);
      for (let i = 0; i < 12; i++) {
        const a = rot + i * TAU / 12;
        stroke(cx + Math.cos(a) * 7.2, cy + Math.sin(a) * (7.2 - squash), cx + Math.cos(a) * 8.8, cy + Math.sin(a) * (8.8 - squash), 0.8, 2);
      }
    });
    part(() => {
      ball(cx, cy, 5.6, 5.6, 0.5, 1.15);
      for (let i = 0; i < 4; i++) {
        const a = rot + i * TAU / 4;
        ell(cx + Math.cos(a) * 3.3, cy + Math.sin(a) * 3.3, 1.2, 1.2, 0.05);
      }
      ball(cx, cy, 1.7, 1.7, 0.1, 0.8);
    }, 1);
    const sy = cy - squash * 2;
    part(() => {
      area(cx - 14, sy - 15, cx + 14, sy - 2, (x, y) => {
        const d = Math.hypot(x - cx, y - sy);
        if (d < 10.6 || d > 13.8 || y > sy - 4) return null;
        return d > 12.6 ? 0.9 : x > cx + 6 ? 0.2 : 0.5;
      });
    });
    part(() => { seg(cx, cy, cx, sy - 12, 1.3, 1.3, 0.85); }, 1);
    part(() => { ball(cx, cy, 1.9, 1.9, 0.2, 1); }, 1);
    part(() => { ball(cx, sy - 16, 2.8, 2.8, 0.2, 1.1); });
  }
  function fx(f) {
    const ph = f * TAU / N;
    const wx = 34 - 18 * Math.cos(ph), dir = Math.sin(ph) >= 0 ? 1 : -1, past = (wx - 34) * dir;
    const hop = past > 7 && past < 21 ? Math.sin((past - 7) / 14 * Math.PI) * 7 : 0;
    if (Math.abs(Math.sin(ph)) > 0.4) {
      for (let i = 0; i < 3; i++) {
        const x = wx - dir * 12, y = 33 + i * 5 - hop;
        wline([[clamp(x, 3, 65), y], [clamp(x - dir * (2 + (i === 1 ? 2 : 0)), 3, 65), y]], 0);
      }
    }
    if (hop > 3) spark(wx - dir * 6, 52, 5);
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
return speed_bump_mono;
},
function(){
const roc_bird_mono = (() => {
  // 象をつかむ巨鳥ロック　1bit 12fps 48コマ
  const CX = 34, CY = 33, K = 2.02;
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

  function wing(sign, flap) {
    const X = (x) => 34 + sign * x * 0.95;
    const tipY = 22 - flap * 17, elbY = 22 - flap * 10;
    part(() => {
      poly([[X(6), 27], [X(17), elbY - 3], [X(30), tipY], [X(29), tipY + 6], [X(31), tipY + 9.6], [X(25), tipY + 11 - flap], [X(26.4), tipY + 15.6 - flap * 2], [X(20), elbY + 13], [X(20.4), elbY + 18.6 - flap * 2], [X(13), elbY + 15], [X(12), 40], [X(6), 37]], sign < 0 ? 0.3 : 0.18);
      for (let i = 0; i < 5; i++) {
        const k = i / 4, ex = 10 + k * 18, ey = (1 - k) * 35 + k * (tipY + 8);
        stroke(X(8 + k * 12), 29 + (elbY - 24) * k, X(ex), ey + 1, 0, 2);
        stroke(X(9.6 + k * 12), 30 + (elbY - 24) * k, X(ex + 1), ey + 0.4, 0.7);
      }
    });
    part(() => {
      seg(X(5), 27, X(17), elbY, 3.8, 3.2, sign < 0 ? 0.75 : 0.58);
      seg(X(17), elbY, X(29), tipY + 1, 3.2, 1, sign < 0 ? 0.75 : 0.58);
      path([[X(6), 25], [X(17), elbY - 2], [X(28), tipY]], 1, 2);
      for (let i = 1; i < 7; i++) {
        const x = 5 + i * 3.1;
        const y = x < 17 ? 27 + (elbY - 27) * (x - 5) / 12 : elbY + (tipY - elbY) * (x - 17) / 12;
        path([[X(x - 1), y + 0.6], [X(x + 0.4), y + 2.4], [X(x + 1.8), y + 0.4]], 0);
      }
    }, 1);
  }
  function scene(f) {
    const ph = f * TAU / N, flap = Math.sin(ph * 2), bob = -Math.cos(ph * 2) * 1.5;
    wing(-1, flap);
    wing(1, flap);
    part(() => {
      poly([[29, 38 + bob], [39, 38 + bob], [43.4, 50.4 + bob], [37, 47 + bob], [34, 53 + bob], [31, 47 + bob], [24.6, 50.4 + bob]], 0.45);
      stroke(34, 40 + bob, 34, 50 + bob, 0, 2); stroke(31, 40 + bob, 28, 48 + bob, 0, 2); stroke(37, 40 + bob, 40, 48 + bob, 0, 2);
    });
    part(() => {
      ball(34, 31 + bob, 9.7, 12.2, 0.12, 0.78);
      for (let r = 0; r < 4; r++) {
        for (let i = -2; i <= 2; i++) {
          const x = 34 + i * 4 + (r % 2) * 2, y = 29 + r * 3 + bob;
          if (Math.abs(x - 34) < 8 - r * 0.7) path([[x - 1.4, y], [x, y + 1.4], [x + 1.4, y]], 1);
        }
      }
    });
    part(() => {
      ball(34, 18 + bob, 9.2, 8.6, 0.35, 0.95);
      poly([[27, 14 + bob], [23.6, 7.4 + bob], [31, 11 + bob], [34, 5 + bob], [37, 11 + bob], [44.4, 7.4 + bob], [41, 14 + bob], [34, 12 + bob]], 0.9);
      stroke(25.6, 9.6 + bob, 30, 13 + bob, 0.1); stroke(34, 7 + bob, 34, 12 + bob, 0.1); stroke(42.4, 9.6 + bob, 38, 13 + bob, 0.1);
    });
    for (const sx of [-1, 1]) {
      const ex = 34 + sx * 4.6;
      part(() => { ell(ex, 16.6 + bob, 2.3, 2.3, 1); ell(ex - sx * 0.3, 16.9 + bob, 1.3, 1.5, 0); ell(ex - sx * 0.3 - 0.4, 16.2 + bob, 0.45, 0.45, 1); }, 2);
      part(() => stroke(34 + sx * 1.6, 15 + bob, 34 + sx * 8, 11.6 + bob, 0, 3), 0);
    }
    part(() => {
      poly([[31, 18 + bob], [37, 18 + bob], [37.2, 23 + bob], [34, 28.4 + bob], [31.6, 23 + bob]], lin(31, 0, 37.2, 0, 1, 0.55));
      stroke(34, 19 + bob, 34, 22 + bob, 0.3);
      path([[31.6, 22.4 + bob], [34, 23.6 + bob], [37, 22.4 + bob]], 0);
      ell(32.8, 20.4 + bob, 0.4, 0.6, 0); ell(35.4, 20.4 + bob, 0.4, 0.6, 0);
    });
    part(() => {
      poly([[26, 52 + bob], [30, 47 + bob], [37, 48 + bob], [42.4, 52 + bob], [40, 58.6 + bob], [33, 61.4 + bob], [27, 58.4 + bob]], (x, y) => (x + y - bob < 83 ? 0.95 : x + y - bob > 93 ? 0.22 : 0.58));
      path([[30, 51 + bob], [34, 54 + bob], [33, 58.6 + bob]], 0, 1); path([[34, 54 + bob], [39, 53 + bob]], 0, 1);
    });
    for (const sx of [-1, 1]) {
      part(() => {
        const x = 34 + sx * 6;
        seg(34 + sx * 4, 41 + bob, x, 46 + bob, 2.5, 1.9, 0.85);
        seg(x, 46 + bob, x + sx * 3, 52.6 + bob, 1.7, 1, 0.85);
        seg(x, 46 + bob, x - sx, 52.6 + bob, 1.7, 1, 0.85);
        stroke(x + sx * 3, 52.6 + bob, x + sx * 2.4, 55 + bob, 1, 2); stroke(x - sx, 52.6 + bob, x - sx * 1.4, 55 + bob, 1, 2);
      });
    }
  }
  function fx(f) {
    const ph = f * TAU / N;
    for (const [cx, cy, sg] of [[13, 54, 1], [55, 54, -1]]) {
      for (let arc = 0; arc < 2; arc++) {
        const pts = [];
        for (let i = arc * 13; i < arc * 13 + 9; i++) {
          const a = sg * (i * 0.24 + ph * 4), r = 2 + i * 0.28;
          pts.push([cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * 0.7]);
        }
        wline(pts, arc ? 0 : 1);
      }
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
return roc_bird_mono;
},
function(){
const yodeler_mono = (() => {
  // 山に響くヨーデル歌手　1bit 12fps 48コマ
  const CX = 37, CY = 33.5, K = 2.14;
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

  function note(x, y, dbl) {
    part(() => {
      ell(x, y + 7, 2.6, 2, 0, -0.35);
      rect(x + 1.2, y, 1.2, 7, 0);
      if (dbl) { ell(x + 6, y + 6, 2.4, 1.8, 0, -0.35); rect(x + 7.2, y - 1, 1.2, 7, 0); poly([[x + 1.2, y], [x + 8.4, y - 1], [x + 8.4, y + 1.2], [x + 1.2, y + 2.2]], 0); }
      else seg(x + 2, y + 0.4, x + 5, y + 3.4, 0.9, 0.7, 0);
    }, 0);
  }
  function halo(x, y, dbl) {
    ell(x, y + 7, 3.6, 3, 1); rect(x + 0.4, y - 1, 2.8, 8, 1);
    if (dbl) { ell(x + 6, y + 6, 3.4, 2.8, 1); rect(x + 6.4, y - 2, 2.8, 8, 1); rect(x + 1, y - 1.6, 8, 3.6, 1); }
    else seg(x + 2, y + 0.4, x + 5, y + 3.4, 1.9, 1.7, 1);
  }
  function scene(f) {
    const ph = f * TAU / N, sing = Math.floor(f / 6) % 4, open = [3, 5, 2, 4][sing], bob = sing % 2 ? -1 : 0;
    part(() => { seg(19, 51, 17, 59, 3.3, 3.1, 0.85); seg(30, 51, 32, 59, 3.3, 3.1, 0.65); });
    part(() => {
      rect(14.6, 56, 5.6, 4, 1); rect(28.8, 56, 5.6, 4, 1);
      for (const x of [14.6, 28.8]) { stroke(x, 57.4, x + 5.6, 57.4, 0.2); stroke(x, 58.8, x + 5.6, 58.8, 0.2); }
      seg(14, 61.4, 19, 61.4, 2.1, 2.1, 0.12); seg(30, 61.4, 35, 61.4, 2.1, 2.1, 0.12);
    });
    part(() => {
      poly([[15, 46], [34, 46], [35.4, 53.4], [27, 54.4], [24.4, 50], [22, 54.4], [13.6, 53.4]], 0.22);
      stroke(16, 47.4, 33, 47.4, 0.8); stroke(14.6, 52, 22.4, 52.6, 0.95); stroke(27, 52.6, 34.6, 52, 0.95);
    });
    part(() => {
      poly([[15, 31 + bob], [21, 28 + bob], [30, 28 + bob], [36, 33 + bob], [34, 46], [15, 46]], (x) => (x > 31 ? 0.72 : 1));
    });
    part(() => {
      rect(18, 34 + bob, 3.2, 12 - bob, 0.18); rect(28.8, 34 + bob, 3.2, 12 - bob, 0.18);
      poly([[19, 36 + bob], [31, 36 + bob], [32.4, 44.6 + bob], [17.6, 44.6 + bob]], 0.3);
      stroke(20, 37.4 + bob, 30, 37.4 + bob, 1, 2);
      stroke(19, 43.4 + bob, 31, 43.4 + bob, 1, 2);
      for (let i = 0; i < 6; i++) ell(25 + Math.cos(i * TAU / 6) * 1.8, 40.4 + bob + Math.sin(i * TAU / 6) * 1.8, 0.95, 0.95, 1);
      ell(25, 40.4 + bob, 0.8, 0.8, 0.2);
      ell(21, 40.4 + bob, 0.8, 0.8, 0.9); ell(29, 40.4 + bob, 0.8, 0.8, 0.9);
    });
    part(() => {
      rect(14, 45, 22, 3.2, 0.1); rect(22.6, 44.6, 4.8, 4, 1); rect(23.8, 45.8, 2.4, 1.6, 0.15);
    }, 1);
    part(() => {
      seg(17, 32 + bob, 11, 39, 3.3, 2.9, 0.96);
      seg(11, 39, 17, 45, 2.7, 2.1, 0.82);
      ball(18, 45, 2.7, 2.7, 0.55, 1);
      stroke(9.4, 38, 12.6, 41, 0.15);
    });
    part(() => { ball(26, 20 + bob, 10.2, 10.2, 0.68, 1.15); });
    part(() => { ball(17, 21 + bob, 2.5, 3.1, 0.6, 1); stroke(17, 20 + bob, 18, 22 + bob, 0.1); }, 1);
    part(() => {
      poly([[16, 15 + bob], [21, 13 + bob], [23, 17 + bob], [19, 19 + bob], [18, 25 + bob], [15, 22 + bob]], 0.2);
      stroke(17, 16 + bob, 21, 14 + bob, 0.85); stroke(17, 19 + bob, 16.4, 22 + bob, 0.85);
    }, 1);
    part(() => {
      if (f % 48 > 20 && f % 48 < 34) {
        path([[23.8, 19.6 + bob], [25.6, 17.8 + bob], [27.4, 19.6 + bob]], 0, 2); path([[31, 19.6 + bob], [32.8, 17.8 + bob], [34.6, 19.6 + bob]], 0, 2);
      } else {
        for (const x of [25.8, 32.8]) { ell(x, 19.2 + bob, 1.2, 1.7, 0); ell(x - 0.3, 18.5 + bob, 0.45, 0.45, 1); }
      }
      stroke(24, 16 + bob, 27, 15.6 + bob, 0.1, 2); stroke(31.6, 15.6 + bob, 34.4, 16 + bob, 0.1, 2);
      ell(23.4, 23 + bob, 2, 1.3, (x, y, X, Y) => ((X + Y) % 3 === 0 ? 0 : 1));
      ell(35, 23 + bob, 1.3, 1.2, (x, y, X, Y) => ((X + Y) % 3 === 0 ? 0 : 1));
      path([[30, 21 + bob], [31.4, 22.4 + bob], [29.8, 22.8 + bob]], 0.1);
      ell(30, 26.2 + bob, 3, open * 0.55 + 0.7, 0);
      if (open > 2) ell(30, 26.2 + bob + open * 0.3, 1.8, 0.9, 0.55);
    }, 0);
    part(() => {
      poly([[17, 13 + bob], [20, 6 + bob], [27, 4 + bob], [33, 6 + bob], [35, 12 + bob]], lin(19, 4, 35, 14, 0.55, 0.14));
      stroke(21, 7 + bob, 27, 5.2 + bob, 1, 2);
      stroke(27, 5.6 + bob, 28, 9 + bob, 0);
      seg(13, 13 + bob, 39, 12 + bob, 1.9, 1.5, 0.3);
      stroke(18, 10.6 + bob, 34, 9.8 + bob, 1, 3);
    });
    const sw = Math.sin(ph * 4);
    part(() => {
      seg(18, 10 + bob, 11 + sw, 4 + bob, 2.2, 0.9, 1);
      stroke(18, 10 + bob, 11 + sw, 4 + bob, 0);
      stroke(15.6 + sw * 0.4, 7.8 + bob, 15.8 + sw * 0.4, 6 + bob, 0.1); stroke(13.8 + sw * 0.7, 6.4 + bob, 12 + sw, 6.2 + bob, 0.1);
    });
    part(() => { seg(32, 32 + bob, 40, 37 + bob, 3.1, 2.7, 0.92); stroke(38, 34 + bob, 37.4, 38 + bob, 0.15); });
    part(() => {
      seg(40, 37 + bob, 38, 29 + bob, 2.5, 2.1, 0.82);
      seg(38, 29 + bob, 37, 23 + bob, 2.3, 1.5, 0.92);
      stroke(38.6, 27.6 + bob, 39.8, 27.4 + bob, 0.1); stroke(38.2, 25.6 + bob, 39.4, 25.4 + bob, 0.1);
    });
    const ny = 45 - (f % 24) / 2, nx = 49 + Math.sin(ph * 2) * 2;
    part(() => halo(nx, ny + 5, false), 2);
    note(nx, ny + 5, false);
    const my = 8 + Math.sin(ph * 2 + 1) * 2;
    part(() => halo(45, my, true), 2);
    note(45, my, true);
  }
  function fx(f) {
    for (let i = 0; i < 3; i++) {
      const k = ((f + i * 8) % 24) / 24, r = 5 + k * 17;
      const out = [];
      for (let a = -0.75; a <= 0.75; a += 0.15) {
        const x = 37 + Math.cos(a) * r, y = 26 + Math.sin(a) * r;
        if (x > 42 && x < 63) out.push([x, y]);
      }
      if (out.length > 1) wline(out, k < 0.5 ? 1 : 0);
      const r2 = 20 - k * 15;
      for (let a = -0.6; a <= 0.6; a += 0.3) {
        const x = 63 - Math.cos(a) * r2, y = 50 + Math.sin(a) * r2 * 0.8;
        if (x > 42 && x < 63) dot(x, y, k > 0.5 ? 1 : 0);
      }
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
return yodeler_mono;
},
function(){
const payment_terminal_mono = (() => {
  // 店頭の決済端末　1bit 12fps 48コマ
  const CX = 37.5, CY = 34, K = 2.18;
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

  function scene(f) {
    const near = f < 14 ? f / 14 : f < 34 ? 1 : f < 44 ? 1 - (f - 34) / 10 : 0;
    const ease = near * near * (3 - 2 * near), ok = f >= 20 && f < 40;
    part(() => {
      poly([[10, 11], [13, 7], [36, 7], [39, 11], [38, 58], [34, 62], [15, 62], [11, 58]], (x) => (x < 13 ? 0.82 : x > 35 ? 0.14 : 0.36));
      path([[13, 8.2], [35.6, 8.2]], 1, 2);
      path([[37, 12], [36.2, 57], [33.4, 60.6]], 0.7);
      stroke(17, 60, 32, 60, 0.05, 2);
    });
    part(() => { rect(14, 12, 21.4, 19.4, 0); }, 1);
    part(() => { rect(15.4, 13.4, 18.6, 16.6, ok ? 1 : 0.14); }, 1);
    if (ok) {
      const r = f < 22 ? 4 : f < 24 ? 8.2 : 7.4;
      part(() => {
        ell(24.6, 21.6, r, r, 0);
        if (r > 5) path([[20.6, 22], [23.4, 24.8], [29, 18.2]], 1, 4);
      }, 0);
    } else {
      part(() => {
        rect(17, 15, 9, 2.4, 1); stroke(17, 19.6, 32, 19.6, 0.85, 2); stroke(17, 22.4, 27.6, 22.4, 0.85, 2);
        for (let i = 0; i < 3; i++) rect(19 + i * 4.4, 25, 2.4, 2.4, Math.floor(f / 4) % 3 === i ? 1 : 0.4);
        ell(31.4, 16, 1.2, 1.2, 0.8);
      }, 0);
    }
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const x = 15.6 + c * 7, y = 35.6 + r * 6;
        const press = !ok && near === 0 && r === 1 && c === (f % 4 > 1 ? 1 : 0);
        part(() => {
          const face = r === 3 ? [0.22, 0.62, 0.92][c] : 0.95;
          rect(x, y, 4.8, 3.2, press ? 0.35 : face);
          rect(x, y + 3.2, 4.8, 1.2, press ? 0.1 : 0.5);
          if (r < 3) ell(x + 2.4, y + 1.6, 0.7, 0.7, 0.1);
          else stroke(x + 1.2, y + 1.6, x + 3.6, y + 1.6, c === 0 ? 1 : 0);
        });
      }
    }
    part(() => { ell(24.4, 9.8, 1.4, 1.2, ok ? 1 : 0); }, 1);
    const cx = 56 - ease * 8, cy = 32 - ease * 14;
    part(() => {
      poly([[cx - 9, cy - 4], [cx + 6, cy - 9], [cx + 11, cy + 14], [cx - 4, cy + 19]], (x, y) => {
        const d = (x - cx) + (y - cy);
        return d < -4 ? 1 : d > 14 ? 0.42 : 0.7;
      });
      poly([[cx - 8, cy + 1.6], [cx + 7, cy - 3.4], [cx + 8, cy + 1.4], [cx - 7, cy + 6.4]], 0);
      path([[cx - 6, cy - 2], [cx + 2, cy - 4.6]], 0.2);
    });
    part(() => {
      rect(cx - 2.4, cy + 8.6, 7.6, 5.6, 0.97);
      stroke(cx - 2.4, cy + 11.4, cx + 5.2, cy + 11.4, 0); stroke(cx + 1.4, cy + 8.6, cx + 1.4, cy + 14.2, 0);
    }, 2);
  }
  function fx(f) {
    const ok = f >= 20 && f < 40;
    if (f >= 12 && f < 36) {
      for (let k = 0; k < 3; k++) {
        const t = ((f - 12 + k * 4) % 12) / 12, r = 4 + t * 16;
        const pts = [];
        for (let a = -1.5; a <= 0.21; a += 0.17) {
          const x = 40 + Math.cos(a) * r, y = 16 + Math.sin(a) * r;
          if (y > 4 && x < 64) pts.push([x, y]);
        }
        if (pts.length > 1) wline(pts, t < 0.5 ? 1 : 0);
      }
    }
    if (ok && f < 30) {
      for (const [x, y, o] of [[8, 9, 0], [43, 48, 3], [8, 40, 5]]) {
        if ((f + o) % 8 < 5) spark(x, y, (f + o) % 8 < 2 ? 3 : 6);
      }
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
return payment_terminal_mono;
},
function(){
const subway_platform_mono = (() => {
  // 地下鉄のホーム　1bit 12fps 48コマ
  const CX = 34, CY = 34.5, K = 2.22;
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

  const TILE = bake(() => {
    part(() => {
      area(4, 7, 64, 47.4, (x, y) => {
        if (y < 7 || x < 4 || x > 64 || y > 47.4) return null;
        const row = Math.floor((y - 7) / 5), gx = (((x + (row % 2) * 4) % 8) + 8) % 8, gy = (((y - 7) % 5) + 5) % 5;
        if (gy > 4.4 || gx > 7.4) return 0.1;
        return gy < 0.9 ? 1 : gx > 6 || gy > 3.4 ? 0.8 : 0.96;
      });
      rect(4, 7, 60, 3, 0.2); stroke(4, 10.6, 64, 10.6, 0.55, 2);
    });
    part(() => {
      rect(4, 17, 26, 8.4, 0.12);
      stroke(5, 18, 29, 18, 1);
      ell(10, 21.4, 2.8, 2.8, 1); ell(10, 21.4, 1.2, 1.2, 0);
      rect(15, 19.8, 11, 1.4, 1); rect(15, 22.4, 8, 1.2, 0.8);
    });
    part(() => {
      area(30, 13, 64, 47.4, (x, y) => {
        if (y > 47.4 || x > 64 || x < 30) return null;
        const e = Math.hypot((x - 47) / 17, (y - 30) / 16);
        if (y < 30 && e > 1) return null;
        const d = Math.hypot((x - 50) / 13, (y - 36) / 13);
        if (d < 0.6) return 0;
        if (d < 1.05) return d > 0.98 ? 0.35 : 0;
        return d > 1.38 && d < 1.47 ? 0.5 : d > 1.47 ? 0.22 : 0.06;
      });
      const arc = [];
      for (let i = 0; i <= 20; i++) arc.push([47 - Math.cos(i / 20 * Math.PI) * 16, 30 - Math.sin(i / 20 * Math.PI) * 15]);
      path(arc, 0.9);
    });
  });
  function scene(f) {
    g.set(TILE);
    const t = (f + 32) % 48;
    let tx = 99;
    if (t >= 12 && t < 28) { const k = (t - 12) / 16; tx = 60 - (1 - (1 - k) * (1 - k)) * 46; }
    else if (t >= 28 && t < 38) tx = 14;
    else if (t >= 38) { const k = (t - 38) / 10; tx = 14 - k * k * 50; }
    if (t < 16) {
      const r = 0.8 + t / 15 * 2.6, lx = 52 - t * 0.3;
      part(() => { ell(lx - r - 1, 37, r, r, 1); ell(lx + r + 1, 37, r, r, 1); }, 0);
    }
    if (tx < 61) {
      const X = tx;
      const clip = (x0, y0, x1, y1, fn) => area(Math.max(4, x0), y0, Math.min(63.5, x1), y1, (x, y) => (x < Math.max(4, x0) || x > Math.min(63.5, x1) || y < y0 || y > y1 ? null : fn(x, y)));
      part(() => {
        clip(X, 20, X + 70, 47.4, (x, y) => {
          const u = x - X;
          if (u < 8 && y < 20 + (8 - u) * 1.3) return null;
          if (y < 23) return 0.5;
          if (y < 25) return 1;
          if (y >= 39 && y < 42) return 0.18;
          if (y > 44) return 0.14;
          return y > 42 ? 0.55 : 0.82;
        });
        clip(X + 3, 27, X + 10, 35, (x, y) => ((x - X - 3) + (y - 27) * 0.7 < 2 ? null : (x - X) - (y - 27) < 4 ? 0.95 : 0.1));
        const open = t >= 28 && t < 38 ? Math.min(3, Math.min(t - 27, 38 - t)) : 0;
        for (let i = 0; i < 3; i++) {
          const d = X + 14 + i * 19;
          clip(d, 27, d + 8.4, 45, (x, y) => {
            const u = x - d;
            if (open && u > 3 - open && u < 4.4 + open) return Math.abs(u - 4.2) < 0.45 && y > 29 ? 0.1 : y > 39 ? 0.55 : y < 30 ? 1 : 0.86;
            if (u < 0.8 || u > 7.6 || Math.abs(u - 4.2) < 0.5) return 0;
            return y < 37 ? (u - (y - 27) * 0.5 < 0 ? 0.9 : 0.14) : 0.6;
          });
          clip(d + 11, 27, d + 16.4, 36, (x, y) => (x - d - 11 + (y - 27) < 4 ? 0.9 : 0.1));
        }
      });
      if (X + 2 >= 4 && X + 5 <= 63) part(() => rect(X + 2, 39.4, 3, 2.4, 1), 2);
    }
    part(() => {
      rect(4, 47, 60, 3.4, 0.9);
      rect(4, 50.4, 60, 4, (x, y) => {
        const a = (((x - 4) % 3) + 3) % 3;
        return a < 1.3 && (((y - 50.4) % 2) + 2) % 2 < 1.1 ? 0.1 : 0.92;
      });
      rect(4, 54.4, 60, 5, 0.55);
      rect(4, 59.4, 60, 2.8, 0.28);
      stroke(4, 50.4, 64, 50.4, 0, 1); stroke(4, 54.4, 64, 54.4, 0, 2);
      for (let x = 10; x < 63; x += 12) stroke(x, 55, x - 3, 59, 0.1);
    });
    part(() => { rect(12, 9, 4.4, 41, cyl(12, 4.4, 0.25, 1)); stroke(12, 34, 16.4, 34, 0.1); });
    part(() => { rect(11, 46, 6.4, 5.4, cyl(11, 6.4, 0.1, 0.7)); });
    part(() => { rect(55.6, 11.4, 3.4, 3.4, 0.2); }, 2);
  }
  function fx(f) {
    const t = (f + 32) % 48;
    if (t > 7 && t < 16) {
      const r = 0.8 + t / 15 * 2.6, lx = 52 - t * 0.3;
      spark(lx - r - 1, 37, Math.floor((t - 6) / 3) * 3 + 2);
      spark(lx + r + 1, 37, Math.floor((t - 6) / 3) * 3);
    }
    if (t >= 28 && t < 38 && t % 4 < 2) spark(57.3, 13.1, 5);
    else dot(57.3, 13.1, 1);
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
return subway_platform_mono;
},
function(){
const braided_river_mono = (() => {
  // 網目の礫の川　1bit 12fps 48コマ
  const CX = 34, CY = 37, K = 2.12;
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

  const inside = (x, y) => {
    const nx = (x - 34) / 30, ny = (y - 33) / 23;
    return Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(ny), 2.4) + Math.sin(x * 0.5 + y * 0.3) * 0.02 <= 1;
  };
  const CH = [
    [(y) => 34 + Math.sin(y * 0.17 + 0.3) * 17, 2.3],
    [(y) => 33 - Math.sin(y * 0.17 + 0.6) * 15, 2],
    [(y) => 34 + Math.sin(y * 0.29 + 2.6) * 9, 1.5],
    [(y) => 36 + Math.sin(y * 0.11 + 3.6) * 22, 1.1]
  ];
  const water = (x, y) => inside(x, y) && CH.some(([fn, w]) => Math.abs(x - fn(y)) <= w * Math.sqrt(1 + ((fn(y + 0.5) - fn(y - 0.5)) ** 2)));
  const LAND = bake(() => {
    part(() => {
      area(3, 10, 65, 64, (x, y) => {
        if (inside(x, y)) return null;
        let d = -1;
        for (let k = 1; k <= 7; k++) if (inside(x, y - k)) { d = k; break; }
        if (d < 0) return null;
        if (d < 3) return 0.62;
        return Math.sin(x * 0.9 + Math.sin(y)) + Math.sin(y * 2.1 + x * 0.2) > 1.1 ? 0.55 : 0.18;
      });
      area(3, 9, 65, 57, (x, y, X, Y) => {
        if (!inside(x, y)) return null;
        const h = hash(X >> 1, Y >> 1);
        return h > 0.82 ? 0.95 : h < 0.2 ? 0.12 : 0.5;
      });
    });
    for (let j = 0; j < 70; j++) {
      const x = 5 + hash(j, 3) * 58, y = 11 + hash(j, 7) * 44;
      if (!inside(x, y) || !inside(x + 1.5, y + 1.5) || !inside(x - 1.5, y - 1.5)) continue;
      stroke(x - 0.6, y + 0.8, x + 0.8, y + 0.8, 0, 2);
      stroke(x - 0.6, y - 0.1, x + 0.4, y - 0.1, 1, 2);
    }
    for (const [x, y, r] of [[18, 22, 2.6], [45, 17, 2.2], [53, 38, 2.8], [15, 40, 2.2], [37, 47, 2.6], [28, 30, 2], [46, 29, 1.8], [26, 51, 1.8]]) {
      part(() => ball(x, y, r, r * 0.8, 0.2, 1.05));
    }
  });
  const WET = [];
  for (let Y = 3; Y < S - 3; Y++) {
    for (let X = 3; X < S - 3; X++) {
      const x = CX + (X - H) / K, y = CY + (Y - H) / K, e = 1 / K;
      if (water(x, y)) {
        const rim = !water(x - e * 2, y) || !water(x + e * 2, y);
        WET.push(Y * S + X, rim ? 1 : 0, x, y);
      } else if (inside(x, y) && (water(x - e, y) || water(x + e, y) || water(x, y - e) || water(x, y + e))) {
        WET.push(Y * S + X, 2, x, y);
      } else if (!inside(x, y)) {
        for (let d = 1; d <= 6; d++) {
          if (inside(x, y - d)) {
            if (water(x, y - d)) WET.push(Y * S + X, 3, x, y);
            break;
          }
        }
      }
    }
  }
  const BUSH = bake(() => {
    for (const [x, y] of [[9, 30], [58, 26], [44, 52], [21, 14]]) {
      part(() => { ball(x, y, 3.3, 2.7, 0.1, 0.85); ball(x + 3, y + 1, 2.1, 1.9, 0.1, 0.7); ell(x - 1, y - 1, 0.6, 0.6, 1); ell(x + 1.4, y, 0.5, 0.5, 1); });
    }
  });
  function scene(f) {
    g.set(LAND);
    for (let n = 0; n < WET.length; n += 4) {
      const i = WET[n], kind = WET[n + 1], x = WET[n + 2], y = WET[n + 3];
      if (kind === 1 || kind === 2) g[i] = 0;
      else if (kind === 3) g[i] = ((((y - f * 2 + Math.floor(x * 1.3) * 3) % 8) + 8) % 8 < 5.5) ? 1 : 0.4;
      else {
        const k = (((y - f + Math.sin(x * 0.55) * 3) % 8) + 8) % 8;
        g[i] = k < 1.1 && hash(Math.floor(x / 2.5), Math.floor((y - f) / 8)) > 0.3 ? 0.2 : k < 4 ? 1 : 0.88;
      }
    }
    for (let i = 0; i < S * S; i++) if (BUSH[i] >= 0) g[i] = BUSH[i];
  }
  function fx(f) {
    const ph = f * TAU / N;
    CH.forEach(([fn], i) => {
      const y = 12 + ((f + i * 13) % 48) * 0.9, x = fn(y);
      if (inside(x, y)) spark(x, y, (f + i * 13) % 6 < 3 ? 4 : 2);
    });
    for (let i = 0; i < 6; i++) {
      const k = ((f * 2 + i * 8) % 24) / 24;
      dot(12 + i * 9 + Math.sin(ph + i), 57 + k * 7, i % 2 ? 1 : 0);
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
return braided_river_mono;
},
function(){
const honeycomb_pom_mono = (() => {
  // 蜂の巣紙のぽんぽん　1bit 12fps 48コマ
  const CX = 34, CY = 34, K = 2.04;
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

  function scene(f) {
    let o = 1;
    if (f >= 24 && f < 30) o = 1 - (f - 23) / 6;
    else if (f >= 30 && f < 34) o = 0;
    else if (f >= 34 && f < 44) {
      const k = (f - 33) / 10;
      o = 1 - Math.pow(1 - k, 2) + Math.sin(k * Math.PI) * 0.12;
    }
    const cx = 34 + Math.sin(f * TAU / 24) * 2.5, cy = 36;
    const R = 25, rx = Math.max(2.6, R * Math.min(1.06, o)), ry = R - (1 - Math.min(1, o)) * 2;
    part(() => stroke(34, 3, cx, cy - ry, 0.85, 2), 1);
    part(() => { ell(34, 4, 2.6, 2.6, 0.9); ell(34, 4, 1, 1, 0); });
    if (o > 0.08) {
      part(() => {
        area(cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, (x, y) => {
          const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
          if (d > 1.07) return null;
          if (d > 1 + Math.cos(Math.atan2(ny, nx) * 18) * 0.035) return null;
          const lat = Math.asin(clamp(ny, -1, 1));
          const lon = Math.asin(clamp(nx / Math.sqrt(Math.max(0.02, 1 - ny * ny)), -1, 1));
          const v = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d)) + 0.3) / 1.2, 0, 1);
          const rowf = lat / 0.3 + 10, row = Math.floor(rowf);
          const colf = lon / 0.44 + 10 + (row % 2) * 0.5;
          const qx = colf - Math.floor(colf) - 0.5, qy = rowf - row - 0.5;
          const hole = Math.abs(qx) * 1.35 + Math.abs(qy) * 1.15;
          if (hole < 0.4) return qy < -0.08 ? 0 : v * 0.34;
          if (hole < 0.6) return qy > 0 ? 1 : 0.4 + v * 0.6;
          if (hole > 0.9) return v * 0.42;
          return 0.34 + v * 0.72;
        });
      });
    }
    if (o < 0.95) {
      const w = 2.6 * (1 - o) + 0.6;
      for (const s of [-1, 1]) {
        const x = cx + s * (o < 0.1 ? 4 : rx);
        if (o < 0.5) part(() => {
          seg(x, cy - ry, x, cy + ry, w, w, s < 0 ? 0.72 : 0.5);
          stroke(x - 1, cy - ry + 1, x - 1, cy + ry - 1, 1);
          for (let y = cy - ry + 5; y < cy + ry; y += 8) ell(x + 0.6, y, 0.8, 0.8, 0.1);
        });
      }
      if (o < 0.1) part(() => { for (let y = cy - ry + 1; y < cy + ry; y += 1) rect(cx - 2.2, y, 4.4, 1, Math.floor(y) % 3 === 0 ? 0.15 : 0.9); }, 1);
    }
    part(() => { ell(cx, cy - ry, 4.2, 2.1, 0.75); stroke(cx - 2.6, cy - ry - 0.8, cx + 1, cy - ry - 0.8, 1); });
    part(() => { ell(cx, cy + ry, 3.2, 1.7, 0.6); });
    const tl = Math.sin(f * TAU / 24 - 1) * 2;
    part(() => { seg(cx, cy + ry + 1, cx + tl * 0.5, cy + ry + 3.6, 1, 0.9, 0.9); ell(cx + tl * 0.6, cy + ry + 4.6, 1.5, 1.5, 0.8); }, 1);
  }
  function fx(f) {
    const cx = 34 + Math.sin(f * TAU / 24) * 2.5, cy = 36;
    if (f >= 40 || f < 3) {
      const r = f >= 40 ? f - 39 : f + 9;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.4;
        const x = cx + Math.cos(a) * (27 + r * 0.4), y = cy + Math.sin(a) * (26 + r * 0.3);
        if (x > 3 && x < 64 && y > 5 && y < 63) {
          if (r < 4 || r > 9) spark(x, y, 4);
          else dot(x, y, 2);
        }
      }
    } else {
      for (const [x, y, off] of [[8, 14, 0], [60, 20, 8], [9, 56, 14], [59, 55, 4]]) {
        if ((f + off) % 20 < 6) spark(x, y, (f + off) % 20 < 3 ? 3 : 6);
      }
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
return honeycomb_pom_mono;
}
]);
