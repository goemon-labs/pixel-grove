window.pixelBatch("4981-16bit",[
function(){
const serpent_horn_16bit = (() => {
  const S = 76;
  const M = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function E(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const py = y + 0.02, px = x + 0.01;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R2 = Math.max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - R2, Math.min(...ys) - R2, Math.max(...xs) + R2, Math.max(...ys) + R2, (x, y) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.hypot(ox, oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y, bt);
      return pick(c, 0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function cyl(x0, w, ramp) {
    return x => pick(ramp, 1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }
  function note(x, y, c, hi) {
    x = Math.round(x); y = Math.round(y);
    const p = [[0, 4], [1, 4], [0, 5], [1, 5], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [3, 0], [3, 1], [4, 2]];
    const set = new Set(p.map(q => q[0] + "," + q[1]));
    for (const q of p) {
      for (const n of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = q[0] + n[0], b = q[1] + n[1];
        if (!set.has(a + "," + b)) X(x + a, y + b, "#251728");
      }
    }
    for (const q of p) X(x + q[0], y + q[1], q[1] === 4 && q[0] === 0 ? hi : c);
  }

  function scene(f, ph) {
  const hide = ["#120d18", "#241c30", "#3a304a", "#5c5070", "#9688ac"];
  const gold = ["#7a4a10", "#b97c16", "#eab22c", "#ffdc5c", "#fff6b4"];
  const pts = [[17, 17], [24, 14], [31, 18], [33, 25], [28, 31], [19, 34], [13, 41], [13, 50], [19, 57], [29, 59], [38, 54], [42, 46], [47, 40], [53, 40], [57, 36], [57, 30]];
  T([[5, 28], [8, 21], [12, 17], [18, 17]], 1.1, 1.3, gold);
  G(() => T([[3, 30], [6, 27]], 2.4, 1.2, gold));
  G(() => T(pts, 2.6, 6.2, hide));
  for (const i of [1, 4, 7, 10, 13]) {
    const a = pts[i - 1], b = pts[i + 1], p = pts[i];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    const r = 2.8 + 3.4 * i / 15, nx = -dy / l, ny = dx / l;
    T([[p[0] - nx * r, p[1] - ny * r], [p[0] + nx * r, p[1] + ny * r]], 1, 1, gold);
  }
  for (const i of [2, 5, 8, 11]) {
    D(pts[i][0] - 1, pts[i][1] - 2, "#c4b8d8"); D(pts[i][0], pts[i][1] - 2, "#c4b8d8");
  }
  G(() => P([[51, 31], [47, 22], [67, 20], [63, 31]], cyl(47, 20, gold)));
  G(() => E(57, 21, 10, 4.4, gold.slice(1)));
  E(57, 21.5, 7.5, 2.8, "#2a1420");
  E(57, 22.5, 4.5, 1.4, "#5a2c28");
  D(8, 24, gold[4]); D(50, 25, "#fffbe0"); D(50, 26, "#fffbe0");
  for (let i = 0; i < 3; i++) {
    const p = ((f + i * 16) % 48) / 48;
    const x = 49 - p * 14 + Math.sin(p * 9 + i) * 2, y = 14 - p * 5 + (i % 2) * 2;
    if (i !== 1) note(x - 2, y - 5, "#8a6ae8", "#d8c8ff");
    else {
      const r = 2 + p * 2;
      for (let k = 0; k < 20; k++) X(x + Math.cos(k * Math.PI / 10) * r, y + Math.sin(k * Math.PI / 10) * r, "#5a7ae0");
      X(x - 1, y - 1, "#ffffff");
    }
  }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return serpent_horn_16bit;
},
function(){
const jacks_game_16bit = (() => {
  const S = 76;
  const M = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function E(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R2 = Math.max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - R2, Math.min(...ys) - R2, Math.max(...xs) + R2, Math.max(...ys) + R2, (x, y) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.hypot(ox, oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y, bt);
      return pick(c, 0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) D(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function spark(x, y, r, c, c2) {
    X(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const q = k === r ? (c || "#ffcf3f") : (c2 || "#fff6c8");
      X(x - k, y, q); X(x + k, y, q); X(x, y - k, q); X(x, y + k, q);
    }
  }

  function scene(f, ph) {
  const steel = ["#4a5070", "#7a84a4", "#b4c0da", "#eef4ff"];
  const spots = [[11, 56], [27, 62], [45, 58], [61, 60], [20, 48], [55, 47]];
  const gone = Math.floor(f / 8);
  const jack = (x, y) => {
    G(() => {
      T([[x - 6, y - 3], [x + 6, y + 3]], 1.1, 1.1, steel);
      T([[x - 6, y + 3], [x + 6, y - 3]], 1.1, 1.1, steel);
      T([[x, y - 7], [x, y + 5]], 1.2, 1.2, steel);
      for (const [dx, dy] of [[-6, -3], [6, 3], [0, -7]]) E(x + dx, y + dy, 2, 2, steel);
      E(x, y, 2.4, 2.4, steel);
    });
    D(x - 1, y - 1, "#ffffff"); D(x - 1, y - 7, "#ffffff");
  };
  spots.forEach(([x, y], i) => {
    const order = [4, 1, 5, 0, 3, 2].indexOf(i);
    if (order >= gone) jack(x, y);
    else if (order === gone - 1 && f % 8 < 5) {
      const d = f % 8;
      spark(x, y - d, 3 - (d >> 1), "#ffcf3f");
      for (const s of [-1, 1]) { X(x + s * (3 + d), y - 2 - d, "#8fd0ff"); X(x + s * (2 + d), y + 2, "#ffcf3f"); }
    }
  });
  const t = (f % 16) / 16;
  const h = 4 * t * (1 - t);
  const by = Math.round(50 - h * 33);
  const squash = f % 16 === 0 ? 2 : f % 16 === 1 || f % 16 === 15 ? 1 : 0;
  for (let x = -7 + Math.round(h * 4); x <= 7 - Math.round(h * 4); x++) X(36 + x, 63, "#8a86a8");
  G(() => E(36, by + squash, 10 + squash, 10 - squash, ["#6e0c1c", "#a81628", "#dc2c36", "#f85448", "#ff8a70"]));
  E(32, by - 4 + squash, 2.5, 1.8, "#ffd6cc");
  D(31, by - 5 + squash, "#ffffff");
  if (squash === 2) for (const s of [-1, 1]) { L(36 + s * 14, 60, 36 + s * 17, 57, "#ff8a70"); }
  if (h > 0.3 && f % 16 < 8) for (const x of [31, 36, 41]) L(x, by + 13, x, by + 16, "#ffb4a4");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return jacks_game_16bit;
},
function(){
const microcar_ev_16bit = (() => {
  const S = 76;
  const M = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function E(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const py = y + 0.02, px = x + 0.01;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) D(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function puff(x, y, r, c, hi) {
    x = Math.round(x); y = Math.round(y);
    const m = Math.ceil(r);
    for (let j = -m; j <= m; j++) {
      for (let i = -m; i <= m; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        X(x + i, y + j, i + j < 0 ? (hi || "#ffffff") : (c || "#bfc9e0"));
      }
    }
  }

  function scene(f, ph) {
  const blue = ["#245a8a", "#3484b4", "#52b0d8", "#86d6ee", "#c6f4ff"];
  const dx = f < 26 ? 0 : f < 36 ? Math.round((f - 25) * 0.6) : Math.round(6 * (48 - f) / 12);
  const bob = f >= 26 && f < 36 ? (f % 2) : (f % 12 < 6 ? 0 : 0);
  const x = 33 + dx;
  const wheel = (wx, r) => {
    G(() => E(wx, 55, r, r, ["#171322", "#2c2740", "#474060"]));
    E(wx, 55, r - 3, r - 3, ["#7c84a0", "#bac4da", "#f2f6ff"]);
    const a = (dx) * 0.8;
    for (let k = 0; k < 3; k++) D(wx + Math.cos(a + k * 2.09) * (r - 4), 55 + Math.sin(a + k * 2.09) * (r - 4), "#4a5070");
  };
  wheel(x - 8, 6); wheel(x + 22, 6);
  G(() => {
    fill(x - 27, 8, x + 28, 54, (px, py) => {
      const nx = (px - x) / (px > x ? 27 : 25), ny = (py - 36 - bob) / (py < 36 ? 25 : 22);
      const d = nx * nx + ny * ny;
      if (d > 1.02 || py > 54) return null;
      return pick(blue, 0.3 - 0.35 * nx - 0.45 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - d)));
    });
    R(x - 22, 49 + bob, 46, 2, "#f4fbff");
    R(x - 21, 51 + bob, 44, 3, blue[0]);
  });
  G(() => {
    P([[x - 9, 18 + bob], [x + 3, 14 + bob], [x + 15, 19 + bob], [x + 22, 28 + bob], [x + 23, 36 + bob], [x - 11, 37 + bob]], (px, py) => (px - x) + (py - bob) < 24 ? "#d4f6ff" : (px - x) + (py - bob) > 46 ? "#2e5a80" : "#4a86ac");
    E(x + 2, 29 + bob, 4.5, 4.5, ["#c9855c", "#f0b184", "#ffd6ac"]);
    P([[x - 3, 29 + bob], [x - 3, 24 + bob], [x + 2, 22 + bob], [x + 7, 25 + bob], [x + 3, 26 + bob]], "#5a3428");
    P([[x - 3, 37 + bob], [x - 1, 33 + bob], [x + 6, 33 + bob], [x + 9, 37 + bob]], "#e8604a");
    D(x + 4, 29 + bob, K);
    L(x + 13, 20 + bob, x + 8, 34 + bob, "#e8fdff"); L(x + 16, 22 + bob, x + 13, 30 + bob, "#e8fdff");
  }, "#1c4870");
  L(x - 14, 22 + bob, x - 14, 48 + bob, "#245a8a");
  L(x + 12, 40 + bob, x + 12, 48 + bob, "#2c6c9c");
  R(x + 5, 40 + bob, 4, 2, "#f4fbff");
  G(() => E(x + 23, 41 + bob, 2.6, 3.2, ["#e0a020", "#ffd84a", "#fff6b0"]));
  const lit = f % 8 < 5;
  G(() => E(x - 18, 40 + bob, 3.5, 3.5, "#e8f2f8"));
  E(x - 18, 40 + bob, 2, 2, lit ? "#3ef07a" : "#1e8a4a");
  if (lit && f < 26) {
    X(x - 18, 34 + bob, "#3ef07a"); X(x - 23, 36 + bob, "#3ef07a"); X(x - 23, 45 + bob, "#3ef07a"); X(x - 24, 40 + bob, "#3ef07a");
    X(x - 19, 39 + bob, "#e0ffe8");
  }
  wheel(x - 15, 8); wheel(x + 15, 8);
  L(x - 10, 12 + bob, x - 2, 11 + bob, "#e8fdff");
  if (f >= 26 && f < 37) {
    for (const [y, l] of [[24, 4], [33, 6], [44, 3]]) for (let k = 0; k < l; k++) X(x - 28 - k + (f % 2), y, "#8fc8e8");
    puff(x - 26, 58, 2.2, "#b8c0d8");
  }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return microcar_ev_16bit;
},
function(){
const tofu_shop_16bit = (() => {
  const S = 76;
  const M = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function E(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const py = y + 0.02, px = x + 0.01;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function cyl(x0, w, ramp) {
    return x => pick(ramp, 1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }
  function puff(x, y, r, c, hi) {
    x = Math.round(x); y = Math.round(y);
    const m = Math.ceil(r);
    for (let j = -m; j <= m; j++) {
      for (let i = -m; i <= m; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        X(x + i, y + j, i + j < 0 ? (hi || "#ffffff") : (c || "#bfc9e0"));
      }
    }
  }
  function steam(x, y, f, rise, n) {
    for (let i = 0; i < n; i++) {
      const p = ((f / 24) + i / n) % 1;
      puff(x + Math.sin(p * 6.3 + i * 2) * 2.4, y - p * rise, p < 0.65 ? 0.8 + p * 2 : (1 - p) * 6);
    }
  }

  function scene(f, ph) {
  const wood = ["#4a2616", "#6e3a1e", "#96572a", "#bd7a3a"];
  R(9, 19, 54, 45, (x, y) => x % 9 === 0 ? wood[1] : wood[2]);
  R(14, 24, 44, 32, "#3a2020");
  R(16, 40, 40, 1, "#6a4030");
  R(9, 19, 4, 45, cyl(9, 4, wood)); R(59, 19, 4, 45, cyl(59, 4, wood));
  G(() => {
    P([[11, 8], [61, 8], [68, 20], [4, 20]], (x, y) => y < 10 ? "#8a96b8" : (x + (y > 14 ? 2 : 0)) % 5 === 0 ? "#2e3450" : (x + (y > 14 ? 2 : 0)) % 5 === 1 ? "#7a86a8" : "#525c80");
    R(4, 19, 65, 3, "#39405c");
    for (let x = 6; x < 68; x += 5) E(x, 20, 1.6, 1.6, "#7a86a8");
  });
  R(14, 23, 44, 2, wood[0]);
  for (let i = 0; i < 4; i++) {
    const s = Math.round(1.4 * Math.sin(ph * 2 - i * 0.9));
    G(() => {
      const x = 15 + i * 11;
      P([[x, 24], [x + 10, 24], [x + 10 + s, 38], [x + s, 38]], (px) => px - x - s / 2 < 2 ? "#ffffff" : px - x - s / 2 > 7 ? "#c6cee4" : "#eef2fc");
    }, "#8890ac");
  }
  R(30, 28, 5, 5, "#2f4c9a"); R(38, 28, 5, 5, "#2f4c9a"); R(31, 29, 3, 3, "#eef2fc"); R(39, 29, 3, 3, "#eef2fc");
  G(() => {
    R(8, 46, 30, 4, "#dff4ff");
    R(9, 47, 28, 3, "#5ec0ec");
    R(8, 50, 30, 13, (x, y) => y === 52 || y === 59 ? "#4a4e68" : x % 6 === 2 ? wood[1] : x < 14 ? wood[3] : wood[2]);
  });
  const b = f % 24 < 12 ? 0 : 1;
  for (const [x, y] of [[11, 43 + b], [20, 44 - b], [29, 43 + b]]) {
    G(() => {
      R(x, y, 7, 5, "#fffdf2"); R(x + 5, y + 1, 2, 4, "#e2dcc6"); R(x, y, 6, 1, "#ffffff");
    }, "#3a6c96");
  }
  R(9, 48, 28, 1, "#9ee4fa");
  for (let i = 0; i < 5; i++) D(10 + (i * 6 + Math.floor(f / 4)) % 26, 49, "#e8fcff");
  G(() => {
    R(43, 55, 22, 9, (x, y) => (x + (y > 59 ? 3 : 0)) % 7 === 0 || y === 59 ? "#6a5a60" : "#a89088");
    R(50, 58, 8, 6, "#2a1418");
  });
  const fl = f % 6 < 3 ? 1 : 0;
  P([[51, 63], [52, 60 - fl], [54, 62], [55, 59 + fl], [57, 63]], "#ff8a20"); D(54, 63, "#ffe060"); D(54, 62, "#ffe060");
  G(() => E(54, 50, 10, 7, ["#171422", "#2e2a40", "#4a4664", "#8884a4"]));
  G(() => { R(43, 46, 23, 3, (x) => x < 49 ? "#8884a4" : "#4a4664"); });
  G(() => { E(54, 44, 9, 2.6, ["#7a4a24", "#a86c34", "#d09450", "#ecbc74"]); R(51, 40, 7, 2, "#8a5a2c"); });
  steam(48, 40, f, 17, 4);
  steam(59, 41, f + 9, 15, 3);
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tofu_shop_16bit;
},
function(){
const welwitschia_16bit = (() => {
  const S = 76;
  const M = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function E(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R2 = Math.max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - R2, Math.min(...ys) - R2, Math.max(...xs) + R2, Math.max(...ys) + R2, (x, y) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.hypot(ox, oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y, bt);
      return pick(c, 0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) D(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function spark(x, y, r, c, c2) {
    X(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const q = k === r ? (c || "#ffcf3f") : (c2 || "#fff6c8");
      X(x - k, y, q); X(x + k, y, q); X(x, y - k, q); X(x, y + k, q);
    }
  }

  function scene(f, ph) {
  const leaf = ["#2c4a2a", "#44703a", "#64964a", "#90bc62", "#c2dc8c"];
  const dry = ["#6a3c1c", "#98602a", "#c08a40"];
  G(() => E(36, 57, 30, 7, ["#b07c40", "#cc9a54", "#e4b86c", "#f4d48c"]));
  const sw = k => Math.round(2 * Math.sin(ph + k));
  const blade = (pts, r0, r1) => {
    G(() => T(pts, r0, r1, (x, y, t) => {
      if (t > 0.86) return pick(dry, 0.9 - t * 0.4 + ((x + y) % 3 === 0 ? 0.3 : 0));
      const below = pick(leaf, 0.75 - t * 0.35);
      return (x + 2 * y) % 7 === 0 ? leaf[1] : below;
    }), "#1e3020");
    for (let i = 1; i < pts.length - 1; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i % 2 ? leaf[4] : leaf[3]);
  };
  blade([[33, 40], [25, 27], [17, 25], [10, 31], [8 + sw(0), 22 + sw(1)]], 4.4, 1.2);
  blade([[39, 40], [47, 28], [55, 26], [61, 32], [64 + sw(2), 23 + sw(3)]], 4.4, 1.2);
  blade([[34, 43], [24, 40], [17, 48], [10, 52], [5 + sw(3), 46 + sw(0)]], 4.6, 1);
  blade([[38, 43], [48, 40], [55, 49], [61, 52], [67, 45 + sw(1)]], 4.6, 1);
  blade([[34, 46], [28, 49], [22, 57], [14, 61], [8 + sw(2), 59 + sw(2)]], 4.2, 1);
  blade([[38, 46], [45, 50], [50, 58], [58, 61], [64 + sw(0), 57 + sw(3)]], 4.2, 1);
  G(() => {
    E(36, 45, 11, 8, ["#4a2a1c", "#6e4228", "#966038", "#b8844c", "#d8ac6c"]);
  });
  G(() => E(36, 41, 8, 3.4, ["#6e4228", "#966038", "#c89858"]));
  L(30, 42, 42, 41, "#4a2a1c"); L(31, 47, 33, 50, "#4a2a1c"); L(40, 46, 39, 51, "#4a2a1c");
  for (const [x, y, k] of [[30, 34, 0], [36, 31, 1], [42, 35, 2]]) {
    const yy = y + Math.round(Math.sin(ph + k * 2));
    L(x, yy + 3, 36, 41, "#8a3c2c");
    G(() => E(x, yy, 2.2, 3.4, ["#8a2c24", "#c04a34", "#e87a4a", "#ffb47a"]));
    D(x, yy - 1, "#ffd0a0"); D(x, yy + 1, "#8a2c24");
  }
  const dew = [[13, 24], [58, 27], [19, 47], [52, 44], [26, 56], [48, 55]];
  dew.forEach(([x, y], i) => {
    const t = (f + i * 8) % 48;
    D(x, y, "#dff8ff"); D(x + 1, y, "#8ad0f0"); D(x, y + 1, "#8ad0f0");
    if (t < 6) spark(x, y, 2, "#8ad0f0", "#e8fcff");
  });
  for (let i = 0; i < 6; i++) {
    const x = 8 + (i * 11 + Math.floor(f / 3)) % 56;
    const y = 12 + (i * 7) % 12;
    X(x, y, "#a8d4f0"); if (i % 2) X(x, y - 1, "#e8f8ff");
  }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return welwitschia_16bit;
},
function(){
const babirusa_16bit = (() => {
  const S = 76;
  const M = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function E(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const py = y + 0.02, px = x + 0.01;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R2 = Math.max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - R2, Math.min(...ys) - R2, Math.max(...xs) + R2, Math.max(...ys) + R2, (x, y) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.hypot(ox, oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y, bt);
      return pick(c, 0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) D(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function spark(x, y, r, c, c2) {
    X(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const q = k === r ? (c || "#ffcf3f") : (c2 || "#fff6c8");
      X(x - k, y, q); X(x + k, y, q); X(x, y - k, q); X(x, y + k, q);
    }
  }
  function puff(x, y, r, c, hi) {
    x = Math.round(x); y = Math.round(y);
    const m = Math.ceil(r);
    for (let j = -m; j <= m; j++) {
      for (let i = -m; i <= m; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        X(x + i, y + j, i + j < 0 ? (hi || "#ffffff") : (c || "#bfc9e0"));
      }
    }
  }

  function scene(f, ph) {
  const hide = ["#3c3444", "#5c5264", "#807686", "#a69ca8", "#c8c0c8"];
  const b = f % 24 < 12 ? 0 : 1;
  const leg = (x, c, hoof) => {
    T([[x, 46], [x - 1, 54], [x, 62]], 3.4, 2, c);
    R(x - 2, 61, 5, 3, hoof);
  };
  leg(20, hide.slice(0, 3), "#241c28"); leg(42, hide.slice(0, 3), "#241c28");
  T([[10, 36 + b], [6, 40], [6, 47 + Math.round(2 * Math.sin(ph * 2))]], 1.4, 1, hide);
  G(() => E(5.5, 49 + Math.round(2 * Math.sin(ph * 2)), 1.8, 3, hide.slice(0, 3)));
  G(() => E(27, 39 + b, 19, 14 - b * 0.5, hide));
  G(() => { leg(15, hide.slice(1, 4), "#342a38"); });
  G(() => { leg(37, hide.slice(1, 4), "#342a38"); });
  for (const [x, y] of [[18, 30], [24, 27], [30, 29], [15, 37], [22, 35]]) L(x, y + b, x + 2, y - 1 + b, "#4a4054");
  L(19, 45 + b, 25, 48 + b, hide[1]); L(31, 46 + b, 34, 43 + b, hide[1]);
  const hb = f >= 30 && f < 40 ? -1 : 0;
  G(() => E(45, 34 + b + hb, 12, 11, hide));
  G(() => T([[48, 37 + b + hb], [56, 42 + b + hb], [61, 44 + b + hb]], 7, 4.4, hide));
  G(() => E(62, 44 + b + hb, 3.6, 5.2, ["#9a6a78", "#c08a94", "#dcaab0"]));
  D(63, 42 + b + hb, "#3a1c28"); D(63, 43 + b + hb, "#3a1c28"); D(63, 46 + b + hb, "#3a1c28");
  G(() => P([[37, 28 + b + hb], [35, 17 + b + hb + (f % 24 < 3 ? 2 : 0)], [44, 25 + b + hb]], hide[2]));
  L(37, 21 + b + hb, 40, 26 + b + hb, "#c08a94"); L(37, 23 + b + hb, 39, 26 + b + hb, "#c08a94");
  E(47, 33 + b + hb, 2.6, 2.6, "#f4ecf0");
  R(47, 32 + b + hb, 2, 3, K); D(47, 32 + b + hb, "#ffffff");
  L(44, 29 + b + hb, 50, 30 + b + hb, "#3c3444");
  L(48, 46 + b + hb, 56, 49 + b + hb, "#3c3444");
  const ivory = ["#a8905c", "#d8c48c", "#f6eabc", "#fffbe6"];
  const o = b + hb;
  G(() => T([[57, 40 + o], [60, 31 + o], [59, 23 + o], [53, 19 + o], [48, 22 + o], [48, 26 + o]], 2, 0.6, ivory), "#4a3020");
  G(() => T([[52, 40 + o], [52, 31 + o], [49, 27 + o], [45, 27 + o]], 1.6, 0.6, ivory.slice(0, 3)), "#4a3020");
  G(() => T([[56, 49 + o], [63, 48 + o], [66, 42 + o], [65, 37 + o]], 1.5, 0.5, ivory), "#4a3020");
  const t = f % 24;
  if (t < 7) spark(59 - (t >> 1), 23 + o + t, 2, "#ffe070");
  if (f >= 30 && f < 40) {
    const d = f - 30;
    puff(63 + d * 0.3, 52 + d * 0.8, Math.max(0.8, 2.6 - d * 0.2));
    puff(57 + d * 0.2, 54 + d * 0.6, Math.max(0.7, 2 - d * 0.2));
  }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return babirusa_16bit;
},
function(){
const eisbein_16bit = (() => {
  const S = 76;
  const M = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function E(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const py = y + 0.02, px = x + 0.01;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R2 = Math.max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - R2, Math.min(...ys) - R2, Math.max(...xs) + R2, Math.max(...ys) + R2, (x, y) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.hypot(ox, oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y, bt);
      return pick(c, 0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) D(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function puff(x, y, r, c, hi) {
    x = Math.round(x); y = Math.round(y);
    const m = Math.ceil(r);
    for (let j = -m; j <= m; j++) {
      for (let i = -m; i <= m; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        X(x + i, y + j, i + j < 0 ? (hi || "#ffffff") : (c || "#bfc9e0"));
      }
    }
  }
  function steam(x, y, f, rise, n) {
    for (let i = 0; i < n; i++) {
      const p = ((f / 24) + i / n) % 1;
      puff(x + Math.sin(p * 6.3 + i * 2) * 2.4, y - p * rise, p < 0.65 ? 0.8 + p * 2 : (1 - p) * 6);
    }
  }

  function scene(f, ph) {
  const meat = ["#6e2c24", "#98443a", "#c26256", "#e08a78", "#f6b8a0"];
  const skin = ["#7a3214", "#a84e1a", "#d07624", "#eca23c", "#ffd074"];
  G(() => E(36, 54, 32, 11, ["#7a86b0", "#aab6d8", "#d6deF2", "#f6f9ff"]));
  E(36, 53, 26, 7.5, "#dde4f6");
  G(() => {
    E(17, 46, 11, 8, ["#b89a40", "#d8c060", "#eede88"]);
    for (let i = 0; i < 26; i++) {
      const x = 8 + (i * 7) % 18, y = 40 + (i * 5) % 13;
      T([[x, y], [x + 3, y + (i % 2 ? 2 : -2)], [x + 6, y + (i % 3) - 1]], 0.6, 0.6, i % 3 === 0 ? "#fff8c4" : i % 3 === 1 ? "#f0de80" : "#c4a844");
    }
  }, "#6a5420");
  G(() => T([[47, 25], [56, 15]], 3.6, 3, ["#a89068", "#d4c094", "#f4e8c4", "#fffcec"]));
  G(() => { E(55, 12, 3.6, 3.6, ["#c0a878", "#eadcb0", "#fffcec"]); E(60, 16, 3.6, 3.6, ["#c0a878", "#eadcb0", "#fffcec"]); });
  G(() => {
    E(37, 38, 18, 16, skin);
    E(45, 29, 10, 9, skin);
  });
  G(() => E(46, 27, 7, 4.5, meat));
  L(27, 31, 35, 27, "#ffe6a8"); L(25, 35, 26, 33, "#ffe6a8");
  for (const [x, y] of [[30, 38], [37, 33], [43, 42], [33, 46], [48, 36]]) { L(x, y, x + 3, y + 3, "#8a3c14"); D(x + 1, y, "#ffd074"); }
  const t = f < 16 ? 0 : f < 28 ? (f - 16) / 12 : f < 40 ? 1 : (48 - f) / 8;
  P([[24, 41], [31, 38], [34, 51], [28, 52]], meat[1]);
  for (let k = 0; k < 4; k++) L(26 + k * 2, 41, 30 + k, 50, meat[k % 2 ? 3 : 2]);
  const sx = Math.round(-4 * t), sy = Math.round(5 * t);
  G(() => {
    P([[22 + sx, 36 + sy], [29 + sx, 36 + sy], [32 + sx, 48 + sy], [26 + sx, 51 + sy], [20 + sx, 45 + sy]], (x, y) => y - sy < 40 ? skin[3] : y - sy < 42 ? skin[1] : (x + y) % 5 === 0 ? meat[4] : meat[2]);
  });
  G(() => {
    E(56, 50, 8, 4.6, ["#b07c08", "#d8a410", "#f8d028", "#ffee6c"]);
    E(55, 46, 5, 3.6, ["#c89010", "#f8d028", "#fff29c"]);
    E(54, 43, 2.2, 2.2, "#ffe44c");
  }, "#6a4408");
  D(53, 45, "#ffffff"); D(58, 49, "#b07c08"); D(52, 51, "#b07c08");
  for (const [x, y] of [[41, 55], [45, 57], [15, 55]]) { D(x, y, "#4a7a30"); D(x + 1, y, "#8ac04c"); }
  steam(24, 25, f, 16, 3);
  steam(37, 19, f + 10, 13, 3);
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return eisbein_16bit;
},
function(){
const goldfish_seller_16bit = (() => {
  const S = 76;
  const M = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function E(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const py = y + 0.02, px = x + 0.01;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R2 = Math.max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - R2, Math.min(...ys) - R2, Math.max(...xs) + R2, Math.max(...ys) + R2, (x, y) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.hypot(ox, oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y, bt);
      return pick(c, 0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) D(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function cyl(x0, w, ramp) {
    return x => pick(ramp, 1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }

  function scene(f, ph) {
  const step = Math.floor(f / 6) % 4;
  const bob = step % 2 ? -1 : 0;
  const sw = Math.round(2 * Math.sin(ph * 4 - 0.6));
  const robe = ["#1c2c5c", "#2c4484", "#4468ac", "#6c94cc"];
  const skinc = ["#b8704c", "#e09c70", "#f8c49a", "#ffe0bc"];
  const l = step === 1 ? 3 : step === 3 ? -3 : 0;
  G(() => { T([[33, 50], [33 - l, 60]], 2.6, 2.2, skinc); R(30 - l, 60 - (l < 0 ? 1 : 0), 7, 3, "#8a5a28"); });
  G(() => { T([[39, 50], [39 + l, 60]], 2.6, 2.2, skinc); R(36 + l, 61 - (l > 0 ? 1 : 0), 7, 3, "#a86c30"); });
  G(() => P([[29, 31 + bob], [43, 31 + bob], [46, 53 + bob], [26, 53 + bob]], cyl(27, 19, robe)));
  L(33, 31 + bob, 38, 41 + bob, "#e8ecf8"); L(39, 31 + bob, 36, 37 + bob, "#e8ecf8");
  G(() => R(28, 42 + bob, 16, 3, "#e8b838"));
  for (const [x, y] of [[30, 48], [36, 50], [42, 47]]) { D(x, y + bob, "#a8c4ec"); D(x + 1, y + 1 + bob, "#a8c4ec"); }
  G(() => E(36, 24 + bob, 8, 8, skinc));
  R(32, 22 + bob, 2, 3, K); R(39, 22 + bob, 2, 3, K); D(32, 22 + bob, "#ffffff"); D(39, 22 + bob, "#ffffff");
  R(28, 19 + bob, 17, 1, skinc[0]);
  D(31, 26 + bob, "#f08a78"); D(41, 26 + bob, "#f08a78");
  L(35, 28 + bob, 37, 28 + bob, "#8a3c30");
  G(() => T([[11, 33 - bob], [23, 31 + bob], [36, 33 + bob], [49, 31 + bob], [61, 33 - bob]], 1.3, 1.3, ["#6a3c14", "#a86c28", "#dca048", "#f8cc78"]));
  G(() => { T([[31, 33 + bob], [26, 37 + bob], [23, 33 + bob]], 2.6, 2, robe); E(23, 32 + bob, 2.4, 2.4, skinc); });
  G(() => { T([[41, 33 + bob], [46, 37 + bob], [49, 33 + bob]], 2.6, 2, robe); E(49, 32 + bob, 2.4, 2.4, skinc); });
  G(() => {
    P([[36, 3 + bob], [54, 17 + bob], [50, 19 + bob], [22, 19 + bob], [18, 17 + bob]], (x, y) => {
      if ((x - 36) % 5 === 0 || (y - bob) % 4 === 0) return "#b0802c";
      return x < 34 ? "#f8dc80" : x < 44 ? "#e8bc50" : "#c89838";
    });
  });
  const bowl = (cx, s, phase) => {
    const bx = cx + s;
    L(cx, 33 - bob, bx - 7, 44, "#6a4024"); L(cx, 33 - bob, bx + 7, 44, "#6a4024"); L(cx, 33 - bob, bx, 41, "#6a4024");
    G(() => {
      E(bx, 50, 9, 8.5, (x, y) => y < 46 ? "#e4f8ff" : x > bx + 5 || y > 56 ? "#3484c4" : x < bx - 4 ? "#96e0f8" : "#5cbcec");
      R(bx - 6, 41, 13, 2, "#d0f0ff");
    }, "#1c3c64");
    R(bx - 6, 46, 13, 1, "#c8f4ff");
    D(bx - 6, 49, "#ffffff"); D(bx - 6, 50, "#ffffff"); D(bx - 5, 48, "#ffffff");
    const fx = bx + Math.round(3 * Math.sin(ph * 2 + phase)), dir = Math.cos(ph * 2 + phase) > 0 ? 1 : -1;
    E(fx, 51, 2.6, 1.6, "#f04820"); D(fx + dir * 2, 50, "#251728"); P([[fx - dir * 2, 51], [fx - dir * 5, 48], [fx - dir * 5, 54]], "#ff8434");
    E(bx + 3, 55, 1.4, 0.9, "#ff8434");
    L(bx - 3, 57, bx - 4, 53, "#2c8c4c"); L(bx - 2, 57, bx - 1, 54, "#4cb464");
  };
  bowl(12, sw > 0 ? sw : 0, 0);
  bowl(59, sw < 0 ? sw : 0, 2.5);
  const t = f % 24;
  if (t < 10) {
    const x = 11 + t * 0.6, y = 43 - Math.sin(t / 10 * Math.PI) * 15;
    G(() => { E(x, y, 2.6, 1.8, ["#c82810", "#f85428", "#ff9c50"]); P([[x - 2, y], [x - 5, y - 2], [x - 5, y + 3]], "#ff7434"); });
    D(x + 1, y - 1, K);
    X(x - 6, y + 5, "#5cbcec"); X(x + 2, y + 7, "#96e0f8");
  }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return goldfish_seller_16bit;
},
function(){
const periodic_table_panel_16bit = (() => {
  const S = 76;
  const M = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function E(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const py = y + 0.02, px = x + 0.01;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function spark(x, y, r, c, c2) {
    X(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const q = k === r ? (c || "#ffcf3f") : (c2 || "#fff6c8");
      X(x - k, y, q); X(x + k, y, q); X(x, y - k, q); X(x, y + k, q);
    }
  }

  function scene(f, ph) {
  const wood = ["#5a3418", "#845026", "#b07438", "#d69c54"];
  P([[16, 58], [21, 58], [17, 68], [12, 68]], wood[1]);
  P([[55, 58], [60, 58], [64, 68], [59, 68]], wood[1]);
  G(() => {
    R(5, 10, 66, 52, (x, y) => y < 12 || x < 7 ? wood[3] : y > 59 || x > 68 ? wood[0] : wood[2]);
  });
  R(7, 12, 62, 48, "#2a2c4c");
  R(8, 13, 60, 46, "#f2f0e4");
  const cols = {
    a: ["#a8283c", "#e84c5c", "#ff9aa0"], b: ["#b86410", "#f4942c", "#ffc878"],
    t: ["#2c5ca8", "#4c8ce4", "#98c4ff"], m: ["#2c7c44", "#48b464", "#98e4a4"],
    n: ["#a88808", "#e8c41c", "#ffe878"], h: ["#6c3c9c", "#9c64d4", "#d0a8f8"],
    g: ["#08807c", "#1cbcb4", "#90f0e8"], f: ["#a43c80", "#d864ac", "#fca8d8"]
  };
  const wave = (f / 48 * 15) % 15;
  const cell = (c, x, y, k) => {
    const d = (wave - k + 15) % 15;
    const q = cols[c];
    const lit = d < 1.6;
    const up = lit ? -1 : 0;
    R(x, y + up, 4, 4, lit ? q[2] : q[1]);
    R(x, y + 3 + up, 4, 1, lit ? q[1] : q[0]);
    R(x + 3, y + up, 1, 3, lit ? q[1] : q[0]);
    D(x, y + up, lit ? "#ffffff" : q[2]);
    if (lit) { D(x + 1, y + up, "#ffffff"); D(x, y + 1 + up, "#ffffff"); }
  };
  const x0 = 8, y0 = 15;
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 12; c++) {
      if (r === 0 && c > 0 && c < 11) continue;
      if (r < 3 && c > 1 && c < 6) continue;
      let k = c === 0 ? (r === 0 ? "h" : "a") : c === 1 ? "b" : c < 6 ? "t" : c === 11 ? "g" : c === 10 ? "h" : (c - 6 < r - 2 ? "m" : "n");
      cell(k, x0 + c * 5, y0 + r * 5, c);
    }
  }
  for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) cell(r ? "a" : "f", x0 + 10 + c * 5, y0 + 35 + r * 4, c + 2);
  for (const [x, y] of [[9, 9], [66, 9]]) { E(x, y + 3, 1, 1, "#ffdc6c"); }
  if (f % 24 < 8) spark(68, 10, 3);
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return periodic_table_panel_16bit;
},
function(){
const nurse_cap_white_16bit = (() => {
  const S = 76;
  const M = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill(null);
  const post = [];
  const cache = {};
  function D(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function X(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.max(-M, Math.floor(y0)); y <= Math.min(S - 1 - M, Math.ceil(y1)); y++) {
      for (let x = Math.max(-M, Math.floor(x0)); x <= Math.min(S - 1 - M, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[(y + M) * S + x + M] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = cache[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const py = y + 0.02, px = x + 0.01;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) D(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function G(fn, edge) {
    const base = g, top = new Array(S * S).fill(null);
    g = top; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function spark(x, y, r, c, c2) {
    X(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const q = k === r ? (c || "#ffcf3f") : (c2 || "#fff6c8");
      X(x - k, y, q); X(x + k, y, q); X(x, y - k, q); X(x, y + k, q);
    }
  }

  function scene(f, ph) {
  const dy = Math.round(-4 * Math.sin(ph));
  const white = ["#98a4c8", "#c2cce6", "#e2e8f8", "#f6f8ff", "#ffffff"];
  const sh = 26 + Math.round(4 * Math.sin(ph));
  for (let x = 36 - sh; x <= 36 + sh - 4; x++) { X(x + 2, 62, "#8a90b0"); if (x > 18 && x < 50) X(x + 2, 63, "#8a90b0"); }
  G(() => {
    P([[17, 40 + dy], [6, 16 + dy], [13, 12 + dy], [24, 9 + dy], [36, 8 + dy], [48, 9 + dy], [59, 12 + dy], [66, 16 + dy], [55, 40 + dy]], (x, y) => {
      const u = (x - 36) / 30;
      return pick(white, 0.95 - Math.abs(u + 0.25) * 0.55 - (y - dy > 34 ? 0.2 : 0));
    });
  });
  L(8, 16 + dy, 17, 36 + dy, white[1]); L(64, 16 + dy, 55, 36 + dy, white[0]);
  L(14, 18 + dy, 24, 14 + dy, "#ffffff");
  L(12, 20 + dy, 24, 16 + dy, "#283878"); L(24, 16 + dy, 36, 15 + dy, "#283878");
  L(36, 15 + dy, 48, 16 + dy, "#283878"); L(48, 16 + dy, 60, 20 + dy, "#283878");
  L(12, 21 + dy, 24, 17 + dy, "#4c64b4"); L(24, 17 + dy, 36, 16 + dy, "#4c64b4");
  L(36, 16 + dy, 48, 17 + dy, "#4c64b4"); L(48, 17 + dy, 60, 21 + dy, "#4c64b4");
  G(() => {
    P([[10, 37 + dy], [23, 34 + dy], [36, 33 + dy], [49, 34 + dy], [62, 37 + dy], [60, 48 + dy], [48, 46 + dy], [36, 45 + dy], [24, 46 + dy], [12, 48 + dy]], (x, y) => pick(white, 0.98 - Math.abs((x - 36) / 27 + 0.3) * 0.55 - (y - dy > 43 ? 0.25 : 0)));
  }, "#5a648c");
  L(13, 40 + dy, 24, 37 + dy, "#ffffff"); L(24, 37 + dy, 40, 36 + dy, "#ffffff");
  L(14, 44 + dy, 26, 42 + dy, white[1]); L(46, 42 + dy, 58, 44 + dy, white[1]);
  G(() => {
    R(33, 19 + dy, 7, 13, "#e42c40"); R(30, 22 + dy, 13, 7, "#e42c40");
  }, "#8a1028");
  R(34, 20 + dy, 2, 11, "#ff6470"); R(31, 23 + dy, 3, 2, "#ff6470"); D(34, 20 + dy, "#ffc0c4");
  R(38, 29 + dy, 2, 3, "#b01830"); R(40, 27 + dy, 3, 2, "#b01830");
  const spots = [[8, 8], [63, 7], [66, 52], [7, 55], [36, 57]];
  spots.forEach(([x, y], i) => {
    const t = (f + i * 10) % 48;
    if (t < 10) spark(x, y, t < 3 || t > 7 ? 1 : 3, "#7ab4ff", "#cfe4ff");
  });
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return nurse_cap_white_16bit;
}
]);
