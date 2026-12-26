window.pixelBatch("5061-mono",[
function(){
const finger_puppets_mono = (() => {
  // 動物の指人形 1bit 12fps 48コマ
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

  const skin = [0.6, 1.2];
  function scene(f) {
    const bowOf = (i) => { const t = (f - i * 12 + 48) % 48; return t < 12 ? Math.sin(t / 12 * Math.PI) * 6 : 0; };
    const hopOf = (i) => { const t = (f - i * 12 + 48) % 48; return t >= 12 && t < 18 ? [1, 3, 4, 4, 3, 1][t - 12] : 0; };
    tube(14, 42, 17, 56, 5.5, 6, skin);
    tube(34, 40, 34, 55, 5.5, 6, skin);
    tube(54, 42, 51, 56, 5.5, 6, skin);
    ell(34, 61, 23, 4.5, skin);
    line(22, 52, 26, 59, 1); line(46, 52, 42, 59, 1);
    const specs = [
      { x: 13, tone: (x, y, nx, ny) => 0.7 + 0.55 * lit(nx, ny), trim: 1 },
      { x: 34, tone: [0.08, 0.62], trim: 2 },
      { x: 54, tone: [0.25, 0.95], trim: 1 }
    ];
    specs.forEach((sp, kind) => {
      const bow = bowOf(kind), hop = hopOf(kind);
      const x = sp.x, top = 29 - hop + bow;
      const sy = 34 - hop + Math.floor(bow / 2);
      poly([[x - 6, sy], [x + 6, sy], [x + 8.2, 49 - hop], [x - 8.2, 49 - hop]], sp.tone);
      for (let d = -6; d <= 6; d += 3) dot(x + d, 46.6 - hop, sp.trim, 3);
      line(x - 7.4, 44.6 - hop, x + 7.4, 44.6 - hop, 1, 1);
      if (kind === 0) {
        const droop = bow * 0.7;
        for (const d of [-1, 1]) {
          ell(x + d * 4, top - 13 + droop, 3.2, 9, sp.tone, { a: d * 0.2 });
          ell(x + d * 4, top - 13 + droop, 1.2, 6, 0.3, { a: d * 0.2, w: 0 });
        }
      } else if (kind === 1) {
        for (const d of [-7, 7]) { ell(x + d, top - 8, 4.2, 4.2, sp.tone); ell(x + d, top - 8, 1.9, 1.9, 0.8, { w: 1 }); }
      } else {
        for (const d of [-5, 5]) ell(x + d, top - 8, 4.6, 4.6, sp.tone);
      }
      ell(x, top, 9.6, 8.6, sp.tone);
      const ey = top - 1 + bow / 3;
      const shut = bow >= 4;
      if (kind === 2) {
        for (const ex of [x - 5, x + 5]) {
          ell(ex, top - 8, 2.7, 2.7, 1.3, { w: 1 });
          if (shut) line(ex - 1.4, top - 8, ex + 1.4, top - 8, 1);
          else { dot(ex - 0.2, top - 8, 1, 5); dot(ex - 0.8, top - 8.8, 2, 2); }
        }
        line(x - 4.5, ey + 2, x - 2, ey + 4.2, 1); line(x - 2, ey + 4.2, x + 2, ey + 4.2, 1); line(x + 2, ey + 4.2, x + 4.5, ey + 2, 1);
      } else {
        for (const ex of [x - 3.6, x + 3.6]) {
          if (shut) line(ex - 1.3, ey, ex + 1.3, ey, 1);
          else { ell(ex, ey, 1.3, 1.8, 0, { w: 0 }); dot(ex - 0.4, ey - 0.7, 2, 2); }
        }
        if (kind === 1) {
          ell(x, ey + 4.2, 4.4, 3.2, 1.1, { w: 1 });
          ell(x, ey + 3, 1.8, 1.2, 0, { w: 0 });
          line(x, ey + 4, x, ey + 5.6, 1);
        } else {
          ell(x, ey + 2.8, 1.3, 1, 0.1, { w: 0 });
          line(x, ey + 3.6, x - 1.6, ey + 4.8, 1, 1); line(x, ey + 3.6, x + 1.6, ey + 4.8, 1, 1);
        }
      }
      for (const d of [-7, 7]) for (let j = -1; j <= 1; j++) dot(x + d + j * 0.9, ey + 3.4, kind === 1 ? 2 : 1, 1);
      if (hop >= 3) spark(x + 8, top - 13, 5);
    });
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return finger_puppets_mono;
},
function(){
const yabusame_mono = (() => {
  // 流鏑馬の駆け射ち 1bit 12fps 48コマ
  const BASE = 76, DX = 2, DY = 2;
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

  const horse = [0.02, 0.68];
  function scene(f) {
    const gph = f * Math.PI * 2 / 12;
    const bob = Math.sin(gph) * 1.4;
    const shot = f >= 20 && f < 44;
    const broke = f >= 24 && f < 42;
    rect(62, 31, 3, 36, (x) => (x < 62.6 ? 0.9 : 0.25));
    if (!broke) {
      poly([[56.6, 23.5], [63, 16.8], [69.4, 23.5], [63, 30.4]], 1.2);
      ell(63, 23.5, 3, 3, 0.15, { w: 1 });
      dot(63, 23.5, 2, 3);
    } else {
      const k = f - 24;
      const dx = Math.min(5, k), dy = k * k * 0.09;
      poly([[57 - dx, 22 - dx + dy], [63 - dx, 16.6 - dx + dy], [62 - dx, 29.4 - dx + dy]], 1.2);
      poly([[64.6 + Math.min(1, k), 15.6 + dy], [69.6, 23 + dy], [63.6 + Math.min(1, k), 29.4 + dy]], 0.75);
      if (k < 5) spark(62, 22, 14 - k * 2);
    }
    const hy = 48 + bob;
    const leg = (rx, ry, ph, tone) => {
      const a = Math.sin(ph) * 0.85;
      const lift = Math.max(0, Math.cos(ph));
      const kx = rx + Math.sin(a) * 8, ky = ry + Math.cos(a) * 6;
      const fx = kx + Math.sin(a - lift * 1.3) * 8, fy = Math.min(65, ky + Math.cos(a - lift * 1.3) * 8);
      cap([[rx, ry, 3.3], [kx, ky, 2], [fx, fy, 1.6]], tone);
      ell(fx, fy + 1, 2.4, 2, 0);
    };
    leg(17, hy + 3, gph + 1.2, 0.18);
    leg(36, hy + 3, gph + 4.2, 0.18);
    curve([14, hy - 4], [3, hy - 9], [5, hy + 8 + Math.sin(gph) * 3], 3.6, 2, (x, y) => (((x + y * 0.3) % 3 + 3) % 3 < 0.9 ? 0.55 : 0));
    ell(25, hy, 15, 8.8, horse);
    ell(16, hy - 1, 8, 8, horse);
    tube(34, hy - 2, 46, hy - 14, 6.6, 4.2, horse);
    tube(46, hy - 15, 54, hy - 8, 4.4, 3, [0.15, 0.85]);
    poly([[42.6, hy - 17.5], [43.8, hy - 24.5], [48.4, hy - 17.5]], 0.4);
    dot(48, hy - 14, 1, 4); dot(47.6, hy - 14.6, 2, 2);
    dot(54.6, hy - 7.4, 1, 3);
    curve([44, hy - 19], [34, hy - 17], [33, hy - 6], 2.4, 2.4, 0.04);
    line(47, hy - 17, 53, hy - 10, 2, 1);
    leg(19, hy + 3, gph, horse);
    leg(34, hy + 3, gph + 3, horse);
    poly([[18.6, hy - 9], [31.4, hy - 9], [32.4, hy - 0.6], [17.6, hy - 0.6]], (x, y) => (y > hy - 3 ? 1.1 : 0.2));
    cap([[24, hy - 11, 4.2], [31, hy - 5, 3]], (x, y) => ((x + y) % 4 < 1 ? 0.2 : 0.95));
    tube(31, hy - 5, 30, hy + 4, 2.8, 2.4, 0.85);
    ell(31, hy + 5, 3.2, 2.1, 0.05);
    const ry = hy - 20;
    poly([[19.6, ry - 4], [30.4, ry - 4], [29.4, ry + 11], [19.6, ry + 11]], (x) => (x < 23 ? 0.65 : x < 27 ? 0.42 : 0.22));
    rect(20, ry + 7, 10, 2, 1.2, { w: 1 });
    tube(21, ry - 1, 14, ry + 8, 1.4, 1.4, 0.5);
    for (const q of [[12, 7], [16, 8]]) { rect(q[0], ry - q[1], 2, 11, 1.1, { w: 1 }); line(q[0] + 0.5, ry - q[1] - 0.4, q[0] + 0.5, ry - q[1] + 3, 1, 3); }
    ell(27, ry - 9, 5.2, 5.2, [0.75, 1.2]);
    dot(29.8, ry - 9.4, 1, 3);
    const straw = (x, y) => ((x * 1.5 + 100) % 3 < 0.8 ? 0.35 : 0.95);
    ell(26, ry - 14, 10.2, 3, straw);
    ell(26, ry - 16.4, 5, 3.2, straw);
    line(22, ry - 14.4, 30, ry - 14.4, 1, 3);
    const ax = 40, ay = ry - 2;
    curve([36, ay - 18], [50, ay - 3], [36, ay + 15], 1.5, 1.5, 0.1, { w: 1 });
    const nock = shot ? 37 : 26;
    cord(36, ay - 18, nock, ay, 1); cord(nock, ay, 36, ay + 15, 1);
    tube(27, ry - 2, 42, ay + 1, 3, 2.4, [0.2, 0.75]);
    ell(43, ay + 1, 2.2, 2.2, 1.1);
    if (shot) { tube(23, ry - 1, 17, ry - 3, 3, 2.2, [0.2, 0.75]); ell(16, ry - 3, 2, 2, 1.1); }
    else { tube(22, ry, 24, ay + 2, 2.8, 2.2, [0.2, 0.75]); ell(26, ay + 1, 2.2, 2.2, 1.1); }
    const arrow = (x, y) => {
      cord(x, y, x + 17, y, 2);
      poly([[x + 15.6, y - 2.6], [x + 21, y], [x + 15.6, y + 3]], 0.1, { w: 1 });
      line(x, y - 1.2, x + 3, y - 1.2, 1, 3); line(x, y + 1.2, x + 3, y + 1.2, 1, 3);
    };
    if (!shot) arrow(27, ay);
    else if (f < 24) {
      const k = (f - 19) / 5;
      const x = 27 + 21 * k, y = ay + (23 - ay) * k;
      arrow(x, y);
      for (let j = 2; j < 10; j += 3) grain(x - j, y, 2);
    }
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 3) % 12;
      if (t < 8) grain(14 - t + (k % 2) * 3, 65 - (k % 3) - Math.floor(t / 3), t < 4 ? 4 : 2);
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
return yabusame_mono;
},
function(){
const kemari_mono = (() => {
  // 蹴鞠の鹿革鞠 1bit 12fps 48コマ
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

  function crest(x, y) {
    for (const d of [[0, -1.9], [-1.9, 0], [1.9, 0], [0, 1.9]]) grain(x + d[0], y + d[1], 3);
  }
  function scene(f) {
    const t = f / 48;
    const hgt = 4 * t * (1 - t);
    const bx = 44 + Math.sin(t * Math.PI * 2) * 5;
    const by = 39 - hgt * 25;
    const kick = f >= 40 ? ease((f - 40) / 8) : f < 12 ? 1 - ease((f - 2) / 10) : 0;
    poly([[7, 30], [18, 30], [19, 45], [17, 55], [9, 55], [5, 45]], (x) => (x < 9 ? 0.8 : x < 13 ? 0.55 : x < 16 ? 0.35 : 0.2));
    rect(10, 55, 6, 4, 1.15);
    ell(15, 60, 7.2, 3, [0, 0.45]);
    const fx = 29 + kick * 7, fy = 57 - kick * 5;
    cap([[15, 34, 6], [23 + kick * 3, 46 - kick * 2, 7.5], [fx - 4, fy - 3, 3.2]], [0.02, 0.6]);
    for (const q of [[19, 39], [23, 46], [18, 45]]) crest(q[0] + kick * 2, q[1] - kick);
    tube(fx - 3, fy - 2, fx, fy, 2.8, 2.6, [0.6, 1.2]);
    cord(fx - 5, fy - 2, fx - 2, fy - 5, 2);
    cap([[fx, fy + 1, 3.2], [fx + 7, fy, 2.8], [fx + 9, fy - 3, 1.6]], [0, 0.5]);
    dot(fx + 2, fy - 1, 2, 2); dot(fx + 3.4, fy - 1, 2, 2);
    poly([[5, 17], [18, 17], [23, 35], [14, 33], [4, 36]], (x) => (x < 9 ? 0.55 : x < 13 ? 0.35 : x < 18 ? 0.2 : 0.1));
    for (const q of [[9, 22], [15, 26], [8, 29]]) crest(q[0], q[1] + 0.6);
    rect(6, 30, 15, 3, (x, y) => (y < 30.6 ? 1.2 : 0.75));
    const spin = f * Math.PI / 12;
    const squash = f < 3 || f > 46 ? 1 : 0;
    const leather = (x, y) => 0.55 + 0.7 * lit((x - bx) / 11, (y - by) / 11);
    ell(bx, by - 3, 10.2, 7.2 - squash, leather);
    ell(bx, by + 4, 10.2, 7.2 - squash, leather);
    for (let x = -9; x <= 9; x += 0.5) {
      const y = by + Math.sqrt(Math.max(0, 1 - x * x / 104)) * 1.6;
      const stitch = ((Math.floor(Math.asin(x / 10) * 6 + spin * 3) % 3) + 3) % 3;
      dot(bx + x, y - 0.8, 1, 2); dot(bx + x, y + 0.6, stitch ? 1 : 2, 2);
    }
    for (let k = 0; k < 3; k++) {
      if (Math.cos(spin + k * 2.1) > 0) {
        const u = Math.sin(spin + k * 2.1) * 7;
        line(bx + u, by - 6.5, bx + u, by - 4.5, 1); line(bx + u * 0.9, by + 6, bx + u * 0.9, by + 7, 1);
      }
    }
    ell(bx - 4, by - 6, 2.4, 1.7, 1.3, { a: -0.5, w: 0 });
    if (f > 2 && f < 18) for (const d of [-6, 0, 6]) cord(bx + d, by + 15, bx + d, by + 17 + (d === 0 ? 3 : 0));
    if (f >= 30 && f < 44) for (const d of [-6, 0, 6]) cord(bx + d, by - 15, bx + d, by - 13);
    if (f < 6) spark(bx + 8, by + 13, 9 - f);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return kemari_mono;
},
function(){
const dragon_boat_mono = (() => {
  // 龍舟競漕 1bit 12fps 48コマ
  const BASE = 76, DX = 2, DY = 2;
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

  const scaly = (x, y, nx, ny) => {
    const row = Math.floor(y / 2.6), sx = ((x + (row & 1) * 1.6) % 3.2 + 3.2) % 3.2 - 1.6;
    return Math.hypot(sx, y - row * 2.6 - 0.4) > 1.7 ? 0.08 : 0.3 + 0.75 * lit(nx, ny);
  };
  function scene(f) {
    const t = (f % 12) / 12, a = t * Math.PI * 2;
    const y = 49 + Math.sin(a - 1);
    const lean = Math.cos(a) * 2;
    const beat = f % 12 < 3;
    curve([13, y + 4], [3, y], [5, y - 16], 3.6, 2, scaly);
    poly([[5, y - 14], [3, y - 24.5], [7, y - 19], [11, y - 23.5], [9, y - 14]], 0.75);
    for (let i = 0; i < 4; i++) {
      const x = 25 + i * 8;
      tube(x, y - 2, x + lean, y - 10, 3.6, 3.6, i % 2 ? [0.02, 0.4] : [0.35, 0.95]);
      ell(x + lean, y - 15.6, 3.7, 3.7, [0.7, 1.2]);
      poly([[x + lean - 4, y - 17], [x + lean + 4, y - 17], [x + lean + 3, y - 20.4], [x + lean - 3, y - 20.4]], 1.2);
      line(x + lean - 3.6, y - 17.6, x + lean + 3.6, y - 17.6, 1, 3);
      dot(x + lean + 1.8, y - 15, 1, 3);
    }
    tube(14, y - 3, 14, y - 11, 3.6, 3.6, [0.3, 1]);
    ell(14, y - 17, 3.8, 3.8, [0.7, 1.2]);
    rect(10, y - 20, 9, 2, 0.15, { w: 1 });
    dot(15.8, y - 16, 1, 3);
    ell(20, y - 6, 4.6, 5.1, [0.05, 0.6]);
    rect(16, y - 11, 9, 2, 1.2);
    line(16.4, y - 2, 23.6, y - 2, 1);
    const ey = beat ? y - 12 : y - 19;
    tube(15, y - 9, 20, ey, 1.7, 1.5, 1.05, { w: 1 });
    cord(20, ey, 23, ey - (beat ? -1 : 3), 2);
    if (beat) spark(23, y - 13, 6);
    poly([[8, y - 2], [58, y - 3], [63, y], [56, y + 9.4], [15, y + 9.4]], (px, py) => {
      const d = py - y;
      if (d < 0) return 1.2;
      if (d < 0.9) return 0;
      if (d < 6) return (((px + (px % 8 < 4 ? d : -d)) % 4) + 4) % 4 < 0.9 ? 0.02 : d < 3 ? 0.75 : 0.5;
      if (d < 6.9) return 1.2;
      return 0.15;
    });
    tube(57, y - 1, 58, y - 13, 4.4, 3.8, scaly);
    tube(56, y - 18, 54.6, y - 26, 1.6, 1, 1.05, { w: 1 });
    tube(60, y - 18, 61.4, y - 27, 1.6, 1, 1.05, { w: 1 });
    ell(59, y - 15, 6.6, 5.6, [0.25, 0.95]);
    tube(60, y - 14, 66, y - 14, 3.5, 2.8, [0.35, 1.05]);
    poly([[58.6, y - 11.4], [67.4, y - 11.4], [65, y - 6.8], [59, y - 7.8]], 0.7);
    line(60, y - 10.6, 67, y - 10.6, 1, 3);
    for (const x of [61.6, 64.6]) dot(x, y - 10.6, 2, 2);
    ell(59.2, y - 17, 2.6, 2.4, 1.3, { w: 1 });
    dot(59.6, y - 17, 1, 4);
    dot(66.6, y - 15.6, 1, 2);
    cord(55, y - 11, 53, y - 7, 2); cord(56, y - 10, 55, y - 5, 2);
    cord(65, y - 13, 68, y - 19 + Math.sin(a), 1);
    const reach = Math.cos(a) * 5, lift = Math.max(0, -Math.sin(a)) * 6;
    for (let i = 0; i < 4; i++) {
      const x = 25 + i * 8;
      const ex = x + reach + 1, py = y + 11 - lift;
      tube(x + lean + 1, y - 9, ex, py - 2, 1, 1, 0.7, { w: 1 });
      tube(ex, py - 3, ex - reach * 0.2, py + 1, 1.9, 2.3, [0.5, 1.2]);
      ell(x + lean + 1 + (ex - x) * 0.25, y - 6, 1.8, 1.8, 1.1, { w: 1 });
    }
    raster(5, 57, 66, 65.6, (px, py) => {
      const top = 59 + Math.sin((px + f * 2) * Math.PI / 12) * 1.2;
      return py >= top && py <= 65.4 && px >= 5 + Math.max(0, py - 61) * 2 && px <= 66 - Math.max(0, py - 61) * 2;
    }, (px, py) => {
      const d = py - (59 + Math.sin((px + f * 2) * Math.PI / 12) * 1.2);
      if (d < 1.3) return 1.2;
      return d < 3.4 ? (((px + py * 3 + f) % 11 + 11) % 11 < 3 ? 1.1 : 0.55) : 0.28;
    });
    if (lift < 2) {
      for (let i = 0; i < 4; i++) {
        const x = 25 + i * 8 + reach, s = (f % 4) + 1;
        grain(x - s, 58 - s, 2); grain(x + s + 1, 58 - s, 2); grain(x + 1, 58 - s * 2, 2);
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
return dragon_boat_mono;
},
function(){
const high_jump_mono = (() => {
  // 走り高跳びの背面跳び 1bit 12fps 48コマ
  const BASE = 74, DX = 2, DY = 0;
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
    const p = (f + 20) % 48;
    let cx, cy, ang, alpha = 1, sink = 0;
    if (p < 12) { const t = p / 12; cx = 15 + t * 5; cy = 41 - t * 10; ang = -0.9 + t * 0.5; }
    else if (p < 30) { const t = (p - 12) / 18; cx = 20 + t * 22; cy = 31 - Math.sin(t * Math.PI) * 14 + t * 4; ang = -0.4 + t * 0.9; }
    else if (p < 36) { const t = (p - 30) / 6; cx = 42 + t * 2; cy = 35 + t * t * 12; ang = 0.5 - t * 0.3; }
    else { cx = 44; cy = 47; ang = 0.2; if (p >= 44) alpha = 0; }
    if (p >= 35 && p < 44) sink = [3, 5, 4, 3, 2, 2, 1, 1, 1][p - 35];
    const wob = p >= 24 && p < 40 ? Math.sin(p * 1.9) * (40 - p) / 9 : 0;
    const top = (x) => 45 + sink * Math.max(0, 1 - Math.abs(x - 43) / 17);
    raster(8, 44, 62.5, 62.5, (x, y) => y >= top(x) && y <= 62.4 && x >= 7.8 && x <= 62.2, (x, y) => {
      const d = y - top(x);
      if (d < 5) return d < 1 ? 1.2 : 0.8;
      if (d < 6.2) return 0;
      return ((x % 14) + 14) % 14 < 1 ? 0 : x > 52 ? 0.2 : 0.4;
    });
    rect(14, 56, 16, 3, 1.2, { w: 1 });
    for (const x of [7, 61]) {
      rect(x - 1, 24, 3, 39, (u) => (u < x - 0.4 ? 1.2 : u < x + 0.6 ? 0.8 : 0.3));
      rect(x - 3, 62, 7, 3, 0.2);
      rect(x - 1.5, 33, 4, 3, 0.1);
    }
    const barY = (x) => 34.6 + wob * Math.sin((x - 8) / 52 * Math.PI) * 1.4;
    for (let x = 8; x < 60; x += 2) line(x, barY(x), x + 2, barY(x + 2), 1, 6);
    for (let x = 8; x <= 60; x += 0.5) if (Math.floor((x - 8) / 7) % 2) dot(x, barY(x), 2, 3);
    if (alpha) {
      const P = (u, v) => rot(cx + u, cy + v, cx, cy, ang);
      const limb = (a, b, r0, r1, tone) => { const m = P(a[0], a[1]), n = P(b[0], b[1]); tube(m[0], m[1], n[0], n[1], r0, r1, tone); };
      const kick = p >= 24 && p < 36 ? Math.min(6, p - 24) : 0;
      const far = [0.45, 0.9], near = [0.7, 1.2];
      limb([-3, -1], [-11, 1 - kick], 3.1, 2.5, far);
      limb([-11, 1 - kick], [-13, 11 - kick * 2], 2.3, 1.8, far);
      limb([-13, 11 - kick * 2], [-17, 12 - kick * 2], 2, 2, 0.15);
      limb([-1, 0], [-9, 4 - kick], 3.3, 2.7, near);
      limb([-9, 4 - kick], [-9, 14 - kick * 2], 2.5, 1.9, near);
      limb([-9, 14 - kick * 2], [-13, 16 - kick * 2], 2.2, 2.2, 0.3);
      limb([1, -2], [10, 2], 4.3, 4.7, [0.45, 1.15]);
      limb([-2, -1], [1, -2], 4.3, 4.3, [0.02, 0.45]);
      const h = P(17, 7);
      ell(h[0], h[1], 4.7, 4.7, near);
      const k = P(18, 8);
      ell(k[0], k[1] + 1, 4.3, 3.7, [0, 0.35]);
      const eye = P(15.6, 5.2);
      dot(eye[0], eye[1], 1, 3);
      limb([10, 1], [12, 10], 2.1, 1.8, near);
      limb([12, 10], [9, 14], 1.8, 1.6, near);
    }
    if (p >= 14 && p < 28) for (let k = 1; k < 7; k += 2) grain(cx - 14 - k * 2, cy - 2 + k * 2, 2);
    if (p >= 35 && p < 41) for (const d of [-1, 1]) { grain(43 + d * (13 + p - 35), 42, 3); grain(43 + d * (15 + p - 35), 40, 2); }
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return high_jump_mono;
},
function(){
const molten_glass_mono = (() => {
  // 吹き竿の溶けガラス 1bit 12fps 48コマ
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
    const a = f * Math.PI * 2 / 24;
    const stretch = (1 - Math.cos(f * Math.PI * 2 / 48)) / 2;
    const cx = 43, cy = 33;
    tube(7, 9, 36, 29, 2.4, 2.4, [0.15, 1.15]);
    tube(32, 26, 36, 29, 3.6, 3.6, [0.1, 0.8]);
    tube(8, 10, 17, 16, 3.6, 3.6, [0.05, 0.6]);
    for (let k = 0; k < 4; k++) line(10 + k * 2.4, 14 + k * 1.7, 13 + k * 2.4, 9 + k * 1.7, 1);
    const rx = 14 + Math.sin(a) * 1.2, ry = 13 - Math.sin(a) * 1.2;
    const len = 4 + stretch * 16;
    const dx = cx + 3 + Math.sin(a) * 1.4, tip = cy + 9 + len;
    const glow = (x, y) => {
      const d = Math.hypot((x - cx - 2) / rx, (y - cy - 2) / ry);
      return 1.25 - Math.max(0, d - 0.2 - Math.sin(a * 2) * 0.06) * 0.85;
    };
    const melt = (x, y) => Math.max(glow(x, y), 0.62 + 0.3 * lit(NX, NY));
    const drop = [[cx + 2, cy + 6, 6.2], [dx, tip, 1.5]];
    cap(drop, melt);
    ell(dx, tip, 2.6 + stretch, 3 + stretch * 0.6, melt);
    ell(cx, cy, rx, ry, glow);
    cap(drop, melt, { w: 0, clip: true });
    for (let s = 0; s < 3; s++) {
      const ph = a + s * Math.PI * 2 / 3;
      if (Math.cos(ph) > -0.2) {
        for (let v = -9; v <= 9; v += 0.5) {
          const w = Math.sqrt(1 - v * v / 110);
          const x = cx + Math.sin(ph) * rx * 0.82 * w + v * 0.18;
          dot(x, cy + v, v < -2 ? 2 : 1, v > 4 ? 2 : 1);
          if (v < -2) dot(x + 0.9, cy + v, 1, 1);
        }
      }
    }
    ell(cx - 6, cy - 6, 3.6, 2.5, 1.4, { a: -0.6, w: 1 });
    dot(cx - 9.4, cy - 1, 2, 3); dot(dx - 1, tip - 1, 2, 3);
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 7) % 24;
      const x = cx + [-18, 17, -10, 14, 4, -16, 19][k] + Math.sin(t * 0.5 + k);
      const y = [44, 40, 20, 24, 19, 32, 52][k] - t * 0.5;
      if (t < 16) grain(x, y, t < 8 ? 3 : 2);
    }
    if (f % 16 < 6) spark(cx + 8, cy - 9, f % 16 < 3 ? 8 : 4);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return molten_glass_mono;
},
function(){
const indigo_balls_mono = (() => {
  // 藍玉の染料 1bit 12fps 48コマ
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

  function weave(x, y) {
    const u = (x + y * 2) % 8, v = (x - y * 2 + 200) % 8;
    if (u < 1.4 || v < 1.4) return 0.1;
    return (Math.floor(x / 4) + Math.floor(y / 2)) % 2 ? 0.65 : 1.05;
  }
  function ball(x, y, r) {
    ell(x, y, r, r, (px, py, nx, ny) => {
      const n = ((Math.floor(px * 1.6) * 37 + Math.floor(py * 1.6) * 91) % 23 + 23) % 23;
      return 0.01 + 0.62 * lit(nx, ny) * lit(nx, ny) + (n === 0 ? 0.35 : n === 5 ? -0.3 : 0);
    });
    line(x - r * 0.55, y - r * 0.35, x - r * 0.25, y - r * 0.65, 2);
  }
  function scene(f) {
    ell(34, 47, 29, 15, [0.15, 0.95]);
    ell(34, 45, 25, 11, weave);
    for (let k = 0; k < 36; k++) {
      const a = k * Math.PI / 18;
      const x = 34 + 27 * Math.cos(a), y = 46 + 13 * Math.sin(a);
      line(x - Math.cos(a) - 0.8, y - 1, x + 0.8, y + 0.8, 1);
    }
    ball(34, 23, 8); ball(23, 31, 8.5); ball(45, 31, 8.5);
    ball(15, 42, 8); ball(34, 37, 9); ball(24, 46, 8.5);
    const t = (f + 40) % 48;
    if (t < 14 || t >= 46) {
      ball(46, 44, 9.5);
      if (t >= 8 && t < 14) {
        const crack = [[46, 35, 44, 40], [44, 40, 48, 44], [48, 44, 45, 51]];
        if (t >= 11) crack.push([44, 40, 39, 42], [48, 44, 53, 45]);
        for (const c of crack) cord(c[0], c[1], c[2], c[3], 1);
      }
    } else {
      const k = Math.min(5, t - 13);
      const chunk = (x, y, r) => {
        poly([[x - r, y + 1], [x - r * 0.4, y - r], [x + r * 0.8, y - r * 0.6], [x + r, y + r * 0.6], [x, y + r]],
          (px, py) => ((px - x) + (py - y) < -2 ? 0.7 : (px - x) + (py - y) < 3 ? 0.3 : 0.08));
        dot(x - 1, y - 1, 2, 2);
      };
      chunk(43 - k * 0.6, 44 + k * 0.6, 6);
      chunk(52 + k * 0.6, 45 + k, 5);
      chunk(48, 40 + k * 1.4, 4.5);
      ell(48 + k * 0.4, 54, 2 + k * 1.7, 1 + k * 0.45, (x, y) => {
        const c = ((Math.floor(x * 2.2) * 7 + Math.floor(y * 2.2) * 13) % 5 + 5) % 5;
        return c === 0 ? null : c < 3 ? 0 : 0.6;
      }, { w: 0 });
    }
    if (t >= 13 && t < 30) {
      const s = t - 13;
      for (let k = 0; k < 14; k++) {
        const x = 48 + ((k * 7) % 17 - 8) * (0.4 + s * 0.09);
        const y = 42 + s * (0.5 + (k % 4) * 0.25) - (k % 3) * 2;
        if (y < 58) grain(x, y, k % 3 ? 2 : 3);
      }
    }
    const d = (f + 4) % 24, dx = 16;
    if (d < 12) {
      const y = 5 + d * d * 0.21;
      const tone = y > 26 ? 0.3 : 0.75;
      poly([[dx - 2.6, y + 1.4], [dx, y - 4.4], [dx + 2.6, y + 1.4]], tone);
      ell(dx, y + 2, 3, 3, tone);
      poly([[dx - 1.9, y + 1.8], [dx, y - 2.4], [dx + 1.9, y + 1.8]], tone, { w: 0 });
      dot(dx - 1, y + 1.4, 2, 3);
    } else if (d < 20) {
      const s = d - 12;
      ell(dx, 37, 2.4 + s * 0.6, 1.2 + s * 0.25, 0.2, { w: 1 });
      for (const q of [[-1, -1], [1, -1], [-1.6, -0.3], [1.6, -0.3], [0, -1.6]])
        grain(dx + q[0] * (2 + s), 36 + q[1] * (2 + s) + s * s * 0.15, 3);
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
return indigo_balls_mono;
},
function(){
const binchotan_mono = (() => {
  // 備長炭 1bit 12fps 48コマ
  const BASE = 72, DX = 2, DY = 1;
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

  function stick(glow, x0, y0, x1, y1, r, seed) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    tube(x0, y0, x1, y1, r, r, (x, y, nx, ny) => {
      const d = (x - x0) * ux + (y - y0) * uy, s = (y - y0) * ux - (x - x0) * uy;
      const n = ((Math.floor((d + seed) / 2.4) * 17 + Math.floor((s + 20) / 1.6) * 29) % 13 + 13) % 13;
      const grit = ((Math.floor(x * 2.2) * 31 + Math.floor(y * 2.2) * 57 + seed) % 7 + 7) % 7;
      if (n < 3 && grit < 4) return grit < 2 ? 1.2 : 0.65;
      return 0.02 + 0.45 * lit(nx, ny);
    });
    for (let d = 2; d < len - 3; d += 0.5)
      if (d % 9 < 6) dot(x0 + ux * d + uy * r * 0.5, y0 + uy * d - ux * r * 0.5, 2, 1);
    const a = Math.atan2(uy, ux);
    ell(x1, y1, r * 0.68, r + 0.3, 1.1, { a });
    ell(x1, y1, r * 0.68 - 1.1, r - 1, 0.04, { a, w: 0 });
    for (let k = 0; k < 5; k++) {
      const q = k * 1.3 + seed;
      line(x1 + Math.cos(q) * 2, y1 + Math.sin(q) * 2.6, x1 + Math.cos(q) * r * 0.45, y1 + Math.sin(q) * (r - 2), 2, 1);
    }
    ell(x1, y1, 1.7 + glow * 0.8, 2.4 + glow, 0.3 + glow * 0.2, { a, w: 0 });
    ell(x1, y1, 0.4 + glow * 0.7, 0.7 + glow * 0.9, 1.3, { a, w: 0 });
  }
  function scene(f) {
    const glow = (Math.sin(f * Math.PI / 12) + 1) / 2;
    stick(glow, 11, 34, 47, 28, 7, 3);
    stick(glow, 56, 48, 22, 40, 7, 11);
    stick(glow, 12, 46, 46, 55, 7, 5);
    stick(glow, 22, 16, 54, 37, 7, 9);
    const w = glow > 0.5 ? 2 : 1;
    cord(18, 49, 21, 52, w); cord(21, 52, 25, 51, w);
    cord(33, 23, 35, 26, w); cord(35, 26, 39, 27, w);
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 24;
      const x = [46, 23, 54, 40, 14, 33][k] + Math.sin(t * 0.45 + k * 2) * 2;
      const y = [52, 35, 31, 17, 27, 14][k] - t * 0.55;
      if (t < 14) grain(x, y, t < 5 ? 4 : t < 10 ? 3 : 2);
    }
    if ((f + 6) % 24 < 6) spark(17, 29, f % 24 < 21 ? 6 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return binchotan_mono;
},
function(){
const earplugs_mono = (() => {
  // 耳栓とケース 1bit 12fps 48コマ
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

  const shell = [0.12, 0.85];
  function scene(f) {
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : 0;
    const bounce = f >= 16 && f < 22 ? [-2, -1, 1, 0, -1, 0][f - 16] : 0;
    let close = 0;
    if (f >= 22 && f < 30) close = ease((f - 22) / 8);
    else if (f >= 30 && f < 40) close = 1;
    else if (f >= 40) close = 1 - ease((f - 40) / 8);
    ell(43, 60, 19, 2.5, 0.3, { w: 0 });
    const bx = 43, by = 45;
    const lidY = by - 17 + close * 15;
    const lidRy = 6 + Math.abs(close - 0.5) * 8;
    if (close < 0.5) {
      ell(bx, lidY, 18, lidRy + 1, shell);
      ell(bx, lidY, 15, lidRy - 1.5, (x, y, nx, ny) => 0.65 + 0.55 * lit(nx, ny), { w: 1 });
      ell(bx, lidY, 10, Math.max(1, lidRy - 4), 1.2, { w: 1 });
    }
    raster(bx - 19, by, bx + 19, by + 16, (x, y) => {
      const u = (x - bx) / 18;
      if (Math.abs(u) > 1 || y > by + 7 + Math.sqrt(1 - u * u) * 7) return false;
      NX = u * 0.9; NY = -0.15;
      return true;
    }, shell);
    ell(bx, by, 18, 7, 1.1);
    ell(bx, by + 0.5, 15, 5.2, 0.35, { w: 1 });
    ell(bx, by + 1.5, 14, 4, 0.08, { w: 0 });
    line(bx - 12, by + 10, bx - 7, by + 12, 2, 3);
    if (close >= 0.5) {
      raster(bx - 19, lidY - 8, bx + 19, lidY + 11, (x, y) => {
        const u = (x - bx) / 18.5;
        if (Math.abs(u) > 1) return false;
        const e = Math.sqrt(1 - u * u);
        NX = u * 0.8; NY = (y - lidY) / 14 - 0.3;
        return y >= lidY - e * lidRy && y <= lidY + 3 + e * lidRy;
      }, (x, y, nx, ny) => {
        const e = Math.sqrt(Math.max(0, 1 - Math.pow((x - bx) / 18.5, 2)));
        const d = y - (lidY + e * lidRy);
        if (d > -0.4 && d < 0.6) return 0;
        return d > 0 ? 0.2 : 0.18 + 0.72 * lit(nx, ny);
      });
      ell(bx - 6, lidY - 3, 5, 1.6, 1.3, { a: -0.15, w: 0 });
    }
    const plug = (x, y, ang, k) => {
      const r = 7.2 - k * 2.8, len = 15 + k * 4;
      const ux = Math.cos(ang), uy = Math.sin(ang);
      tube(x - ux * len / 2, y - uy * len / 2, x + ux * len / 2, y + uy * len / 2, r * 1.1, r * 0.8, (px, py, nx, ny) => {
        const n = ((Math.floor(px * 1.5) * 29 + Math.floor(py * 1.5) * 53) % 19 + 19) % 19;
        return 0.34 + 0.72 * lit(nx, ny) - (n === 0 || n === 7 ? 0.5 : 0);
      });
    };
    plug(15, 24 + bounce, -1.15, sq);
    plug(20, 47 + bounce, -0.55, sq);
    if (sq > 0.3) for (const d of [-1, 1]) { cord(15 + d * 11.5, 22, 15 + d * 9, 23); cord(15 + d * 11.5, 28, 15 + d * 9, 27); }
    if (f >= 18 && f < 24) spark(25, 12, f < 21 ? 8 : 4);
    if (f >= 30 && f < 36) spark(56, 33, f < 33 ? 8 : 4);
  }

  return function(frame = 0) {
    g.fill(0);
    MIR = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return earplugs_mono;
},
function(){
const fly_swatter_mono = (() => {
  // はえ叩き 1bit 12fps 48コマ
  const BASE = 76, DX = 4, DY = 4;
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
    const up = -1.95, down = -3.12;
    let a;
    if (f < 14) a = up + Math.sin(f / 14 * Math.PI) * 0.12;
    else if (f < 20) a = up + 0.25 * ease((f - 14) / 6);
    else if (f < 24) a = up + 0.25 + (down - up - 0.25) * [0.25, 0.6, 1, 1][f - 20];
    else if (f < 32) a = down + (f % 2 && f < 27 ? 0.05 : 0);
    else a = down + (up - down) * ease((f - 32) / 14);
    if (f >= 46) a = up;
    const px = 55, py = 51;
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    const P = (d, s) => [px + ux * d + vx * s, py + uy * d + vy * s];
    const m = P(24, 0), e = P(-6, 0);
    tube(px, py, m[0], m[1], 1.8, 1.5, [0.3, 1.2]);
    tube(e[0], e[1], px, py, 3.6, 2.8, [0.08, 0.75]);
    poly([P(22, -5), P(26, -10.4), P(44, -10.4), P(46.4, -8), P(46.4, 8), P(44, 10.4), P(26, 10.4), P(22, 5)], (x, y) => {
      const d = (x - px) * ux + (y - py) * uy, s = (x - px) * vx + (y - py) * vy;
      if (d < 26 || d > 43 || Math.abs(s) > 7.6) return s < -3 ? 0.75 : s < 4 ? 0.45 : 0.25;
      return ((d % 3.4) + 3.4) % 3.4 < 1.1 || (((s + 40) % 3.4) < 1.1) ? 0.9 : 0;
    });
    let fx = 15, fy = 49;
    if (f >= 18 && f < 24) { const t = ease((f - 18) / 5); fx = 15 - t * 4; fy = 49 - t * 37; }
    else if (f >= 24 && f < 34) { fx = 11 + Math.sin(f * 0.9) * 3; fy = 12 + Math.cos(f * 1.3) * 2; }
    else if (f >= 34) { const t = ease((f - 34) / 14); fx = 11 + t * 4 + Math.sin(t * Math.PI * 3) * 6; fy = 12 + t * 37; }
    else { fx = 15 + Math.sin(f * Math.PI / 7) * 3; fy = 49 + Math.sin(f * Math.PI / 3.5) * 2; }
    const flap = f % 2;
    ell(fx - 4, fy - 3.4 + flap, 4, 2.3, 1.2, { a: flap ? 0.7 : 0.25 });
    ell(fx + 3.4, fy - 4.4 + flap, 4, 2.3, 1.1, { a: flap ? -0.9 : -0.3 });
    ell(fx, fy, 3.9, 3.2, [0, 0.5]);
    ell(fx - 3.2, fy - 1, 2.4, 2.4, [0, 0.35]);
    dot(fx - 4, fy - 2, 2, 2); dot(fx - 2, fy - 2, 2, 2);
    line(fx, fy - 1.4, fx + 2, fy - 0.6, 2, 1);
    for (const d of [-2, 0.4, 2.6]) line(fx + d, fy + 3, fx + d - 0.8, fy + 4.6, 1, 2);
    if (f >= 20 && f < 28) for (let k = 0; k < 9; k += 2) grain(14 - Math.sin(k / 9 * Math.PI) * 5, fy + 8 + k * 3, 2);
    if (f >= 22 && f < 27) {
      const r = f - 21;
      for (const q of [[-1, -1], [0, -1.2], [-1.3, 0.1], [-0.8, 0.8]])
        cord(15 + q[0] * (7 + r * 0.5), 49 + q[1] * (7 + r * 0.5), 15 + q[0] * (9.6 + r * 0.5), 49 + q[1] * (9.6 + r * 0.5), 2);
      spark(14, 50, (6 - r) * 3);
    }
    if (f >= 21 && f < 24) {
      for (let k = 0; k < 14; k++) {
        const q = a + 0.15 + k * 0.05;
        grain(px + Math.cos(q) * 44, py + Math.sin(q) * 44, k < 6 ? 3 : 2);
        grain(px + Math.cos(q) * 31, py + Math.sin(q) * 31, 2);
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
return fly_swatter_mono;
}
]);
