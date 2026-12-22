window.pixelBatch("3231-8bit",[
function(){
const angelwings_8bit = (() => {
  // 純白の天使の翼　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "w": "#ffffff", "g": "#b9c8ea", "b": "#9fb3dc" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function scene(f) {
    const lift = kf(f, [[0, 0], [4, 0], [10, 0.4], [14, -0.55], [22, 0.1], [30, 0], [48, 0]]);
    const ang = lift * 0.42, co = Math.cos(ang), si = Math.sin(ang), R = [10, 12.5];
    const rot = (p) => { const dx = (p[0] - R[0]) * 0.8, dy = p[1] - R[1]; return [R[0] + dx * co - dy * si, R[1] + dx * si + dy * co]; };
    const T = [[1.2, 8.6], [2.4, 12.2], [4.8, 15.4], [8.4, 16.6]];
    const N = [[4.2, 8.0], [5.2, 11.2], [6.6, 12.8], [8.8, 13.6]];
    const pts = [R, [9.6, 9], [8, 6], [5.5, 3.8], [2.6, 3.0], [1.4, 5.2], T[0], N[0], T[1], N[1], T[2], N[2], T[3], N[3]].map(rot);
    poly(pts, (x, y) => Math.sqrt((x - R[0]) * (x - R[0]) + (y - R[1]) * (y - R[1])) > 9.4 ? "g" : "w");
    ONLY = "wg";
    for (let i = 0; i < 4; i++) { const n = rot(N[i]); line(n[0], n[1], n[0] + (R[0] - n[0]) * 0.5, n[1] + (R[1] - n[1]) * 0.5, "g"); }
    const top = rot([5.5, 5.6]); line(top[0], top[1], rot([7.5, 9.5])[0], rot([7.5, 9.5])[1], "g");
    ONLY = null;
    mirror();
    rect(10, 11, 2, 4, "w"); put(11, 13, "g"); put(10, 14, "g");
    // 舞い落ちる羽
    const a = f - 14;
    if (a >= 0 && a < 32) {
      const y = 14 + a / 32 * 3.5, x = 3 + rd(Math.sin(a / 32 * Math.PI * 3) * 1.2);
      rect(x, y, 2, 1, "w"); put(x + 1, y + 1, "g");
    }
    const b = (f - 26 + 48) % 48;
    if (b < 22) {
      const y = 14 + b / 22 * 3.5, x = 17 - rd(Math.sin(b / 22 * Math.PI * 3) * 1.2);
      rect(x, y, 2, 1, "w"); put(x, y + 1, "g");
    }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return angelwings_8bit;
},
function(){
const batwings_8bit = (() => {
  // 漆黒の悪魔の翼　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "m": "#6a38a0", "n": "#43206e", "l": "#8e5cc4", "b": "#4a2272", "k": "#a880e0", "c": "#ffffff" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function wing(lift, dragon, ph) {
    const R = [9.8, 12.4];
    const W = [4.6, 5.6 - 2.8 * lift];
    const T = [[1.5, 8.6 - 3.8 * lift], [2.2, 13.0 - 3.0 * lift], [5.0, 17.2 - 2.0 * lift]];
    const mids = [[(T[0][0] + T[1][0]) / 2, (T[0][1] + T[1][1]) / 2], [(T[1][0] + T[2][0]) / 2, (T[1][1] + T[2][1]) / 2], [(T[2][0] + R[0]) / 2, (T[2][1] + R[1]) / 2]];
    const ins = mids.map((m) => [m[0] + (R[0] - m[0]) * 0.3, m[1] + (R[1] - m[1]) * 0.3]);
    const pts = [R, W, T[0], ins[0], T[1], ins[1], T[2], ins[2]];
    poly(pts, (x, y) => {
      const d = Math.sqrt((x - R[0]) * (x - R[0]) + (y - R[1]) * (y - R[1]));
      if (dragon) {
        const v = 0.5 + 0.5 * Math.sin(d * 0.55 - ph);
        return "nmlb"[Math.min(3, Math.floor(v * 2.6 + (d < 4 ? 0 : 0.2)))];
      }
      return d < 4.2 ? "n" : y < 10 && x < 7 ? "l" : "m";
    });
    ONLY = "mnlb";
    if (Math.abs(lift) > 0.45) for (const m of ins) { line(R[0] - 1, R[1], m[0], m[1], "n"); }
    ONLY = null;
    seg(R[0], R[1], W[0], W[1], dragon ? 1.3 : 0.8, dragon ? 0.9 : 0.6, "k");
    for (const t of T) line(W[0] + (t[0] - W[0]) * 0.18, W[1] + (t[1] - W[1]) * 0.18, t[0], t[1], "k");
    if (dragon) for (const t of T) put(t[0], t[1], "c");
    put(W[0] - 1, W[1] - 1, "c"); put(W[0], W[1] - 1, "c");
  }

  function scene(f) {
    const lift = kf(f, [[0, 0.15], [6, 0.15], [12, 1.0], [17, -0.8], [24, 0.3], [32, 0.15], [48, 0.15]]);
    wing(lift, false, 0);
    mirror();
    rect(10, 10, 2, 5, "k"); put(10, 11, "n");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return batwings_8bit;
},
function(){
const fairywings_8bit = (() => {
  // 虹色の妖精の羽　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#6fc3ff", "b": "#95d3ff", "c": "#c4b8ff", "d": "#ff9fd8", "y": "#e8b830", "W": "#ffffff" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function scene(f) {
    const fl = f >= 4 && f < 20 ? Math.pow(Math.sin(Math.PI * (f - 4) / 8), 2) : 0;
    const s = 1 - 0.55 * fl;
    const X = (x) => 10 - (10 - x) * s;
    const col = (lx, ly, x, y) => {
      let v = Math.min(3, Math.max(0, Math.floor((y - 3) / 4.2)));
      if (lx * lx + ly * ly < 0.22) v = Math.max(0, v - 1);
      return "abcd"[v];
    };
    rell(X(6.4), 7.8, 5.4 * s, 3.8, 0.8, col);
    rell(X(6.8), 15.6, 3.8 * s, 2.7, -0.8, col);
    ONLY = "abcd";
    for (const q of [[3, 4], [2, 8], [6, 2.5], [4, 12.5], [8, 14]]) line(10, 12, X(q[0]), q[1], "y");
    for (const q of [[3, 17], [6, 18.5]]) line(10, 12, X(q[0]), q[1], "y");
    ONLY = null;
    mirror();
    rect(10, 10, 2, 5, "y");
    if (f >= 6 && f <= 36) {
      [[2, 3], [18, 3], [1, 11], [19, 13], [8, 19], [14, 19], [10, 2]].forEach((p, i) => {
        if ((f + i * 7) % 16 < 4) { post.push([p[0], p[1], "W"]); if ((f + i) % 2) { post.push([p[0] - 1, p[1], "W"], [p[0] + 1, p[1], "W"]); } }
      });
    }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return fairywings_8bit;
},
function(){
const dragonwings_8bit = (() => {
  // 深紅の竜の翼　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "m": "#c4182f", "n": "#82102a", "l": "#e63a52", "b": "#ff6a70", "k": "#6a1024", "c": "#ffffff" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function wing(lift, dragon, ph) {
    const R = [9.8, 12.4];
    const W = [4.6, 5.6 - 2.8 * lift];
    const T = [[1.5, 8.6 - 3.8 * lift], [2.2, 13.0 - 3.0 * lift], [5.0, 17.2 - 2.0 * lift]];
    const mids = [[(T[0][0] + T[1][0]) / 2, (T[0][1] + T[1][1]) / 2], [(T[1][0] + T[2][0]) / 2, (T[1][1] + T[2][1]) / 2], [(T[2][0] + R[0]) / 2, (T[2][1] + R[1]) / 2]];
    const ins = mids.map((m) => [m[0] + (R[0] - m[0]) * 0.3, m[1] + (R[1] - m[1]) * 0.3]);
    const pts = [R, W, T[0], ins[0], T[1], ins[1], T[2], ins[2]];
    poly(pts, (x, y) => {
      const d = Math.sqrt((x - R[0]) * (x - R[0]) + (y - R[1]) * (y - R[1]));
      if (dragon) {
        const v = 0.5 + 0.5 * Math.sin(d * 0.55 - ph);
        return "nmlb"[Math.min(3, Math.floor(v * 2.6 + (d < 4 ? 0 : 0.2)))];
      }
      return d < 4.2 ? "n" : y < 10 && x < 7 ? "l" : "m";
    });
    ONLY = "mnlb";
    if (Math.abs(lift) > 0.45) for (const m of ins) { line(R[0] - 1, R[1], m[0], m[1], "n"); }
    ONLY = null;
    seg(R[0], R[1], W[0], W[1], dragon ? 1.3 : 0.8, dragon ? 0.9 : 0.6, "k");
    for (const t of T) line(W[0] + (t[0] - W[0]) * 0.18, W[1] + (t[1] - W[1]) * 0.18, t[0], t[1], "k");
    if (dragon) for (const t of T) put(t[0], t[1], "c");
    put(W[0] - 1, W[1] - 1, "c"); put(W[0], W[1] - 1, "c");
  }

  function scene(f) {
    const lift = kf(f, [[0, 0.0], [10, 0.0], [22, 1.0], [34, -0.7], [44, 0.0], [48, 0.0]]);
    wing(lift, true, f * Math.PI * 2 / 48 * 2);
    mirror();
    rect(10, 10, 2, 5, "k"); put(10, 11, "n");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return dragonwings_8bit;
},
function(){
const catears_8bit = (() => {
  // ぴくぴく動く猫耳　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#6b3f22", "b": "#9a5f30", "c": "#c88a4a", "d": "#e8b06a", "p": "#ff8aa8", "q": "#ffc4d0", "f": "#f3e0c0" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function ear(right, bend, tilt) {
    const T = [4.6 - 1.4 * bend + tilt * 0.8, 3 + bend * 3.6 + tilt];
    const X = (x) => right ? 21 - x : x;
    const pts = [[T[0], T[1]], [2.6, 10], [2, 16.5], [9.5, 16.5], [8.6, 10]].map((p) => [X(p[0]), p[1]]);
    poly(pts, (x, y) => {
      const lx = right ? 21 - x : x;
      return lx + y * 0.4 > 15.5 ? "b" : lx + y * 0.4 < 7.2 ? "d" : "c";
    });
    for (const q of [[3, 17], [6, 17], [8, 17], [5, 18], [9, 16]]) put(X(q[0]), q[1], "c");
    poly([[X(T[0] + 0.5), T[1] + 4.2], [X(3.8), 15], [X(8), 15]], "p");
    put(X(5.6), 13, "q"); put(X(5.6), 14, "q"); put(X(6.6), 14, "q");
    put(X(5), 15, "f"); put(X(7), 15, "f"); put(X(6), 16, "f");
  }
  function scene(f) {
    const bend = kf(f, [[0, 0], [8, 0], [10, 1], [13, 1], [16, 0], [48, 0]]);
    const tilt = kf(f, [[0, 0], [24, 0], [28, 1], [34, 1], [38, 0], [48, 0]]);
    ear(false, 0, tilt);
    ear(true, bend, tilt);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return catears_8bit;
},
function(){
const bunnyears_8bit = (() => {
  // 揺れるうさぎ耳　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "w": "#ffffff", "s": "#dfe4f4", "d": "#b9c2de", "p": "#ffb0c4", "q": "#ff8fab" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function ear(right, d, wob) {
    const P = [[7.2, 17.4], [6.9, 12.8], [6.0 + 0.8 * d + wob * 0.5, 8.2 + 0.5 * d], [5.2 + 3.4 * d + wob, 3.8 + 3.6 * d]];
    const flip = (p) => right ? [21 - p[0], p[1]] : p;
    const Q = P.map(flip);
    chain(Q, [2.4, 2.4, 2.1, 1.3], (u, s) => Math.abs(s) > 0.78 ? "d" : (right ? s < -0.3 : s > 0.3) ? "s" : "w");
    ONLY = "wsd";
    chain(Q.map((p, i) => [p[0] + (right ? -0.2 : 0.2), p[1] + (i === 0 ? -1 : 0.4)]), [1.4, 1.3, 1.0, 0.45], (u, s) => Math.abs(s) > 0.6 ? "p" : "q");
    ONLY = null;
  }
  function scene(f) {
    const d = kf(f, [[0, 0], [6, 0], [9, 1], [12, 1], [15, -0.25], [18, 0], [48, 0]]);
    const wob = f >= 14 && f <= 26 ? 1.3 * Math.sin((f - 14) / 12 * Math.PI * 2) : 0;
    ear(false, d, 0);
    ear(true, 0, wob);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return bunnyears_8bit;
},
function(){
const foxtail_8bit = (() => {
  // ふさふさ狐のしっぽ　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "o": "#c24a10", "O": "#e8701c", "L": "#ff9a3c", "H": "#ffc070", "W": "#fff6ea", "w": "#e6d4c4" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const B = [[4.6, 17.8], [5.2, 14.5], [7.4, 11], [10.8, 8.2], [14, 6.6], [16.2, 5.6]];
    const A = [0, 0.6, 1.2, 1.7, 1.9, 1.5];
    const P = B.map((p, i) => {
      const s = Math.sin(2 * ph - i * 0.8) * A[i];
      return [p[0] + s * 0.7, p[1] - s * 0.7];
    });
    chain(P, [1.6, 3.3, 4.4, 4.5, 3.7, 1.5], (u, s) => {
      const dark = s > 0.4, lit = s < -0.45;
      if (u > 0.7) return dark ? "w" : "W";
      return dark ? "o" : lit ? "H" : u < 0.35 ? "O" : "L";
    });
    const k = Math.floor(f / 6) % 2;
    put(P[5][0] + 1, P[5][1] - 1 + k, "W"); put(P[5][0] - 1 - k, P[5][1] + 1, "W");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return foxtail_8bit;
},
function(){
const deviltail_8bit = (() => {
  // 悪魔のハートしっぽ　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#2a1244", "b": "#4a2272", "c": "#6a3a9a", "r": "#c4081c", "h": "#ff3050", "l": "#ff8095" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const P = [];
    for (let i = 0; i < 7; i++) P.push([9.5 + (1.8 + 0.4 * i) * Math.sin(i * 0.95 - ph), 18 - i * 1.9]);
    chain(P, [1.4, 1.3, 1.2, 1.1, 1.0, 0.9, 0.9], (u, s) => s > 0.3 ? "a" : s < -0.35 ? "c" : "b");
    const hx = rd(P[6][0]) + rd(Math.sin(2 * ph + 1) * 0.8), hy = 5 + rd(Math.sin(2 * ph) * 0.6);
    const H = [".rr.rr.", "rhhrrrr", "rhrrrrr", ".rrrrr.", "..rrr..", "...r..."];
    H.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] !== ".") put(hx - 3 + i, hy - 2 + j, row[i]); });
    put(hx - 2, hy - 1, "l");
    put(rd(P[6][0]), 8, "a");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return deviltail_8bit;
},
function(){
const demonhorns_8bit = (() => {
  // 反り返る悪魔の角　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#2a0a16", "b": "#5a1224", "c": "#8a1c34", "d": "#b82a4a", "k": "#ffb0b8" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const gu = (f - 8) / 20;
    const P = [[6.6, 17.2], [5.0, 13.4], [4.3, 9.4], [5.0, 5.8], [7.0, 3.2]];
    chain(P, [2.3, 2.2, 1.9, 1.4, 0.5], (u, s) => {
      if ((u > 0.28 && u < 0.34) || (u > 0.5 && u < 0.56) || (u > 0.72 && u < 0.78)) return "a";
      if (gu > 0 && gu < 1.05 && Math.abs(u - gu) < 0.07 && s < 0.35) return "k";
      return s < -0.2 ? "d" : s < 0.5 ? "c" : "b";
    });
    mirror();
    shear(2, 19, (y) => rd(1.1 * Math.sin(ph) * (19 - y) / 17));
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return demonhorns_8bit;
},
function(){
const catpaw_8bit = (() => {
  // ちょいちょい猫の手　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "w": "#ffffff", "s": "#e6eaf6", "d": "#c0c8e0", "e": "#b8c0da", "c": "#c8905a", "b": "#a06a3a", "p": "#ff8fa8", "q": "#ffc0cf" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function scene(f) {
    const p = Math.max(bump(f, 5, 15), bump(f, 19, 29));
    const dy = rd(2.4 * p);
    const white = (nx, ny) => { const v = nx * 0.5 + ny * 0.6; return v > 0.6 ? "d" : v > 0.15 ? "s" : "w"; };
    rect(7, 13, 8, 7, (x, y) => x >= 13 ? "s" : "w");
    rect(14, 13, 1, 7, "d");
    ell(10.5, 8 + dy, 6.2, 5.8 - 0.5 * p, white);
    ONLY = "wsd";
    ell(8.5, 5 + dy, 2.4, 1.7, "c"); put(9, 6 + dy, "c");
    ell(10.5, 16.5, 2.4, 2.2, "c"); put(12, 17, "b"); put(9, 17, "b");
    ONLY = null;
    // 指の境目
    rect(8, 4 + dy, 1, 3, "e"); rect(13, 4 + dy, 1, 3, "e");
    // 肉球
    rect(9, 10 + dy, 3, 2, "p"); put(10, 10 + dy, "q");
    put(7, 8 + dy, "p"); put(10, 7 + dy, "p"); put(13, 8 + dy, "p");
    put(7, 7 + dy, "q"); put(13, 7 + dy, "q");
    shear(5, 13, (y) => rd(0.8 * p * (13 - y) / 8));
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return catpaw_8bit;
}
]);
