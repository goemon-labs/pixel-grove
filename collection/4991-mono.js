window.pixelBatch("4991-mono",[
function(){
const hair_follicle_mono = (() => {
  // 毛根の断面　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // tapered tube: c is a tone, a function (x, y, along), or [dark, light]
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, m = Math.max(r0, r1) + 0.5;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, (x, y, px, py) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.sqrt(ox * ox + oy * oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, bt, px, py);
      return c[0] + (c[1] - c[0]) * clamp(0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }
  function spark(x, y, r) {
    const k = r * 0.28 + 0.35;
    G(() => P([[x, y - r - 0.6], [x + k, y - k], [x + r + 0.6, y], [x + k, y + k], [x, y + r + 0.6], [x - k, y + k], [x - r - 0.6, y], [x - k, y - k]], 1));
  }

  function scene(f, ph) {
    const beat = f % 12 < 3 ? 1 : 0;
    G(() => R(7, 27, 58, 39, (x, y, px, py) => {
      const w = Math.round(1.5 * Math.sin(x * 0.28));
      if (y < 30 + w) return 0.45;
      if (y < 34 + w) return 1;
      if (y < 36 + w) return 0.1;
      if (y < 55 + w) return (px * 7 + py * 13) % 29 < 2 ? 0.25 : 0.82;
      return 0.55;
    }));
    for (const [x, y] of [[11, 60], [19, 62], [27, 60], [53, 60], [60, 62], [45, 63], [36, 64]]) {
      G(() => E(x, y, 3.6, 3, [0.7, 1.15]));
    }
    G(() => T([[8, 51], [16, 47], [25, 52], [33, 56], [40, 60]], 1.3, 1.3, 0.05), 1);
    G(() => T([[8, 54], [18, 51], [26, 55], [34, 59]], 1.2, 1.2, 0.5));
    G(() => T([[32, 28], [36, 36], [40, 46], [42, 52]], 4.5, 6, [0.25, 0.7]));
    G(() => E(43, 54, 8 + beat, 7.5 + beat, [0.3, 0.85]));
    G(() => E(43, 54, 5.5, 5, [0, 0.25]));
    G(() => E(43, 59, 2.6, 2.6, [0.6, 1.1]), 1);
    for (const [x, y, r] of [[47, 39, 4], [52, 42, 4.2], [51, 36, 3.6], [55, 37, 3]]) {
      G(() => E(x, y, r, r, [0.65, 1.2]));
    }
    G(() => T([[45, 40], [39, 38]], 1.2, 1.2, 0.95));
    const g1 = f < 36 ? f / 36 : (48 - f) / 12;
    const top = 15 - Math.round(10 * g1);
    const lean = Math.round(Math.sin(ph));
    const hair = [[42, 53], [39, 44], [35, 36], [31, 28], [27, 20], [24 + lean - g1 * 2, top]];
    G(() => T(hair, 3.2, 1.1, 0), 1);
    L(30, 24, 28, 21, 1, 1); L(34, 33, 32, 29, 1, 1);
    for (const [x, y] of [[12, 32], [20, 31], [50, 32], [58, 31], [15, 41], [60, 48], [22, 43]]) L(x, y, x + 1.5, y, 0.1, 2);
    if (beat) { spark(32, 55, 1.6); spark(55, 52, 1.6); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hair_follicle_mono;
},
function(){
const bungee_tower_mono = (() => {
  // バンジージャンプ台　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // tapered tube: c is a tone, a function (x, y, along), or [dark, light]
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, m = Math.max(r0, r1) + 0.5;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, (x, y, px, py) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.sqrt(ox * ox + oy * oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, bt, px, py);
      return c[0] + (c[1] - c[0]) * clamp(0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }

  function scene(f, ph) {
    G(() => E(38, 64, 31, 3.6, [0.1, 0.65]));
    G(() => R(42, 63, 22, 2, 1), 0);
    L(46, 63.5, 53, 63.5, 0.4, 1);
    G(() => {
      T([[13, 63], [18, 12]], 1.7, 1.5, [0.1, 0.8]);
      T([[33, 63], [28, 12]], 1.7, 1.5, [0.1, 0.8]);
      for (let y = 12; y < 62; y += 10) {
        const a = 18 - (y - 12) * 0.098, b = 28 + (y - 12) * 0.098;
        L(a, y, b + 1, y + 10, 0.2, 2); L(b, y, a - 1, y + 10, 0.2, 2); L(a, y, b, y, 0.6, 2);
      }
    });
    G(() => {
      R(11, 11, 34, 4, (x, y) => y < 12 ? 1 : y > 13.4 ? 0.2 : 0.65);
      T([[30, 12], [53, 10]], 1.4, 1.2, [0.3, 1.1]);
    });
    for (let x = 12; x <= 40; x += 7) L(x, 6, x, 10, 0, 2);
    L(12, 6, 40, 6, 0, 2);
    L(23, 6, 52, 10, 0, 1);
    G(() => P([[14, 6], [14, 1], [23, 3.5]], 0.85));
    const top = 14;
    let y;
    if (f < 12) y = top + (f / 11) ** 2 * 36;
    else if (f < 38) { const t = f - 12; y = 38 + 12 * Math.cos(t * Math.PI / 6.5) * Math.exp(-t / 18); }
    else { const t = (f - 38) / 10; y = 38 + 12 * Math.cos(26 * Math.PI / 6.5) * Math.exp(-26 / 18); y = y + (top - y) * t; }
    y = Math.round(y);
    const x = 53 + Math.round((f >= 12 && f < 38 ? 3 * Math.sin((f - 12) / 5) * Math.exp(-(f - 12) / 20) : 0));
    const taut = y > 30;
    let px = 53, py = 11;
    for (let k = 1; k <= 8; k++) {
      const u = k / 8;
      const nx = 53 + (x - 53) * u + (taut || k === 8 ? 0 : (k % 2 ? 3 : -3) * (1 - (y - 14) / 18)), ny = 11 + (y - 11) * u;
      L(px, py, nx, ny, 0, k % 2 ? 2 : 3);
      px = nx; py = ny;
    }
    G(() => T([[x, y + 1], [x, y + 3]], 1.4, 1.4, 0.1));
    G(() => T([[x, y + 3], [x, y + 7]], 2.6, 2.6, [0.15, 0.6]));
    G(() => T([[x - 2, y + 5], [x - 6, y + (f % 8 < 4 ? 8 : 10)]], 1, 1, 1));
    G(() => T([[x + 2, y + 5], [x + 6, y + (f % 8 < 4 ? 10 : 8)]], 1, 1, 1));
    G(() => E(x, y + 10, 3.2, 3.2, [0.8, 1.15]));
    G(() => R(x - 3, y + 11.5, 7, 2.5, 0.2));
    D(x - 1.2, y + 9, 0); D(x + 1.2, y + 9, 0);
    if (f >= 6 && f < 14) for (const s of [-4, 4]) G(() => L(x + s, y - 8, x + s, y - 3, 1, 2));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bungee_tower_mono;
},
function(){
const electric_mosquito_coil_mono = (() => {
  // 液体蚊取り器　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }

  function scene(f, ph) {
    G(() => E(28, 62, 20, 4, [0.45, 1]));
    G(() => P([[15, 34], [41, 34], [45, 61], [11, 61]], cyl(11, 34, 0.35, 1.15)));
    G(() => R(17, 42, 22, 17, x => x > 35 ? 0.7 : 1), 0);
    const wave = x => 47 + Math.sin(x * 0.45 + ph * 2);
    fill(18, 45, 37, 57, (x, y) => y < wave(x) ? null : y < wave(x) + 0.8 ? 0 : x > 33 ? 0.3 : x < 22 ? 0.75 : 0.5);
    G(() => R(27, 40, 3, 16, x => x < 28 ? 0.9 : 0.15));
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      D(22 + i * 6, 56 - Math.floor(t / 6), 1);
    }
    L(19.5, 43, 19.5, 54, 1, 2); D(21, 43, 1);
    G(() => {
      E(28, 32, 15, 8, [0.6, 1.15]);
      R(13, 31, 31, 6, cyl(13, 31, 0.35, 1.15));
    });
    G(() => E(28, 24, 8, 3.6, [0.3, 0.9]));
    L(23, 23.5, 33, 23.5, 0, 2); L(24, 25.5, 32, 25.5, 0, 1);
    const lit = f % 16 < 12;
    G(() => E(28, 34, 3, 3, 0));
    E(28, 34, 1.8, 1.8, lit ? 1 : 0.35);
    if (lit) for (const [a, b] of [[0, -4.6], [4.8, 0], [-4.8, 0]]) D(28 + a, 34 + b, 0);
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const r = 5 + p * 15;
      G(() => {
        for (let a = -2.5; a <= -0.62; a += 0.9 / r) {
          const wob = Math.sin(a * 9) * 0.8;
          const x = 28 + Math.cos(a) * (r + wob), y = 23 + Math.sin(a) * (r + wob) * 0.95;
          L(x, y, x, y, p < 0.5 ? 1 : 0.6, p < 0.5 ? 2 : 1);
        }
      });
    }
    const u = f / 48;
    const mx = 52 + 9 * Math.sin(u * Math.PI) + Math.sin(ph * 6);
    const my = 34 - 20 * Math.sin(u * Math.PI) + 2 * Math.sin(ph * 5);
    G(() => {
      E(mx, my, 3.4, 2.2, [0, 0.3]);
      E(mx - 4, my - 1, 2.2, 2.2, 0.05);
    }, 1);
    D(mx - 0.5, my - 1, 1); D(mx + 1.5, my - 0.5, 1);
    const w = f % 4 < 2;
    G(() => E(mx + 1, my - (w ? 5 : 3), 2.4, w ? 3.2 : 1.8, 0.85));
    G(() => L(mx - 5, my + 1, mx - 9, my + 3.5, 0, 2), 1);
    L(mx - 1, my + 2, mx - 3, my + 7, 0, 2); L(mx + 1, my + 2, mx + 2, my + 7, 0, 2);
    D(mx - 5, my - 2, 1);
    if (f % 12 < 6) G(() => L(mx + 6.5, my - 6, mx + 6.5, my - 4, 1, 2));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return electric_mosquito_coil_mono;
},
function(){
const hirezake_mono = (() => {
  // 炙りひれ酒　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }
  function puff(x, y, r, c = 1) {
    G(() => E(x, y, r, r, (u, v) => (u - x) + (v - y) > r * 0.45 ? c * 0.68 : c));
  }
  function steam(x, y, f, rise, n) {
    for (let i = 0; i < n; i++) {
      const p = ((f / 24) + i / n) % 1;
      puff(x + Math.sin(p * 6.3 + i * 2) * 2.4, y - p * rise, p < 0.65 ? 0.9 + p * 2 : (1 - p) * 6 + 0.2);
    }
  }

  function scene(f, ph) {
    const t = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : f < 44 ? (44 - f) / 8 : 0;
    const lift = Math.round(16 * t);
    G(() => E(34, 63, 22, 3.6, [0.25, 0.85]));
    G(() => P([[14, 33], [54, 33], [51, 58], [47, 62], [21, 62], [17, 58]], cyl(14, 40, -0.05, 0.6)));
    L(17, 45.5, 51, 45.5, 1, 3); L(17, 49.5, 51, 49.5, 1, 1);
    for (let x = 20; x < 47; x += 7) { L(x, 57, x + 3, 53, 1, 2); L(x + 3, 53, x + 6, 57, 1, 2); }
    L(19, 36, 20, 43, 1, 2);
    G(() => E(34, 33, 20, 5.5, [0.35, 0.95]));
    G(() => E(34, 33, 17, 4, 0.1));
    E(34, 34, 16, 3, [0.65, 0.95]);
    L(23, 34, 30, 35, 1, 2);
    G(() => P([[36, 35], [39, 22], [43, 26], [47, 23], [49, 27], [53, 26], [46, 35]], (x, y) => y < 25 ? 0.05 : y < 29 ? 0.3 : 0.6));
    L(40, 34, 40, 25, 1, 1); L(42, 34, 46, 26, 1, 1); L(44, 34, 51, 27, 1, 1);
    L(36, 35.5, 46, 35.5, 1, 2);
    if (t > 0.9) {
      const k = f - 16;
      const h = k < 4 ? 6 + k * 2 : k > 14 ? 14 - (k - 14) * 2 : 13 + (f % 3);
      const s = [0, 2, 0, -2][f % 4];
      G(() => {
        P([[18, 33], [20, 29], [21 + s, 33 - h * 0.7], [24, 29], [27 + s, 33 - h], [29, 27], [33 - s, 33 - h * 0.65], [34, 29], [35, 33], [27, 36]], 0.4);
        P([[21, 33], [23, 30], [26 + s, 33 - h * 0.65], [29, 29], [32, 32], [27, 34]], 0.75);
        E(27, 32, 3, 2.4, 1);
      });
      G(() => D(20 - s, 20, 1)); G(() => D(35 + s, 17, 1));
    }
    const ly = 30 - lift, lx = 34 - Math.round(6 * t);
    G(() => {
      E(lx, ly - 2, 19, 6, [0, 0.65]);
      R(lx - 18, ly - 1, 37, 2, cyl(lx - 18, 37, 0.1, 0.7));
    });
    G(() => E(lx, ly - 8, 6, 2.8, [0.2, 0.9]));
    L(lx - 14, ly - 3, lx - 9, ly - 5, 1, 2); L(lx - 3, ly - 9.5, lx - 1, ly - 9.5, 1, 2);
    L(lx - 14, ly, lx + 14, ly, 1, 2);
    if (t < 0.5) { steam(52, 24, f, 13, 2); steam(14, 24, f + 12, 13, 2); }
    else steam(56, 30, f, 13, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hirezake_mono;
},
function(){
const fukusuke_doll_mono = (() => {
  // 福助人形　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // tapered tube: c is a tone, a function (x, y, along), or [dark, light]
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, m = Math.max(r0, r1) + 0.5;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, (x, y, px, py) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.sqrt(ox * ox + oy * oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, bt, px, py);
      return c[0] + (c[1] - c[0]) * clamp(0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }
  function spark(x, y, r) {
    const k = r * 0.28 + 0.35;
    G(() => P([[x, y - r - 0.6], [x + k, y - k], [x + r + 0.6, y], [x + k, y + k], [x, y + r + 0.6], [x - k, y + k], [x - r - 0.6, y], [x - k, y - k]], 1));
  }

  function scene(f, ph) {
    const t = f < 10 ? 0 : f < 20 ? (f - 10) / 10 : f < 30 ? 1 : f < 40 ? (40 - f) / 10 : 0;
    const b = t * t * (3 - 2 * t);
    const d = Math.round(11 * b);
    G(() => P([[7, 56], [65, 56], [68, 63], [62, 66], [10, 66], [4, 63]], (x, y, px, py) => y < 59 ? ((px + py) % 6 === 0 ? 1 : 0.5) : y < 63 ? 0.3 : 0.08));
    for (const x of [6, 66]) G(() => E(x, 63, 2, 2.6, [0.6, 1.1]));
    G(() => P([[18, 46], [54, 46], [61, 56], [54, 61], [18, 61], [11, 56]], (x, y, px) => y > 57 ? 0.05 : px % 8 < 2 ? 0.55 : 0.18));
    G(() => P([[24, 40], [48, 40], [50, 55], [22, 55]], cyl(22, 28, 0.55, 1.1)));
    const sy = 38 + Math.round(5 * b);
    const kamishimo = (x0) => (x, y, px, py) => px % 6 === 0 && py % 6 < 3 ? 1 : 0.08 + 0.3 * clamp(1 - Math.abs((x - x0) / 26 - 0.35) * 1.6);
    G(() => P([[8, sy], [26, sy - 3], [34, 55], [22, 55], [18, sy + 9]], kamishimo(8)));
    G(() => P([[64, sy], [46, sy - 3], [38, 55], [50, 55], [54, sy + 9]], kamishimo(46)));
    L(10, sy, 25, sy - 2, 1, 2); L(47, sy - 2, 62, sy, 1, 2);
    for (const x of [19, 53]) { G(() => E(x, sy + 4, 2.4, 2.4, 1)); D(x, sy + 4, 0); }
    G(() => R(24, 53, 24, 4, 0.9));
    L(26, 54.5, 45, 54.5, 0.4, 1);
    for (const x of [29, 43]) { G(() => E(x, 58, 5, 3, [0.75, 1.15])); L(x, 57, x, 59.5, 0, 1); }
    const hy = 28 + d * 0.8;
    for (const x of [16, 56]) { G(() => E(x, hy + 4, 4, 6, [0.7, 1.05])); L(x - 0.5, hy + 2, x - 0.5, hy + 6, 0.3, 2); }
    G(() => E(36, hy, 19, 17 - b * 2, [0.72, 1.25]));
    G(() => fill(15, hy - 20, 57, hy + 2, (x, y) => {
      const nx = (x - 36) / 19.6, ny = (y - hy) / (17.6 - b * 2);
      if (nx * nx + ny * ny > 1.05) return null;
      if (y > hy - 10 + 9 * b + 8 * nx * nx * nx * nx) return null;
      return 0.04;
    }));
    L(23, hy - 12 + d / 4, 29, hy - 15 + d / 4, 1, 2); L(30.5, hy - 15.5 + d / 4, 32, hy - 16 + d / 4, 1, 2);
    const ky = hy - 19 + Math.round(7 * b);
    G(() => T([[36, ky + 2], [36, ky - 2 + b * 3], [36, ky - 4 + b * 9]], 2.6, 2.2, 0.06), 1);
    G(() => R(33, ky, 7, 2, 1));
    const ey = hy + 1 + Math.round(3 * b);
    if (b > 0.35) {
      for (const x of [27, 45]) { L(x - 3, ey + 2, x, ey + 3, 0, 2); L(x, ey + 3, x + 3, ey + 2, 0, 2); }
    } else {
      for (const x of [27, 45]) { E(x, ey + 1, 2.4, 3, 0); R(x - 1, ey - 1, 1.5, 1.5, 1); L(x - 3, ey - 5, x + 2, ey - 5, 0, 2); }
    }
    for (const x of [22, 49]) for (let k = 0; k < 3; k++) L(x + k * 2, ey + 5.5, x + k * 2 - 1, ey + 7, 0.1, 1);
    L(36, ey + 4, 35, ey + 5, 0, 1);
    L(33, ey + 8, 35, ey + 9.3, 0, 2); L(35, ey + 9.3, 37, ey + 9.3, 0, 2); L(37, ey + 9.3, 39, ey + 8, 0, 2);
    if (f >= 30 && f < 46) {
      const k = f - 30;
      spark(8 + (k >> 2), 20 - (k >> 1), 2.6);
      spark(64 - (k >> 2), 26 - (k >> 1), 2.6);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fukusuke_doll_mono;
},
function(){
const corner_flag_mono = (() => {
  // コーナーフラッグ　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // tapered tube: c is a tone, a function (x, y, along), or [dark, light]
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, m = Math.max(r0, r1) + 0.5;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, (x, y, px, py) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.sqrt(ox * ox + oy * oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, bt, px, py);
      return c[0] + (c[1] - c[0]) * clamp(0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function spark(x, y, r) {
    const k = r * 0.28 + 0.35;
    G(() => P([[x, y - r - 0.6], [x + k, y - k], [x + r + 0.6, y], [x + k, y + k], [x, y + r + 0.6], [x - k, y + k], [x - r - 0.6, y], [x - k, y - k]], 1));
  }
  function puff(x, y, r, c = 1) {
    G(() => E(x, y, r, r, (u, v) => (u - x) + (v - y) > r * 0.45 ? c * 0.68 : c));
  }

  function scene(f, ph) {
    G(() => {
      P([[3, 52], [24, 42], [68, 54], [42, 68]], (x, y, px, py) => {
        const band = Math.floor((x + y * 2) / 14) % 2;
        if ((px * 3 + py * 5) % 11 === 0) return 0;
        return band ? 0.22 : 0.48;
      });
      P([[3, 52], [42, 65], [42, 68], [3, 55]], 0.15);
      P([[68, 54], [42, 65], [42, 68], [68, 57]], 0.05);
    });
    let lx = 10, ly = 55;
    for (let k = 1; k <= 10; k++) {
      const a = k / 10;
      const x = (1 - a) * (1 - a) * 10 + 2 * a * (1 - a) * 33 + a * a * 33;
      const y = (1 - a) * (1 - a) * 55 + 2 * a * (1 - a) * 56 + a * a * 45;
      L(lx, ly, x, y, 1, 4);
      lx = x; ly = y;
    }
    L(9, 55, 40, 65, 1, 3); L(24, 43, 64, 53, 1, 3);
    G(() => E(18, 53, 4, 2, 0));
    G(() => T([[18, 53], [18, 7]], 1.3, 1.3, [0.5, 1.15]));
    G(() => E(18, 6, 2.4, 2.4, [0.6, 1.1]));
    const wy = x => 2.6 * Math.sin((x - 19) * 0.32 - ph * 3) * (x - 19) / 24;
    G(() => fill(19, 5, 45, 34, (x, y) => {
      if (x < 19 || x > 45) return null;
      const u = (x - 19) / 26;
      const y0 = 9 + u * 8 + wy(x), y1 = 30 - u * 11 + wy(x);
      if (y < y0 || y > y1) return null;
      const slope = wy(x + 2) - wy(x);
      const red = y - y0 > (y1 - y0) * 0.5;
      if (red) return slope > 0.3 ? 0 : slope < -0.3 ? 0.4 : 0.12;
      return slope > 0.3 ? 0.7 : 1;
    }));
    let bx = 31, by = 52, moving = false, spin = 0;
    if (f >= 14 && f < 34) {
      const u = (f - 14) / 20;
      bx = 31 + 30 * u + 6 * Math.sin(u * Math.PI);
      by = 52 - 100 * u * (1 - u) * 0.95 - 30 * u;
      moving = true; spin = f * 0.9;
    } else if (f >= 34) {
      const u = (f - 34) / 14;
      bx = 61 - 30 * u; by = 45 + 7 * u - Math.abs(Math.sin(u * Math.PI * 3)) * 6 * (1 - u);
      spin = -f * 0.7;
    }
    if (moving) {
      for (let k = 1; k <= 3; k++) {
        const u = Math.max(0, (f - 14 - k * 1.4) / 20);
        puff(31 + 30 * u + 6 * Math.sin(u * Math.PI), 52 - 95 * u * (1 - u) - 30 * u, 3.6 - k * 0.8);
      }
    } else G(() => L(bx - 4, 58.5, bx + 4, 58.5, 0, 2));
    G(() => E(bx, by, 6, 6, [0.6, 1.25]));
    E(bx + Math.cos(spin), by + Math.sin(spin), 2.1, 2.1, 0);
    for (let k = 0; k < 4; k++) {
      const a = spin + k * Math.PI / 2;
      D(bx + Math.cos(a) * 5, by + Math.sin(a) * 5, 0);
      L(bx + Math.cos(a) * 2, by + Math.sin(a) * 2, bx + Math.cos(a) * 4, by + Math.sin(a) * 4, 0, 1);
    }
    if (f >= 13 && f < 18) { spark(27, 55, 3.4); puff(23, 58, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return corner_flag_mono;
},
function(){
const azuki_arai_mono = (() => {
  // 小豆洗い　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }

  function scene(f, ph) {
    const s = Math.round(3 * Math.sin(ph * 4));
    G(() => P([[3, 57], [14, 54], [34, 56], [56, 54], [69, 57], [66, 65], [52, 68], [20, 68], [6, 65]], (x, y) => y < 58 ? 0.85 : y < 63 ? 0.55 : 0.25));
    for (let i = 0; i < 6; i++) {
      const x = 8 + (i * 13 + Math.floor(f * 54 / 48)) % 54;
      L(x, 60 + (i % 3) * 2, x + 4, 60 + (i % 3) * 2, 1, 2);
    }
    for (const [x, y, r] of [[8, 53, 5], [63, 52, 6], [56, 56, 3.6]]) G(() => E(x, y, r, r * 0.7, [0.2, 0.9]));
    for (const x of [25, 46]) G(() => E(x, 52, 7, 5, [0, 0.4]));
    G(() => P([[27, 31], [45, 31], [51, 53], [21, 53]], cyl(21, 30, 0, 0.45)));
    L(31, 33, 37, 41, 1, 2); L(41, 33, 35, 40, 1, 2);
    for (const x of [19, 53]) G(() => E(x, 24, 4, 3, [0.5, 1]));
    G(() => E(36, 21, 17, 14, [0.55, 1.15]));
    for (const [x, y, dx, dy] of [[21, 16, -6, -3], [20, 20, -7, 1], [51, 16, 6, -3], [52, 20, 7, 1], [34, 8, -3, -5], [37, 7, 1, -4], [40, 8, 5, -3]]) {
      G(() => L(x, y, x + dx, y + dy + Math.round(Math.sin(ph * 2 + x)), 1, 2));
    }
    L(30, 11, 42, 11, 0.2, 1); L(32, 13, 40, 13, 0.2, 1);
    const blink = f >= 36 && f < 39;
    for (const x of [28, 44]) {
      if (blink) { L(x - 4, 22, x + 4, 22, 0, 2); continue; }
      G(() => E(x, 21, 5.4, 5.4, 1));
      E(x + s * 0.4, 22, 2.6, 2.8, 0);
      D(x - 1 + s * 0.4, 21, 1);
    }
    G(() => L(23, 14, 31, 15, 1, 3)); G(() => L(41, 15, 49, 14, 1, 3));
    L(35.5, 26, 37, 26, 0, 2);
    G(() => P([[30, 29], [42, 29], [39, 33], [33, 33]], 0));
    R(33, 29, 2, 2, 1); R(39, 29, 2, 2, 1);
    const zx = 36 + s;
    G(() => {
      fill(zx - 19, 40, zx + 19, 55, (x, y, px, py) => {
        const nx = (x - zx) / 19, ny = (y - 41) / 14;
        if (y < 41 || nx * nx + ny * ny > 1) return null;
        const i = px - Math.round(2 * s);
        if ((i + py) % 7 === 0 || (i - py + 700) % 7 === 0) return 0;
        return x - zx < -6 ? 1 : x - zx < 8 ? 0.8 : 0.55;
      });
      E(zx, 41, 19, 5, [0.55, 1.1]);
    });
    E(zx, 41, 16, 3.4, 0.45);
    for (let i = 0; i < 22; i++) {
      const x = zx - 13 + (i * 11) % 27, y = 40 + (i * 7) % 4;
      E(x + 0.5, y + 0.5, 1.3, 1.1, 0); D(x, y, 0.9);
    }
    for (const x of [zx - 18, zx + 18]) { G(() => E(x, 43, 3.6, 3, [0.6, 1.1])); L(x - 1, 43, x + 1, 43, 0.1, 1); }
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 4) % 12) / 12;
      const dir = i % 2 ? 1 : -1;
      const x = zx + dir * (8 + i + p * 9), y = 39 - Math.sin(p * Math.PI) * (7 + i % 3 * 3) + p * 8;
      G(() => E(x, y, 1.6, 1.4, 0), 1);
      const q = ((f + i * 4 + 6) % 12) / 12;
      const wx = zx + dir * (14 + q * 9), wy = 54 - Math.sin(q * Math.PI) * (8 + i % 3 * 2);
      G(() => L(wx, wy, wx, wy + 1, 1, 2));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return azuki_arai_mono;
},
function(){
const fez_hat_mono = (() => {
  // 房付きフェズ帽　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // tapered tube: c is a tone, a function (x, y, along), or [dark, light]
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, m = Math.max(r0, r1) + 0.5;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, (x, y, px, py) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.sqrt(ox * ox + oy * oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, bt, px, py);
      return c[0] + (c[1] - c[0]) * clamp(0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function spark(x, y, r) {
    const k = r * 0.28 + 0.35;
    G(() => P([[x, y - r - 0.6], [x + k, y - k], [x + r + 0.6, y], [x + k, y + k], [x, y + r + 0.6], [x - k, y + k], [x - r - 0.6, y], [x - k, y - k]], 1));
  }
  function rot(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }

  function scene(f, ph) {
    const a = 0.17 * Math.sin(ph);
    const cy = 58;
    const pt = (x, y) => rot([[x, y]], 36, cy, a)[0];
    G(() => E(36, 64.5, 21, 1.6, 0.4));
    // 深紅はこい網点で表し、左側に白い照り
    G(() => P(rot([[14, 55], [20, 24], [26, 21], [46, 21], [52, 24], [58, 55], [48, 59], [36, 60], [24, 59]], 36, cy, a), (x, y) => {
      const u = (x - 36) * Math.cos(a) + (y - cy) * Math.sin(a);
      return 0.68 - Math.abs(u / 40 + 0.2) * 1.15;
    }));
    const band = rot([[15, 51], [25, 54], [36, 55], [47, 54], [57, 51]], 36, cy, a);
    for (let i = 1; i < band.length; i++) L(band[i - 1][0], band[i - 1][1], band[i][0], band[i][1], 0, 3);
    const s0 = pt(22, 30), s1 = pt(19, 47);
    L(s0[0], s0[1], s1[0], s1[1], 1, 3);
    const top = pt(36, 23);
    G(() => P(rot([[20, 24], [24, 20], [31, 18], [41, 18], [48, 20], [52, 24], [46, 27], [36, 28], [26, 27]], 36, cy, a), 0.6));
    const h0 = pt(25, 21.5), h1 = pt(34, 20);
    L(h0[0], h0[1], h1[0], h1[1], 1, 2);
    const sw = -Math.sin(ph - 0.9);
    const knot = [top[0] + 14, top[1] - 1];
    const end = [knot[0] + Math.sin(sw * 0.75) * 15 + 1, knot[1] + Math.cos(sw * 0.75) * 17];
    const mid = [knot[0] + 4 + Math.sin(sw * 0.4) * 5, knot[1] + 4];
    G(() => T([[top[0], top[1]], [top[0] + 10, top[1] - 4], knot, mid, end], 1.1, 1.1, 0), 1);
    G(() => E(top[0], top[1], 3.2, 2.2, [0, 0.6]), 1);
    const dx = Math.sin(sw), dy = Math.cos(sw);
    G(() => {
      for (let k = -3; k <= 3; k++) {
        const ex = end[0] + dx * 11 + dy * k * 1.7, ey = end[1] + dy * 11 - dx * k * 1.7;
        T([[end[0], end[1]], [end[0] + dx * 6 + dy * k * 1.3, end[1] + dy * 6 - dx * k * 1.3], [ex, ey]], 1.2, 0.8, k % 2 ? 0 : 0.2);
      }
    }, 1);
    for (const k of [-2, 0, 2]) L(end[0] + dx * 3 + dy * k * 0.7, end[1] + dy * 3 - dx * k * 0.7, end[0] + dx * 9 + dy * k * 1.6, end[1] + dy * 9 - dx * k * 1.6, 0.9, 1);
    G(() => E(end[0] + dx, end[1] + dy, 2.8, 2.4, [0.6, 1.15]));
    if (f % 24 < 8) { const p = pt(28, 36); spark(p[0], p[1], 2.6); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fez_hat_mono;
},
function(){
const blue_flycatcher_mono = (() => {
  // オオルリ　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // tapered tube: c is a tone, a function (x, y, along), or [dark, light]
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, m = Math.max(r0, r1) + 0.5;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, (x, y, px, py) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.sqrt(ox * ox + oy * oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, bt, px, py);
      return c[0] + (c[1] - c[0]) * clamp(0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }
  function note(x, y, c) {
    G(() => {
      E(x + 0.6, y + 4.4, 1.9, 1.5, c);
      L(x + 2, y, x + 2, y + 4, c, 2);
      L(x + 2, y, x + 4.2, y + 2, c, 3);
    });
  }

  function scene(f, ph) {
    const sing = f % 24 >= 6 && f % 24 < 18;
    const puffv = sing ? 1 : 0;
    const open = sing && f % 6 < 4;
    G(() => T([[7, 60], [20, 56], [40, 56], [64, 50]], 2.8, 2, [0.1, 0.75]));
    G(() => T([[48, 54], [55, 60], [62, 62]], 1.6, 0.8, [0.2, 0.7]));
    for (const [x, y, k] of [[62, 45, 0], [60, 62, 1], [11, 63, 2]]) {
      const w = Math.round(Math.sin(ph + k * 2));
      G(() => E(x + w, y, 5, 2.8, [0.35, 1.1]));
      L(x - 3 + w, y, x + 3 + w, y, 0, 1);
    }
    // 瑠璃色は濃い網点と白い羽の筋
    G(() => T([[25, 44], [15, 52], [8, 55 + (f % 24 < 4 ? -2 : 0)]], 5, 2.6, [0, 0.4]));
    L(9, 55, 22, 48, 0, 2); L(11, 52, 20, 46, 1, 2);
    G(() => E(32, 39, 13 + puffv, 14 + puffv, [0.02, 0.6]));
    G(() => fill(26, 32, 50, 55, (x, y) => {
      const nx = (x - 37) / (9.5 + puffv), ny = (y - 42) / (11.5 + puffv);
      const d = nx * nx + ny * ny;
      if (d > 1.02 || x + y < 68) return null;
      return 1.15 - nx * 0.25 - Math.max(0, ny) * 0.5;
    }));
    const hx = 39, hy = 24 - puffv;
    G(() => E(hx, hy, 11, 10.5, [0.05, 0.68]));
    G(() => fill(hx - 6, hy, hx + 14, 39, (x, y) => {
      const a = ((x - hx - 4) / 8.5) ** 2 + ((y - hy - 7) / (7 + puffv)) ** 2;
      if (a > 1.02 || y < hy + 1 + Math.max(0, hx + 3 - x) * 0.5) return null;
      return 0;
    }));
    L(hx - 5, hy - 7, hx + 2, hy - 9, 1, 2); D(hx - 7, hy - 4, 1);
    G(() => T([[30, 34], [24, 42], [17, 49]], 6, 1.6, [0, 0.35]), 1);
    L(21, 40, 29, 33, 1, 2); L(21, 45, 29, 39, 1, 1); L(18, 48, 26, 43, 1, 1);
    G(() => E(hx + 4, hy - 1, 3, 3, 0), 1);
    R(hx + 3, hy - 3, 1.8, 1.8, 1); D(hx + 5.2, hy + 0.4, 1);
    const bx = hx + 10;
    if (open) {
      G(() => P([[bx, hy - 2], [bx + 9, hy - 4], [bx + 1, hy + 2]], 0.15), 1);
      G(() => P([[bx, hy + 3], [bx + 8, hy + 6], [bx - 1, hy + 5]], 0), 1);
    } else {
      G(() => P([[bx, hy - 1], [bx + 9, hy + 2], [bx, hy + 4]], (x, y) => y < hy + 1.6 ? 0.45 : 0), 1);
    }
    for (const x of [32, 40]) {
      G(() => { L(x, 52, x, 55.5, 0, 2); L(x - 2, 56, x + 2, 56, 0, 2); L(x - 2, 56, x - 2, 58, 0, 2); L(x + 2, 56, x + 2, 58, 0, 2); }, 1);
    }
    for (let i = 0; i < 2; i++) {
      const p = ((f + 18 + i * 24) % 48) / 48;
      note(53 + i * 5 + Math.sin(p * 7) * 2, 6 + p * 27, i ? 0.55 : 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return blue_flycatcher_mono;
},
function(){
const smorrebrod_mono = (() => {
  // 北欧のオープンサンド　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // tapered tube: c is a tone, a function (x, y, along), or [dark, light]
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, m = Math.max(r0, r1) + 0.5;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, (x, y, px, py) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.sqrt(ox * ox + oy * oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, bt, px, py);
      return c[0] + (c[1] - c[0]) * clamp(0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function spark(x, y, r) {
    const k = r * 0.28 + 0.35;
    G(() => P([[x, y - r - 0.6], [x + k, y - k], [x + r + 0.6, y], [x + k, y + k], [x, y + r + 0.6], [x - k, y + k], [x - r - 0.6, y], [x - k, y - k]], 1));
  }

  function scene(f, ph) {
    const w = k => Math.round(Math.sin(ph * 2 + k) * 1.1);
    // 黒いライ麦パン
    G(() => {
      P([[5, 48], [42, 56], [42, 66], [5, 57]], (x, y, px, py) => (px * 5 + py * 3) % 17 === 0 ? 0.9 : 0.14);
      P([[42, 56], [67, 44], [67, 53], [42, 66]], (x, y, px, py) => (px * 3 + py * 7) % 19 === 0 ? 0.8 : 0.04);
    });
    G(() => P([[5, 48], [30, 37], [67, 44], [42, 56]], (x, y, px, py) => (px * 7 + py * 11) % 13 === 0 ? 1 : (px * 3 + py * 5) % 11 === 0 ? 0 : 0.3));
    L(6, 48, 42, 56, 0.85, 2); L(43, 56, 66, 45, 0.6, 2);
    G(() => P([[9, 47], [27, 39], [60, 44], [43, 52]], 0.9));
    const lettuce = [[14, 47], [22, 42], [50, 44], [42, 50], [56, 45], [28, 50]];
    for (const [x, y] of lettuce) {
      G(() => E(x, y, 6, 3.4, [0.2, 0.85]));
      L(x - 3, y, x + 3, y - 0.5, 0, 1);
    }
    const egg = (x, y) => {
      G(() => E(x, y, 8, 5.6, [0.85, 1.2]));
      G(() => E(x, y, 4, 2.8, [0.45, 0.85]));
      D(x - 2, y - 1, 1);
    };
    egg(20, 42 + w(0)); egg(51, 41 + w(2));
    const shrimp = (x, y, dir) => {
      const pts = [[x + 7 * dir, y + 3], [x + 5 * dir, y - 3], [x - 1 * dir, y - 5], [x - 6 * dir, y - 1], [x - 4 * dir, y + 4]];
      G(() => T(pts, 4, 1.6, [0.3, 0.8]));
      L(x + 5 * dir, y, x + 2 * dir, y - 2, 1, 2);
      L(x + 2 * dir, y - 4, x + 0.5 * dir, y - 1, 1, 2);
      L(x - 3 * dir, y - 3, x - 3 * dir, y, 1, 2);
      L(x + 1 * dir, y - 5, x - 1 * dir, y - 9, 0, 1);
      G(() => P([[x - 4 * dir, y + 4], [x - 8 * dir, y + 8], [x - 1 * dir, y + 7]], 0.45));
      D(x + 6.5 * dir, y + 2, 0);
    };
    G(() => E(36, 39, 11, 7, [0.6, 1]));
    shrimp(28, 34 + w(1), -1);
    shrimp(45, 33 + w(3), 1);
    egg(36, 41 + w(4));
    shrimp(36, 25 + w(5), 1);
    G(() => E(26, 23 + w(2), 6, 6, 0.55));
    G(() => E(26, 23 + w(2), 4.2, 4.2, 1), 0.2);
    for (let k = 0; k < 6; k++) L(26, 23 + w(2), 26 + Math.cos(k * 1.047) * 4, 23 + w(2) + Math.sin(k * 1.047) * 4, 0.3, 1);
    const dill = (x, y, lean, k) => {
      const tx = x + lean + w(k), ty = y - 12;
      L(x, y, tx, ty, 0.6, 2);
      for (let i = 1; i <= 4; i++) {
        const u = i / 4.6, px = x + (tx - x) * u, py = y + (ty - y) * u;
        L(px, py, px - 4, py - 3, 0.9, 2);
        L(px, py, px + 4, py - 2, 0.9, 2);
      }
      D(tx, ty - 1, 1);
    };
    G(() => { dill(42, 24 + w(5), 5, 1); dill(33, 21 + w(5), -2, 3); });
    for (const [x, y] of [[14, 51], [33, 53], [58, 47], [47, 49]]) G(() => E(x + 0.5, y, 1.4, 1.2, 0.15), 1);
    const spots = [[18, 39], [43, 29], [55, 38], [31, 31]];
    spots.forEach(([x, y], i) => {
      const t = (f + i * 12) % 48;
      if (t < 8) spark(x, y, t < 3 || t > 5 ? 1.2 : 3.2);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return smorrebrod_mono;
}
]);
