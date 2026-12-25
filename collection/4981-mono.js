window.pixelBatch("4981-mono",[
function(){
const serpent_horn_mono = (() => {
  // 蛇形の古管セルパン　1bit 12fps 48コマ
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
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }
  function note(x, y, c) {
    G(() => {
      E(x + 0.6, y + 4.4, 1.9, 1.5, c);
      L(x + 2, y, x + 2, y + 4, c, 2);
      L(x + 2, y, x + 4.2, y + 2, c, 3);
    });
  }

  function scene(f, ph) {
    const pts = [[17, 17], [24, 14], [31, 18], [33, 25], [28, 31], [19, 34], [13, 41], [13, 50], [19, 57], [29, 59], [38, 54], [42, 46], [47, 40], [53, 40], [57, 36], [57, 30]];
    G(() => T([[5, 28], [8, 21], [12, 17], [18, 17]], 1.2, 1.4, [0.5, 1.1]));
    G(() => T([[3, 30], [6, 27]], 2.4, 1.2, [0.4, 1.1]));
    // 黒革の胴。上側に細い照り返し
    G(() => T(pts, 2.8, 6.4, [-0.25, 0.55]));
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], p = pts[i], b = pts[i + 1], r = 1.4 + 2.6 * i / 15;
      const m = (q, s) => {
        const dx = s[0] - q[0], dy = s[1] - q[1], l = Math.hypot(dx, dy);
        return [-dy / l * r * 0.5, dx / l * r * 0.5];
      };
      if (i % 3 !== 1) { const n = m(a, b); D(p[0] + n[0], p[1] + n[1], 1); }
    }
    for (const i of [1, 4, 7, 10, 13]) {
      const a = pts[i - 1], b = pts[i + 1], p = pts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      const r = 2.8 + 3.4 * i / 15, nx = -dy / l, ny = dx / l;
      G(() => T([[p[0] - nx * r, p[1] - ny * r], [p[0] + nx * r, p[1] + ny * r]], 1.2, 1.2, [0.6, 1.1]));
    }
    G(() => P([[51, 31], [47, 22], [67, 20], [63, 31]], cyl(47, 20, 0.2, 1.1)));
    G(() => E(57, 21, 10, 4.4, [0.55, 1.1]));
    E(57, 21.5, 7.5, 2.8, 0);
    E(57, 22.5, 4.5, 1.4, 0.25);
    D(8, 24, 1); L(50.5, 25, 52.5, 29, 1, 2);
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const x = 49 - p * 14 + Math.sin(p * 9 + i) * 2, y = 14 - p * 5 + (i % 2) * 2;
      if (i !== 1) note(x - 2, y - 5, i ? 0.5 : 1);
      else {
        const r = 2 + p * 2;
        G(() => fill(x - r, y - r, x + r, y + r, (u, v) => {
          const d = Math.hypot(u - x, v - y);
          return d > r || d < r - 1.1 ? null : 1;
        }));
        G(() => D(x - 1.2, y - 1.2, 1));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return serpent_horn_mono;
},
function(){
const jacks_game_mono = (() => {
  // ジャックスとゴム球　1bit 12fps 48コマ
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
    const spots = [[11, 56], [27, 62], [45, 58], [61, 60], [20, 48], [55, 47]];
    const gone = Math.floor(f / 8);
    const jack = (x, y) => {
      G(() => {
        T([[x - 6, y - 3], [x + 6, y + 3]], 1.1, 1.1, [0.45, 1.1]);
        T([[x - 6, y + 3], [x + 6, y - 3]], 1.1, 1.1, [0.45, 1.1]);
        T([[x, y - 7], [x, y + 5]], 1.2, 1.2, [0.45, 1.1]);
        for (const [dx, dy] of [[-6, -3], [6, 3], [0, -7]]) E(x + dx, y + dy, 2, 2, [0.3, 1.1]);
        E(x, y, 2.6, 2.6, [0.15, 1.1]);
      });
      D(x - 1, y - 1, 1); D(x - 0.5, y - 7.5, 1);
    };
    spots.forEach(([x, y], i) => {
      const order = [4, 1, 5, 0, 3, 2].indexOf(i);
      if (order >= gone) jack(x, y);
      else if (order === gone - 1 && f % 8 < 5) {
        const d = f % 8;
        spark(x, y - d, 4.5 - d * 0.6);
        for (const s of [-1, 1]) { G(() => D(x + s * (4 + d), y - 3 - d, 1)); G(() => D(x + s * (3 + d), y + 2, 1)); }
      }
    });
    const t = (f % 16) / 16;
    const h = 4 * t * (1 - t);
    const by = 50 - h * 33;
    const squash = f % 16 === 0 ? 2 : f % 16 === 1 || f % 16 === 15 ? 1 : 0;
    G(() => L(29 + h * 4, 63, 43 - h * 4, 63, 0.45, 2));
    G(() => E(36, by + squash, 10 + squash, 10 - squash, [0.02, 0.62]));
    E(32, by - 4 + squash, 2.8, 2, 1);
    D(37, by - 6 + squash, 0.9);
    L(40, by + 6 - squash, 43, by + 2, 0.75, 2);
    if (squash === 2) for (const s of [-1, 1]) G(() => L(36 + s * 14, 60, 36 + s * 17, 57, 1, 2));
    if (h > 0.3 && f % 16 < 8) for (const x of [31, 36, 41]) G(() => L(x, by + 13, x, by + 16, 1, 2));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return jacks_game_mono;
},
function(){
const microcar_ev_mono = (() => {
  // 一人乗り超小型車　1bit 12fps 48コマ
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
  function puff(x, y, r, c = 1) {
    G(() => E(x, y, r, r, (u, v) => (u - x) + (v - y) > r * 0.45 ? c * 0.68 : c));
  }

  function scene(f, ph) {
    const dx = f < 26 ? 0 : f < 36 ? (f - 25) * 0.6 : 6 * (48 - f) / 12;
    const bob = f >= 26 && f < 36 ? f % 2 * 0.5 : 0;
    const x = 33 + dx;
    const wheel = (wx, r) => {
      G(() => E(wx, 55, r, r, [-0.1, 0.25]));
      G(() => E(wx, 55, r - 3, r - 3, [0.5, 1.1]));
      const a = dx * 0.8;
      for (let k = 0; k < 3; k++) D(wx + Math.cos(a + k * 2.09) * (r - 4), 55 + Math.sin(a + k * 2.09) * (r - 4), 0);
      D(wx, 55, 0);
    };
    wheel(x - 8, 6); wheel(x + 22, 6);
    G(() => fill(x - 27, 8, x + 28, 54, (px, py) => {
      const nx = (px - x) / (px > x ? 27 : 25), ny = (py - 36 - bob) / (py < 36 ? 25 : 22);
      const d = nx * nx + ny * ny;
      if (d > 1.02 || py > 54) return null;
      return 0.3 - 0.3 * nx - 0.4 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d));
    }));
    L(x - 21, 49.5 + bob, x + 22, 49.5 + bob, 1, 3);
    L(x - 20, 52 + bob, x + 21, 52 + bob, 0, 3);
    G(() => P([[x - 9, 18 + bob], [x + 3, 14 + bob], [x + 15, 19 + bob], [x + 22, 28 + bob], [x + 23, 36 + bob], [x - 11, 37 + bob]], (px, py) => (px - x) + (py - bob) < 24 ? 1 : (px - x) + (py - bob) > 46 ? 0.2 : 0.5), 0);
    G(() => E(x + 2, 29 + bob, 4.5, 4.5, 1));
    G(() => P([[x - 3, 29 + bob], [x - 3, 24 + bob], [x + 2, 22 + bob], [x + 7, 25 + bob], [x + 3, 26 + bob]], 0), 1);
    G(() => P([[x - 3, 37 + bob], [x - 1, 33 + bob], [x + 6, 33 + bob], [x + 9, 37 + bob]], 0.15), 1);
    D(x + 4, 29 + bob, 0); L(x + 3, 31.5 + bob, x + 5, 31.5 + bob, 0, 1);
    L(x + 13, 20 + bob, x + 8, 34 + bob, 1, 2); L(x + 16, 22 + bob, x + 13, 30 + bob, 1, 1);
    L(x - 14, 22 + bob, x - 14, 48 + bob, 0, 2);
    L(x + 12, 40 + bob, x + 12, 48 + bob, 0, 2);
    L(x + 5, 40.5 + bob, x + 8, 40.5 + bob, 0, 3);
    G(() => E(x + 23, 41 + bob, 2.6, 3.2, 1));
    const lit = f % 8 < 5;
    G(() => E(x - 18, 40 + bob, 3.5, 3.5, 0));
    G(() => E(x - 18, 40 + bob, 2, 2, lit ? 1 : 0.35), 0);
    if (lit && f < 26) {
      for (const [a, b] of [[0, -7], [-5.5, -4.5], [-7, 0], [-5.5, 5]]) G(() => D(x - 18 + a, 40 + b + bob, 1));
    }
    wheel(x - 15, 8); wheel(x + 15, 8);
    L(x - 10, 12.5 + bob, x - 2, 11 + bob, 1, 3);
    if (f >= 26 && f < 37) {
      for (const [y, l] of [[24, 4], [33, 6], [44, 3]]) G(() => L(x - 28 - l + (f % 2), y, x - 29 + (f % 2), y, 1, 2));
      puff(x - 26, 58, 2.6, 0.9);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return microcar_ev_mono;
},
function(){
const tofu_shop_mono = (() => {
  // 町の豆腐屋　1bit 12fps 48コマ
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
    G(() => R(9, 19, 54, 45, (x, y, px) => px % 14 < 2 ? 0.1 : 0.62));
    R(14, 24, 44, 32, 0.06);
    L(16, 40.5, 55, 40.5, 0.45, 2);
    for (const x of [9, 59]) G(() => R(x, 19, 4, 45, cyl(x, 4, 0.1, 0.65)));
    G(() => P([[11, 8], [61, 8], [68, 20], [4, 20]], (x, y) => {
      if (y < 10) return 0.85;
      const k = Math.floor(x + (y > 14 ? 2 : 0)) % 5;
      return k === 0 ? 0 : k === 1 ? 0.7 : 0.25;
    }));
    G(() => R(4, 19, 65, 3, 0.15));
    for (let x = 6; x < 68; x += 5) G(() => E(x, 20.5, 1.6, 1.6, [0.4, 1.1]));
    L(14, 23.5, 57, 23.5, 0, 3);
    for (let i = 0; i < 4; i++) {
      const s = Math.round(1.4 * Math.sin(ph * 2 - i * 0.9));
      const x = 15 + i * 11;
      G(() => P([[x, 24], [x + 10, 24], [x + 10 + s, 38], [x + s, 38]], px => px - x - s / 2 > 7 ? 0.75 : 1));
    }
    G(() => P([[36, 26], [42, 31], [36, 36], [30, 31]], 0));
    P([[36, 29], [38.5, 31], [36, 33], [33.5, 31]], 1);
    G(() => R(8, 46, 30, 4, 0.55));
    G(() => R(8, 50, 30, 13, (x, y) => (y > 51.6 && y < 53) || (y > 58.6 && y < 60) ? 0 : Math.floor(x) % 6 === 2 ? 0.15 : x < 14 ? 0.75 : 0.45));
    const b = f % 24 < 12 ? 0 : 1;
    for (const [x, y] of [[11, 43 + b], [20, 44 - b], [29, 43 + b]]) {
      G(() => R(x, y, 7, 5, (u, v) => u > x + 4.2 ? 0.75 : 1));
    }
    L(9, 48.5, 36, 48.5, 0, 1);
    for (let i = 0; i < 5; i++) D(10 + (i * 6 + Math.floor(f / 4)) % 26, 49.5, 1);
    G(() => R(43, 55, 22, 9, (x, y) => Math.floor(x + (y > 59 ? 3 : 0)) % 7 === 0 || (y > 58.6 && y < 59.6) ? 0.1 : 0.65));
    G(() => R(50, 58, 8, 6, 0));
    const fl = f % 6 < 3 ? 1 : 0;
    P([[51, 63], [52, 60 - fl], [54, 62], [55, 59 + fl], [57, 63]], 1); D(54, 62.5, 0.4);
    G(() => E(54, 50, 10, 7, [-0.2, 0.7]));
    L(47, 48, 50, 46, 1, 2);
    G(() => R(43, 46, 23, 3, x => x < 49 ? 0.85 : 0.4));
    G(() => E(54, 44, 9, 2.6, [0.45, 1]));
    G(() => R(51, 40, 7, 2, 0.35));
    steam(48, 40, f, 17, 4);
    steam(59, 41, f + 9, 15, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tofu_shop_mono;
},
function(){
const welwitschia_mono = (() => {
  // 砂漠の奇想天外　1bit 12fps 48コマ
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

  function scene(f, ph) {
    G(() => E(36, 57, 30, 7, [0.55, 1.05]));
    const sw = k => Math.round(2 * Math.sin(ph + k));
    const blade = (pts, r0, r1) => {
      G(() => T(pts, r0, r1, (x, y, t, px, py) => {
        if (t > 0.86) return (px + py) % 3 === 0 ? 0.8 : 0.1;
        return (px + 2 * py) % 7 === 0 ? 0 : 0.6 - t * 0.3;
      }));
      for (let i = 1; i < pts.length - 1; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1, i % 2 ? 2 : 1);
    };
    blade([[33, 40], [25, 27], [17, 25], [10, 31], [8 + sw(0), 22 + sw(1)]], 4.4, 1.2);
    blade([[39, 40], [47, 28], [55, 26], [61, 32], [64 + sw(2), 23 + sw(3)]], 4.4, 1.2);
    blade([[34, 43], [24, 40], [17, 48], [10, 52], [5 + sw(3), 46 + sw(0)]], 4.6, 1);
    blade([[38, 43], [48, 40], [55, 49], [61, 52], [67, 45 + sw(1)]], 4.6, 1);
    blade([[34, 46], [28, 49], [22, 57], [14, 61], [8 + sw(2), 59 + sw(2)]], 4.2, 1);
    blade([[38, 46], [45, 50], [50, 58], [58, 61], [64 + sw(0), 57 + sw(3)]], 4.2, 1);
    G(() => E(36, 45, 11, 8, [0.05, 0.75]));
    G(() => E(36, 41, 8, 3.4, [0.2, 0.9]));
    L(30, 42, 42, 41, 0, 2); L(31, 47, 33, 50, 0, 2); L(40, 46, 39, 51, 0, 2);
    for (const [x, y, k] of [[30, 34, 0], [36, 31, 1], [42, 35, 2]]) {
      const yy = y + Math.round(Math.sin(ph + k * 2));
      G(() => L(x, yy + 3, 36, 41, 0.15, 2), 1);
      G(() => E(x, yy, 2.4, 3.6, (u, v, px, py) => (px + py) % 4 === 0 || (px - py + 160) % 4 === 0 ? 0 : 0.85));
    }
    const dew = [[13, 21], [58, 24], [19, 46], [52, 44], [26, 56], [48, 55]];
    dew.forEach(([x, y], i) => {
      const t = (f + i * 8) % 48;
      G(() => E(x + 0.5, y + 0.5, 1.4, 1.4, 1));
      if (t < 6) spark(x + 0.5, y + 0.5, 3);
    });
    for (let i = 0; i < 6; i++) {
      const x = 8 + (i * 11 + Math.floor(f / 3)) % 56;
      const y = 11 + (i * 7) % 12;
      G(() => L(x, y - (i % 2), x, y, 1, 2));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return welwitschia_mono;
},
function(){
const babirusa_mono = (() => {
  // バビルサ　1bit 12fps 48コマ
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
  function spark(x, y, r) {
    const k = r * 0.28 + 0.35;
    G(() => P([[x, y - r - 0.6], [x + k, y - k], [x + r + 0.6, y], [x + k, y + k], [x, y + r + 0.6], [x - k, y + k], [x - r - 0.6, y], [x - k, y - k]], 1));
  }
  function puff(x, y, r, c = 1) {
    G(() => E(x, y, r, r, (u, v) => (u - x) + (v - y) > r * 0.45 ? c * 0.68 : c));
  }

  function scene(f, ph) {
    const b = f % 24 < 12 ? 0 : 1;
    const tail = Math.round(2 * Math.sin(ph * 2));
    const leg = (x, lo, hi) => {
      T([[x, 46], [x - 1, 54], [x, 62]], 3.4, 2, [lo, hi]);
      R(x - 2, 61, 5, 3, 0.05);
    };
    G(() => leg(20, 0, 0.35)); G(() => leg(42, 0, 0.35));
    G(() => T([[10, 36 + b], [6, 40], [6, 47 + tail]], 1.4, 1, 0.4));
    G(() => E(5.5, 49 + tail, 1.8, 3, 0.1));
    G(() => E(27, 39 + b, 19, 14 - b * 0.5, [0.08, 0.85]));
    G(() => leg(15, 0.15, 0.7));
    G(() => leg(37, 0.15, 0.7));
    for (const [x, y] of [[18, 30], [24, 27], [30, 29], [15, 37], [22, 35], [28, 36], [20, 41]]) L(x, y + b, x + 2, y - 1 + b, 0, 1);
    L(19, 45 + b, 25, 48 + b, 0, 1); L(31, 46 + b, 34, 43 + b, 0, 1);
    const hb = f >= 30 && f < 40 ? -1 : 0;
    const o = b + hb;
    G(() => E(45, 34 + o, 12, 11, [0.15, 0.9]));
    G(() => T([[48, 37 + o], [56, 42 + o], [61, 44 + o]], 7, 4.4, [0.15, 0.85]));
    G(() => E(62, 44 + o, 3.6, 5.2, [0.55, 0.95]));
    L(63, 42 + o, 63, 43 + o, 0, 2); D(63, 46 + o, 0);
    G(() => P([[37, 28 + o], [35, 17 + o + (f % 24 < 3 ? 2 : 0)], [44, 25 + o]], 0.45));
    L(37, 21 + o, 40, 26 + o, 0, 2);
    G(() => E(47.5, 33 + o, 3, 3, 1));
    R(47, 32 + o, 2, 3, 0); D(47, 31.8 + o, 1);
    L(44, 29 + o, 50, 30 + o, 0, 2);
    L(48, 46 + o, 56, 49 + o, 0, 2);
    // 牙は白く塗り、太い黒縁で頭から浮かせる
    G(() => T([[57, 40 + o], [60, 31 + o], [59, 23 + o], [53, 19 + o], [48, 22 + o], [48, 26 + o]], 2.2, 0.8, 1));
    G(() => T([[52, 40 + o], [52, 31 + o], [49, 27 + o], [45, 27 + o]], 1.7, 0.7, 1));
    G(() => T([[56, 49 + o], [63, 48 + o], [66, 42 + o], [65, 37 + o]], 1.6, 0.6, 1));
    const t = f % 24;
    if (t < 7) spark(61 - (t >> 1), 22 + o + t, 2.8);
    if (f >= 30 && f < 40) {
      const d = f - 30;
      puff(63 + d * 0.3, 53 + d * 0.8, Math.max(1, 2.8 - d * 0.2));
      puff(56 + d * 0.2, 56 + d * 0.6, Math.max(0.9, 2.2 - d * 0.2));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return babirusa_mono;
},
function(){
const eisbein_mono = (() => {
  // アイスバイン　1bit 12fps 48コマ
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
    G(() => E(36, 54, 32, 11, [0.45, 1.1]));
    G(() => E(36, 53, 26, 7.5, 1), 0.3);
    G(() => E(17, 46, 11, 8, [0.6, 1.05]));
    for (let i = 0; i < 26; i++) {
      const x = 8 + (i * 7) % 18, y = 40 + (i * 5) % 13;
      const a = y + (i % 2 ? 2 : -2), b = y + (i % 3) - 1;
      L(x, y, x + 3, a, i % 3 ? 1 : 0, i % 3 ? 2 : 1);
      L(x + 3, a, x + 6, b, i % 3 === 2 ? 0 : 1, 1);
    }
    G(() => T([[47, 25], [56, 15]], 3.6, 3, [0.65, 1.1]));
    G(() => { E(55, 12, 3.6, 3.6, [0.6, 1.1]); E(60, 16, 3.6, 3.6, [0.6, 1.1]); });
    G(() => {
      E(37, 38, 18, 16, [-0.02, 0.72]);
      E(45, 29, 10, 9, [0.1, 0.72]);
    });
    G(() => E(46, 27, 7, 4.5, [0.6, 0.95]));
    L(27, 31, 35, 27, 1, 3); L(25, 35, 26, 33, 1, 2);
    for (const [x, y] of [[30, 38], [37, 33], [43, 42], [33, 46], [48, 36]]) { L(x, y, x + 3, y + 3, 0, 2); L(x + 1, y, x + 3.5, y + 2.5, 1, 1); }
    const t = f < 16 ? 0 : f < 28 ? (f - 16) / 12 : f < 40 ? 1 : (48 - f) / 8;
    G(() => P([[24, 41], [31, 38], [34, 51], [28, 52]], 0.55));
    for (let k = 0; k < 4; k++) L(26 + k * 2, 41, 30 + k, 50, k % 2 ? 1 : 0.15, 1);
    const sx = -4 * t, sy = 5 * t;
    G(() => P([[22 + sx, 36 + sy], [29 + sx, 36 + sy], [32 + sx, 48 + sy], [26 + sx, 51 + sy], [20 + sx, 45 + sy]], (x, y, px, py) => y - sy < 40 ? 0.25 : y - sy < 42 ? 1 : (px + py) % 5 === 0 ? 0 : 0.82));
    G(() => E(56, 50, 8, 4.6, [0.35, 0.85]));
    G(() => E(55, 46, 5, 3.6, [0.5, 0.95]));
    G(() => E(54, 43, 2.2, 2.2, 0.85));
    D(53, 45, 1); D(58, 49, 0); D(52, 51, 0);
    for (const [x, y] of [[41, 56], [45, 58], [15, 56]]) G(() => E(x, y, 1.8, 1, 0.25), 1);
    steam(24, 22, f, 14, 3);
    steam(37, 19, f + 10, 13, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return eisbein_mono;
},
function(){
const goldfish_seller_mono = (() => {
  // 天秤棒の金魚売り　1bit 12fps 48コマ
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

  function scene(f, ph) {
    const step = Math.floor(f / 6) % 4;
    const bob = step % 2 ? -1 : 0;
    const sw = Math.round(2 * Math.sin(ph * 4 - 0.6));
    const l = step === 1 ? 3 : step === 3 ? -3 : 0;
    G(() => { T([[33, 50], [33 - l, 60]], 2.6, 2.2, [0.55, 1]); R(30 - l, 60 - (l < 0 ? 1 : 0), 7, 3, 0.15); });
    G(() => { T([[39, 50], [39 + l, 60]], 2.6, 2.2, [0.65, 1.05]); R(36 + l, 61 - (l > 0 ? 1 : 0), 7, 3, 0.25); });
    G(() => P([[29, 31 + bob], [43, 31 + bob], [46, 53 + bob], [26, 53 + bob]], cyl(27, 19, 0.02, 0.4)));
    L(33, 31 + bob, 38, 41 + bob, 1, 2); L(39, 31 + bob, 36, 37 + bob, 1, 2);
    G(() => R(28, 42 + bob, 16, 3, 0.9));
    for (const [x, y] of [[30, 48], [36, 50], [42, 47]]) { D(x, y + bob, 1); D(x + 1, y + 1 + bob, 0.6); }
    G(() => E(36, 24 + bob, 8, 8, [0.8, 1.15]));
    R(32, 22 + bob, 2, 3, 0); R(39, 22 + bob, 2, 3, 0); D(32, 22 + bob, 1); D(39, 22 + bob, 1);
    L(28, 19.5 + bob, 44, 19.5 + bob, 0, 2);
    D(31, 26.5 + bob, 0.4); D(41, 26.5 + bob, 0.4);
    L(35, 28.5 + bob, 37.5, 28.5 + bob, 0, 2);
    G(() => T([[11, 33 - bob], [23, 31 + bob], [36, 33 + bob], [49, 31 + bob], [61, 33 - bob]], 1.3, 1.3, [0.3, 1]));
    for (const s of [-1, 1]) {
      G(() => T([[36 + s * 5, 33 + bob], [36 + s * 10, 37 + bob], [36 + s * 13, 33 + bob]], 2.6, 2, [0.1, 0.45]));
      G(() => E(36 + s * 13, 32 + bob, 2.4, 2.4, [0.8, 1.1]));
    }
    G(() => P([[36, 3 + bob], [54, 17 + bob], [50, 19 + bob], [22, 19 + bob], [18, 17 + bob]], (x, y, px) => {
      if (Math.floor(x + 100 - 36) % 5 === 0 || Math.floor(y - bob + 0.5) % 4 === 0) return 0.1;
      return x < 34 ? 1 : x < 44 ? 0.78 : 0.55;
    }));
    const bowl = (cx, s, phase) => {
      const bx = cx + s;
      L(cx, 33 - bob, bx - 7, 44, 0, 2); L(cx, 33 - bob, bx + 7, 44, 0, 2); L(cx, 33 - bob, bx, 41, 0, 2);
      G(() => {
        E(bx, 50, 9, 8.5, (x, y) => y < 46 ? 1 : x > bx + 5 || y > 56 ? 0.55 : 0.9);
        R(bx - 6, 41, 13, 2, 1);
      });
      L(bx - 6, 45.5, bx + 6, 45.5, 0, 1);
      L(bx - 6, 49, bx - 6, 51, 1, 2);
      const fx = bx + Math.round(3 * Math.sin(ph * 2 + phase)), dir = Math.cos(ph * 2 + phase) > 0 ? 1 : -1;
      E(fx, 51, 2.8, 1.8, 0); P([[fx - dir * 2, 51], [fx - dir * 5, 48], [fx - dir * 5, 54]], 0.15);
      D(fx + dir * 1.5, 50.5, 1);
      E(bx + 3, 55, 1.6, 1, 0);
      L(bx - 3, 57, bx - 4, 53, 0, 1); L(bx - 2, 57, bx - 1, 54, 0, 1);
    };
    bowl(12, sw > 0 ? sw : 0, 0);
    bowl(59, sw < 0 ? sw : 0, 2.5);
    const t = f % 24;
    if (t < 10) {
      const x = 11 + t * 0.6, y = 43 - Math.sin(t / 10 * Math.PI) * 15;
      G(() => { E(x, y, 3, 2.2, 0.1); P([[x - 2, y], [x - 5.5, y - 2.5], [x - 5.5, y + 3]], 0.25); }, 1);
      D(x + 1, y - 1, 1);
      G(() => D(x - 6, y + 5, 1)); G(() => D(x + 2, y + 7, 1));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return goldfish_seller_mono;
},
function(){
const periodic_table_panel_mono = (() => {
  // 周期表パネル　1bit 12fps 48コマ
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
  function spark(x, y, r) {
    const k = r * 0.28 + 0.35;
    G(() => P([[x, y - r - 0.6], [x + k, y - k], [x + r + 0.6, y], [x + k, y + k], [x, y + r + 0.6], [x - k, y + k], [x - r - 0.6, y], [x - k, y - k]], 1));
  }

  function scene(f, ph) {
    for (const pts of [[[16, 58], [21, 58], [17, 68], [12, 68]], [[55, 58], [60, 58], [64, 68], [59, 68]]]) G(() => P(pts, 0.35));
    G(() => R(5, 10, 66, 52, (x, y, px, py) => y < 12 || x < 7 ? 0.8 : y > 59 || x > 68 ? 0.1 : py % 5 === 0 ? 0.25 : 0.5));
    G(() => R(8, 13, 60, 46, 1));
    const wave = (f / 48 * 15) % 15;
    // 族ごとに模様を変え、点灯中の列は白抜き
    const fills = {
      a: () => 0, b: (px, py) => (px + py) % 4 < 2 ? 0 : 1, t: () => 0.5, m: (px, py) => py % 3 === 0 ? 0 : 0.85,
      n: () => 0.78, h: (px, py) => px % 3 === 0 ? 0 : 0.6, g: () => 0.22, f: (px, py) => (px - py + 300) % 3 === 0 ? 0 : 0.8
    };
    const cell = (c, x, y, k) => {
      const lit = (wave - k + 15) % 15 < 1.6;
      const up = lit ? -1 : 0, ax = 2 * x + 6, ay = 2 * (y + up) + 6;
      fill(x, y + up, x + 4, y + up + 4, (u, v, px, py) => {
        const i = px - ax, j = py - ay;
        if (i < 0 || j < 0 || i > 8 || j > 8) return null;
        if (i === 0 || j === 0 || i === 8 || j === 8) return 0;
        if (lit) return i < 2 || j < 2 || i > 6 || j > 6 ? 0 : 1;
        return fills[c](px, py);
      });
    };
    const x0 = 8, y0 = 15;
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 12; c++) {
        if (r === 0 && c > 0 && c < 11) continue;
        if (r < 3 && c > 1 && c < 6) continue;
        const k = c === 0 ? (r === 0 ? "h" : "a") : c === 1 ? "b" : c < 6 ? "t" : c === 11 ? "g" : c === 10 ? "h" : (c - 6 < r - 2 ? "m" : "n");
        cell(k, x0 + c * 5, y0 + r * 5 - (r > 4 ? (r - 4) * 1 : 0), c);
      }
    }
    for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) cell(r ? "a" : "f", x0 + 10 + c * 5, y0 + 34 + r * 5, c + 2);
    for (const x of [9, 67]) D(x, 11, 1);
    if (f % 24 < 8) spark(68, 9, 3.4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return periodic_table_panel_mono;
},
function(){
const nurse_cap_white_mono = (() => {
  // ナースキャップ　1bit 12fps 48コマ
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
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }
  function spark(x, y, r) {
    const k = r * 0.28 + 0.35;
    G(() => P([[x, y - r - 0.6], [x + k, y - k], [x + r + 0.6, y], [x + k, y + k], [x, y + r + 0.6], [x - k, y + k], [x - r - 0.6, y], [x - k, y - k]], 1));
  }

  function scene(f, ph) {
    const dy = Math.round(-4 * Math.sin(ph));
    const sh = 26 + Math.round(4 * Math.sin(ph));
    G(() => E(36, 62.5, sh, 2, 0.4));
    G(() => P([[17, 40 + dy], [6, 16 + dy], [13, 12 + dy], [24, 9 + dy], [36, 8 + dy], [48, 9 + dy], [59, 12 + dy], [66, 16 + dy], [55, 40 + dy]], (x, y) => {
      const u = (x - 36) / 30;
      return 1.18 - Math.abs(u + 0.25) * 0.5 - (y - dy > 34 ? 0.35 : 0);
    }));
    L(8, 16 + dy, 17, 36 + dy, 0.4, 2); L(64, 16 + dy, 55, 36 + dy, 0.25, 2);
    for (const [a, b, c, d] of [[12, 20, 24, 16], [24, 16, 36, 15], [36, 15, 48, 16], [48, 16, 60, 20]]) L(a, b + dy + 0.5, c, d + dy + 0.5, 0, 4);
    G(() => P([[10, 37 + dy], [23, 34 + dy], [36, 33 + dy], [49, 34 + dy], [62, 37 + dy], [60, 48 + dy], [48, 46 + dy], [36, 45 + dy], [24, 46 + dy], [12, 48 + dy]], (x, y) => 1.16 - Math.abs((x - 36) / 27 + 0.3) * 0.45 - (y - dy > 43 ? 0.3 : 0)));
    L(14, 44 + dy, 26, 42 + dy, 0.4, 1); L(46, 42 + dy, 58, 44 + dy, 0.4, 1);
    G(() => {
      R(33, 19 + dy, 7, 13, 0.12); R(30, 22 + dy, 13, 7, 0.12);
    }, 0);
    L(34, 20.5 + dy, 34, 30 + dy, 0.9, 2); L(31, 23.5 + dy, 33, 23.5 + dy, 0.9, 2);
    const spots = [[8, 7], [64, 6], [66, 52], [7, 55], [36, 57]];
    spots.forEach(([x, y], i) => {
      const t = (f + i * 10) % 48;
      if (t < 10) spark(x, y, t < 3 || t > 7 ? 1.4 : 3.4);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return nurse_cap_white_mono;
}
]);
