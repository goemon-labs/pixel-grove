window.pixelBatch("4331-mono",[
function(){
const leaning_tower_mono = (() => {
  // 傾いた石の斜塔 1bit 12fps 48コマ
  const K = 156 / 71, OX = 2, OY = 1;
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
    const lean = y => (58 - y) * 0.2;
    const cx = 26;
    const band = (y0, y1, hw) => G([cx + lean(y0) - hw, y0 - 0.5], [cx + lean(y0) + hw, y0 - 0.5], [cx + lean(y1) + hw, y1 + 0.5], [cx + lean(y1) - hw, y1 + 0.5]);
    const marble = (x, y) => {
      const v = (x - cx - lean(y)) / 13;
      return v < -0.5 ? 1 : v < 0.25 ? 0.92 : v < 0.65 ? 0.65 : 0.4;
    };
    part(E(30, 59, 24, 4.2), (x, y) => mod(x * 1.7 + y * 3, 5) < 1.2 ? 0.1 : 0.45);
    // arches: rounded-top opening around each column bay
    const arches = (y0, y1, hw, step) => (x, y) => {
      const u = x - cx - lean(y);
      const k = mod(u + step / 2, step) - step / 2;
      const r = step * 0.3;
      if (Math.abs(u) < hw - 1.4 && Math.abs(k) < r && y < y1 && (y > y0 + r || k * k + (y - y0 - r) * (y - y0 - r) < r * r)) return Math.abs(u) > hw * 0.55 && u > 0 ? 0.25 : 0.04;
      return marble(x, y);
    };
    part(band(49, 57, 13), arches(50.5, 58, 13, 6));
    for (let f = 0; f < 3; f++) {
      const top = 41 - f * 8;
      part(band(top + 1, top + 7, 12), arches(top + 2, top + 6.6, 12, 5));
      part(band(top, top + 1, 14), marble);
    }
    part(band(12, 24, 9), (x, y) => y > 15 && y < 23 && Math.abs(x - cx - lean(y)) < 6 && (y > 18 || Math.pow(x - cx - lean(18), 2) + Math.pow((y - 18) * 1.7, 2) < 36) ? 0.05 : marble(x, y));
    part(band(11, 12, 11), marble);
    part(band(7, 10, 7), (x) => x < cx + lean(9) ? 0.55 : 0.2);
    part(band(5, 6, 4), (x) => x < cx + lean(5) ? 0.5 : 0.15);
    // swinging bell
    const sw = 3 * sin(ph * 2), bx = cx + lean(19);
    ln([[bx, 14.6], [bx + sw / 2, 17]], 2, 1);
    part(G([bx - 1 + sw / 2, 16.5], [bx + 1.6 + sw / 2, 16.5], [bx + 2.6 + sw * 0.8, 19], [bx + 4.6 + sw, 22.5], [bx - 4 + sw, 22.5], [bx - 2 + sw * 0.8, 19]), [0.55, 1.2], { h: 1 });
    dot(bx + sw * 1.4, 23.6, 1.2, 1.2, 1);
    // birds circling
    for (let k = 0; k < 3; k++) {
      const a = ph + k * PI * 2 / 3;
      const x = 32 + cos(a) * 26, y = 22 + sin(a) * 9 + k * 4;
      const up = (t + k * 3) % 8 < 4 ? -2.2 : 1.2;
      ln([[x - 3.6, y + up], [x - 1.6, y + up * 0.2 - 0.4], [x, y + 0.6], [x + 1.6, y + up * 0.2 - 0.4], [x + 3.6, y + up]], 2.6, 0);
      dot(x, y + 0.6, 1.3, 1.1, 0);
    }
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return leaning_tower_mono;
},
function(){
const ox_cart_gissha_mono = (() => {
  // 牛車 1bit 12fps 48コマ
  const K = 156 / 71, OX = 1, OY = -1;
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
    const rot = ph / 4;
    const jolt = t % 12 < 6 ? 0 : 1;
    function wheel(cx, cy, r, far) {
      const ring = { x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r, f: (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        return d <= r + 0.3 && d > r - 2.8 ? lim(0.6 - (x - cx + y - cy) / (r * 3)) : -1;
      } };
      part(ring, far ? 0.12 : (x, y, s) => Math.hypot(x - cx, y - cy) > r - 0.9 ? 0 : s);
      for (let k = 0; k < 8; k++) {
        const a = rot + k * PI / 4;
        part(C(cx, cy, cx + cos(a) * (r - 2), cy + sin(a) * (r - 2), far ? 0.8 : 1.1), far ? 0.1 : 0.9, { o: 1 });
      }
      part(E(cx, cy, 3.4, 3.4), far ? [0, 0.4] : [0.3, 1.2]);
      dot(cx, cy, 0.9, 0.9, 0);
    }
    wheel(52, 47, 11, true);
    // carriage box
    const J = jolt;
    part(Q(30, 22 + J, 27, 23), (x, y) => y > 39 + J ? (mod(x, 4) < 2 ? 0.1 : 0.35) : mod(x, 3) < 0.6 ? 0.25 : 0.55);
    part(Q(33, 26 + J, 14, 13), (x, y) => mod(y, 2) < 0.9 ? 0.95 : 0.25);
    part(Q(33, 26 + J, 14, 3), 0.1);
    ln([[39.5, 29 + J], [39.5, 38 + J]], 2, 0);
    part(Q(48, 26 + J, 7, 13), 0.12);
    part(E(51, 31.5 + J, 2.6, 2.6), 1, { o: 1 }); dot(51, 31.5 + J, 0.8, 0.8, 0);
    part(Q(30, 44 + J, 28, 2), 1, { o: 1 });
    // karahafu roof
    const up = [], dn = [];
    const roofTop = x => { const v = (x - 43.5) / 17.5; return 22 - 11 * Math.max(0, cos(v * PI * 0.62)) - (Math.abs(v) > 0.86 ? (Math.abs(v) - 0.86) * 16 : 0) + J; };
    for (let k = 0; k <= 20; k++) { const x = 25.6 + k * 1.79; up.push([x, roofTop(x)]); dn.unshift([x, roofTop(x) + 7.6]); }
    part(G(...up, ...dn), (x, y) => {
      const d = y - roofTop(x);
      if (d > 5.4) return d > 6.2 ? 0.9 : 0;
      return mod(x, 3.4) < 0.9 ? 0.75 : d < 1.6 ? 0.55 : 0.1;
    });
    part(E(43.5, 11 + J, 3.5, 2.5), [0.4, 1.2]);
    part(C(18, 40, 33, 46 + J, 1.4), [0.4, 1], { o: 1 });
    wheel(43, 49, 13, false);
    // ox
    const sw = sin(ph * 2) * 3;
    part([CH([[29, 38], [33, 42], [32 + sw, 50]], 1.4, 1.1), E(32 + sw, 52, 2, 3)], [0, 0.35], { h: 1 });
    part([C(14, 46, 13, 58, 2.4, 2), C(26, 46, 27, 58, 2.4, 2)], 0.05);
    part(E(20, 42, 12, 9), (x, y, s) => s * s * 0.5, { h: 1 });
    for (const [x, lift] of [[11, t % 24 < 12], [23, t % 24 >= 12]]) {
      part(C(x, 46, x, lift ? 57 : 59, 2.8, 2.3), [0, 0.35], { h: 1 });
      part(Q(x - 2, lift ? 58 : 60, 5, 3), 0, { h: 1 });
    }
    part(Q(17, 33, 4, 17, 1), (x, y) => mod(y, 4) < 2 ? 1 : 0.25);
    const nod = t % 24 < 12 ? 0 : 1;
    part(CH([[11, 31 + nod], [6, 28 + nod], [7, 23.5 + nod]], 1.7, 0.9), 1, { o: 1 });
    part(CH([[16, 31 + nod], [20, 28 + nod], [19, 23.5 + nod]], 1.7, 0.9), 1, { o: 1 });
    part(E(18.5, 34 + nod, 3.5, 2, -0.3), 0.15, { h: 1 });
    part(E(13, 37 + nod, 7, 7.5), (x, y, s) => s * s * 0.45, { h: 1 });
    part(E(10.5, 43 + nod, 5.5, 3.8), [0.45, 1]);
    dot(8, 43 + nod, 0.8, 1, 0); dot(12.4, 43 + nod, 0.8, 1, 0);
    for (const ex of [9.6, 16.4]) { dot(ex, 36 + nod, 1.4, 1.7, 1); dot(ex + 0.3, 36.5 + nod, 0.8, 0.9, 0); }
    ln([[11, 46.6 + nod], [16, 47.4]], 2, 1);
    part(E(13, 49 + nod, 2.1, 2.1), [0.6, 1.2]);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return ox_cart_gissha_mono;
},
function(){
const autogyro_mono = (() => {
  // ジャイロコプター 1bit 12fps 48コマ
  const K = 156 / 73, OX = 3, OY = 1;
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
    const bob = R(2 * sin(ph));
    const y = v => v + bob;
    part(C(36, y(40), 56, y(37), 2.2, 1.6), [0.3, 1]);
    part(G([50, y(42)], [57, y(27)], [64, y(26)], [61, y(38)], [58, y(43)]), (x, yy) => yy - y(0) < 31 ? 1 : x < 58 ? 0.4 : 0.15);
    part(C(34, y(36), 31, y(16), 1.4), [0.3, 1]);
    part(C(43, y(38), 32, y(22), 1), 0.6, { o: 1 });
    ln([[19, y(47)], [14, y(55)]], 3, 0); ln([[30, y(47)], [35, y(55)]], 3, 0);
    ln([[20.4, y(47)], [15.4, y(55)]], 1.2, 0.8);
    for (const wx of [14, 36]) {
      part(E(wx, y(56), 4.4, 4.4), [0, 0.3]);
      part(E(wx, y(56), 1.8, 1.8), 1, { o: 0 });
      dot(wx, y(56), 0.6, 0.6, 0);
    }
    // pilot
    part(C(27, y(36), 26, y(30), 4.5, 3.5), [0.05, 0.65]);
    part(E(24, y(25), 5.5, 5.5), [0.45, 1.15]);
    part(Q(19, y(24), 5, 5, 1), 0.95, { o: 1 });
    ln([[18.6, y(24)], [27, y(23)]], 2.4, 0);
    dot(20, y(25.6), 0.8, 0.9, 0);
    part(C(28, y(31), 36, y(31), 2, 1.5), 1);
    // fuselage
    part(G([6, y(42)], [10, y(36)], [18, y(34)], [30, y(36)], [42, y(35)], [44, y(43)], [36, y(49)], [18, y(50)], [9, y(47)]), (x, yy) => {
      const v = yy - y(0);
      return v < 38 ? 0.75 : v < 43.4 ? 0.35 : v < 46 ? 1 : v < 48 ? 0.2 : 0.08;
    });
    part(G([13, y(36)], [18, y(30)], [20.4, y(35.6)]), 0.9);
    ln([[9.4, y(40)], [15, y(37.4)]], 2, 1);
    dot(33, y(41), 2.6, 2.6, 1); dot(33, y(41), 1.2, 1.2, 0);
    // pusher propeller
    const s = Math.abs(sin(t * PI / 3));
    part(E(47, y(38), 2.6, 9 + 6 * s), (x, yy) => mod(yy, 3) < 1.2 ? 0.25 : 0.95);
    part([Q(45, y(R(29 - 6 * s)), 5, 3, 1), Q(45, y(R(45 + 6 * s)), 5, 3, 1)], 0);
    part(E(46, y(38), 3, 3), [0.3, 1.2]);
    for (let k = 0; k < 3; k++) ln([[51, y(31 + k * 6 + (t % 3))], [53, y(31 + k * 6 + (t % 3))]], 2, 0);
    // rotor
    const a = t * PI / 8;
    const len = 27 * (0.45 + 0.55 * Math.abs(cos(a)));
    const tilt = sin(a) * 2.5;
    part([C(31, y(13), 31 - len, y(13 - tilt), 1.8, 1.5), C(31, y(13), 31 + len, y(13 + tilt), 1.8, 1.5)], [0.6, 1.2]);
    part(Q(31 - len, y(13 - tilt) - 1, 4, 3), 0.1);
    part(Q(31 + len - 3, y(13 + tilt) - 1, 4, 3), 0.1);
    part(E(31, y(13), 3, 2.6), [0.1, 0.8]);
    for (let x = 12; x < 52; x += 8) ln([[x + (t % 8), y(8.6)], [x + 2 + (t % 8), y(8.6)]], 1, 0);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return autogyro_mono;
},
function(){
const fish_creel_mono = (() => {
  // 魚籠 1bit 12fps 48コマ
  const K = 156 / 74, OX = 5, OY = 5;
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
    const flip = sin(t * PI / 4);
    part(CH([[15, 43], [7, 40], [8, 31], [15, 29], [22, 30]], 1.7), [0.05, 0.6]);
    // leaping silver fish
    const j = R(2 * sin(ph * 2));
    const tx = 50 + flip * 2, ty = 14 + flip * 5;
    part(G([39, 14.6 + j], [tx, ty - 9 + j], [tx - 3, ty + j], [tx + 5, ty + 5 + j], [39, 20.4 + j]), (x, y) => y < ty + j ? 0.75 : 0.45);
    ln([[40, 16.5 + j], [tx - 1, ty - 5 + j]], 1.3, 0); ln([[40, 18.5 + j], [tx + 2, ty + 3 + j]], 1.3, 0);
    part([G([28, 11 + j], [35, 4 + j], [37.4, 13 + j]), G([29, 19 + j], [35, 26 + j], [36.6, 19 + j])], 0.5);
    part(CH([[21, 17 + j], [27, 14 + j], [33, 15 + j], [41, 18 + j]], 6, 2.6), (x, y, s) => y < 13.6 + j + (x - 30) * 0.2 ? 0.3 : 0.55 + s * 0.6);
    ln([[27, 14 + j], [33, 14.6 + j], [40, 17.4 + j]], 1.3, 0);
    ln([[27, 12 + j], [28.6, 15.5 + j], [27.6, 19.4 + j]], 2, 0);
    dot(22.4, 15 + j, 2.2, 2.2, 0); dot(22.4, 15 + j, 1.5, 1.5, 1); dot(22.2, 15.2 + j, 0.8, 0.8, 0);
    ln([[15.6, 18.6 + j], [19.4, 18.8 + j]], 2, 0);
    // bamboo basket body
    const half = y => y < 33 ? 12 - (y - 28) * 0.5 : y < 36 ? 9.5 : y < 50 ? 9.5 + 10.5 * sin((y - 36) / 14 * PI / 2) : 20 - (y - 50) * (y - 50) * 0.09;
    const L = [], Rr = [];
    for (let y = 29; y <= 61; y += 2) { L.push([33 - half(y), y]); Rr.unshift([33 + half(y), y]); }
    part(G(...L, ...Rr), (x, y) => {
      const v = (x - 33) / half(y);
      const u = Math.floor((Math.asin(Math.max(-1, Math.min(1, v))) + 2) * 5.2);
      const row = Math.floor(y / 3);
      const over = (u + row) % 2;
      const base = v < -0.55 ? 0.7 : v < -0.15 ? 0.95 : v < 0.4 ? 0.65 : 0.35;
      if (mod(y, 3) < 0.55) return 0.05;
      return over ? base : base * 0.4;
    });
    part(C(21, 29, 45, 29, 2.2), [0.45, 1.1]);
    for (let x = 22; x < 45; x += 4) ln([[x, 27.6], [x + 1.6, 30.4]], 2, 0);
    part(C(19, 60, 47, 60, 2.2), [0.2, 0.8]);
    for (let x = 22; x < 46; x += 4) ln([[x, 58.8], [x + 1.6, 61.2]], 2, 0);
    part(C(23, 36, 43, 36, 1.6), [0.4, 1], { o: 1 });
    // cord in front
    part(CH([[15, 43], [25, 46], [40, 46], [52, 42]], 2.2), [0, 0.5], { h: 1 });
    const s = sin(ph);
    part([CH([[46, 47], [50 + s, 53], [53 + s, 57]], 1.7, 1.3), C(46, 47, 45, 55, 1.6, 1.3)], [0, 0.5], { h: 1 });
    part(E(46, 45.4, 3.2, 3.2), [0, 0.6], { h: 1 });
    // splashing drops
    for (const [x0, y0, vx, off] of [[17, 24, -9, 0], [45, 27, 12, 8], [20, 27, -10, 16], [46, 26, 8, 4]]) {
      const u = ((t + off) % 24) / 24;
      const x = x0 + vx * u, y = y0 - 14 * u + 20 * u * u, r = u < 0.5 ? 1.6 : 1.1;
      part([E(x, y, r, r), G([x - r * 0.8, y - r * 0.4], [x, y - r * 2.4], [x + r * 0.8, y - r * 0.4])], 1, { o: 1 });
    }
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return fish_creel_mono;
},
function(){
const paste_brush_pail_mono = (() => {
  // 刷毛とのり桶 1bit 12fps 48コマ
  const K = 156 / 75, OX = 6, OY = 6;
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
    const lift = R(5 - 5 * cos(ph));
    part(E(28, 37, 22.4, 7.4), [0.4, 1]);
    part(E(28, 37.4, 19, 5), 0.95);
    part(E(26 + sin(ph) * 2, 38, 9, 2.2), 0.75, { o: 0 });
    ln([[20, 35.6], [30, 34.6]], 2, 1);
    // staved bucket with two hoops
    const rim = x => 37 + 7.2 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 28) / 22.4, 2)));
    const bot = x => 55 + 7 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 28) / 22.4, 2) * 1.25));
    const up = [], dn = [];
    for (let k = 0; k <= 16; k++) { const x = 5.6 + k * 2.8; up.push([x, rim(x)]); dn.unshift([x, bot(x)]); }
    part(G(...up, ...dn), (x, y) => {
      const v = (x - 28) / 22.4, h = y - rim(x);
      const tone = v < -0.7 ? 0.55 : v < -0.3 ? 0.85 : v < 0.3 ? 0.6 : v < 0.7 ? 0.38 : 0.18;
      if ((h > 2.6 && h < 6.2) || (h > 12.6 && h < 16.2)) {
        if (h < 3.4 || (h > 5.4 && h < 7) || (h > 12 && h < 13.4) || h > 15.4) return 0;
        return v < -0.3 ? 1 : v < 0.4 ? 0.7 : 0.3;
      }
      if (mod(Math.asin(Math.max(-1, Math.min(1, v))) * 8.5, 1) < 0.13) return 0;
      if (mod(y * 1.4 + rnd(Math.floor(x / 4), 2) * 9, 7) < 0.7 && rnd(x * 1.5, y) > 0.4) return 0.1;
      return tone;
    });
    // flat brush
    const by = 34 - lift;
    part(C(44, by - 14, 53, by - 21, 2.8, 3.2), [0.25, 1.05]);
    dot(51.6, by - 20, 1.2, 1.2, 0);
    part(G([25, by - 11], [42, by - 19], [48, by - 8], [31, by]), (x, y) => x - (y - by) * 2 > 66 ? 0.35 : mod(x * 0.4 + y, 3.4) < 0.6 ? 0.35 : 0.7);
    part(G([29, by - 6], [47, by - 14], [49, by - 9], [31, by - 1]), (x) => mod(x, 6) < 3 ? 0.2 : 0);
    part(G([30, by - 1], [49, by - 10], [53, by - 1], [51, by], [50, by + 3], [47, by + 2], [46, by + 6], [43, by + 5], [42, by + 9], [39, by + 8], [37, by + 11], [32, by + 8]), (x, y) => {
      const s = mod(x * 2 - (y - by), 5);
      return s < 0.8 ? 0.15 : s > 3.8 ? 0.7 : 1;
    });
    // paste drip
    if (by + 10 > 36) {
      part(E(34, 38, 11.4, 3.8), [0.85, 1.15]);
      ln([[27, 38], [31, 39.4], [37, 39.2]], 1.3, 0);
    } else {
      const end = Math.min(37, by + 14 + R(sin(ph * 2) * 2));
      part([E(33, by + 7, 3.5, 2.5), E(39, by + 6, 2.8, 2), C(34, by + 8, 34, end, 1.7, 1.2), E(34, end, 2.2, 2.6)], [0.9, 1.2]);
      dot(33.2, end - 0.6, 0.6, 0.8, 1);
    }
    if (lift > 5) {
      const u = (t % 16) / 16;
      part(E(43, by + 6.6 + u * u * 16, 1.4, 1.9), 1, { o: 1 });
    }
    spark(14, 30, t % 24 < 12 ? 3 : 6);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return paste_brush_pail_mono;
},
function(){
const flint_steel_mono = (() => {
  // 火打ち石 1bit 12fps 48コマ
  const K = 156 / 71, OX = 5, OY = -6;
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
    const gap = [9, 10, 11, 11, 10, 9, 6, 3, 0, 0, 1, 3, 4, 5, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9][c];
    const hot = c >= 9 && c < 22;
    // tinder
    part(E(32, 55, 19, 6), [0.35, 0.9]);
    for (let k = 0; k < 26; k++) {
      const a = k * 2.4, x = 32 + cos(a) * (6 + (k % 5) * 2), y = 54 + sin(a) * (2 + k % 3);
      const p = [[x, y], [x + cos(a * 1.7) * 9, y + sin(a * 1.7) * 4]];
      ln(p, 3.4, 0); ln(p, 1.3, [1, 0.8, 1, 0.55, 0.9][k % 5]);
    }
    const size = hot ? [2, 3, 5, 7, 9, 10, 11, 11, 10, 8, 6, 4, 2][c - 9] : 0;
    if (size) {
      const w = sin(t * PI / 2) * 1.5;
      part([G([32 - size * 0.7, 53], [32 - size * 0.4, 52 - size * 0.6], [32 + w, 52 - size * 1.4], [32 + size * 0.35, 52 - size * 0.7], [32 + size * 0.7, 53], [32, 57]), E(32, 53.4, size * 0.7, size * 0.4)], (x, y) => 0.35 + (y - 52 + size) / size * 0.35, { h: 1 });
      part(E(32, 53, size * 0.4, size * 0.55), 1, { o: 0 });
    } else {
      dot(32.5, 53, c < 9 && c > 6 ? 2 : 1.4, 1.4, 0);
      if (c < 9 && c > 6) dot(32.5, 53, 0.9, 0.7, 1);
    }
    // flint stone
    const gl = gap / 2;
    const p = [[6, 30], [11, 18], [21, 15], [30, 23], [28, 34], [18, 40], [9, 38]].map(q => [q[0] - gl + 1, q[1]]);
    const mid = [19 - gl, 25];
    part(G(...p), 0.2);
    const grain = v => (x, y) => rnd(x * 2.2 + gl * 2.2, y * 2.2) > 0.86 ? v * 0.4 : v;
    part(G(p[0], p[1], p[2], mid), grain(0.55), { o: 1 });
    part(G(p[1], p[2], [20 - gl, 20]), grain(0.85), { o: 1 });
    part(G(p[2], p[3], mid), grain(0.4), { o: 1 });
    part(G(mid, p[3], p[4], p[5]), grain(0.22), { o: 1 });
    part(G(p[4], p[5], p[6], mid), grain(0.08), { o: 1 });
    ln([[13 - gl, 19], [19 - gl, 16.6]], 2, 1); ln([[20 - gl, 27], [23 - gl, 33]], 1.4, 0.9);
    // half-moon steel striker
    const ox = gap / 2 - 1;
    const arc = [];
    for (let k = 0; k <= 16; k++) { const v = -1 + k / 8; arc.push([33 + ox + 21 * Math.sqrt(Math.max(0, 1 - v * v)), 27 + v * 15.4]); }
    part(G([33 + ox - 0.5, 11.6], ...arc, [33 + ox - 0.5, 42.4]), (x, y) => {
      const u = x - 33 - ox, v = (y - 27) / 15.4;
      if (u < 2) return 1;
      if (u < 3.4) return 0;
      const q = u / 21 + v * 0.45;
      return q < 0.15 ? 0.85 : q < 0.5 ? 0.6 : 0.3;
    });
    part(E(46 + ox, 27, 3.6, 5.2), 0.05);
    ln([[39 + ox, 17], [46 + ox, 19.4]], 2, 1);
    // sparks
    if (c >= 8 && c < 17) {
      const u = c - 8;
      for (let k = 0; k < 11; k++) {
        const a = k * 0.62 - 1.9 + (k % 2) * 0.3, sp = 2 + (k % 3);
        const x = 31 + cos(a) * sp * u * 0.9, y = 28 + sin(a) * sp * u * 0.7 + u * u * 0.3;
        ln([[x, y], [x - cos(a) * 2.2, y - sin(a) * 2.2]], 4, 0);
        ln([[x, y], [x - cos(a) * 1.8, y - sin(a) * 1.8]], 1.6, 1);
      }
      if (u < 3) spark(31, 28, (6 - u) * 2);
      if (u > 1 && u < 7) spark(31, 34 + u * 3, 3);
    }
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return flint_steel_mono;
},
function(){
const sensitive_plant_mono = (() => {
  // オジギソウ 1bit 12fps 48コマ
  const K = 156 / 76, OX = 4, OY = 6;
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
    const front = t < 24 ? t / 2 : (48 - t) / 2;
    part(E(34, 59, 20, 4.2), (x, y, s) => rnd(x * 2, y * 2) > 0.75 ? 0.75 : s * 0.4);
    part(CH([[34, 59], [33, 47], [34, 34], [32, 18]], 1.9, 1.3), [0.2, 0.8]);
    function frond(x0, y0, x1, y1, delay) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      ln([[x0, y0], [x1, y1]], 4, 0);
      for (let k = 0; k < 6; k++) {
        const q = 1 - k * 0.16;
        const bx = x0 + dx * q, by = y0 + dy * q;
        const fold = lim((front - k - delay) / 3);
        const spread = 1.5 - fold * 1.2;
        const len = 7 - (k === 0 ? 2 : 0) - (k > 4 ? 1 : 0);
        for (const side of [-1, 1]) {
          const ex = bx + (ux * cos(spread) - side * uy * sin(spread)) * len;
          const ey = by + (uy * cos(spread) + side * ux * sin(spread)) * len;
          part(C(bx + (ex - bx) * 0.2, by + (ey - by) * 0.2, ex, ey, 1.8, 1.4), side < 0 ? 0.95 : 0.6, { o: 1 });
        }
      }
      ln([[x0, y0], [x0 + dx * 0.9, y0 + dy * 0.9]], 1.3, 0);
    }
    frond(33, 50, 8, 46, 0);
    frond(34, 49, 59, 47, 1);
    frond(33, 37, 10, 23, 1);
    frond(34, 36, 58, 25, 2);
    frond(32, 24, 26, 6, 2);
    function flower(x, y, r) {
      for (let k = 0; k < 18; k++) {
        const a = k * PI / 9 + 0.04 * sin(ph * 2 + k);
        const rr = r + (k % 2 ? 2.6 : 1);
        const e = [x + cos(a) * rr, y + sin(a) * rr];
        ln([[x, y], e], 3.2, 0);
        ln([[x, y], e], 1.2, 1);
        if (k % 2) part(E(e[0], e[1], 0.9, 0.9), 1, { o: 1 });
      }
      part(E(x, y, r - 0.6, r - 0.6), (xx, yy, s) => mod(xx * 1.3 + yy, 2.6) < 0.8 ? 0.95 : 0.15 + s * 0.6);
      dot(x - 1, y - 1.6, 0.7, 0.7, 1);
    }
    const s = sin(ph);
    ln([[34, 34], [43, 17]], 3, 0);
    flower(45 + s, 13, 5);
    ln([[33, 50], [23, 37]], 3, 0);
    flower(22 - s, 36, 4);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return sensitive_plant_mono;
},
function(){
const balloon_vine_mono = (() => {
  // フウセンカズラ 1bit 12fps 48コマ
  const K = 156 / 74, OX = 3, OY = 4;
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
    part(CH([[4, 12], [13, 8], [23, 12], [34, 8], [45, 12], [55, 8], [63, 12]], 1.7), [0.2, 0.85]);
    for (const [x, y, d] of [[13, 8, -1], [45, 12, 1]]) {
      const pts = [[x, y]];
      for (let k = 0; k <= 10; k++) {
        const a = k * 0.75, r = 4.5 - k * 0.38;
        pts.push([x + d * (4 + cos(a) * r), y + 6 + sin(a) * r]);
      }
      ln(pts, 1.8, 0);
    }
    function leaf(x, y, d) {
      part(G([x, y], [x + d * 3, y - 4], [x + d * 5, y - 1], [x + d * 11, y - 1], [x + d * 7, y + 2], [x + d * 8, y + 6], [x + d * 3, y + 4]), (xx, yy) => yy < y + 0.6 ? 0.7 : 0.35);
      ln([[x, y], [x + d * 8.6, y]], 1.4, 0); ln([[x, y], [x + d * 6, y + 4]], 1.4, 0);
    }
    leaf(22, 11, 1); leaf(55, 9, -1); leaf(8, 10, 1);
    function swing(x0, y0, len, off) {
      const a = 0.16 * sin(ph * 2 + off);
      const x = x0 + sin(a) * len, y = y0 + cos(a) * len;
      ln([[x0, y0], [x, y]], 2, 0);
      return [x, y];
    }
    function balloon(x, y, r) {
      part([E(x, y + r, r, r * 1.08), G([x - 1.6, y + 1.6], [x, y - 0.6], [x + 1.6, y + 1.6])], (xx, yy, s) => 0.3 + s * 0.85);
      const cy = y + r, h = r * 1.02;
      for (const d of [-0.55, 0, 0.55]) {
        const p = [];
        for (let k = 0; k <= 8; k++) { const a = -PI / 2 + k * PI / 8; p.push([x + cos(a) * r * d, cy + sin(a) * h]); }
        ln(p, 1.2, d > 0 ? 0 : 0.1);
      }
      dot(x - r * 0.55, y + r * 0.55, 1.4, 1.8, 1);
      ln([[x, y + r * 2 + 0.3], [x, y + r * 2 + 2]], 2.4, 0);
    }
    let p = swing(14, 9, 14, 0); balloon(p[0], p[1], 8);
    p = swing(54, 9, 10, 2); balloon(p[0], p[1], 8);
    p = swing(27, 11, 29, 4); balloon(p[0], p[1], 7.5);
    p = swing(43, 11, 24, 1);
    const open = lim(t < 24 ? (t - 8) / 6 : (40 - t) / 6);
    if (open < 0.1) balloon(p[0], p[1], 9);
    else {
      const x = p[0], y = p[1], s = open * 5;
      part(G([x - 1, y], [x - 7 - s, y + 5], [x - 8 - s, y + 12], [x - 2 - s, y + 17], [x - 4, y + 9]), (xx, yy) => yy < y + 8 ? 0.95 : 0.65);
      part(G([x + 1, y], [x + 7 + s, y + 5], [x + 8 + s, y + 12], [x + 2 + s, y + 17], [x + 4, y + 9]), (xx, yy) => yy < y + 8 ? 0.7 : 0.4);
      const sy = y + 11 + open * 2;
      ln([[x, y], [x, sy - 5]], 2, 0);
      part(E(x, sy, 5.8, 5.8), [0, 0.3], { h: 1 });
      part([E(x - 1.6, sy - 1.2, 2.2, 2), E(x + 1.6, sy - 1.2, 2.2, 2), G([x - 3.6, sy - 0.6], [x + 3.6, sy - 0.6], [x, sy + 3.6])], 1, { o: 0 });
      if (open >= 1) spark(x + 10, sy + 9, t % 6 < 3 ? 3 : 6);
    }
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return balloon_vine_mono;
},
function(){
const infusion_pump_mono = (() => {
  // 輸液ポンプ 1bit 12fps 48コマ
  const K = 156 / 72, OX = 1, OY = 1;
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
    // pole and base
    part(Q(45, 5, 3, 55), (x) => x < 45.4 ? 1 : x < 46.2 ? 0.7 : 0.35);
    part(C(35, 7, 56, 7, 1.3), [0.3, 1], { o: 1 });
    ln([[36, 8], [36, 10.4]], 2, 0); ln([[55, 8], [55, 10.4]], 2, 0);
    part([C(46, 56, 31, 61, 2, 1.7), C(46, 56, 60, 61, 2, 1.7)], [0.3, 1]);
    for (const [x, y] of [[31, 62.4], [60, 62.4], [46, 61.4]]) { part(E(x, y, 2.8, 2.6), 0.05); dot(x, y, 0.8, 0.8, 1); }
    // drip bag
    part(G([51, 10.5], [60, 10.5], [62.4, 14], [61.4, 28], [58, 31.4], [53, 31.4], [49.6, 28], [48.6, 14]), (x, y) => y > 18 ? (x < 53 ? 0.9 : 0.68) : 1);
    ln([[52, 14], [57, 14]], 2, 0); ln([[52, 22.4], [55, 22.4]], 1.4, 0); ln([[52, 25.4], [55, 25.4]], 1.4, 0);
    part(Q(53, 32, 5, 4), 1, { o: 1 });
    dot(55, 33 + (t % 8) / 3, 0.8, 1.1, 0);
    // tubes
    const tubeA = [[55, 36], [56, 46], [52, 55], [42, 55], [33, 51], [30, 46]];
    const tubeB = [[12, 46], [9, 53], [13, 58], [22, 59], [26, 56]];
    for (const p of [tubeA, tubeB]) { ln(p, 6, 0); ln(p, 2.6, 1); }
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24;
      dot(55 + (u < 0.3 ? 0.8 : 1 - (u - 0.3) * 20), u < 0.3 ? 37 + u * 40 : u < 0.5 ? 49 + (u - 0.3) * 30 : 55 - (u - 0.5) * 14, 1, 1, 0);
    }
    // main unit
    part(Q(6, 17, 40, 31, 3), (x, y) => y < 20 ? 1 : x > 42 || y > 44 ? 0.45 : x > 39 || y > 42 ? 0.7 : 0.92);
    part(Q(10, 21, 31, 10, 1), 0);
    const wave = [];
    for (let x = 0; x < 29; x++) {
      const u = (x + t / 2) % 12;
      const y = u < 2 ? 27 - u * 2 : u < 4 ? 23 + (u - 2) * 3 : u < 5 ? 29 - (u - 4) * 2 : 27;
      wave.push([11 + x, y]);
    }
    ln(wave, 1.8, 1);
    for (let k = 0; k < 3; k++) dot(12 + k * 3, 22.2, 0.9, 0.7, k === Math.floor(t / 4) % 3 ? 1 : 0.35);
    // rotor pump
    part(E(18, 39, 7.4, 7.4), [0.25, 0.9]);
    part(E(18, 39, 5, 5), 0.08, { o: 1 });
    for (let k = 0; k < 3; k++) {
      const a = ph * 2 + k * PI * 2 / 3;
      ln([[18, 39], [18 + cos(a) * 3.6, 39 + sin(a) * 3.6]], 2.4, 0.7);
      part(E(18 + cos(a) * 3.8, 39 + sin(a) * 3.8, 1.8, 1.8), 1, { o: 1 });
    }
    dot(18, 39, 1.1, 1.1, 1);
    // buttons
    part(Q(29, 34, 6, 5, 1), 0.3);
    part(Q(37, 34, 5, 5, 1), 0.05);
    part(Q(29, 41, 13, 4, 1), 0.6);
    dot(31, 35.4, 0.8, 0.6, 1); dot(39, 35.4, 0.8, 0.6, 1); ln([[31, 42.4], [39, 42.4]], 1.4, 1);
    part(E(43, 19.4, 1.8, 1.6), t % 16 < 8 ? 1 : 0, { o: 1 });
    if (t % 16 < 8) spark(43, 19.4, 3);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return infusion_pump_mono;
},
function(){
const arm_sling_mono = (() => {
  // 三角巾の腕つり 1bit 12fps 48コマ
  const K = 156 / 74, OX = 3, OY = 5;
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
    const s = sin(ph);
    part(G([9, 63], [10, 36], [15, 25], [26, 21], [38, 21], [48, 26], [53, 36], [55, 63]), (x, y) => x < 15 ? 0.45 : x > 46 || y > 58 ? 0.12 : 0.28);
    ln([[15, 36], [14, 62]], 2, 0); ln([[17, 26], [25, 23]], 2, 0.9);
    part([Q(26, 14, 12, 9), G([26, 22], [37.5, 22], [32, 28.4])], (x) => x > 34 ? 0.6 : 0.85);
    part(E(32, 10, 9.2, 7.7), [0.7, 1.15]);
    part([E(32, 5, 11, 4.5), E(23, 9, 2.6, 4), E(41, 9, 2.6, 4)], (x, y, v) => mod(x * 1.2 + y * 0.6, 3) < 0.7 ? 0.45 : v * 0.3);
    for (const ex of [28, 36]) { dot(ex, 11, 1.4, 1.7, 0); dot(ex - 0.4, 10.4, 0.55, 0.55, 1); }
    dot(26, 14, 1.4, 0.8, 0.55); dot(38, 14, 1.4, 0.8, 0.55);
    ln([[30, 15], [32, 15.8], [34, 15]], 1.6, 0);
    part([C(25, 22, 12 + s, 43, 2, 3), C(39, 22, 49 + s, 38, 2, 3)], [0.75, 1.1]);
    // triangular cloth
    part(G([8 + s, 40], [55 + s, 34], [50 + s, 49], [34 + s, 59], [28 + s, 58]), (x, y) => y > 52 || x > 44 ? 0.65 : 0.95);
    ln([[12 + s, 43], [30 + s, 56]], 1.6, 0); ln([[33 + s, 55], [50 + s, 41]], 1.6, 0);
    // bandaged arm
    part(CH([[52 + s, 37], [38 + s, 42], [22 + s, 40]], 6, 4.6), [0.55, 1.15]);
    for (let x = 24; x < 50; x += 4.6) ln([[x + s, 36.4], [x + 3.4 + s, 45.6]], 1.6, 0);
    part([E(16 + s, 39, 5, 4.4), C(13 + s, 37, 8 + s, 37, 1.3), C(13 + s, 39.4, 8 + s, 39.4, 1.3), C(13 + s, 41.8, 8 + s, 41.8, 1.3)], [0.55, 1.05]);
    ln([[8 + s, 38.2], [15 + s, 38.2]], 1.3, 0); ln([[8 + s, 40.6], [15 + s, 40.6]], 1.3, 0);
    // front fold of the sling
    part(G([14 + s, 44], [33 + s, 48], [54 + s, 37], [50 + s, 49], [34 + s, 59], [28 + s, 58]), (x, y) => y > 53 || x > 42 ? 0.7 : 1);
    ln([[16 + s, 46], [33 + s, 50.4], [51 + s, 40.6]], 1.4, 0);
    ln([[32 + s, 57], [33 + s, 50.4]], 1.4, 0);
    part(E(38, 23, 3.6, 3), [0.6, 1.1]);
    ln([[36, 22], [40, 24.4]], 1.3, 0);
    // healing cross
    const cy = 15 + 2 * sin(ph * 2), big = t % 16 < 8;
    part([Q(52, cy - 7, 5, 15, 1), Q(47, cy - 2, 15, 5, 1)], 0, { h: 1 });
    part([Q(53, cy - 6, 3, 13), Q(48, cy - 1, 13, 3)], 1, { o: 0 });
    dot(54, cy, 1, 1, 0.5);
    const rr = big ? 10 : 9;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ln([[54 + dx * (rr - 4.4), cy + dy * (rr - 4.4)], [54 + dx * (rr - (big ? 1.8 : 3.2)), cy + dy * (rr - (big ? 1.8 : 3.2))]], 2.6, 0);
    }
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return arm_sling_mono;
}
]);
