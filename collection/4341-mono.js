window.pixelBatch("4341-mono",[
function(){
const prosthetic_blade_leg_mono = (() => {
  // 義足 1bit 12fps 48コマ
  const K = 156 / 76, OX = 3, OY = 6;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const b = Math.max(0, sin(ph * 2));
    const up = R(Math.max(0, -sin(ph * 2)) * 4);
    const sq = R(b * 5);
    const top = v => v + sq - up;
    part(C(34, top(12), 33, top(15), 8.5, 9.5), [0.5, 1.1]);
    part(Q(22, top(8), 25, 5, 1), (x) => x < 29 ? 0.75 : x < 40 ? 0.35 : 0.1);
    for (let x = 24; x < 45; x += 3) ln([[x, top(8.4)], [x, top(11.6)]], 1.2, 0);
    // carbon socket with weave
    part(G([23, top(13)], [44, top(13)], [40, top(28)], [28, top(28)]), (x, y) => {
      if (x < 27.6) return 0.6;
      const w = (Math.floor((x + y - top(0)) / 2) + Math.floor((x - y + top(0)) / 2)) % 2;
      return w ? 0.3 : 0.05;
    });
    ln([[29, top(15)], [31, top(25)]], 2.4, 1);
    part(Q(25.5, top(17), 16, 3), 1, { o: 1 });
    // silver joint
    part(Q(30, top(28), 9, 5, 1), (x) => x < 33 ? 1 : x < 36 ? 0.7 : 0.3);
    part(E(34, top(34), 5.6, 4.2), [0.25, 1.25]);
    // leaf-spring blade
    const pts = [[34, top(36)], [42 + sq * 0.6, top(41)], [45 + sq, 46 - up + R(sq * 0.5)], [39 + sq * 0.6, 53 - up], [28, 59 - up], [16, 60 - up]];
    part(CH(pts, 4.4, 2.6), [0, 0.35]);
    ln(pts.map(q => [q[0] - 1.2, q[1] - 1.2]), 2, 1);
    ln(pts.map(q => [q[0] + 0.9, q[1] + 0.9]), 1.2, 0.45);
    part(C(14, 62.2 - up, 27, 61.2 - up, 1.6), 0.6, { o: 1 });
    for (let x = 15; x < 28; x += 3) ln([[x, 63 - up], [x - 0.6, 64.6 - up]], 2.6, 0);
    part(E(35, top(39), 2.6, 2.6), [0.6, 1.2]);
    dot(35, top(39), 0.8, 0.8, 0);
    // speed lines
    for (const [y, len, off] of [[46, 12, 0], [52, 15, 5], [58, 9, 10], [39, 8, 3]]) {
      const x = 47 + ((t + off) % 12) / 2;
      ln([[x, y], [x + len - 4, y]], 3, 0);
      ln([[x + 2, y + 1.6], [x + len - 7, y + 1.6]], 1.2, 0);
    }
    for (const [y, len, off] of [[50, 8, 2], [56, 6, 8]]) {
      const x = 4 + ((t + off) % 12) / 2;
      ln([[x, y], [x + len, y]], 3, 0);
    }
    ln([[10, 66.4], [46, 66.4]], 2, 0);
    if (b > 0.7) { ln([[10, 64], [6, 61]], 2.4, 0); ln([[31, 65], [35, 62.6]], 2.4, 0); }
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return prosthetic_blade_leg_mono;
},
function(){
const medicated_patch_mono = (() => {
  // 湿布 1bit 12fps 48コマ
  const K = 156 / 71, OX = 2, OY = 4;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const lift = sin(ph) * 2;
    // backing paper
    part(G([5, 36], [42, 22], [62.4, 45], [25, 61.6]), (x, y) => y > 52 ? 0.55 : 0.78);
    ln([[8, 37], [42, 24]], 2, 1);
    for (let k = 0; k < 4; k++) ln([[33 + k * 6, 51.6 - k * 2.4], [37 + k * 6, 55 - k * 2.4]], 1.6, 0);
    // patch
    part(G([7, 36], [31, 27], [50, 46], [25, 57.6]), 0.3);
    part(G([7, 34], [31, 25], [50, 44], [25, 55]), (x, y) => (mod(x, 3.4) < 1 && mod(y, 3.4) < 1) ? 0 : x + y < 62 ? 1 : 0.9);
    // peeled flap showing the cool gel
    part(G([24, 28], [28, 14 + lift], [38, 6 + lift], [57, 22 + lift], [52, 33 + lift], [43, 40]), (x, y) => {
      const d = x - y + lift;
      return d < 8 ? 0.2 : d < 16 ? 0.45 : d < 22 ? 0.75 : 0.5;
    }, { h: 1 });
    ln([[29, 17 + lift], [38, 9 + lift]], 2.4, 1);
    part(CH([[38, 6 + lift], [48, 14 + lift], [57, 22 + lift]], 2.2), [0.75, 1.15]);
    // moving sheen
    const u = (t % 24) * 1.2;
    for (let k = 0; k < 9; k++) {
      const x = 28 + u + k * 0.7, y = 17 + lift + k * 1.6;
      if (x < 51 && y < 35) dot(x, y, 1.2, 1.2, 1);
    }
    spark(45, 25 + lift, t % 16 < 8 ? 6 : 9);
    // cold air lines
    for (const [bx, by, off] of [[9, 24, 0], [17, 19, 8], [59, 13, 16]]) {
      const rise = ((t + off) % 24) / 4;
      const p = [];
      for (let k = 0; k < 13; k++) {
        const y = by - rise - k + 4;
        if (y > 0) p.push([bx + sin(k * 0.6 + ph * 3 + off) * 2, y]);
      }
      ln(p, 4.4, 0); ln(p, 1.6, 1);
    }
    // snow crystal
    const sx = 57, sy = 54 + sin(ph * 2) * 2;
    const arms = [];
    for (let k = 0; k < 6; k++) {
      const a = k * PI / 3 + PI / 2;
      const m = [sx + cos(a) * 3, sy + sin(a) * 3];
      arms.push([[sx, sy], [sx + cos(a) * 5.4, sy + sin(a) * 5.4]]);
      for (const d of [-0.8, 0.8]) arms.push([m, [m[0] + cos(a + d) * 1.9, m[1] + sin(a + d) * 1.9]]);
    }
    for (const p of arms) ln(p, 4, 0);
    for (const p of arms) ln(p, 1.4, 1);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return medicated_patch_mono;
},
function(){
const pompadour_hair_mono = (() => {
  // リーゼント頭 1bit 12fps 48コマ
  const K = 156 / 74, OX = 2, OY = 4;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const b = R(sin(ph * 2) * 2);
    part(C(43, 44, 45, 55, 7.5, 8), [0.55, 1.05]);
    part(G([24, 63.5], [30, 55], [39, 52], [45, 56], [53, 51], [60, 55], [63, 63.5]), (x, y) => x < 33 ? 0.4 : x > 52 ? 0.08 : 0.22);
    ln([[37, 54], [45, 58], [53, 53]], 2.4, 1);
    part([E(33, 37, 12, 13), C(23, 38, 20, 40, 2, 1.4)], [0.62, 1.12]);
    ln([[23, 33.6], [26, 32.4], [29, 33]], 2.4, 0);
    dot(25.4, 36.4, 0.9, 1.5, 0);
    ln([[24, 45], [27.6, 44.6]], 2, 0);
    const hair = (x, y, s) => s * 0.22;
    part([E(43, 31, 17, 17), G([33, 22], [42, 34], [40, 44], [50, 48], [57, 42], [58, 30]), G([33, 28], [38, 30], [37, 40], [34, 39])], hair);
    for (const [x0, y0] of [[44, 22], [48, 28], [50, 35]]) {
      ln([[x0 - 1, y0 - 1], [x0 + 4, y0 + 2], [x0 + 6.4, y0 + 8]], 1.4, 0.65);
    }
    part(E(41, 39, 4, 5.5), [0.6, 1.1], { h: 1 });
    ln([[41, 36.4], [39.6, 39], [41, 41.6]], 1.6, 0);
    // bouncing pompadour
    part([CH([[45, 21], [33, 16 + b * 0.4], [20, 14 + b]], 10), E(17, 18 + b, 11, 10)], hair, { h: 1 });
    part(CH([[50, 17], [36, 9 + b * 0.5], [21, 8 + b], [11, 13 + b], [10, 21 + b], [16, 25 + b], [21, 22 + b]], 2.8, 1.7), [0, 0.55]);
    ln([[35, 24 + b * 0.4], [28, 23.4 + b * 0.6], [22, 26 + b]], 1.4, 0.75);
    ln([[44, 19], [30, 15 + b * 0.6], [18, 15 + b], [15, 19 + b]], 1.4, 0.75);
    ln([[40, 12 + b * 0.4], [28, 11 + b]], 1.4, 0.6);
    ln([[22, 9 + b], [33, 9 + b * 0.7]], 2.6, 1);
    ln([[15.6, 11.4 + b], [20, 9.6 + b]], 2.4, 1);
    const stars = [[24, 8], [40, 14], [13, 17], [52, 26]];
    const n = Math.floor(t / 12), k = t % 12;
    spark(stars[n][0], stars[n][1] + (n < 3 ? b : 0), (k < 3 ? k + 1 : k > 8 ? 12 - k : 4) * 2);
    spark(stars[(n + 2) % 4][0], stars[(n + 2) % 4][1], 2);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return pompadour_hair_mono;
},
function(){
const pointed_elf_ear_mono = (() => {
  // とがった長い耳 1bit 12fps 48コマ
  const K = 156 / 75, OX = 5, OY = 5;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const c = t % 24;
    const tw = c === 6 || c === 9 ? 2 : c === 7 || c === 8 ? 4 : c === 10 ? 1 : 0;
    const sw = sin(ph * 2) * 3;
    const strands = (x, y, s) => mod(x * 1.3 + sin(y * 0.18) * 3, 3) < 0.75 ? 0.15 : 0.45 + s * 0.7;
    part(CH([[18, 8], [10, 18], [9, 34], [13, 48], [8 + sw, 61]], 6, 1.6), strands);
    // long pointed ear
    part(G([20, 28], [29, 23], [38, 19], [50, 12 - tw], [61.6, 4.4 - tw], [55, 19 - tw], [49, 29], [43, 37], [38, 46], [34, 52], [27, 53], [22, 48], [18, 38]), (x, y) => x + y < 55 ? 1 : y > 46 ? 0.62 : x + y > 76 ? 0.72 : 0.92, { h: 1 });
    ln([[23, 33], [30, 27], [41, 23], [52, 15 - tw], [57, 9 - tw]], 2.6, 0);
    part(G([27, 34], [33, 29], [45, 24], [49, 19 - tw], [47, 27], [40, 35], [36, 43], [31, 41]), (x, y) => x + y < 68 ? 0.4 : 0.6, { o: 1 });
    part(CH([[28, 34], [34, 32], [36, 37], [33, 44]], 1.8, 1.3), [0.6, 1.1], { o: 1 });
    ln([[24, 38], [26, 44], [30, 47], [33, 46]], 2, 0);
    part(CH([[9, 6], [18, 10], [19, 22], [15, 34], [19, 45], [17 - sw / 2, 56]], 5.6, 1.2), strands, { h: 1 });
    part(CH([[9, 8], [6, 22], [6 + sw / 2, 34]], 3.6, 1.2), strands);
    ln([[11, 8], [17, 14], [16, 26]], 2, 1);
    // blue stone earring
    const ex = 30 + sw, ey = 61;
    const ring = [];
    for (let k = 0; k <= 10; k++) { const a = k * PI * 2 / 10; ring.push([29 + cos(a) * 2.2, 52 + sin(a) * 2.7]); }
    ln(ring, 3.6, 0); ln(ring, 1.3, 1);
    ln([[29, 54.6], [ex, ey - 6]], 3.6, 0); ln([[29, 54.6], [ex, ey - 6]], 1.3, 1);
    part(G([ex, ey - 7.5], [ex + 6.4, ey - 2], [ex, ey + 3.6], [ex - 6.4, ey - 2]), (x, y) => y < ey - 2 ? (x < ex ? 0.95 : 0.65) : (x < ex ? 0.35 : 0.08));
    ln([[ex - 6, ey - 2], [ex + 6, ey - 2]], 1.2, 0);
    dot(ex - 1.8, ey - 3.6, 1.2, 1, 1);
    if (t % 16 < 8) spark(ex + 7, ey - 6, t % 16 < 4 ? 3 : 5);
    spark(52, 38, c < 12 ? 3 : 6);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return pointed_elf_ear_mono;
},
function(){
const fox_shadow_hand_mono = (() => {
  // 手影絵のキツネ 1bit 12fps 48コマ
  const K = 156 / 74, OX = 5, OY = 6;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const open = R((1 - cos(ph * 3)) * 3);
    // fox-shaped shadow on the wall
    const sx = -3, sy = -2;
    const S1 = (x0, y0, x1, y1, r0, r1) => C(x0 + sx, y0 + sy, x1 + sx, y1 + sy, r0, r1);
    part([S1(24, 24, 36, 38, 9, 10), S1(24, 22, 8, 27, 6, 2.5), S1(24, 30, 10, 34 + open * 1.4, 4, 2), S1(22, 20, 15, 4, 4.5, 1), S1(33, 21, 39, 3, 5, 1), S1(34, 36, 40, 46, 8, 8)], 0.06);
    dot(22.6 + sx, 21 + sy, 1.8, 1.4, 1); dot(22.4 + sx, 21 + sy, 0.6, 1.1, 0);
    // arm and sleeve
    part(C(48, 47, 53, 54, 7), [0.55, 1.1], { h: 1 });
    part(G([43, 56], [56, 43], [60.4, 49], [59.4, 59.4], [48, 59.4]), (x, y) => x + y < 103 ? 0.6 : x + y < 109 ? 0.3 : 0.12, { h: 1 });
    ln([[45.6, 56], [56.4, 45.4]], 2, 1);
    const skin = [0.55, 1.15];
    part(CH([[46, 37], [50, 24], [52, 13]], 3.3, 2.5), skin, { h: 1 });
    part(CH([[45, 48], [32, 48 + open * 0.5], [19, 42 + open]], 4.6, 2.9), skin, { h: 1 });
    part(CH([[42, 39], [30, 40], [17, 39 + open * 0.6]], 4.1, 2.7), skin);
    part(E(43, 40, 10, 11), skin);
    part(CH([[43, 33], [30, 31], [16, 36]], 4.7, 2.9), skin, { h: 1 });
    part(CH([[39, 34], [34, 23], [32, 11]], 4.1, 2.6), skin, { h: 1 });
    dot(31.8, 11.6, 1.1, 1.7, 1); dot(51.9, 13.6, 1.1, 1.7, 1);
    ln([[32.2, 23.4], [36, 22]], 1.4, 0); ln([[47.6, 23.6], [51.4, 24.8]], 1.4, 0); ln([[29.4, 28.6], [28.8, 33]], 1.4, 0);
    ln([[40, 43], [44, 46], [49, 45]], 1.3, 0);
    if (open < 2) spark(12, 39, 3);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return fox_shadow_hand_mono;
},
function(){
const wave_machine_mono = (() => {
  // 波動実験機 1bit 12fps 48コマ
  const K = 156 / 75, OX = 3, OY = 1;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    part([Q(5, 32, 3, 27), Q(60, 32, 3, 27)], (x) => x < 5.4 || (x > 30 && x < 60.4) ? 1 : 0.35);
    part(Q(4, 58, 60, 6, 1), (x, y) => y < 59.4 ? 0.9 : mod(y + sin(x * 0.3) * 0.8, 2.4) < 0.6 ? 0.15 : 0.5);
    const info = [];
    for (let i = 0; i < 9; i++) {
      const a = ph * 2 - i * 0.72;
      info.push({ x: 9 + i * 6, y: 31 + sin(a) * 18, i });
    }
    part(C(5, 33, 63, 33, 2.1), [0.3, 1.1]);
    // ball styles cycle: white, checker, black, striped
    const skins = [
      () => (x, y, s) => 0.45 + s * 0.8,
      () => (x, y, s) => 0.15 + s * 0.55,
      () => (x, y, s) => s * s * 0.3,
      p => (x, y, s) => mod(y - p.y + 0.6, 2.4) < 1.2 ? 0.05 : 1,
      () => (x, y, s) => 0.3 + s * 0.6,
      p => (x, y, s) => (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y) < 2.4 ? 1 : 0.05
    ];
    for (const p of info) {
      ln([[p.x + 2, 33], [p.x, p.y]], 4, 0);
      ln([[p.x + 2, 33], [p.x, p.y]], 1.4, 0.9);
      part(E(p.x, p.y, 3.8, 3.8), skins[p.i % 6](p), { h: 1 });
      dot(p.x - 1.3, p.y - 1.5, 0.9, 0.9, 1);
      part(E(p.x + 2, 33, 1.2, 1.2), 1, { o: 1 });
    }
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return wave_machine_mono;
},
function(){
const insect_specimen_box_mono = (() => {
  // 昆虫標本箱 1bit 12fps 48コマ
  const K = 156 / 69, OX = 0, OY = 0;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    part(Q(5, 9, 58, 51, 1), (x, y) => y < 11 || x < 7 ? 0.75 : y > 57 || x > 60 ? 0.1 : mod(y + sin(x * 0.2 + y * 0.1) * 1.6, 3.4) < 0.8 ? 0.05 : 0.4);
    part(Q(10, 14, 48, 41), (x, y) => y < 15.4 || x < 11.4 ? 0.55 : rnd(x * 2.3, y * 2.3) > 0.97 ? 0 : 1);
    // blue butterfly
    const f = sin(ph * 2);
    for (const d of [-1, 1]) {
      part(G([24, 27], [24 + d * 6, 18 - f], [24 + d * 13.6, 16.6 - f], [24 + d * 11, 25.6], [24 + d * 6, 29.6]), 0.3);
      part(G([24, 28], [24 + d * 9.6, 30], [24 + d * 9.4, 35 + f], [24 + d * 4, 37.6], [24, 32]), 0.15);
      part(E(24 + d * 8, 22, 3.4, 3), [0.45, 1.1], { o: 0 });
      part(E(24 + d * 5, 32.6, 2.2, 2.2), 0.8, { o: 0 });
      ln([[24, 27], [24 + d * 11, 18.6 - f]], 1.3, 0); ln([[24, 27], [24 + d * 9, 26]], 1.3, 0);
      dot(24 + d * 11.4, 19 - f, 0.7, 0.7, 1); dot(24 + d * 7.4, 34, 0.7, 0.7, 1);
    }
    part(C(24, 23, 24, 34, 1.6, 1.1), 0, { o: 0 });
    ln([[23, 22], [21.6, 19], [20, 17]], 1.6, 0); ln([[25, 22], [26.4, 19], [28, 17]], 1.6, 0);
    // beetle
    for (const d of [-1, 1]) {
      ln([[47, 23], [47 + d * 6, 21], [47 + d * 8, 17.6]], 2.4, 0);
      ln([[47, 27], [47 + d * 7.6, 26], [47 + d * 9.4, 28.6]], 2.4, 0);
      ln([[47, 30], [47 + d * 6.6, 32], [47 + d * 8, 36]], 2.4, 0);
    }
    part(E(47, 29.4, 6.2, 7.6), (x, y, s) => s * s * 0.65);
    part(E(47, 21, 4.2, 3.2), [0, 0.5]);
    ln([[47, 24.6], [47, 36]], 2, 0);
    ln([[44.4, 26], [43.8, 29.6]], 2.4, 1); ln([[50, 26], [50.4, 28]], 1.4, 1);
    ln([[45, 18], [43, 15.6]], 1.8, 0); ln([[49, 18], [51, 15.6]], 1.8, 0);
    // dragonfly
    for (const d of [-1, 1]) {
      for (const p of [[34 + d * 2, 43, 34 + d * 18, 39 - f, 2.8], [34 + d * 2, 46.4, 34 + d * 16, 49.4 + f, 2.6]]) {
        part(C(p[0], p[1], p[2], p[3], 1.4, p[4]), [0.45, 0.95], { o: 1 });
        ln([[p[0], p[1]], [p[2], p[3]]], 1.2, 0);
        for (const q of [0.45, 0.7]) {
          const x = p[0] + (p[2] - p[0]) * q, y = p[1] + (p[3] - p[1]) * q;
          ln([[x, y - 1.6], [x + d * 0.8, y + 1.6]], 1, 0);
        }
      }
    }
    part(C(34, 43, 34, 53.6, 1.7, 1.1), 0.25, { o: 1 });
    part(E(34, 42, 2.8, 2.8), [0, 0.5]);
    part([E(32, 40, 1.8, 1.8), E(36, 40, 1.8, 1.8)], 0.1, { o: 1 });
    for (let y = 46; y < 53; y += 2.2) ln([[33, y], [35, y]], 1.2, 1);
    // pins and labels
    for (const [x, y] of [[24, 26], [47, 25], [34, 44.6]]) { part(E(x, y, 1.3, 1.3), 1, { o: 1 }); }
    for (const x of [20, 43]) { part(Q(x, 39, 9, 3), 0.75, { o: 1 }); ln([[x + 1, 40], [x + 6, 40]], 1.2, 0); }
    part(Q(30, 56, 9, 4, 1), (x, y) => y < 57 ? 1 : x > 35 ? 0.4 : 0.7);
    // glass reflection sliding diagonally
    const u = t * 2 - 10;
    for (const [off, w] of [[0, 3.6], [7, 1.4]]) {
      // only the slanted strip is scanned
      const x0 = 20 + u + off, lo = y => x0 - (y - 15) * 0.6;
      const strip = { x0: Math.max(10.6, lo(54.6)), y0: 14.6, x1: Math.min(57.4, lo(14.6) + w), y1: 54.6, f: (x, y) => (x >= lo(y) && x <= lo(y) + w ? 1 : -1) };
      if (strip.x1 > strip.x0) part(strip, (x, y) => ((Math.floor(x * 2.26) + Math.floor(y * 2.26)) % 2 ? null : 1), { o: 0 });
    }
    if (t % 24 < 10) spark(t < 24 ? 15 : 52, t < 24 ? 19 : 46, t % 24 < 5 ? 6 : 3);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return insect_specimen_box_mono;
},
function(){
const ant_farm_mono = (() => {
  // アリの巣観察ケース 1bit 12fps 48コマ
  const K = 156 / 74, OX = 3, OY = 3;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    part(Q(5, 9, 58, 50, 1), (x, y) => y < 12 ? 1 : 0.85);
    part(Q(8, 12, 52, 44), (x, y) => {
      if (y < 19 + sin(x * 0.35) * 1.2) return 1;
      const r = rnd(x * 1.6, y * 1.6);
      if (y > 18 + sin(x * 0.35) * 1.2 && y < 20.2 + sin(x * 0.35) * 1.2) return 0.1;
      return r > 0.9 ? 0.05 : r > 0.82 ? 1 : y > 45 ? 0.3 : 0.5;
    });
    const main = [[20, 18], [22, 27], [33, 31], [34, 40], [24, 46], [19, 49]];
    const side = [[33, 31], [44, 27], [50, 34], [48, 46], [40, 50]];
    part([CH(main, 3.2), CH(side, 3.2), E(19, 49, 8, 4.5), E(40, 50, 8, 4), E(50, 34, 6, 4.5), E(15, 31, 5, 3.5), C(22, 29, 15, 31, 2.4)], 0.97, { o: 2 });
    for (const [x, y] of [[15, 33], [17.4, 51], [21, 51.6], [42, 51.6], [39, 51.6], [52.4, 36]]) part(E(x, y, 1.4, 1.1), 0.5, { o: 1 });
    function ant(path, u, carry) {
      const n = path.length - 1;
      const go = u < 0.5 ? u * 2 : 2 - u * 2;
      const k = Math.min(n - 1, Math.floor(go * n)), q = go * n - k;
      const a = path[k], b = path[k + 1];
      const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const L = Math.hypot(dx, dy) * (u < 0.5 ? 1 : -1);
      dx /= L; dy /= L;
      const step = t % 4 < 2 ? 1 : -1;
      const at = (m, s) => [x + dx * m - dy * s, y + dy * m + dx * s];
      for (const m of [-2, 0, 2]) {
        for (const s of [-1, 1]) ln([at(m * 0.4, 0), at(m + step * s * 0.5, s * 3)], 1.4, 0);
      }
      for (const [d, r] of [[-3.6, 2], [0, 1.2], [3, 1.6]]) { const c = at(d, 0); part(E(c[0], c[1], r, r), 0, { o: 0 }); }
      ln([at(3.6, 0.8), at(5.6, 2)], 1.2, 0); ln([at(3.6, -0.8), at(5.6, -2)], 1.2, 0);
      const h = at(-4, -0.6); dot(h[0], h[1], 0.6, 0.6, 1);
      if (carry) { const g = at(6, 0); part(E(g[0], g[1], 1.6, 1.6), 1, { o: 1 }); }
    }
    ant(main, t / 48, t < 24);
    ant(side, ((t + 16) % 48) / 48, ((t + 16) % 48) >= 24);
    ant([[12, 16], [28, 16], [44, 17], [55, 15]], ((t + 30) % 48) / 48, true);
    // lid and stand
    part(Q(4, 6, 60, 5, 1), (x, y) => y < 7.4 ? 1 : x > 58 ? 0.15 : 0.4);
    part(Q(3, 57, 62, 6, 1), (x, y) => y < 58.4 ? 0.85 : y > 61 ? 0.05 : 0.3);
    for (let x = 24; x < 46; x += 4) dot(x, 8.4, 0.9, 0.7, 0);
    ln([[10.4, 22], [10.4, 31]], 2.4, 1); ln([[12.8, 22], [12.8, 25]], 1.4, 1);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return ant_farm_mono;
},
function(){
const hand_generator_mono = (() => {
  // 手回し発電機 1bit 12fps 48コマ
  const K = 156 / 76, OX = 3, OY = 1;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const a = ph * 2;
    const on = 0.5 + 0.5 * sin(ph * 4);
    // wires
    for (const [p, v] of [[[[24, 50], [26, 59], [38, 62], [48, 58], [49, 40]], 0.35], [[[34, 50], [38, 56], [46, 54], [55, 40]], 1]]) {
      ln(p, 6.4, 0); ln(p, 2.6, v);
    }
    // clear case
    part(Q(17, 23, 27, 29, 2), (x, y) => y < 26 ? 1 : x > 40 || y > 48 ? 0.45 : 0.72);
    part(Q(20, 27, 21, 21, 1), 0.2, { o: 1 });
    function gear(cx, cy, r, n, rot, tone) {
      const teeth = [E(cx, cy, r, r)];
      for (let k = 0; k < n; k++) {
        const g = rot + k * PI * 2 / n;
        teeth.push(C(cx + cos(g) * (r - 1), cy + sin(g) * (r - 1), cx + cos(g) * (r + 1.6), cy + sin(g) * (r + 1.6), 1.3, 1.1));
      }
      part(teeth, tone);
      part(E(cx, cy, r * 0.38, r * 0.38), 0, { o: 0 });
      for (const d of [-1, 1]) dot(cx + d * cos(rot) * r * 0.66, cy + d * sin(rot) * r * 0.66, 0.9, 0.9, 0);
    }
    gear(28, 34, 6, 8, a, [0.65, 1.15]);
    gear(36, 42, 4, 6, -a * 1.5, [0.8, 1.2]);
    ln([[21, 28.4], [25, 28.4]], 2.4, 1); ln([[21, 28.4], [21, 31]], 2, 1);
    // crank
    const hx = 11 + cos(a) * 5, hy = 37 + sin(a) * 11;
    part(C(17, 37, 11, 37, 2.1), [0.3, 1]);
    part(C(11, 37, hx, hy, 2.6, 2.4), [0.45, 1.15]);
    part(E(11, 37, 2.6, 2.6), [0.2, 1]);
    part(E(hx, hy, 4, 4), [0, 0.6], { h: 1 });
    dot(hx - 1.3, hy - 1.4, 0.9, 0.9, 1);
    part([Q(19, 52, 6, 3), Q(36, 52, 6, 3)], 0.05);
    // bulb
    const on2 = on > 0.3;
    part(Q(46, 35, 12, 6, 1), (x, y) => y > 37 && y < 38 ? 0 : x < 50 ? 1 : x < 54 ? 0.65 : 0.3);
    part(Q(48, 32, 8, 3), 0.25);
    part([E(52, 23, 9.2, 10.2), Q(49, 30, 7, 3)], on2 ? 1 : (x, y, s) => 0.4 + s * 0.4);
    const wire = on2 ? 0 : 0.05;
    ln([[50, 32], [50, 25], [51, 22], [52, 25], [53, 22], [54, 25], [54, 32]], 1.6, wire);
    ln([[47, 20], [47.6, 18], [49.4, 16.4]], 2.4, 1);
    if (on2) {
      const len = on > 0.75 ? 4 : 2.6;
      for (const g of [-PI, -PI * 0.75, -PI * 0.5, -PI * 0.25, 0]) {
        const at = d => [52 + cos(g) * d, 23 + sin(g) * d];
        ln([at(12.4), at(12 + len)], 4.2, 0);
        ln([at(12.8), at(11.6 + len)], 1.4, 1);
      }
    }
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return hand_generator_mono;
},
function(){
const scottish_kilt_mono = (() => {
  // キルト 1bit 12fps 48コマ
  const K = 156 / 74, OX = 5, OY = 3;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const s = sin(ph * 2);
    // pleated tartan
    const half = y => 17 + (y - 14) / 44 * 11;
    const swy = y => { const q = (y - 14) / 44; return s * q * q * 3; };
    const foldAt = (x, y) => {
      const q = (y - 14) / 44, v = (x - 32 - swy(y)) / half(y);
      const u = (v + 1) * 4 + q * q * s * 0.35;
      return u - Math.floor(u);
    };
    const L = [], Rr = [];
    for (let y = 14; y <= 56; y += 14) { L.push([32 - half(y) + swy(y) - 0.5, y - 0.5]); Rr.unshift([32 + half(y) + swy(y) + 0.5, y - 0.5]); }
    const hem = [];
    for (let k = 0; k <= 32; k++) {
      const x = 32 - half(56) + swy(56) + k / 32 * half(56) * 2;
      hem.push([x, 55 + foldAt(x, 56) * 3.4]);
    }
    part(G(...L, ...hem, ...Rr), (x, y) => {
      const v = (x - 32 - swy(y)) / half(y), fold = foldAt(x, y);
      const gx = mod(v * 17 + 36, 11), gy = mod(y, 11);
      const vg = gx < 4, hg = gy < 4;
      let tone = vg && hg ? 0.15 : vg || hg ? 0.4 : 0.72;
      if (Math.abs(gx - 7.5) < 0.55 || Math.abs(gy - 7.5) < 0.55) tone = 1;
      if (Math.abs(gx - 2) < 0.5 || Math.abs(gy - 2) < 0.5) tone = 0;
      if (fold < 0.09) return 0;
      if (fold < 0.24) return tone * 0.4;
      return fold > 0.7 ? Math.min(1, tone * 1.25) : tone;
    });
    // belt and buckle
    part(Q(14, 9, 37, 7, 1), (x, y) => y < 10.4 ? 0.7 : y > 14 ? 0.05 : 0.2);
    part(Q(27, 8, 11, 9, 1), (x, y) => y < 10 || x < 29 ? 1 : 0.7);
    part(Q(30, 11, 5, 3), 0, { o: 0 });
    ln([[32, 12], [36, 12]], 2, 1);
    for (const x of [18, 22, 42, 46]) dot(x, 12, 0.9, 0.9, 1);
    // sporran chains
    for (const d of [-1, 1]) {
      const p = [[32 + d * 16, 16], [32 + d * 7, 29]];
      ln(p, 4, 0); ln(p, 1.6, 1);
      for (let k = 1; k < 5; k++) dot(32 + d * (16 - k * 1.8), 16 + k * 2.6, 0.8, 0.8, 0);
    }
    const sway = s, bounce = t % 12 < 6 ? 0 : 1;
    part([E(32 + sway, 37, 10, 10), Q(23 + sway, 29, 19, 8)], (x, y, v) => rnd(x * 2 - sway * 2, y * 2) > 0.8 ? 0.55 : v * 0.35, { h: 1 });
    part(G([22 + sway, 27], [43 + sway, 27], [42 + sway, 33], [32 + sway, 37.4], [23 + sway, 33]), (x, y) => y < 29 ? 1 : x < 30 + sway ? 0.6 : 0.35);
    part(E(32 + sway, 33, 2.2, 2.2), [0.7, 1.2], { o: 1 });
    for (const d of [-6, 0, 6]) {
      const tx = 32 + sway + d + sin(ph * 4 + d), ty = 43 + bounce + (d === 0 ? 1 : 0);
      ln([[32 + sway + d, 37], [tx, ty]], 2, 0.9);
      part(G([tx - 1, ty + 1], [tx + 1.4, ty + 1], [tx + 3, ty + 8.6], [tx - 2.6, ty + 8.6]), (x) => x < tx ? 1 : 0.8, { h: 1 });
      part(Q(tx - 1, ty - 1, 3, 3, 1), 0.5, { o: 1 });
      ln([[tx - 0.5, ty + 3.4], [tx - 1, ty + 8]], 1, 0); ln([[tx + 0.8, ty + 3.4], [tx + 1.4, ty + 8]], 1, 0);
    }
    // kilt pin
    const p = R(s * 1.5);
    part([C(47 + p, 34, 50 + p, 52, 1.5, 1.1)], [0.6, 1.2], { h: 1 });
    part(E(47 + p, 32, 3.2, 3.2), [0.3, 1.2], { h: 1 });
    dot(47 + p, 32, 1.2, 1.2, 0);
    if (t % 24 < 10) spark(49 + p, 40, t % 24 < 5 ? 3 : 5);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return scottish_kilt_mono;
}
]);
