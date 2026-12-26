window.pixelBatch("5071-mono",[
function(){
const arrow_rain_mono = (() => {
  // 降り注ぐ矢の雨 1bit 12fps 48コマ
  const BASE = 76, DX = 4, DY = 3;
  const S = 156, K = 150 / BASE;
  const OX = 3 + (DX + 0.5) * K - 0.5, OY = 3 + (DY + 0.5) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0 clear, 1 black, 2 white
  const g = new Uint8Array(S * S), m = new Uint8Array(S * S), tn = new Float32Array(S * S);
  const TH = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], (v) => (v + 0.5) / 16);
  let NX = 0, NY = 0, MIR = false;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const lit = (nx, ny) => clamp((-0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.35) / 1.3, 0, 1);
  const rot = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };

  // tone: number | [dark, light] | fn(x, y, nx, ny) ; null from fn leaves the pixel as is
  function raster(x0, y0, x1, y1, hit, tone, o) {
    const lw = o && o.w !== undefined ? o.w : 2, clip = o && o.clip;
    const ax = Math.max(2, Math.floor(OX + x0 * K)), bx = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ay = Math.max(2, Math.floor(OY + y0 * K)), by = Math.min(S - 3, Math.ceil(OY + y1 * K));
    const kind = typeof tone === "number" ? 0 : typeof tone === "function" ? 2 : 1;
    for (let Y = ay; Y <= by; Y++) {
      const y = (Y - OY) / K;
      for (let X = ax; X <= bx; X++) {
        const x = (X - OX) / K, i = Y * S + X;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const v = kind === 0 ? tone : kind === 1 ? tone[0] + (tone[1] - tone[0]) * lit(NX, NY) : tone(x, y, NX, NY);
        if (v === null) continue;
        m[i] = 1; tn[i] = v;
      }
    }
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!m[i]) continue;
        let edge = lw > 0 && !(m[i - 1] && m[i + 1] && m[i - S] && m[i + S]);
        if (!edge && lw > 1) edge = !(m[i - 2] && m[i + 2] && m[i - S - S] && m[i + S + S] && m[i - S - 1] && m[i - S + 1] && m[i + S - 1] && m[i + S + 1]);
        g[i] = edge ? 1 : tn[i] > TH[((Y & 3) << 2) | (X & 3)] ? 2 : 1;
      }
    }
    for (let Y = ay; Y <= by; Y++) m.fill(0, Y * S + ax, Y * S + Math.max(ax, bx + 1));
  }

  function ell(cx, cy, rx, ry, tone, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    raster(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return false;
      NX = u * ca - v * sa; NY = u * sa + v * ca;
      return true;
    }, tone, o);
  }
  // chain of [x, y, radius] joined by tapered segments
  function cap(pts, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) {
      x0 = Math.min(x0, p[0] - p[2]); y0 = Math.min(y0, p[1] - p[2]);
      x1 = Math.max(x1, p[0] + p[2]); y1 = Math.max(y1, p[1] + p[2]);
    }
    const segs = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], r = Math.max(a[2], b[2]);
      segs.push([a[0], a[1], a[2], dx, dy, b[2] - a[2], 1 / (dx * dx + dy * dy || 1),
        Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r]);
    }
    raster(x0, y0, x1, y1, (x, y) => {
      let best = 1;
      let found = false;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        if (x < s[7] || x > s[8] || y < s[9] || y > s[10]) continue;
        let t = ((x - s[0]) * s[3] + (y - s[1]) * s[4]) * s[6];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = s[2] + s[5] * t, u = (x - s[0] - s[3] * t) / r, v = (y - s[1] - s[4] * t) / r, d = u * u + v * v;
        if (d <= best) { best = d; NX = u; NY = v; found = true; }
      }
      return found;
    }, tone, o);
  }
  const tube = (x0, y0, x1, y1, r0, r1, tone, o) => cap([[x0, y0, r0], [x1, y1, r1]], tone, o);
  function curve(a, b, c, r0, r1, tone, o) {
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1], r0 + (r1 - r0) * t]);
    }
    cap(pts, tone, o);
  }
  function poly(p, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    raster(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) { NX = (x - cx) / hw * 0.75; NY = (y - cy) / hh * 0.75; }
      return inside;
    }, tone, o);
  }
  // covers art cells x..x+w-1, y..y+h-1
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }

  // ink: 1 black, 2 white. coordinates below are device pixels
  function block(X, Y, size, ink) {
    const x0 = X - (size >> 1), y0 = Y - (size >> 1);
    for (let y = Math.max(2, y0); y < Math.min(S - 2, y0 + size); y++)
      for (let x = Math.max(2, x0); x < Math.min(S - 2, x0 + size); x++) g[y * S + x] = ink;
  }
  const DXP = (x) => Math.round(OX + x * K), DYP = (y) => Math.round(OY + y * K);
  function line(x0, y0, x1, y1, ink, width) {
    const X0 = DXP(x0), Y0 = DYP(y0), X1 = DXP(x1), Y1 = DYP(y1);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n), Math.round(Y0 + (Y1 - Y0) * k / n), width || 2, ink);
  }
  // white stroke with black casing, readable on any ground
  function cord(x0, y0, x1, y1, width) {
    line(x0, y0, x1, y1, 1, (width || 2) + 2);
    line(x0, y0, x1, y1, 2, width || 2);
  }
  const dot = (x, y, ink, size) => block(DXP(x), DYP(y), size || 2, ink);
  function grain(x, y, size) {
    const X = DXP(x), Y = DYP(y), s = size || 2;
    block(X, Y, s + 2, 1); block(X, Y, s, 2);
  }
  function spark(x, y, r) {
    const X = DXP(x), Y = DYP(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) { block(X + i, Y, 3, 1); block(X, Y + i, 3, 1); }
    for (let i = -r; i <= r; i++) { block(X + i, Y, 1, 2); block(X, Y + i, 1, 2); }
    block(X, Y, 3, 2);
  }

  function flush() {
    for (let Y = 0; Y < S; Y++) {
      for (let X = 0; X < S; X++) {
        const i = Y * S + X, v = g[Y * S + (MIR ? S - 1 - X : X)];
        if (v) out[i] = v === 2 ? WHITE : BLACK;
        else out[i] = X > 0 && X < S - 1 && Y > 0 && Y < S - 1 && (g[Y * S + (MIR ? S - X : X - 1)] || g[Y * S + (MIR ? S - 2 - X : X + 1)] || g[Y * S - S + (MIR ? S - 1 - X : X)] || g[Y * S + S + (MIR ? S - 1 - X : X)]) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const ux = 0.42, uy = 0.91;
  function arrow(tx, ty, buried, shake, dark) {
    const ex = tx - ux * 20 + shake, ey = ty - uy * 20;
    const sx = tx - ux * (buried ? 3 : 0), sy = ty - uy * (buried ? 3 : 0);
    line(ex, ey, sx, sy, 1, 5);
    line(ex, ey, sx, sy, 2, 2);
    if (!buried) poly([[tx + 2, ty + 3], [tx - 4, ty - 2], [tx - ux * 3, ty - uy * 3], [tx + 3, ty - 4]], 0.15, { w: 1 });
    const bx = ex + ux * 6, by = ey + uy * 6;
    for (const d of [-1, 1]) {
      poly([[ex, ey], [ex - uy * 3.4 * d - ux * 0.6, ey + ux * 3.4 * d - uy * 0.6], [bx - uy * 3.4 * d, by + ux * 3.4 * d], [bx + ux * 2, by + uy * 2]],
        d < 0 ? 1.2 : dark);
    }
    dot(ex, ey, 1, 3);
  }
  function scene(f) {
    ell(34, 57, 29, 6, [0.08, 0.7]);
    for (let x = 8; x < 62; x += 5) { dot(x, 57 + (x % 3), 2, 2); dot(x + 1, 57 + (x % 3), 2, 2); dot(x + 2, 60 - (x % 2), 1, 3); }
    const list = [[23, 57], [43, 55], [32, 59], [52, 58], [37, 56], [49, 60], [27, 55], [46, 58], [40, 60]]
      .map((q, i) => ({ x: q[0], y: q[1], o: (i * 16 + i / 3 | 0) % 48, c: [0.25, 0.6, 0.45][i % 3] }));
    const order = list.slice().sort((a, b) => a.y - b.y);
    for (const q of order) {
      const t = (f - q.o + 60) % 48;
      if (t >= 16 && t < 36) {
        line(q.x - 3, q.y, q.x + 2, q.y, 1, 3);
        arrow(q.x, q.y, true, t < 22 ? [2, -2, 1, -1, 1, 0][t - 16] : 0, q.c);
      }
    }
    for (const q of order) {
      const t = (f - q.o + 60) % 48;
      if (t < 16) {
        const d = (16 - t) * 1.9;
        const x = q.x - ux * d, y = q.y - uy * d;
        arrow(x, y, false, 0, q.c);
        for (let k = 0; k < 4; k += 2) grain(x - ux * (23 + k * 2), y - uy * (23 + k * 2), 2);
      }
    }
    for (const q of list) {
      const t = (f - q.o + 60) % 48 - 16;
      if (t >= 0 && t < 8) {
        const r = 3.4 - t * 0.3;
        ell(q.x - 3 - t * 0.9, q.y - 1 - t * 0.4, r, r, [0.6, 1.2], { w: 1 });
        ell(q.x + 3 + t * 0.9, q.y - 1 - t * 0.3, r * 0.9, r * 0.9, [0.6, 1.2], { w: 1 });
        if (t < 3) { grain(q.x - 2, q.y - 6 - t, 3); grain(q.x + 4, q.y - 5 - t, 2); spark(q.x, q.y - 1, 6 - t * 2); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return arrow_rain_mono;
},
function(){
const orbiting_rocks_mono = (() => {
  // 周回する岩の盾 1bit 12fps 48コマ
  const BASE = 72, DX = 2, DY = 2;
  const S = 156, K = 150 / BASE;
  const OX = 3 + (DX + 0.5) * K - 0.5, OY = 3 + (DY + 0.5) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0 clear, 1 black, 2 white
  const g = new Uint8Array(S * S), m = new Uint8Array(S * S), tn = new Float32Array(S * S);
  const TH = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], (v) => (v + 0.5) / 16);
  let NX = 0, NY = 0, MIR = false;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const lit = (nx, ny) => clamp((-0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.35) / 1.3, 0, 1);
  const rot = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };

  // tone: number | [dark, light] | fn(x, y, nx, ny) ; null from fn leaves the pixel as is
  function raster(x0, y0, x1, y1, hit, tone, o) {
    const lw = o && o.w !== undefined ? o.w : 2, clip = o && o.clip;
    const ax = Math.max(2, Math.floor(OX + x0 * K)), bx = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ay = Math.max(2, Math.floor(OY + y0 * K)), by = Math.min(S - 3, Math.ceil(OY + y1 * K));
    const kind = typeof tone === "number" ? 0 : typeof tone === "function" ? 2 : 1;
    for (let Y = ay; Y <= by; Y++) {
      const y = (Y - OY) / K;
      for (let X = ax; X <= bx; X++) {
        const x = (X - OX) / K, i = Y * S + X;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const v = kind === 0 ? tone : kind === 1 ? tone[0] + (tone[1] - tone[0]) * lit(NX, NY) : tone(x, y, NX, NY);
        if (v === null) continue;
        m[i] = 1; tn[i] = v;
      }
    }
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!m[i]) continue;
        let edge = lw > 0 && !(m[i - 1] && m[i + 1] && m[i - S] && m[i + S]);
        if (!edge && lw > 1) edge = !(m[i - 2] && m[i + 2] && m[i - S - S] && m[i + S + S] && m[i - S - 1] && m[i - S + 1] && m[i + S - 1] && m[i + S + 1]);
        g[i] = edge ? 1 : tn[i] > TH[((Y & 3) << 2) | (X & 3)] ? 2 : 1;
      }
    }
    for (let Y = ay; Y <= by; Y++) m.fill(0, Y * S + ax, Y * S + Math.max(ax, bx + 1));
  }

  function ell(cx, cy, rx, ry, tone, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    raster(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return false;
      NX = u * ca - v * sa; NY = u * sa + v * ca;
      return true;
    }, tone, o);
  }
  // chain of [x, y, radius] joined by tapered segments
  function cap(pts, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) {
      x0 = Math.min(x0, p[0] - p[2]); y0 = Math.min(y0, p[1] - p[2]);
      x1 = Math.max(x1, p[0] + p[2]); y1 = Math.max(y1, p[1] + p[2]);
    }
    const segs = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], r = Math.max(a[2], b[2]);
      segs.push([a[0], a[1], a[2], dx, dy, b[2] - a[2], 1 / (dx * dx + dy * dy || 1),
        Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r]);
    }
    raster(x0, y0, x1, y1, (x, y) => {
      let best = 1;
      let found = false;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        if (x < s[7] || x > s[8] || y < s[9] || y > s[10]) continue;
        let t = ((x - s[0]) * s[3] + (y - s[1]) * s[4]) * s[6];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = s[2] + s[5] * t, u = (x - s[0] - s[3] * t) / r, v = (y - s[1] - s[4] * t) / r, d = u * u + v * v;
        if (d <= best) { best = d; NX = u; NY = v; found = true; }
      }
      return found;
    }, tone, o);
  }
  const tube = (x0, y0, x1, y1, r0, r1, tone, o) => cap([[x0, y0, r0], [x1, y1, r1]], tone, o);
  function curve(a, b, c, r0, r1, tone, o) {
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1], r0 + (r1 - r0) * t]);
    }
    cap(pts, tone, o);
  }
  function poly(p, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    raster(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) { NX = (x - cx) / hw * 0.75; NY = (y - cy) / hh * 0.75; }
      return inside;
    }, tone, o);
  }
  // covers art cells x..x+w-1, y..y+h-1
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }

  // ink: 1 black, 2 white. coordinates below are device pixels
  function block(X, Y, size, ink) {
    const x0 = X - (size >> 1), y0 = Y - (size >> 1);
    for (let y = Math.max(2, y0); y < Math.min(S - 2, y0 + size); y++)
      for (let x = Math.max(2, x0); x < Math.min(S - 2, x0 + size); x++) g[y * S + x] = ink;
  }
  const DXP = (x) => Math.round(OX + x * K), DYP = (y) => Math.round(OY + y * K);
  function line(x0, y0, x1, y1, ink, width) {
    const X0 = DXP(x0), Y0 = DYP(y0), X1 = DXP(x1), Y1 = DYP(y1);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n), Math.round(Y0 + (Y1 - Y0) * k / n), width || 2, ink);
  }
  // white stroke with black casing, readable on any ground
  function cord(x0, y0, x1, y1, width) {
    line(x0, y0, x1, y1, 1, (width || 2) + 2);
    line(x0, y0, x1, y1, 2, width || 2);
  }
  const dot = (x, y, ink, size) => block(DXP(x), DYP(y), size || 2, ink);
  function grain(x, y, size) {
    const X = DXP(x), Y = DYP(y), s = size || 2;
    block(X, Y, s + 2, 1); block(X, Y, s, 2);
  }
  function spark(x, y, r) {
    const X = DXP(x), Y = DYP(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) { block(X + i, Y, 3, 1); block(X, Y + i, 3, 1); }
    for (let i = -r; i <= r; i++) { block(X + i, Y, 1, 2); block(X, Y + i, 1, 2); }
    block(X, Y, 3, 2);
  }

  function flush() {
    for (let Y = 0; Y < S; Y++) {
      for (let X = 0; X < S; X++) {
        const i = Y * S + X, v = g[Y * S + (MIR ? S - 1 - X : X)];
        if (v) out[i] = v === 2 ? WHITE : BLACK;
        else out[i] = X > 0 && X < S - 1 && Y > 0 && Y < S - 1 && (g[Y * S + (MIR ? S - X : X - 1)] || g[Y * S + (MIR ? S - 2 - X : X + 1)] || g[Y * S - S + (MIR ? S - 1 - X : X)] || g[Y * S + S + (MIR ? S - 1 - X : X)]) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const rotA = f * Math.PI * 2 / 48;
    const orbit = (a) => rot(34 + 25 * Math.cos(a), 34 + 11 * Math.sin(a), 34, 34, -0.18);
    const ring = (front) => {
      const pts = [];
      for (let k = 0; k <= 36; k++) pts.push(orbit((front ? 0 : Math.PI) + k * Math.PI / 36));
      for (let k = 0; k < 36; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 1, 5);
      for (let k = 0; k < 36; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 2, 2);
      for (let k = 0; k < 220; k++) {
        const a = k * Math.PI * 2 / 220;
        if ((Math.sin(a) >= 0) !== front) continue;
        if (((k - f * 55 / 12) % 55 + 55) % 55 < 8) { const q = orbit(a); dot(q[0], q[1], 2, 4); }
      }
    };
    const rocks = [];
    for (let k = 0; k < 6; k++) {
      const a = rotA + k * Math.PI / 3 + 0.25;
      rocks.push({ k, a, z: Math.sin(a), q: orbit(a) });
    }
    rocks.sort((m, n) => m.z - n.z);
    const rock = (o) => {
      const s = 6 + o.z * 2.2, x = o.q[0], y = o.q[1] + Math.sin(rotA * 3 + o.k * 2);
      const shapes = [
        [[-1, -0.3], [-0.4, -1], [0.6, -0.8], [1, 0.1], [0.5, 0.9], [-0.6, 0.8]],
        [[-0.9, -0.7], [0.2, -1], [1, -0.3], [0.7, 0.7], [-0.2, 1], [-1, 0.3]],
        [[-1, 0], [-0.5, -0.9], [0.4, -1], [0.9, -0.4], [0.8, 0.6], [-0.4, 0.9]]
      ];
      const dim = o.z < -0.3 ? 0.18 : 0;
      poly(shapes[o.k % 3].map((p) => [x + p[0] * s * 1.05, y + p[1] * s]), (px, py) => {
        const u = (px - x) / s, v = (py - y) / s;
        const tone = v < -0.3 - u * 0.3 ? 1.05 : u < -0.15 && v < 0.5 ? 0.7 : u + v > 0.55 ? 0.14 : 0.42;
        return tone - dim;
      });
      line(x - s * 0.15, y - s * 0.3, x + s * 0.2, y + s * 0.5, 1);
      for (let j = 0; j < 4; j += 2) {
        const t = (f + j * 3 + o.k * 5) % 12;
        if (t < 9) grain(x - 3 + j * 2, y + s + 1.6 + t * 0.8, t < 4 ? 3 : 2);
      }
    };
    ring(false);
    for (const o of rocks) if (o.z < 0) rock(o);
    const pl = Math.sin(f * Math.PI / 6);
    ell(34, 34, 7.8 + pl * 0.8, 7.8 + pl * 0.8, (x, y) => 1.45 - Math.hypot(x - 34, y - 34) / 11);
    spark(34, 34, 8 + Math.round(pl * 2));
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 - rotA / 2;
      const r = 11 + ((f + k * 2) % 6);
      grain(34 + Math.cos(a) * r, 34 + Math.sin(a) * r * 0.9, 2);
    }
    ring(true);
    for (const o of rocks) if (o.z >= 0) rock(o);
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      if (t < 10) spark([12, 55, 20, 49][k], [15, 19, 53, 55][k], t < 5 ? 6 : 3);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return orbiting_rocks_mono;
},
function(){
const kei_truck_mono = (() => {
  // 白い軽トラック 1bit 12fps 48コマ
  const BASE = 72, DX = 1, DY = 2;
  const S = 156, K = 150 / BASE;
  const OX = 3 + (DX + 0.5) * K - 0.5, OY = 3 + (DY + 0.5) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0 clear, 1 black, 2 white
  const g = new Uint8Array(S * S), m = new Uint8Array(S * S), tn = new Float32Array(S * S);
  const TH = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], (v) => (v + 0.5) / 16);
  let NX = 0, NY = 0, MIR = false;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const lit = (nx, ny) => clamp((-0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.35) / 1.3, 0, 1);
  const rot = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };

  // tone: number | [dark, light] | fn(x, y, nx, ny) ; null from fn leaves the pixel as is
  function raster(x0, y0, x1, y1, hit, tone, o) {
    const lw = o && o.w !== undefined ? o.w : 2, clip = o && o.clip;
    const ax = Math.max(2, Math.floor(OX + x0 * K)), bx = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ay = Math.max(2, Math.floor(OY + y0 * K)), by = Math.min(S - 3, Math.ceil(OY + y1 * K));
    const kind = typeof tone === "number" ? 0 : typeof tone === "function" ? 2 : 1;
    for (let Y = ay; Y <= by; Y++) {
      const y = (Y - OY) / K;
      for (let X = ax; X <= bx; X++) {
        const x = (X - OX) / K, i = Y * S + X;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const v = kind === 0 ? tone : kind === 1 ? tone[0] + (tone[1] - tone[0]) * lit(NX, NY) : tone(x, y, NX, NY);
        if (v === null) continue;
        m[i] = 1; tn[i] = v;
      }
    }
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!m[i]) continue;
        let edge = lw > 0 && !(m[i - 1] && m[i + 1] && m[i - S] && m[i + S]);
        if (!edge && lw > 1) edge = !(m[i - 2] && m[i + 2] && m[i - S - S] && m[i + S + S] && m[i - S - 1] && m[i - S + 1] && m[i + S - 1] && m[i + S + 1]);
        g[i] = edge ? 1 : tn[i] > TH[((Y & 3) << 2) | (X & 3)] ? 2 : 1;
      }
    }
    for (let Y = ay; Y <= by; Y++) m.fill(0, Y * S + ax, Y * S + Math.max(ax, bx + 1));
  }

  function ell(cx, cy, rx, ry, tone, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    raster(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return false;
      NX = u * ca - v * sa; NY = u * sa + v * ca;
      return true;
    }, tone, o);
  }
  // chain of [x, y, radius] joined by tapered segments
  function cap(pts, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) {
      x0 = Math.min(x0, p[0] - p[2]); y0 = Math.min(y0, p[1] - p[2]);
      x1 = Math.max(x1, p[0] + p[2]); y1 = Math.max(y1, p[1] + p[2]);
    }
    const segs = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], r = Math.max(a[2], b[2]);
      segs.push([a[0], a[1], a[2], dx, dy, b[2] - a[2], 1 / (dx * dx + dy * dy || 1),
        Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r]);
    }
    raster(x0, y0, x1, y1, (x, y) => {
      let best = 1;
      let found = false;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        if (x < s[7] || x > s[8] || y < s[9] || y > s[10]) continue;
        let t = ((x - s[0]) * s[3] + (y - s[1]) * s[4]) * s[6];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = s[2] + s[5] * t, u = (x - s[0] - s[3] * t) / r, v = (y - s[1] - s[4] * t) / r, d = u * u + v * v;
        if (d <= best) { best = d; NX = u; NY = v; found = true; }
      }
      return found;
    }, tone, o);
  }
  const tube = (x0, y0, x1, y1, r0, r1, tone, o) => cap([[x0, y0, r0], [x1, y1, r1]], tone, o);
  function curve(a, b, c, r0, r1, tone, o) {
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1], r0 + (r1 - r0) * t]);
    }
    cap(pts, tone, o);
  }
  function poly(p, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    raster(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) { NX = (x - cx) / hw * 0.75; NY = (y - cy) / hh * 0.75; }
      return inside;
    }, tone, o);
  }
  // covers art cells x..x+w-1, y..y+h-1
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }

  // ink: 1 black, 2 white. coordinates below are device pixels
  function block(X, Y, size, ink) {
    const x0 = X - (size >> 1), y0 = Y - (size >> 1);
    for (let y = Math.max(2, y0); y < Math.min(S - 2, y0 + size); y++)
      for (let x = Math.max(2, x0); x < Math.min(S - 2, x0 + size); x++) g[y * S + x] = ink;
  }
  const DXP = (x) => Math.round(OX + x * K), DYP = (y) => Math.round(OY + y * K);
  function line(x0, y0, x1, y1, ink, width) {
    const X0 = DXP(x0), Y0 = DYP(y0), X1 = DXP(x1), Y1 = DYP(y1);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n), Math.round(Y0 + (Y1 - Y0) * k / n), width || 2, ink);
  }
  // white stroke with black casing, readable on any ground
  function cord(x0, y0, x1, y1, width) {
    line(x0, y0, x1, y1, 1, (width || 2) + 2);
    line(x0, y0, x1, y1, 2, width || 2);
  }
  const dot = (x, y, ink, size) => block(DXP(x), DYP(y), size || 2, ink);
  function grain(x, y, size) {
    const X = DXP(x), Y = DYP(y), s = size || 2;
    block(X, Y, s + 2, 1); block(X, Y, s, 2);
  }
  function spark(x, y, r) {
    const X = DXP(x), Y = DYP(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) { block(X + i, Y, 3, 1); block(X, Y + i, 3, 1); }
    for (let i = -r; i <= r; i++) { block(X + i, Y, 1, 2); block(X, Y + i, 1, 2); }
    block(X, Y, 3, 2);
  }

  function flush() {
    for (let Y = 0; Y < S; Y++) {
      for (let X = 0; X < S; X++) {
        const i = Y * S + X, v = g[Y * S + (MIR ? S - 1 - X : X)];
        if (v) out[i] = v === 2 ? WHITE : BLACK;
        else out[i] = X > 0 && X < S - 1 && Y > 0 && Y < S - 1 && (g[Y * S + (MIR ? S - X : X - 1)] || g[Y * S + (MIR ? S - 2 - X : X + 1)] || g[Y * S - S + (MIR ? S - 1 - X : X)] || g[Y * S + S + (MIR ? S - 1 - X : X)]) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const paint = (x, y) => (y < 36 ? 1.15 : y < 45 ? 0.92 : 0.68);
  function scene(f) {
    const b = [0, 1, 1, 0, 0, -1, 0, 0][f % 8];
    const hop = [0, -2, -4, -5, -4, -2, 0, 1, 0, 0, 0, 0][f % 12];
    const daikon = (x, y) => {
      tube(x + 4, y - 3, x + 9, y - 9, 1.6, 2, [0.02, 0.6]);
      tube(x + 4, y - 2, x + 11, y - 3, 1.6, 2, [0.1, 0.75]);
      tube(x + 3, y - 3, x + 5, y - 9, 1.4, 1.8, [0.2, 0.8]);
      tube(x - 11, y + 1, x + 3, y - 2, 1.4, 3.8, [0.65, 1.3]);
      for (const q of [[-5, 0], [-1, -2], [-2, -1]]) dot(x + q[0], y + q[1], 1, 2);
    };
    daikon(48, 34 + b + hop);
    daikon(51, 39 + b + Math.round(hop / 2));
    daikon(43, 40 + b);
    rect(10, 49 + b, 52, 4, (x, y) => (y < 49.6 + b ? 0.6 : 0.1));
    rect(30, 40 + b, 33, 10, (x, y) => paint(x, y - b));
    line(32, 44 + b, 60, 44 + b, 1);
    for (const x of [41, 51]) line(x, 42 + b, x, 48 + b, 1);
    rect(61, 43 + b, 2, 4, 0.1, { w: 1 });
    poly([[6, 34 + b], [10, 19 + b], [14, 15.6 + b], [29.4, 15.6 + b], [29.4, 50 + b], [6, 50 + b]], (x, y) => paint(x, y - b));
    line(27.6, 18 + b, 27.6, 48 + b, 1, 1);
    poly([[10, 32 + b], [13, 20 + b], [24.4, 20 + b], [24.4, 32 + b]], (x, y) => ((x + y - b) % 13 < 3 && x < 21 ? 1.2 : y < 26 + b ? 0.6 : 0.3));
    rect(20, 29 + b, 3, 3, 0.05, { w: 0 });
    line(15, 34 + b, 25, 34 + b, 1, 1); line(25.4, 20 + b, 25.4, 47 + b, 1, 1); line(9, 35 + b, 9, 46 + b, 1, 1);
    line(20.6, 37.6 + b, 23, 37.6 + b, 1, 3);
    rect(5, 25 + b, 4, 7, (x) => (x < 6 ? 0.9 : 0.1));
    rect(5, 38 + b, 4, 4, 1.25);
    rect(4, 46 + b, 8, 4, (x, y) => (y < 47 + b ? 1.1 : 0.4));
    const spin = f * Math.PI / 8;
    for (const x of [18, 51]) {
      ell(x, 54, 8.2, 8.2, [0, 0.35]);
      ell(x, 54, 4.6, 4.6, [0.4, 1.2]);
      for (let k = 0; k < 4; k++) {
        const a = spin + k * Math.PI / 2;
        dot(x + Math.cos(a) * 2.9, 54 + Math.sin(a) * 2.9, 1, 3);
        dot(x + Math.cos(a) * 6.3, 54 + Math.sin(a) * 6.3, 2, 2);
      }
      dot(x, 54, 1, 3);
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      if (t < 8) grain(60 + t * 0.4, 61 - k - t * 0.5, t < 4 ? 4 : 2);
      const w = (f + k * 5) % 12;
      cord(46 + w, 12 + k * 4, 50 + w, 12 + k * 4);
    }
    if (f % 24 < 6) spark(13, 18 + b, f % 24 < 3 ? 6 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return kei_truck_mono;
},
function(){
const rice_transplanter_mono = (() => {
  // 田植え機 1bit 12fps 48コマ
  const BASE = 72, DX = 2, DY = 2;
  const S = 156, K = 150 / BASE;
  const OX = 3 + (DX + 0.5) * K - 0.5, OY = 3 + (DY + 0.5) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0 clear, 1 black, 2 white
  const g = new Uint8Array(S * S), m = new Uint8Array(S * S), tn = new Float32Array(S * S);
  const TH = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], (v) => (v + 0.5) / 16);
  let NX = 0, NY = 0, MIR = false;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const lit = (nx, ny) => clamp((-0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.35) / 1.3, 0, 1);
  const rot = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };

  // tone: number | [dark, light] | fn(x, y, nx, ny) ; null from fn leaves the pixel as is
  function raster(x0, y0, x1, y1, hit, tone, o) {
    const lw = o && o.w !== undefined ? o.w : 2, clip = o && o.clip;
    const ax = Math.max(2, Math.floor(OX + x0 * K)), bx = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ay = Math.max(2, Math.floor(OY + y0 * K)), by = Math.min(S - 3, Math.ceil(OY + y1 * K));
    const kind = typeof tone === "number" ? 0 : typeof tone === "function" ? 2 : 1;
    for (let Y = ay; Y <= by; Y++) {
      const y = (Y - OY) / K;
      for (let X = ax; X <= bx; X++) {
        const x = (X - OX) / K, i = Y * S + X;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const v = kind === 0 ? tone : kind === 1 ? tone[0] + (tone[1] - tone[0]) * lit(NX, NY) : tone(x, y, NX, NY);
        if (v === null) continue;
        m[i] = 1; tn[i] = v;
      }
    }
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!m[i]) continue;
        let edge = lw > 0 && !(m[i - 1] && m[i + 1] && m[i - S] && m[i + S]);
        if (!edge && lw > 1) edge = !(m[i - 2] && m[i + 2] && m[i - S - S] && m[i + S + S] && m[i - S - 1] && m[i - S + 1] && m[i + S - 1] && m[i + S + 1]);
        g[i] = edge ? 1 : tn[i] > TH[((Y & 3) << 2) | (X & 3)] ? 2 : 1;
      }
    }
    for (let Y = ay; Y <= by; Y++) m.fill(0, Y * S + ax, Y * S + Math.max(ax, bx + 1));
  }

  function ell(cx, cy, rx, ry, tone, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    raster(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return false;
      NX = u * ca - v * sa; NY = u * sa + v * ca;
      return true;
    }, tone, o);
  }
  // chain of [x, y, radius] joined by tapered segments
  function cap(pts, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) {
      x0 = Math.min(x0, p[0] - p[2]); y0 = Math.min(y0, p[1] - p[2]);
      x1 = Math.max(x1, p[0] + p[2]); y1 = Math.max(y1, p[1] + p[2]);
    }
    const segs = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], r = Math.max(a[2], b[2]);
      segs.push([a[0], a[1], a[2], dx, dy, b[2] - a[2], 1 / (dx * dx + dy * dy || 1),
        Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r]);
    }
    raster(x0, y0, x1, y1, (x, y) => {
      let best = 1;
      let found = false;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        if (x < s[7] || x > s[8] || y < s[9] || y > s[10]) continue;
        let t = ((x - s[0]) * s[3] + (y - s[1]) * s[4]) * s[6];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = s[2] + s[5] * t, u = (x - s[0] - s[3] * t) / r, v = (y - s[1] - s[4] * t) / r, d = u * u + v * v;
        if (d <= best) { best = d; NX = u; NY = v; found = true; }
      }
      return found;
    }, tone, o);
  }
  const tube = (x0, y0, x1, y1, r0, r1, tone, o) => cap([[x0, y0, r0], [x1, y1, r1]], tone, o);
  function curve(a, b, c, r0, r1, tone, o) {
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1], r0 + (r1 - r0) * t]);
    }
    cap(pts, tone, o);
  }
  function poly(p, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    raster(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) { NX = (x - cx) / hw * 0.75; NY = (y - cy) / hh * 0.75; }
      return inside;
    }, tone, o);
  }
  // covers art cells x..x+w-1, y..y+h-1
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }

  // ink: 1 black, 2 white. coordinates below are device pixels
  function block(X, Y, size, ink) {
    const x0 = X - (size >> 1), y0 = Y - (size >> 1);
    for (let y = Math.max(2, y0); y < Math.min(S - 2, y0 + size); y++)
      for (let x = Math.max(2, x0); x < Math.min(S - 2, x0 + size); x++) g[y * S + x] = ink;
  }
  const DXP = (x) => Math.round(OX + x * K), DYP = (y) => Math.round(OY + y * K);
  function line(x0, y0, x1, y1, ink, width) {
    const X0 = DXP(x0), Y0 = DYP(y0), X1 = DXP(x1), Y1 = DYP(y1);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n), Math.round(Y0 + (Y1 - Y0) * k / n), width || 2, ink);
  }
  // white stroke with black casing, readable on any ground
  function cord(x0, y0, x1, y1, width) {
    line(x0, y0, x1, y1, 1, (width || 2) + 2);
    line(x0, y0, x1, y1, 2, width || 2);
  }
  const dot = (x, y, ink, size) => block(DXP(x), DYP(y), size || 2, ink);
  function grain(x, y, size) {
    const X = DXP(x), Y = DYP(y), s = size || 2;
    block(X, Y, s + 2, 1); block(X, Y, s, 2);
  }
  function spark(x, y, r) {
    const X = DXP(x), Y = DYP(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) { block(X + i, Y, 3, 1); block(X, Y + i, 3, 1); }
    for (let i = -r; i <= r; i++) { block(X + i, Y, 1, 2); block(X, Y + i, 1, 2); }
    block(X, Y, 3, 2);
  }

  function flush() {
    for (let Y = 0; Y < S; Y++) {
      for (let X = 0; X < S; X++) {
        const i = Y * S + X, v = g[Y * S + (MIR ? S - 1 - X : X)];
        if (v) out[i] = v === 2 ? WHITE : BLACK;
        else out[i] = X > 0 && X < S - 1 && Y > 0 && Y < S - 1 && (g[Y * S + (MIR ? S - X : X - 1)] || g[Y * S + (MIR ? S - 2 - X : X + 1)] || g[Y * S - S + (MIR ? S - 1 - X : X)] || g[Y * S + S + (MIR ? S - 1 - X : X)]) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function seedling(x, y, s) {
    for (const q of [[0, -5.6], [-3, -5], [3, -4]]) line(x, y - 1, x + q[0] * s, y + q[1] * s, 1, 4);
    for (const q of [[0, -5.6], [-3, -5], [3, -4]]) line(x, y - 1, x + q[0] * s, y + q[1] * s, 2, 1);
  }
  function scene(f) {
    const b = f % 8 < 4 ? 0 : 1;
    const scroll = f % 12;
    raster(3, 56, 64, 65, (x, y) => {
      const e = Math.max(0, y - 62) * 2;
      return y >= 55.8 && y <= 64.6 && x >= 4 + e && x <= 63 - e;
    }, (x, y) => {
      if (y < 57) return 1.2;
      if (((x + scroll * 2 + y * 5) % 24 + 24) % 24 < 6 && ((y % 3) + 3) % 3 < 1) return 1.1;
      return y < 60 ? 0.65 : y < 63 ? 0.4 : 0.18;
    });
    for (let k = 0; k < 2; k++) {
      const x = 18 - k * 12 - scroll;
      if (x >= 7) seedling(x, 59, 1);
    }
    if (scroll < 11) seedling(30 - scroll, 59, scroll < 3 ? 0.6 : 1);
    poly([[6, 30 + b], [13, 25 + b], [28, 41 + b], [22, 47 + b]], (x, y) => (x - y > -30 ? 0.45 : 0.9));
    line(9, 30 + b, 23, 45 + b, 1);
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 3.4, y = 27 + k * 3.6 + b - (f % 6 < 3 ? 0 : 1);
      const blades = [[x, y, x - 3, y - 7], [x + 1, y, x + 1, y - 9], [x + 2, y, x + 6, y - 7]];
      for (const q of blades) line(q[0], q[1], q[2], q[3], 1, 4);
      for (const q of blades) line(q[0], q[1], q[2], q[3], 2, 1);
      poly([[x - 2.4, y - 0.4], [x + 4.4, y - 0.4], [x + 3.2, y + 3.2], [x - 1.2, y + 3.2]], 0.15, { w: 1 });
    }
    for (let k = 0; k < 2; k++) {
      const a = f * Math.PI / 6 + k * Math.PI;
      const tx = 20 + k * 7 + Math.cos(a) * 3, ty = 52 + Math.sin(a) * 5;
      tube(23 + k * 4, 43 + b, tx, ty - 2, 1.5, 1.3, [0.3, 1.1]);
      cord(tx - 1, ty - 2, tx - 2, ty + 2, 1); cord(tx + 1, ty - 2, tx + 1, ty + 2, 1);
      if (Math.sin(a) > 0.8) { grain(tx - 3, 55, 3); grain(tx + 3.4, 54, 2); grain(tx + 4.4, 56, 2); }
    }
    rect(26, 43 + b, 30, 5, (x, y) => (y < 43.6 + b ? 0.8 : 0.12));
    poly([[29, 37 + b], [42, 37 + b], [46, 30.6 + b], [58, 32.6 + b], [62.4, 38 + b], [62.4, 45.4 + b], [29, 45.4 + b]],
      (x, y) => (y < 35 + b ? 0.85 : y < 39 + b ? 0.6 : y < 43 + b ? 0.38 : 0.18));
    line(48, 39.4 + b, 56, 39.4 + b, 1); line(48, 41.6 + b, 56, 41.6 + b, 1);
    line(31, 39 + b, 44, 39 + b, 2);
    rect(59, 36 + b, 3, 3, 1.3, { w: 1 });
    rect(30, 33 + b, 5, 5, 0.05); rect(29, 29 + b, 2, 8, 0.2);
    tube(35, 35 + b, 36, 27 + b, 4.1, 4.1, [0.2, 0.75]);
    tube(36, 35 + b, 43, 35 + b, 2.5, 2.2, [0.05, 0.45]);
    ell(37, 20 + b, 4.7, 4.7, [0.75, 1.2]);
    dot(39.8, 19.6 + b, 1, 3);
    const straw = (x) => ((x * 1.6) % 3 < 0.8 ? 0.35 : 1);
    ell(37, 16 + b, 8.6, 2.6, straw);
    ell(37, 13.8 + b, 4.2, 3.1, straw);
    line(34, 15.2 + b, 40, 15.2 + b, 1, 3);
    tube(37, 28 + b, 45, 29 + b, 2, 1.6, [0.3, 0.85]);
    ell(46, 29 + b, 2, 2, 1.1);
    cord(46, 26 + b, 48, 33 + b, 1); cord(44, 25 + b, 49, 28 + b, 1);
    const spin = f * Math.PI / 24;
    for (const [x, r] of [[35, 9], [55, 8]]) {
      for (let k = 0; k < 8; k++) {
        const a = spin * 2 + k * Math.PI / 4;
        ell(x + Math.cos(a) * r, 52 + Math.sin(a) * r, 1.7, 1.7, 0.1, { w: 1 });
      }
      ell(x, 52, r - 0.8, r - 0.8, [0, 0.4]);
      ell(x, 52, r - 4, r - 4, [0.4, 1.2]);
      for (let k = 0; k < 4; k++) {
        const a = spin * 2 + k * Math.PI / 2;
        dot(x + Math.cos(a) * (r - 6), 52 + Math.sin(a) * (r - 6), 1, 3);
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 2) % 6;
      grain(26 - t, 57 - t * (k % 2 ? 1 : 0.5), 2);
      grain(45 - t, 59 - t, 2);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return rice_transplanter_mono;
},
function(){
const junk_ship_mono = (() => {
  // 扇帆のジャンク船 1bit 12fps 48コマ
  const BASE = 72, DX = 2, DY = 2;
  const S = 156, K = 150 / BASE;
  const OX = 3 + (DX + 0.5) * K - 0.5, OY = 3 + (DY + 0.5) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0 clear, 1 black, 2 white
  const g = new Uint8Array(S * S), m = new Uint8Array(S * S), tn = new Float32Array(S * S);
  const TH = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], (v) => (v + 0.5) / 16);
  let NX = 0, NY = 0, MIR = false;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const lit = (nx, ny) => clamp((-0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.35) / 1.3, 0, 1);
  const rot = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };

  // tone: number | [dark, light] | fn(x, y, nx, ny) ; null from fn leaves the pixel as is
  function raster(x0, y0, x1, y1, hit, tone, o) {
    const lw = o && o.w !== undefined ? o.w : 2, clip = o && o.clip;
    const ax = Math.max(2, Math.floor(OX + x0 * K)), bx = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ay = Math.max(2, Math.floor(OY + y0 * K)), by = Math.min(S - 3, Math.ceil(OY + y1 * K));
    const kind = typeof tone === "number" ? 0 : typeof tone === "function" ? 2 : 1;
    for (let Y = ay; Y <= by; Y++) {
      const y = (Y - OY) / K;
      for (let X = ax; X <= bx; X++) {
        const x = (X - OX) / K, i = Y * S + X;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const v = kind === 0 ? tone : kind === 1 ? tone[0] + (tone[1] - tone[0]) * lit(NX, NY) : tone(x, y, NX, NY);
        if (v === null) continue;
        m[i] = 1; tn[i] = v;
      }
    }
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!m[i]) continue;
        let edge = lw > 0 && !(m[i - 1] && m[i + 1] && m[i - S] && m[i + S]);
        if (!edge && lw > 1) edge = !(m[i - 2] && m[i + 2] && m[i - S - S] && m[i + S + S] && m[i - S - 1] && m[i - S + 1] && m[i + S - 1] && m[i + S + 1]);
        g[i] = edge ? 1 : tn[i] > TH[((Y & 3) << 2) | (X & 3)] ? 2 : 1;
      }
    }
    for (let Y = ay; Y <= by; Y++) m.fill(0, Y * S + ax, Y * S + Math.max(ax, bx + 1));
  }

  function ell(cx, cy, rx, ry, tone, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    raster(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return false;
      NX = u * ca - v * sa; NY = u * sa + v * ca;
      return true;
    }, tone, o);
  }
  // chain of [x, y, radius] joined by tapered segments
  function cap(pts, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) {
      x0 = Math.min(x0, p[0] - p[2]); y0 = Math.min(y0, p[1] - p[2]);
      x1 = Math.max(x1, p[0] + p[2]); y1 = Math.max(y1, p[1] + p[2]);
    }
    const segs = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], r = Math.max(a[2], b[2]);
      segs.push([a[0], a[1], a[2], dx, dy, b[2] - a[2], 1 / (dx * dx + dy * dy || 1),
        Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r]);
    }
    raster(x0, y0, x1, y1, (x, y) => {
      let best = 1;
      let found = false;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        if (x < s[7] || x > s[8] || y < s[9] || y > s[10]) continue;
        let t = ((x - s[0]) * s[3] + (y - s[1]) * s[4]) * s[6];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = s[2] + s[5] * t, u = (x - s[0] - s[3] * t) / r, v = (y - s[1] - s[4] * t) / r, d = u * u + v * v;
        if (d <= best) { best = d; NX = u; NY = v; found = true; }
      }
      return found;
    }, tone, o);
  }
  const tube = (x0, y0, x1, y1, r0, r1, tone, o) => cap([[x0, y0, r0], [x1, y1, r1]], tone, o);
  function curve(a, b, c, r0, r1, tone, o) {
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1], r0 + (r1 - r0) * t]);
    }
    cap(pts, tone, o);
  }
  function poly(p, tone, o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    raster(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) { NX = (x - cx) / hw * 0.75; NY = (y - cy) / hh * 0.75; }
      return inside;
    }, tone, o);
  }
  // covers art cells x..x+w-1, y..y+h-1
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }

  // ink: 1 black, 2 white. coordinates below are device pixels
  function block(X, Y, size, ink) {
    const x0 = X - (size >> 1), y0 = Y - (size >> 1);
    for (let y = Math.max(2, y0); y < Math.min(S - 2, y0 + size); y++)
      for (let x = Math.max(2, x0); x < Math.min(S - 2, x0 + size); x++) g[y * S + x] = ink;
  }
  const DXP = (x) => Math.round(OX + x * K), DYP = (y) => Math.round(OY + y * K);
  function line(x0, y0, x1, y1, ink, width) {
    const X0 = DXP(x0), Y0 = DYP(y0), X1 = DXP(x1), Y1 = DYP(y1);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0));
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n), Math.round(Y0 + (Y1 - Y0) * k / n), width || 2, ink);
  }
  // white stroke with black casing, readable on any ground
  function cord(x0, y0, x1, y1, width) {
    line(x0, y0, x1, y1, 1, (width || 2) + 2);
    line(x0, y0, x1, y1, 2, width || 2);
  }
  const dot = (x, y, ink, size) => block(DXP(x), DYP(y), size || 2, ink);
  function grain(x, y, size) {
    const X = DXP(x), Y = DYP(y), s = size || 2;
    block(X, Y, s + 2, 1); block(X, Y, s, 2);
  }
  function spark(x, y, r) {
    const X = DXP(x), Y = DYP(y);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) { block(X + i, Y, 3, 1); block(X, Y + i, 3, 1); }
    for (let i = -r; i <= r; i++) { block(X + i, Y, 1, 2); block(X, Y + i, 1, 2); }
    block(X, Y, 3, 2);
  }

  function flush() {
    for (let Y = 0; Y < S; Y++) {
      for (let X = 0; X < S; X++) {
        const i = Y * S + X, v = g[Y * S + (MIR ? S - 1 - X : X)];
        if (v) out[i] = v === 2 ? WHITE : BLACK;
        else out[i] = X > 0 && X < S - 1 && Y > 0 && Y < S - 1 && (g[Y * S + (MIR ? S - X : X - 1)] || g[Y * S + (MIR ? S - 2 - X : X + 1)] || g[Y * S - S + (MIR ? S - 1 - X : X)] || g[Y * S + S + (MIR ? S - 1 - X : X)]) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const bob = Math.sin(a * 2) * 1.4;
    const tilt = Math.sin(a * 2 - 1.2) * 0.035;
    const puff = (Math.sin(a * 2 + 0.6) + 1) / 2;
    const P = (x, y) => { const q = rot(x, y, 34, 50, tilt); return [q[0], q[1] + bob]; };
    const L = (x0, y0, x1, y1, ink, w) => { const m = P(x0, y0), n = P(x1, y1); line(m[0], m[1], n[0], n[1], ink, w); };
    const sail = (mx, top, bot, wl, wr) => {
      const m = P(mx, top - 3), n = P(mx, 46);
      tube(m[0], m[1], n[0], n[1], 1.2, 1.4, [0.2, 0.8]);
      const h = bot - top, front = [], rear = [];
      for (let k = 0; k <= 4; k++) {
        const t = k / 4, y = top + h * t;
        rear.push([mx - wl * (0.55 + 0.45 * t), y + (k === 0 ? 3 : 0)]);
        front.push([mx + wr * (0.5 + 0.5 * Math.sin(0.4 + t * 2.1)) + puff * 2 * Math.sin(t * Math.PI), y - (k === 0 ? 4 : 2)]);
      }
      for (let k = 0; k < 4; k++) {
        const fa = front[k], fb = front[k + 1], ra = rear[k], rb = rear[k + 1];
        const pts = [P(ra[0], ra[1]), P(fa[0], fa[1]), P((fa[0] + fb[0]) / 2 + 1 + puff * 1.6, (fa[1] + fb[1]) / 2), P(fb[0], fb[1]), P(rb[0], rb[1])];
        const y0 = P(mx, ra[1])[1];
        poly(pts, (x, y) => {
          const d = y - y0 - (x - mx) * (fa[1] - ra[1]) / (wl + wr);
          const t = clamp(d / (h / 4), 0, 1);
          return (x - mx > wr * 0.5 ? 0.55 : 0.95) - t * 0.55;
        });
      }
      for (let k = 0; k <= 4; k++) L(rear[k][0], rear[k][1], front[k][0], front[k][1], 1, 3);
    };
    sail(48, 20, 41, 6, 11);
    sail(27, 9, 41, 15, 10);
    const fl = Math.sin(a * 4);
    poly([P(27, 3.6), P(16.6, 4.6 + fl), P(20, 6.4 + fl), P(16.6, 9 + fl), P(27, 8.2)], 1.15);
    poly([P(5, 34), P(13, 37), P(16, 45), P(48, 46), P(64, 40), P(58, 52), P(50, 58), P(19, 58), P(9, 50)], (x, y) => {
      const d = y - bob - (x - 34) * tilt;
      if (d < 42) return 0.75;
      if (d < 46) return 0.45;
      if (d < 48) return 1.15;
      if (d < 50) return 0.05;
      return (Math.floor(d) % 3 === 0) ? 0 : d < 54 ? 0.45 : 0.25;
    });
    L(5, 34.6, 13, 37.6, 2);
    L(16, 45.4, 48, 46.4, 1); L(48, 46.4, 64, 40.4, 1);
    poly([P(8, 40), P(14, 40), P(14, 46), P(9, 46)], 1.1, { w: 1 });
    L(11, 40, 11, 46, 1); L(8, 43, 14, 43, 1);
    const eye = P(53, 49);
    ell(eye[0], eye[1], 3, 2.8, 1.3);
    dot(eye[0] + 0.5, eye[1], 1, 4);
    for (let x = 20; x <= 44; x += 8) { const q = P(x, 52); ell(q[0], q[1], 2, 2, 0, { w: 0 }); dot(q[0], q[1], 2, 2); }
    const wave = (x) => 56 + Math.sin((x + f * 1.5) * Math.PI / 9) * 1.8;
    raster(3, 52, 65, 65, (x, y) => {
      const e = Math.max(0, y - 62) * 3;
      return y >= wave(x) && y <= 64.4 && x >= 3 + e && x <= 64 - e;
    }, (x, y) => {
      const d = y - wave(x);
      if (d < 2) return 1.2;
      return y < 61 ? (((x + y * 4 + f) % 13 + 13) % 13 < 4 ? 0.95 : 0.45) : 0.22;
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      if (t < 7) { grain(58 + t * 0.7, 53 - t + k * 2, 3); grain(61 - k * 2 + t * 0.3, 54 - t * 0.6, 2); }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return junk_ship_mono;
},
function(){
const loot_beam_mono = (() => {
  // 希少品の光柱 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.1, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    // 光柱: 芯は白、外側へ網点が薄くなる
    part(() => {
      scan(17, 9, 51, 55, (lx, ly) => {
        const w = 9 + (ly - 9) * 0.07 + 1.5 * sin(ly * 0.3 + t * 3);
        const a = Math.abs(lx - 34);
        if (a > w || (ly < 14 && a > (ly - 8) * 2)) return null;
        const flow = (((ly + f * 2) % 8) + 8) % 8;
        if (a <= 3) return 1;
        if (a <= 6) return flow < 2.5 ? 1 : 0.82;
        if (a <= w - 2.2) return (((lx - 34) * 3 + 60) % 7) < 2 ? 0.85 : 0.5;
        return 0.22;
      });
    }, 1.5);
    part(() => {
      ell(34, 57, 24, 6, 0.3);
      ell(34, 57, 21, 5, 0.6);
      ell(34, 57, 16, 3.5, 0.95);
    });
    const orbit = front => {
      for (let i = 0; i < 10; i++) {
        const s = (f / 48 + i / 10) % 1;
        const a = s * 4 * PI + i * 1.9;
        if ((sin(a) > 0) !== front) continue;
        const x = 34 + cos(a) * (19 - s * 9), y = 53 - s * 42;
        part(() => { poly([[x, y - 2], [x + 1.6, y], [x, y + 2], [x - 1.6, y]], i % 2 ? 1 : 0.75); }, 1.5);
      }
    };
    orbit(false);
    part(() => {
      ell(34, 51, 13, 10, [0, 0.55]);
      poly([[28, 45], [40, 45], [38, 41], [30, 41]], 0.2);
      poly([[27, 36], [31, 39], [34, 36], [37, 39], [41, 36], [38, 42], [30, 42]], [0.1, 0.6]);
    });
    path([[24, 47], [23, 51], [24, 54]], 1, 2);
    path([[28, 37], [31, 39.5], [34, 37], [37, 39.5], [40, 37]], 1, 1);
    line(31, 45, 29, 50, 0, 1); line(38, 46, 41, 50, 0, 1);
    part(() => { rect(28, 41, 13, 3, 0.95); rect(28, 43, 13, 1, 0.5); }, 1.5);
    part(() => {
      ell(38, 44, 2, 2, [0.3, 1]);
      seg(39, 45, 41 + sin(t * 2), 51, 0.9, 0.9, 0.85);
    }, 1.5);
    part(() => {
      poly([[34, 48], [38, 52], [34, 56], [30, 52]], 0.2);
      poly([[34, 49], [37, 52], [34, 52]], 1);
      poly([[31, 52], [34, 52], [34, 55]], 0.6);
    });
    orbit(true);
    const r = [3, 4, 5, 6, 5, 4][Math.floor(f / 4) % 6];
    spark(34, 10, r);
    if (f % 24 < 12) spark(17, 22, f % 24 < 6 ? 2 : 1);
    else spark(52, 30, f % 24 < 18 ? 2 : 1);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return loot_beam_mono;
},
function(){
const ammo_magazine_mono = (() => {
  // 残弾カウンター 1bit 12fps 60コマ
  const S = 156, N = 60, K = 2.15, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    part(() => {
      poly([[14, 8], [46, 8], [46, 58], [14, 58]], 0.3);
      rect(17, 11, 27, 46, 0);
      rect(18, 11, 2, 46, 0.3);
      rect(42, 11, 1.5, 46, 0.55);
    });
    part(() => {
      poly([[14, 4], [22, 4], [20, 10], [14, 11]], [0.4, 1]);
      poly([[38, 4], [46, 4], [46, 11], [40, 10]], [0.3, 0.9]);
    });
    const gone = f < 48 ? Math.min(7, Math.floor(f / 6)) : 0;
    const lift = f >= 48 ? rd(48 * Math.pow(1 - (f - 47) / 13, 2)) : 0;
    for (let n = gone; n < 7; n++) {
      const y = 11 + n * 7 + lift, x = n % 2 ? 21 : 18;
      if (y > 52) continue;
      part(() => {
        rect(x, y, 16, 6, (lx, ly) => {
          const v = ly - y;
          if (v < 1) return 1;
          if (v < 2.5) return 0.95;
          if (v < 4) return 0.65;
          return 0.3;
        });
        poly([[x + 16, y], [x + 20, y], [x + 24, y + 2], [x + 24, y + 4], [x + 20, y + 6], [x + 16, y + 6]], (lx, ly) => ly - y < 1.5 ? 1 : ly - y < 3.5 ? 0.55 : 0.2);
      }, 1.5);
      line(x + 2.5, y + 0.5, x + 2.5, y + 5.5, 0, 2);
      line(x + 4.5, y + 0.5, x + 4.5, y + 5.5, 0, 1);
      line(x + 16, y + 0.5, x + 16, y + 5.5, 0, 1);
    }
    if (f >= 42 && f < 48) {
      part(() => { rect(18, 55, 25, 4, f % 4 < 2 ? 1 : 0.5); });
    }
    line(21, 13, 27, 13, 1, 2); line(20.5, 14, 20.5, 24, 1, 2); line(20.5, 27, 20.5, 29, 1, 2);
    part(() => {
      poly([[11, 58], [49, 58], [51, 64], [9, 64]], [0.2, 0.75]);
      rect(12, 59, 36, 1.2, 1);
      rect(13, 62, 34, 1, 0);
    });
    const left = f >= 48 ? (f >= 54 ? 7 : 0) : 7 - gone;
    part(() => { rect(52, 9, 10, 46, 0.6); rect(53, 10, 8, 44, 0); });
    const low = left <= 2;
    for (let n = 0; n < 7; n++) {
      const y = 11 + n * 6, on = n >= 7 - left;
      if (on) {
        rect(54, y, 6, 4.8, low ? (f % 4 < 2 ? 1 : 0.5) : 0.85);
        rect(54, y, 6, 1.2, 1);
        rect(54, y + 3.8, 6, 1, 0.45);
      } else {
        rect(54, y, 6, 4.8, 0.15);
      }
    }
    if (f >= 54) spark(40, 14, 3 - Math.floor((f - 54) / 2));
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return ammo_magazine_mono;
},
function(){
const stave_church_mono = (() => {
  // 北欧の木造樽板教会 1bit 12fps 64コマ
  const S = 156, N = 64, K = 2.08, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    const warm = f % 16 < 8 ? 1 : 0.9;
    function roof(cx, top, bot, tw, bw) {
      part(() => {
        poly([[cx - tw, top], [cx + tw, top], [cx + bw, bot], [cx - bw, bot]], (x, y) => {
          const row = (y - top) % 3;
          if (row >= 2.1) return 0;
          const sh = (((x + (Math.floor((y - top) / 3) % 2) * 2) % 4) + 4) % 4;
          if (sh < 0.6) return 0;
          return x < cx - 2 ? (row < 0.8 ? 0.6 : 0.4) : (row < 0.8 ? 0.35 : 0.2);
        });
      });
      line(cx - bw + 1, bot - 1, cx - tw, top, 1, 2);
      for (let x = cx - bw + 1; x < cx + bw - 1; x++) if (hash(x, bot) % 5 < 3) dot(x, bot - 0.8, 1, 2);
      line(cx - tw, top, cx + tw, top, 1, 2);
    }
    function dragon(x, y, d) {
      part(() => {
        curve(bez([x, y + 3], [x + d * 4, y + 1], [x + d * 5, y - 4], 6), 1.5, 1.2, [0.25, 0.8]);
        ell(x + d * 5.2, y - 5, 1.8, 1.7, 0.6);
        seg(x + d * 5.5, y - 5.6, x + d * 8, y - 6.4, 0.8, 0.4, 0.75);
        seg(x + d * 5.5, y - 4.2, x + d * 7.4, y - 3, 0.7, 0.4, 0.6);
        seg(x + d * 4.6, y - 6, x + d * 3, y - 8.4, 0.8, 0.4, 0.9);
      });
      dot(x + d * 5.6, y - 5.2, 1, 2);
    }
    part(() => {
      rect(33, 8, 3, 8, 0.45);
      rect(33.8, 3, 1.6, 6, 1);
      rect(31.8, 4.6, 5.6, 1.6, 1);
    });
    part(() => {
      rect(29, 17, 11, 8, 0.3);
      rect(29, 17, 3, 8, 0.55);
      rect(33.2, 19, 2.4, 3, warm);
    });
    roof(34, 12, 19, 1, 10);
    dragon(42, 17, 1);
    dragon(26, 17, -1);
    part(() => {
      rect(24, 28, 21, 9, 0.3);
      rect(24, 28, 4, 9, 0.55);
      for (let x = 28; x < 45; x += 4) rect(x, 28, 0.9, 9, 0);
    });
    part(() => { rect(30.6, 28.6, 3, 4, warm); rect(36, 28.6, 3, 4, warm); }, 1.5);
    roof(34, 21, 29, 4, 16);
    dragon(47, 26, 1);
    dragon(21, 26, -1);
    part(() => {
      rect(14, 43, 41, 18, 0.28);
      rect(14, 43, 7, 18, 0.55);
      for (let x = 18; x < 55; x += 4) rect(x, 43, 1, 18, 0);
      rect(14, 58, 41, 3, 0.12);
    });
    roof(34, 34, 45, 8, 27);
    dragon(57, 41, 1);
    dragon(11, 41, -1);
    part(() => {
      poly([[27, 49], [34, 40], [41, 49]], 0.15);
      rect(28, 48, 13, 13, 0.55);
    });
    path([[27, 49], [34, 41], [41, 49]], 1, 2);
    part(() => {
      ell(34.5, 52, 4, 4, 0);
      rect(30.5, 52, 8, 9, 0);
      rect(32, 52, 5, 9, 0.4);
      rect(34.2, 52, 0.8, 9, 0);
    }, 1.5);
    dot(36, 56, 1, 2);
    for (const x of [18, 24, 45, 51]) {
      part(() => { rect(x - 1, 50, 4, 6, warm); }, 2);
      line(x - 1, 53, x + 3, 53, 0, 1);
      line(x + 1, 50, x + 1, 56, 0, 1);
    }
    part(() => {
      ell(20, 63, 16, 3, [0.65, 1]);
      ell(48, 63, 16, 3, [0.6, 1]);
      rect(20, 62, 29, 3, 0.92);
      rect(26, 61, 17, 1.4, 1);
    });
    for (let i = 0; i < 16; i++) {
      const x = 3 + hash(i, 7) % 61 + 1.6 * sin(t * 2 + i);
      const y = 3 + (hash(i, 3) % 64 + f) % 63;
      part(() => { ell(x, y, i % 3 ? 0.6 : 1.1, i % 3 ? 0.6 : 1.1, 1); }, 1);
    }
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return stave_church_mono;
},
function(){
const noborigama_mono = (() => {
  // 登り窯 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.1, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    part(() => {
      poly([[3, 56], [18, 49], [34, 42], [50, 33], [65, 29], [65, 63], [3, 63]], (x, y) => {
        const h = hash(rd(x), rd(y)) % 17;
        return h === 0 ? 1 : h < 4 ? 0 : 0.3;
      });
    });
    for (let i = 0; i < 9; i++) {
      part(() => { ell(5 + i * 7, 61, 3.4, 2.4, [0.3, 1]); }, 1.5);
    }
    part(() => {
      rect(54, 14, 8, 21, 0.3);
      rect(54, 14, 3, 21, 0.6);
      for (let y = 17; y < 35; y += 4) rect(54, y, 8, 0.8, 0);
      rect(53, 12, 10, 3, 0.5);
      rect(53, 12, 4, 1, 1);
    });
    for (let i = 0; i < 3; i++) {
      const s = (f / 48 + i / 3) % 1;
      const x = 58 - s * 24, y = 9 - s * 2 + sin(s * 6) * 1.5, r = 2.2 + sin(s * PI) * 2.6;
      part(() => { ell(x, y, r, r * 0.85, [0.45, 1]); }, 1.5);
    }
    const domes = [[48, 34, 9, 11], [37, 40, 10, 12], [26, 46, 10, 12], [14, 53, 11, 13]];
    for (let n = 0; n < domes.length; n++) {
      const [cx, cy, rx, ry] = domes[n];
      const lv = 1 + cos(t - (3 - n) * 1.3);
      const hot = lv > 1.4 ? 2 : lv > 0.6 ? 1 : 0;
      part(() => {
        poly([[cx - rx, cy], [cx - rx + 1, cy - ry * 0.55], [cx - rx * 0.55, cy - ry * 0.9], [cx, cy - ry], [cx + rx * 0.55, cy - ry * 0.9], [cx + rx - 1, cy - ry * 0.55], [cx + rx, cy], [cx + rx, cy + 4], [cx - rx, cy + 5]], (x, y) => {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let v = 0.45 - nx * 0.45 - ny * 0.4;
          if (hash(rd(x), rd(y)) % 9 === 0) v -= 0.35;
          return Math.max(0.08, Math.min(1, v));
        });
      });
      line(cx - rx, cy + 1, cx + rx, cy + 1, 0, 2);
      path([[cx - rx * 0.75, cy - ry * 0.55], [cx - rx * 0.45, cy - ry * 0.8], [cx - rx * 0.05, cy - ry * 0.87]], 1, 2);
      part(() => {
        ell(cx, cy - 2, 4, 5, 0);
        rect(cx - 4, cy - 2, 8.5, 6, 0);
      }, 1.5);
      const fl = (f + n * 3) % 6 < 3 ? 1 : 0;
      if (hot === 2) {
        ell(cx, cy - 1, 2.8, 3.8, 0.55);
        rect(cx - 2.5, cy, 5, 3, 0.55);
        ell(cx - fl + 0.5, cy + 1, 2, 2.4 + fl, 0.85);
        ell(cx - 0.3 + fl * 0.6, cy + 2, 1.3, 1.6, 1);
        dot(cx - 3, cy - 7 - (f % 4), 1, 3); dot(cx + 3, cy - 8 - ((f + 2) % 4), 1, 2);
      } else if (hot === 1) {
        ell(cx - fl + 0.5, cy + 1, 2, 2.2 + fl, 0.55);
        ell(cx - 0.3 + fl * 0.6, cy + 2, 1.1, 1.3, 0.95);
      } else {
        ell(cx - fl * 0.6 + 0.3, cy + 2, 1.5, 1.6, 0.35);
      }
    }
    part(() => {
      seg(3, 52, 9, 58, 1.6, 1.6, [0.3, 0.9]);
      seg(3, 58, 9, 53, 1.6, 1.6, [0.3, 0.9]);
    });
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return noborigama_mono;
},
function(){
const roadside_market_mono = (() => {
  // 道の駅の直売所 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.12, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    part(() => {
      rect(17, 27, 42, 33, 0.55);
      for (let x = 17; x < 59; x += 5) rect(x, 27, 0.9, 33, 0.1);
      rect(21, 35, 34, 14, 0);
      rect(23, 38, 30, 0.9, 0.6);
      rect(23, 45, 30, 0.9, 0.6);
    });
    for (let i = 0; i < 6; i++) {
      part(() => { ell(26 + i * 5, 43, 2.1, 2.1, [[0.2, 0.9], [0.55, 1], [0.35, 0.95]][i % 3]); }, 1);
    }
    part(() => {
      poly([[38, 6], [65, 27], [62, 30], [38, 12], [14, 30], [11, 27]], (x, y) => {
        if (((x + y * 2) % 5) < 0.8) return 0;
        return x < 38 ? (y % 3 < 1 ? 0.7 : 0.45) : (y % 3 < 1 ? 0.4 : 0.22);
      });
    });
    part(() => {
      poly([[38, 12], [57, 27], [19, 27]], (x, y) => y % 4 < 0.9 ? 0.4 : x < 32 ? 1 : 0.85);
    });
    part(() => { ell(38, 21, 6, 5, 1); });
    part(() => {
      ell(37, 22, 2.5, 3, 0.6);
      seg(39, 19, 41.5, 17, 1.1, 0.8, 0.2);
      seg(37, 19, 34.5, 17, 1.1, 0.8, 0.2);
    }, 1.5);
    part(() => {
      for (let n = 0; n < 9; n++) {
        const x = 16 + n * 5;
        const w = Math.min(5, 60 - x);
        const c = n % 2 ? 1 : 0.35;
        rect(x, 28, w, 6, c);
        ell(x + w / 2, 34, w / 2, 1.6, c);
      }
      rect(16, 28, 44, 1.2, 0.85);
    });
    for (let n = 1; n < 9; n++) line(16 + n * 5, 29, 16 + n * 5, 34, 0, 1);
    part(() => {
      rect(15, 53, 46, 3, 0.85);
      rect(15, 55, 46, 1, 0.45);
      rect(17, 56, 3, 7, 0.3);
      rect(56, 56, 3, 7, 0.3);
    });
    const veg = [[22, 0], [34, 1], [46, 2], [56, 3]];
    for (const [x, kind] of veg) {
      part(() => {
        if (kind === 0) {
          ell(x - 3, 47, 3, 3, [0.15, 0.9]); ell(x + 3, 47, 3, 3, [0.15, 0.9]); ell(x, 44.5, 3, 3, [0.2, 1]);
        } else if (kind === 1) {
          ell(x - 2, 46, 4, 4, [0.45, 1]); ell(x + 4, 47, 3, 3, [0.35, 0.95]);
        } else if (kind === 2) {
          seg(x - 5, 48, x + 3, 43, 2.3, 0.8, [0.5, 1]);
          seg(x - 2, 49, x + 5, 45, 2.3, 0.8, [0.4, 0.95]);
        } else {
          seg(x - 2, 47, x + 1, 43, 2.9, 1.9, [0.05, 0.6]);
        }
      });
      if (kind === 0) { dot(x, 41.5, 0, 2); dot(x - 3, 44, 0, 2); dot(x + 3, 44, 0, 2); }
      else if (kind === 1) path([[x - 3, 43.5], [x - 1.5, 46], [x - 1, 49]], 0, 1);
      else if (kind === 2) { line(x - 5.5, 48, x - 7, 44, 0, 2); line(x - 4, 49, x - 6.5, 47, 0, 2); }
      else line(x + 1, 43, x + 2.5, 41, 0, 3);
      part(() => {
        poly([[x - 6, 48], [x + 6, 48], [x + 5, 54], [x - 5, 54]], (i, j) => j < 49.2 ? 1 : (Math.floor(i / 1.5) + Math.floor(j / 1.5)) % 2 ? 0.35 : 0.8);
      }, 1.5);
    }
    part(() => { rect(3.6, 9, 2, 54, 0.8); rect(4, 9, 12, 1.4, 0.8); });
    part(() => {
      scan(7, 11, 18, 47, (x, y) => {
        const d = sin(y * 0.22 - t * 2) * Math.min(1, (y - 11) / 14);
        const u = x - 7 - (x > 10 ? d : 0);
        if (y < 12 || y > 46 || u < 0 || u > 9) return null;
        if ((y >= 15 && y < 17) || (y >= 41 && y < 43)) return 1;
        const dx = u - 4.5, dy = y - 29;
        if (dx * dx + dy * dy < 14) return (dx * dx + (dy - 1) * (dy - 1) < 4) || (Math.abs(dx) < 0.6 && dy < -1) ? 0 : 1;
        return cos(y * 0.22 - t * 2) > 0.3 ? 0.2 : 0.45;
      });
    });
    for (const y of [14, 24, 34, 43]) dot(6, y, 0, 3);
    const gl = [[20, 45], [34, 43], [47, 44], [55, 43]][Math.floor(f / 12)];
    const s = f % 12;
    if (s < 8) spark(gl[0], gl[1], s < 2 || s > 5 ? 1 : 2);
    part(() => { ell(38, 63.5, 23, 1.6, 0.4); }, 1);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return roadside_market_mono;
}
]);
