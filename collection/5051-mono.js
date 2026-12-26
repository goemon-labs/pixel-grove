window.pixelBatch("5051-mono",[
function(){
const shachihoko_mono = (() => {
  // 金の鯱 1bit 12fps 48コマ
  const BASE = 68, DX = 0, DY = 0;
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

  function scales(x, y, nx, ny) {
    const row = Math.floor(y / 4), sx = ((x + (row & 1) * 3) % 6 + 6) % 6 - 3, sy = y - row * 4;
    const d = Math.hypot(sx, sy * 1.05);
    let v = 0.45 + 0.65 * lit(nx, ny);
    if (d > 2.9 && d < 3.8) return 0;
    if (d < 1.4) v += 0.25; else if (d > 2.1) v -= 0.22;
    return v;
  }
  function scene(f) {
    const w = Math.sin(f * Math.PI / 12), sway = 2 * w;
    const bx = 45, by = 21;
    poly([[bx - 2, by + 2], [bx - 16 + sway, by - 7], [bx - 14 + sway, by - 16], [bx - 7 + sway, by - 9], [bx - 1 + sway, by - 17],
      [bx + 5 + sway, by - 9], [bx + 13 + sway, by - 14], [bx + 13 + sway, by - 5], [bx + 3, by + 3]],
      (x, y) => 1.05 - clamp((y - by + 10) / 14, 0, 1) * 0.6);
    for (const q of [[-13, -13], [-7, -9], [-1, -14], [5, -9], [11, -11]]) line(bx, by + 1, bx + q[0] + sway, by + q[1], 1, 2);
    for (const q of [[52, 45], [56, 37], [54, 28]]) poly([[q[0] - 4, q[1] - 4], [q[0] + 6, q[1] - 4], [q[0] - 1, q[1] + 4]], 0.35);
    curve([24, 44], [65, 56], [45, 21], 11, 4.5, (x, y, nx, ny) => {
      const band = ((x - y * 1.2 + 100 - f * 2) % 48 + 48) % 48;
      return band < 5 ? (band > 1 && band < 4 ? 1.2 : scales(x, y, nx, ny) + 0.35) : scales(x, y, nx, ny);
    });
    // 瓦の台
    rect(9, 56, 50, 5, (x, y) => (y < 57 ? 0.8 : 0.3));
    for (let x = 11; x < 58; x += 8) { ell(x + 2, 60, 3.6, 3, [0.1, 0.85]); dot(x + 2, 60, 1, 3); }
    poly([[31, 47], [44, 45 + sway], [42, 50], [46, 54 + sway], [35, 55]], [0.55, 1.1]);
    line(33, 49, 42, 47, 1); line(34, 51, 43, 53, 1);
    // 虎の頭
    ell(13, 30, 4, 5, [0.4, 1], { a: -0.4 }); ell(31, 30, 4, 5, [0.3, 0.9], { a: 0.4 });
    ell(13, 31, 1.6, 2.4, 0.25, { w: 1 }); ell(31, 31, 1.6, 2.4, 0.25, { w: 1 });
    ell(22, 42, 14, 12, [0.45, 1.15]);
    for (const s of [[21, 31, 21, 35.5], [17, 32, 18.2, 35], [26.5, 32, 25.2, 35], [8.5, 42, 12, 43.5], [8.5, 45.5, 11, 45.5], [35.5, 42, 32, 43.5], [35.5, 45.5, 33, 45.5]]) line(s[0], s[1], s[2], s[3], 1, 3);
    ell(18, 47, 9, 5, 1.1);
    poly([[10, 49], [27, 49], [24, 54.5], [14, 54.5]], (x, y) => (y > 51.8 ? 0.45 : 0));
    for (const x of [12, 16, 21, 25]) poly([[x - 1, 48.8], [x + 1.4, 48.8], [x + 0.2, 51.4]], 1.2, { w: 1 });
    for (const x of [16, 21.6]) poly([[x - 1, 54.4], [x + 1.4, 54.4], [x + 0.2, 52.2]], 1.2, { w: 1 });
    ell(18.3, 44.2, 2.8, 1.9, 0); dot(17.2, 43.6, 2, 2);
    for (const x of [15, 26]) {
      ell(x, 39, 3.6, 3.3, 1.2);
      ell(x, 39.3, 1.8, 2.2, 0, { w: 0 }); dot(x - 0.6, 38.4, 2, 2);
      line(x - 4, 33.6, x, 35, 1, 3); line(x, 35, x + 3.4, 33.6, 1, 3);
    }
    const wh = Math.round(w);
    for (const s of [[12, 47, 5, 45 + wh, 4, 41 + wh], [25, 47, 33, 46 - wh, 36, 42 - wh]]) { cord(s[0], s[1], s[2], s[3]); cord(s[2], s[3], s[4], s[5]); }
    if (f % 16 < 6) spark(52, 33, f % 16 < 3 ? 6 : 3);
    if ((f + 8) % 16 < 6) spark(9, 24, 4);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return shachihoko_mono;
},
function(){
const menorah_mono = (() => {
  // 七枝の燭台 1bit 12fps 48コマ
  const BASE = 68, DX = 0, DY = 0;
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

  const brass = [0.2, 1.2];
  function scene(f) {
    const p = (f + 30) % 48;
    tube(34, 26, 34, 55, 2.6, 2.6, brass);
    ell(34, 58, 17, 4.5, brass);
    ell(34, 54, 10, 3.5, brass);
    ell(34, 49, 4.5, 3, brass);
    ell(34, 40, 4, 3, brass);
    for (let x = 22; x <= 46; x += 6) dot(x, 59.3, 1, 2);
    for (const r of [25, 17, 9]) {
      const pts = [];
      for (let k = 0; k <= 22; k++) {
        const a = Math.PI * k / 22;
        pts.push([34 + r * Math.cos(a), 26 + r * 0.9 * Math.sin(a), 2.1]);
      }
      cap(pts, brass);
    }
    tube(34, 26, 34, 47, 2.3, 2.3, brass);
    ell(34, 40, 3.4, 2.4, brass);
    const xs = [34, 25, 43, 17, 51, 9, 59];
    const starts = [2, 8, 8, 14, 14, 20, 20];
    for (let i = 0; i < 7; i++) {
      const x = xs[i];
      rect(x - 1, 18, 3, 8, (u) => (u < x + 0.4 ? 1.1 : 0.6));
      poly([[x - 2.8, 23.6], [x + 2.8, 23.6], [x + 2, 27], [x - 2, 27]], brass);
      line(x, 18, x, 16.6, 1, 2);
      const age = p - starts[i];
      if (age >= 0 && p < 46) {
        const h = age < 3 ? 2 + age : 5 + ((f + i * 5) % 6 < 3 ? 1 : 0);
        const lean = [0, 1, 0, -1][Math.floor((f + i * 3) / 3) % 4];
        const flame = (u, v) => (Math.hypot((u - x) * 1.2, v - 14.6) < 1.5 ? 0.45 : 1.2);
        poly([[x - 2.6, 14.6], [x - 1.6, 12.4], [x + lean * 1.3, 14 - h - 1.5], [x + 1.8, 12.4], [x + 2.6, 14.6], [x + 1.4, 16.6], [x - 1.4, 16.6]], flame);
        if (age < 3) spark(x, 10, 7 - age * 2);
      }
    }
    if (f % 24 < 6) spark(27, 57, f % 24 < 3 ? 5 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return menorah_mono;
},
function(){
const himmeli_mono = (() => {
  // 麦わらのヒンメリ 1bit 12fps 48コマ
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

  function octa(f, cx, top, mid, bot, r, turn) {
    const q = [];
    for (let k = 0; k < 4; k++) {
      const t = turn + k * Math.PI / 2;
      q.push([cx + r * Math.cos(t), mid + r * 0.26 * Math.sin(t), Math.sin(t)]);
    }
    const edges = [];
    for (let k = 0; k < 4; k++) {
      const u = q[k], w = q[(k + 1) % 4];
      edges.push([[cx, top], u, u[2]], [u, [cx, bot], u[2]], [u, w, (u[2] + w[2]) / 2]);
    }
    edges.sort((a, b) => a[2] - b[2]);
    const big = r > 12;
    edges.forEach((e, i) => {
      const u = e[0], w = e[1];
      if (e[2] <= -0.05) {
        line(u[0], u[1], w[0], w[1], 1, big ? 4 : 3);
        for (let t = 0.08; t < 1; t += 0.14) dot(u[0] + (w[0] - u[0]) * t, u[1] + (w[1] - u[1]) * t, 2, 1);
        return;
      }
      line(u[0], u[1], w[0], w[1], 1, big ? 7 : 5);
      line(u[0], u[1], w[0], w[1], 2, big ? 3 : 2);
      const t = ((f + i * 7) % 24) / 24;
      grain(u[0] + (w[0] - u[0]) * t, u[1] + (w[1] - u[1]) * t, big ? 4 : 3);
    });
    for (const u of [[cx, top], [cx, bot], ...q]) { dot(u[0], u[1], 1, 4); dot(u[0], u[1], 2, 2); }
  }
  function scene(f) {
    const a = f * Math.PI / 48 + 0.35;
    const s = Math.round(Math.sin(f * Math.PI / 24));
    line(34, 4, 34, 10, 1, 3);
    ell(34, 4, 2.4, 2.4, [0.1, 1]);
    line(34, 9, 34, 17, 1, 2);
    octa(f, 34, 17, 27, 37, 10, -a * 2);
    octa(f, 34, 9, 27, 45, 24, a);
    for (const k of [0, 2]) {
      const t = a + k * Math.PI / 2;
      const x = 34 + 24 * Math.cos(t), y = 27 + 24 * 0.26 * Math.sin(t);
      line(x, y + 1, x + s, y + 8, 1, 2);
      octa(f, x + s, y + 8, y + 13, y + 18, 5, a * 2);
    }
    line(34, 45, 34 + s, 49, 1, 2);
    octa(f, 34 + s, 49, 55, 62, 9, -a);
    if (f % 16 < 6) spark(34, 9, f % 16 < 3 ? 6 : 3);
    if ((f + 8) % 16 < 6) spark(34 + s, 62, 4);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return himmeli_mono;
},
function(){
const vibraphone_mono = (() => {
  // ヴィブラフォン 1bit 12fps 48コマ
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
    const order = [1, 5, 2, 6, 0, 4, 3, 7];
    const step = Math.floor(f / 6), t = f % 6;
    const hit = order[step % 8];
    const steel = [0.2, 1.1];
    tube(9, 36, 7, 58, 1.9, 1.9, steel);
    tube(59, 34, 61, 58, 1.9, 1.9, steel);
    tube(8, 54, 60, 54, 1.4, 1.4, steel);
    for (const x of [8, 60]) { ell(x, 60, 3.2, 3.2, [0, 0.5]); dot(x, 60, 2, 3); }
    for (let i = 0; i < 8; i++) {
      const x = 10 + i * 6, len = 52 - i * 2;
      rect(x, 40, 5, len - 40, (px) => (px < x + 0.6 ? 0.55 : px < x + 1.8 ? 1.1 : px < x + 3 ? 0.45 : 0.15));
      line(x + 0.6, len - 1.2, x + 3.4, len - 1.2, 1);
    }
    rect(7, 39, 55, 4, (x, y) => (y < 39.6 ? 0.8 : 0.18));
    for (let i = 0; i < 8; i++) {
      const x = 9 + i * 6.3 | 0, top = 24 + Math.floor(i * 0.7);
      const glow = i === hit && t < 5;
      const h = 41 - top - Math.floor(i * 0.3);
      rect(x, top, 5, h, (px, py) => {
        if (glow) return ((py - top + 10) % 5 | 0) === t % 5 ? 0.5 : 1.2;
        return px < x + 0.8 ? 1.2 : px > x + 3 ? 0.3 : 0.88 - (py - top) / h * 0.35;
      });
      dot(x + 2, top + 2, 1, 3); dot(x + 2, top + h - 3, 1, 3);
    }
    const bx = (9 + hit * 6.3 | 0) + 2;
    if (t < 5) {
      const r = 4 + t * 2;
      for (let k = -5; k <= 5; k += 2) {
        const an = -Math.PI / 2 + k * 0.17;
        grain(bx + r * Math.cos(an), 28 + r * Math.sin(an), t < 3 ? 3 : 2);
      }
      if (t < 2) spark(bx, 29, 8);
    }
    for (let side = 0; side < 2; side++) {
      const mine = step % 2 === side;
      const now = order[(mine ? step : step + 1) % 8];
      const prev = order[(mine ? step + 6 : step + 7) % 8];
      const k = mine ? 1 : ease(t / 5);
      const x = (9 + prev * 6.3) + (now - prev) * 6.3 * k + 2;
      const lift = mine ? [0, 3, 7, 10, 11, 11][t] : [11, 12, 11, 9, 6, 3][t];
      const hy = 30 - lift, hx = side ? 57 : 11;
      tube(hx, 6, x, hy, 1.3, 1.3, [0.4, 1], { w: 1 });
      ell(x, hy, 3.6, 3.6, side ? [0.3, 1.2] : [0, 0.6]);
      dot(x - 1.2, hy - 1.2, 2, 3);
      ell(hx, 6, 2.2, 2.2, [0.1, 0.8]);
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
return vibraphone_mono;
},
function(){
const kora_harp_mono = (() => {
  // 西アフリカのコラ 1bit 12fps 48コマ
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
    const step = Math.floor(f / 4) % 8, t = f % 4;
    const order = [0, 4, 1, 5, 2, 6, 3, 7];
    const act = order[step];
    for (const x of [[17, 20], [51, 48]]) {
      tube(x[0], 22, x[1], 46, 2.2, 2.2, [0.15, 0.9]);
      ell(x[0], 22, 3, 3, [0.2, 1]);
    }
    ell(34, 46, 22, 17, [0.02, 0.62]);
    ell(34, 45, 17, 13.5, (x, y, nx, ny) => 0.55 + 0.6 * lit(nx, ny));
    for (const q of [[25, 40], [43, 52], [41, 38], [24, 50], [28, 53]]) { dot(q[0], q[1], 1, 2); dot(q[0] + 1, q[1] + 0.5, 1, 1); }
    ell(43, 46, 3, 3, 0);
    for (let k = 0; k < 22; k++) {
      const a = k * Math.PI * 2 / 22;
      grain(34 + 19.5 * Math.cos(a), 45.5 + 15.2 * Math.sin(a), 2);
    }
    tube(34, 6, 34, 34, 2.4, 2.8, [0.15, 0.95]);
    ell(34, 6, 3.6, 3.6, [0.2, 1.1]);
    for (let y = 10; y < 30; y += 4) rect(31, y, 7, 2, (x) => (x < 32.5 ? 0.9 : 0.25), { w: 1 });
    rect(30, 40, 9, 16, (x) => (x < 31.5 ? 0.85 : x > 36.5 ? 0.15 : 0.45));
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1, n = i % 4;
      const x0 = 34 + side * 3, y0 = 9 + n * 5;
      const x1 = 34 + side * (15 - n * 3.4), y1 = 42 + n * 3;
      const on = i === act;
      const mx = (x0 + x1) / 2 + (on ? (t % 2 ? 1.3 : -1.3) : 0), my = (y0 + y1) / 2;
      line(x0, y0, mx, my, 1, on ? 5 : 3); line(mx, my, x1, y1, 1, on ? 5 : 3);
      line(x0, y0, mx, my, 2, on ? 2 : 1); line(mx, my, x1, y1, 2, on ? 2 : 1);
      dot(x1, y1 + 0.5, 1, 4); dot(x0, y0, 1, 4); dot(x0, y0, 2, 2);
      if (on) spark(mx, my, t < 2 ? 6 : 3);
    }
    for (let k = 0; k < 6; k++) {
      const s = (step + 8 - k) % 8, age = k * 4 + t;
      const i = order[s], side = i < 4 ? -1 : 1;
      const x = 34 + side * (10 + age * 0.7) + Math.sin(age * 0.6);
      const y = 16 + (i % 4) * 5 + age * 0.9;
      if (age > 1 && age < 22) { grain(x, y, 4); dot(x, y - 1.4, 1, 4); dot(x, y - 1.4, 2, 2); }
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
return kora_harp_mono;
},
function(){
const duduk_mono = (() => {
  // 杏の木笛ドゥドゥク 1bit 12fps 48コマ
  const BASE = 68, DX = 0, DY = 0;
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
    const ux = 0.7071, uy = 0.7071;
    tube(20, 20, 56, 56, 4.8, 4.8, (x, y, nx, ny) => {
      const grainy = (((x - y + 40) % 5 + 5) % 5) < 0.9 && ((x + y) % 9) < 5;
      return 0.05 + 0.85 * lit(nx, ny) - (grainy ? 0.25 : 0);
    });
    for (const d of [1, 49]) {
      const x = 20 + ux * d, y = 20 + uy * d;
      tube(x - 3.6, y + 3.6, x + 3.6, y - 3.6, 1.9, 1.9, [0.35, 1.2]);
    }
    poly([[5, 13], [13, 5], [16, 9], [21, 17], [17, 21], [9, 16]], (x, y) => (x - y > 0 ? 0.55 : x - y > -5 ? 0.85 : 1.15));
    line(8, 11, 17, 19, 1); line(11, 8, 19, 17, 1); line(6, 12, 12, 6, 1, 3);
    tube(12, 17, 17, 12, 1.6, 1.6, [0.05, 0.7]);
    const step = Math.floor(f / 3) % 16;
    const closed = step <= 7 ? step : 15 - step;
    for (let k = 0; k < 7; k++) {
      const d = 12 + k * 5.6;
      const x = 20 + ux * d, y = 20 + uy * d;
      if (k < closed) {
        tube(x, y, x - 3.2, y + 3.2, 1.9, 2.2, [0.6, 1.25]);
        dot(x - 0.6, y - 0.6, 2, 3);
      } else {
        ell(x, y, 1.7, 1.7, 0, { w: 0 });
        dot(x + 1.1, y + 1.1, 2, 2);
      }
    }
    for (let w = 0; w < 3; w++) {
      const r = 5 + ((f + w * 8) % 24) * 0.95;
      const pts = [];
      for (let k = -30; k <= 30; k += 3) {
        const an = -Math.PI / 4 + k * 0.026;
        const rr = r + Math.sin(k * 0.45 + f * 0.5) * 1.1;
        pts.push([34 + rr * Math.cos(an), 32 + rr * Math.sin(an)]);
      }
      for (const pass of [[1, r < 18 ? 5 : 6], [2, r < 18 ? 2 : 3]])
        for (let k = 0; k + 1 < pts.length; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], pass[0], pass[1]);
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
return duduk_mono;
},
function(){
const slide_whistle_mono = (() => {
  // スライドホイッスル 1bit 12fps 48コマ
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

  function note(x, y, tone) {
    tube(x + 2.6, y - 2, x + 2.6, y + 7, 1, 1, 0, { w: 0 });
    poly([[x + 2.6, y - 2.6], [x + 9, y + 1], [x + 8.2, y + 6], [x + 6.6, y + 3], [x + 2.6, y + 1.8]], tone);
    ell(x, y + 7, 3.6, 2.9, tone, { a: -0.3 });
    dot(x - 1, y + 6, 2, 3);
  }
  function scene(f) {
    const pull = (1 - Math.cos(f / 48 * Math.PI * 4)) / 2;
    const end = 49 + pull * 11;
    tube(38, 42, end, 42, 2, 2, (x, y, nx, ny) => (ny < -0.1 ? 1.2 : 0.5));
    const ring = [];
    for (let k = 0; k <= 18; k++) {
      const a = k * Math.PI * 2 / 18;
      ring.push([end + 2 + 2.6 * Math.cos(a), 42 + 4.6 * Math.sin(a), 1.5]);
    }
    cap(ring, [0.4, 1.2]);
    rect(14, 35, 28, 15, (x, y) => (y > 36 && y < 38 ? 1.1 : 0.62 - (y - 35) / 15 * 0.55));
    rect(39, 33, 5, 19, (x, y) => (y < 37 ? 1.2 : y < 43 ? 0.9 : y < 48 ? 0.6 : 0.3));
    rect(24, 34, 3, 17, (x, y) => (y < 39 ? 1.2 : y < 46 ? 0.85 : 0.5));
    poly([[5, 40], [14, 35], [14, 50], [5, 46]], (x, y) => (y < 39.5 ? 0.35 : 0.05));
    line(6, 40.3, 13, 40.3, 2);
    rect(12, 35, 3, 15, (x, y) => (y < 40 ? 1.1 : y < 46 ? 0.65 : 0.35));
    poly([[28.6, 34.6], [35.4, 34.6], [35.4, 39], [32, 39.4]], 0);
    line(29, 39.8, 36, 39.8, 2);
    const ny = 12 + pull * 13;
    note(18, ny, 0.3);
    note(35, ny - 4 + Math.round(Math.sin(f * Math.PI / 6)), 1.15);
    note(51, ny + 1, 0.55);
    for (let k = 0; k < 3; k++) {
      const d = (f + k * 4) % 12;
      grain(10 + d * 0.3, 32 - d * 0.8, 3);
    }
    if (f % 12 < 6) spark(20, 37.5, 4);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return slide_whistle_mono;
},
function(){
const tippe_top_mono = (() => {
  // 逆立ちゴマ 1bit 12fps 48コマ
  const BASE = 68, DX = 0, DY = 0;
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
    let k;
    if (f < 12) k = 0;
    else if (f < 22) k = ease((f - 12) / 10);
    else if (f < 36) k = 1;
    else if (f < 46) k = 1 - ease((f - 36) / 10);
    else k = 0;
    const th = k * Math.PI;
    const wob = (k === 0 || k === 1) ? Math.sin(f * Math.PI / 3) * 0.07 : 0;
    const ang = th + wob;
    const ax = Math.sin(ang), ay = -Math.cos(ang);
    const cx = 34 + wob * 14, cy = 38 - 8 * k - Math.sin(th) * 2;
    ell(34, 61, 12 + 5 * (1 - k), 2, 0.22, { w: 0 });
    tube(cx + ax * 8, cy + ay * 8, cx + ax * 23, cy + ay * 23, 3.6, 3.4, [0.25, 1.15]);
    ell(cx + ax * 23, cy + ay * 23, 3.8, 3.8, [0.25, 1.15]);
    raster(cx - 20, cy - 20, cx + 20, cy + 20, (x, y) => {
      const dx = x - cx, dy = y - cy;
      if (dx * ax + dy * ay > 11 || dx * dx + dy * dy > 19 * 19) return false;
      NX = dx / 19.4; NY = dy / 19.4;
      return true;
    }, (x, y, nx, ny) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * ax + dy * ay, v = dx * -ay + dy * ax;
      const lon = Math.asin(clamp(v / Math.max(1, Math.sqrt(Math.max(0, 361 - u * u))), -1, 1));
      const sector = ((Math.floor((lon + f * Math.PI / 12) / (Math.PI / 4)) % 2) + 2) % 2;
      if ((u > 6.4 && u < 7.4) || (u > 1.6 && u < 2.6) || (u > -5.4 && u < -4.4) || (u > -12.4 && u < -11.4)) return 0;
      if (u > -1.8 && u < -0.6) return 1.2;
      const red = u > 7 ? true : u > 2 ? false : u > -5 ? true : u > -12 ? sector === 0 : false;
      const l = lit(nx, ny);
      return red ? 0.03 + 0.6 * l : 0.45 + 0.8 * l;
    }, { w: 3 });
    ell(cx - 9, cy - 9, 3.2, 2.1, 1.3, { w: 0, a: -0.7 });
    dot(cx - 11.5, cy - 4, 2, 3);
    const spin = f * Math.PI / 8;
    for (let s = 0; s < 3; s++) {
      const a0 = spin + s * Math.PI * 2 / 3;
      for (let j = 0; j < 12; j += 1) {
        const a = a0 + j * 0.09;
        const x = cx + 26 * Math.cos(a), y = cy + 3 + 9 * Math.sin(a) + s * 4 - 4;
        if (Math.hypot(x - cx, y - cy) > 21) grain(x, y, j > 7 ? 3 : 2);
      }
    }
    if (f >= 23 && f < 31) spark(52, 15, f < 27 ? 8 : 4);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tippe_top_mono;
},
function(){
const karakuri_tea_doll_mono = (() => {
  // 茶運びからくり人形 1bit 12fps 48コマ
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
    const half = f % 24;
    MIR = f >= 24;
    const walking = half < 16;
    const x = walking ? half / 16 * 6 - 3 : 3;
    const bow = walking ? 0 : [1, 3, 5, 6, 6, 5, 3, 1][half - 16];
    const stp = walking ? [0, 1, 2, 1, 0, -1, -2, -1][half % 8] : 0;
    const bob = walking && half % 4 >= 2 ? 1 : 0;
    const ox = 30 + x;
    ell(ox - 6 - stp, 59, 5, 2.6, [0.5, 1.2]); ell(ox + 6 + stp, 60, 5.5, 2.6, [0.5, 1.2]);
    poly([[ox - 9, 41], [ox + 9, 41], [ox + 14, 58], [ox - 14, 58]], (px) => {
      const u = px - ox;
      return ((u + 30) % 6) < 1 ? 0 : u < -6 ? 0.6 : u < 4 ? 0.42 : 0.22;
    });
    const bx = ox + Math.floor(bow / 2), by = bob + Math.floor(bow / 2);
    poly([[bx - 9, 28 + by], [bx + 8, 28 + by], [bx + 11, 44], [bx - 10, 44]], (px) => (px - bx < -4 ? 0.45 : px - bx < 4 ? 0.28 : 0.14));
    poly([[bx - 2.5, 28.5 + by], [bx + 4.5, 28.5 + by], [bx + 1.5, 36 + by]], 1.15);
    for (const q of [[-6, 33], [-7, 38], [6, 37]]) { grain(bx + q[0], q[1] + by, 3); }
    rect(bx - 10, 41, 21, 4, (px, py) => (py < 41.6 ? 1.2 : py > 43.4 ? 0.5 : 0.8));
    const hx = ox + 1 + bow, hy = 18 + bob + bow;
    ell(hx - 1, hy - 1, 13, 12.5, [0, 0.45]);
    ell(hx - 2, hy - 13, 3.8, 3.8, [0, 0.5]);
    ell(hx + 3, hy + 2, 9.8, 9.2, (px, py, nx, ny) => 0.78 + 0.45 * lit(nx, ny));
    poly([[hx - 8, hy - 8], [hx + 10, hy - 8], [hx + 12.5, hy - 3], [hx + 9, hy - 4], [hx + 3, hy - 3], [hx - 3, hy - 4], [hx - 8, hy + 1]], 0, { w: 0 });
    ell(hx - 7, hy + 3, 3.6, 7, [0, 0.25]);
    line(hx - 6, hy - 9, hx + 2, hy - 10, 2);
    rect(hx - 4, hy - 13, 4, 1, 1.2, { w: 0 });
    const blink = walking ? f % 16 === 9 : bow >= 5;
    for (const ex of [hx + 1, hx + 7.6]) {
      if (blink) line(ex - 1, hy + 2, ex + 1.6, hy + 2, 1, 2);
      else { ell(ex + 0.5, hy + 1.5, 1.3, 2.1, 0, { w: 0 }); dot(ex + 0.1, hy + 0.6, 2, 2); }
    }
    for (const q of [hx - 0.4, hx + 9.6]) { dot(q, hy + 5, 1, 1); dot(q + 1, hy + 5.6, 1, 1); dot(q - 1, hy + 5.6, 1, 1); }
    line(hx + 3.6, hy + 7, hx + 5.4, hy + 7, 1, 2);
    const ty = 39 + by;
    tube(bx - 2, 32 + by, bx + 10, ty - 1, 3.8, 3.2, [0.05, 0.6]);
    rect(bx + 6, ty, 20, 3, (px, py) => (py < ty + 0.4 ? 0.7 : 0.15));
    rect(bx + 6, ty - 1, 2, 2, 0.3); rect(bx + 24, ty - 1, 2, 2, 0.3);
    poly([[bx + 12, ty - 8], [bx + 23, ty - 8], [bx + 21, ty - 0.6], [bx + 14, ty - 0.6]], (px) => (px < bx + 15 ? 1.1 : px < bx + 20 ? 0.65 : 0.3));
    line(bx + 13, ty - 7.6, bx + 22, ty - 7.6, 2, 3);
    line(bx + 14, ty - 6.6, bx + 21, ty - 6.6, 1);
    ell(bx + 10, ty, 3.2, 2.6, [0.7, 1.2]);
    for (let s = 0; s < 2; s++)
      for (let k = 0; k < 8; k++)
        if ((k + f + s * 4) % 8 < 5) grain(bx + 15 + s * 5 + Math.sin((k + f) * 0.7 + s * 2) * 1.4, ty - 10.5 - k, 2);
    if (walking && half % 4 < 2) { cord(ox - 21, 60, ox - 17.5, 60); cord(ox - 19, 56, ox - 16.5, 56); }
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return karakuri_tea_doll_mono;
},
function(){
const sarubobo_mono = (() => {
  // さるぼぼ人形 1bit 12fps 48コマ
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

  const red = [0.04, 0.82];
  function scene(f) {
    const yaw = f * Math.PI * 2 / 48;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const front = c > -0.05;
    const wd = 0.55 + 0.45 * Math.abs(c);
    const ox = 34 + Math.sin(f * Math.PI / 12) * 2.5;
    const X = (u) => ox + u * wd;
    cord(34, 3, ox, 13, 2);
    ell(34, 4, 2.4, 2.4, [0.3, 1.1]);
    for (const side of [-1, 1]) {
      tube(X(side * 7), 37, X(side * 22), 29, 5.2, 2.8, red);
      ell(X(side * 22), 29, 2.9, 2.9, red);
      tube(X(side * 7), 48, X(side * 18), 59, 5.8, 3.2, red);
      ell(X(side * 18), 59, 3.2, 3.2, red);
    }
    ell(ox, 43, 12 * wd + 1, 12, red);
    if (front) {
      const m = ox + s * 6;
      poly([[m - 6 * wd, 36], [m + 6 * wd, 36], [m + 10 * wd, 49], [m, 56], [m - 10 * wd, 49]], (x, y) => (x - m < -3 ? 0.2 : 0.04));
      line(m - 6 * wd, 38, m, 36, 2, 1); line(m, 36, m + 6 * wd, 38, 2, 1);
      line(m - 8.4 * wd, 48.6, m, 54, 2, 1); line(m, 54, m + 8.4 * wd, 48.6, 2, 1);
      line(m - 2.6, 46, m + 2.6, 46, 2, 2); line(m, 42.6, m, 49.4, 2, 2);
      dot(m - 1.3, 44.6, 2, 2); dot(m + 1.3, 47.4, 2, 2);
    } else {
      const m = ox - s * 6;
      line(X(-11), 40.5, X(11), 40.5, 1, 6);
      for (const d of [-1, 1]) {
        tube(m + d, 42, m + d * 5, 49, 1.5, 1.5, 0.1, { w: 1 });
        ell(m + d * 3.2, 40, 3.6, 2.6, [0, 0.5]);
      }
    }
    const hw = 14 * (0.85 + 0.15 * Math.abs(c));
    ell(ox, 23, hw, 12.5, red);
    const w = hw + 1;
    raster(ox - 17, 8, ox + 17, 32, (x, y) => {
      const nx = (x - ox) / w, ny = (y - 22) / 13;
      if (nx * nx + ny * ny > 1) return false;
      if (front) {
        const fx = (x - ox - s * 6) / (w * 0.78), fy = (y - 26) / 10;
        if (fx * fx + fy * fy < 1) return false;
      }
      NX = nx; NY = ny;
      return true;
    }, [0, 0.42]);
    const k = ox + (front ? s * 4 : -s * 4);
    poly([[k - 5.4, 10.6], [k, 13], [k + 5.4, 10.6], [k + 2, 15.6], [k - 2, 15.6]], 1.1);
    ell(k, 13, 2.2, 2.2, [0.4, 1.2]);
    if (front) ell(ox + s * 6 - 5 * wd, 22, 2.4, 1.7, 1.2, { w: 0 });
    if (f % 24 < 6) spark(13, 16, f % 24 < 3 ? 6 : 3);
    if ((f + 12) % 24 < 6) spark(56, 47, f % 24 < 15 ? 6 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sarubobo_mono;
}
]);
