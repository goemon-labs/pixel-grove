window.pixelBatch("4671-16bit",[
function(){
const thirst_gauge_16bit = (() => {
  // 水分ゲージ
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = ["#3a4258","#596582","#8290ac","#b4c0d6","#e6eefa"];
  const GOLD = ["#8a4a14","#c07a1c","#eaa92a","#ffd54a","#fff3a8"];

  function scene(f, p, t) {
    const amount = t < 0.7 ? 1 - t / 0.7 * 0.92 : 0.08 + (t - 0.7) / 0.3 * 0.92;
    const draining = t < 0.7;
    const low = amount < 0.3 && draining;
    const blink = low && f % 6 < 3;
    const frame = blink ? ["#6e1020", "#a31a2c", "#e8404a", "#ff8a72", "#ffd0c0"] : STEEL;
    function drop(cx, cy, r, tip, c) {
      ell(cx, cy, r, r, c);
      poly([[cx, tip], [cx + r * 0.87, cy - r * 0.5], [cx, cy], [cx - r * 0.87, cy - r * 0.5]], typeof c === "string" ? c : c.slice(1, 4));
    }
    layer(() => drop(34, 39, 22, 5, frame));
    layer(() => drop(34, 39, 17, 12, "#14182e"), "#14182e");
    const level = 56 - amount * 42;
    const water = low ? ["#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"] : ["#12407c", "#1d64a8", "#2e8ccc", "#4eb4e4", "#a8e8ff"];
    for (let y = 8; y <= 57; y++) for (let x = 15; x <= 53; x++) {
      if (g[y * S + x] !== "#14182e") continue;
      const wave = R(1.6 * Math.sin(x * 0.3 + p * 4));
      const top = R(level) + wave;
      if (y < top) continue;
      const dx = (x - 34) / 17;
      put(x, y, y === top ? "#ffffff" : y < top + 3 ? water[4] : water[y > 50 || dx > 0.6 ? 1 : dx > 0.2 || y > 43 ? 2 : 3]);
    }
    for (let i = 0; i < 7; i++) {
      const u = (f / 24 + hash(i + 8)) % 1;
      const x = 24 + hash(i) * 20, y = 55 - u * (55 - level);
      if (y > level + 4) { put(x, y, "#ffffff"); put(x + 1, y, water[4]); }
    }
    // 目盛りと光沢
    for (let i = 0; i < 4; i++) { const y = 24 + i * 9; line(46, y, 50, y, i === 3 ? "#ff8a72" : "#cdd8ee"); }
    line(21, 33, 20, 42, "#ffffff"); line(22, 30, 23, 28, "#ffffff"); put(21, 46, "#ffffff");
    for (const q of [[34, 58], [14, 39], [54, 39]]) layer(() => ell(q[0], q[1], 2.2, 2.2, GOLD));
    if (low && blink) { spark(10, 14, 2, "#ff8a72"); spark(58, 14, 2, "#ff8a72"); }
    else if (!draining) { spark(11, 17 + R(Math.sin(p * 4)), 2, "#8ef0ff"); spark(57, 12, 1, "#8ef0ff"); }
    else spark(56, 16, 1, "#cdd8ee");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return thirst_gauge_16bit;
},
function(){
const blue_ringed_octopus_16bit = (() => {
  // ヒョウモンダコ
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }


  const OCHRE = ["#7a4614", "#a8681c", "#d09028", "#eeb83c", "#ffdc74"];
  function ring(x, y, rx, ry, on) {
    layer(() => ell(x, y, rx, ry, on ? "#3ae8ff" : "#2458c8"), "#14205a");
    ell(x, y, rx - 1.3, ry - 1.3, on ? "#1c6ad8" : "#7a4614");
    if (on) { put(x - rx + 1, y - 1, "#ffffff"); put(x, y - ry + 0.5, "#d8fbff"); }
  }
  function scene(f, p) {
    const bob = R(Math.sin(p));
    const lit = Math.floor(f / 4) % 4;
    const arms = [
      [[25, 36], [13, 38], [9, 29], 1], [[43, 36], [55, 38], [59, 29], 1],
      [[26, 40], [15, 47], [7, 46], 0], [[42, 40], [53, 47], [61, 46], 0],
      [[29, 42], [22, 54], [11, 56], 0], [[39, 42], [46, 54], [57, 56], 0],
      [[32, 42], [33, 51], [23, 58], 0], [[36, 42], [35, 53], [45, 58], 0]
    ];
    arms.forEach((a, i) => {
      const w = Math.sin(p * 2 + i * 1.6);
      const mid = [a[1][0] + R(1.5 * Math.sin(p * 2 + i * 1.6 + 1.5)), a[1][1] + R(2 * w)];
      const end = [a[2][0] + R(1.2 * Math.cos(p * 2 + i * 1.6)), a[2][1] - R(2.2 * w)];
      const path = bez(a[0], mid, end, 10);
      layer(() => curve(path, 4.6, 1.3, OCHRE));
      const q = path[6];
      ring(q[0], q[1], 2.4, 2.4, (i + lit) % 4 === 0);
    });
    layer(() => ell(34, 22 + bob, 17, 16 - bob * 0.5, OCHRE));
    layer(() => ell(34, 36 + bob, 14, 9, OCHRE), "#a8681c");
    [[34, 10, 4.6, 3.6], [23, 17, 3.6, 4], [45, 17, 3.6, 4], [34, 20, 3, 2.8], [28, 42, 3, 2.4], [41, 42, 3, 2.4]].forEach((r, i) => ring(r[0], r[1] + bob, r[2], r[3], (i + lit) % 4 === 1 || (i + lit) % 4 === 3));
    for (const s of [[28, 11], [40, 9], [20, 25], [48, 24], [39, 24], [29, 24], [42, 13]]) { put(s[0], s[1] + bob, "#a8681c"); put(s[0] + 1, s[1] + bob, "#a8681c"); }
    const blink = f % 48 > 44;
    for (const x of [26, 42]) {
      layer(() => ell(x, 31 + bob, 5.4, 5.4, ["#c8b490", "#ece0c0", "#fffaea", "#ffffff"]));
      if (blink) line(x - 3, 31 + bob, x + 3, 31 + bob, K);
      else {
        ell(x + (x < 34 ? 0.6 : -0.6), 32 + bob, 2.8, 3.4, "#14101c");
        rect(x - 1, 29 + bob, 2, 2, "#ffffff");
      }
    }
    line(32, 37 + bob, 34, 38 + bob, K); line(34, 38 + bob, 36, 37 + bob, K);
    put(20, 36 + bob, "#ff8a72"); put(21, 36 + bob, "#ff8a72"); put(47, 36 + bob, "#ff8a72"); put(48, 36 + bob, "#ff8a72");
    for (let i = 0; i < 3; i++) {
      const u = (f / 48 + i / 3) % 1;
      const x = 8 + i * 2 + (i === 2 ? 48 : 0), y = 24 - u * 18;
      dot(x, y - 1, "#a8e8ff"); dot(x - 1, y, "#ffffff"); dot(x + 1, y, "#4eb4e4"); dot(x, y + 1, "#4eb4e4");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return blue_ringed_octopus_16bit;
},
function(){
const cait_sith_16bit = (() => {
  // 妖精猫ケットシー
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = ["#8a4a14","#c07a1c","#eaa92a","#ffd54a","#fff3a8"];

  const FUR = ["#14101c", "#231a30", "#342846", "#4a3a62", "#7a68a0"];
  const CAPE = ["#0e3a2a", "#17603a", "#238a48", "#3cb458", "#7ad874"];
  function scene(f, p) {
    const bow = Math.pow(Math.max(0, Math.sin(p)), 0.7);
    const d = R(6 * bow), w = Math.sin(p * 2);
    // 尾
    const spin = p;
    const tx = 52 + R(3 * Math.cos(spin)), ty = 30 + R(4 * Math.sin(spin));
    const curl = [];
    for (let i = 0; i <= 12; i++) { const a = i / 12 * 4.4; curl.push([tx + Math.cos(a) * (6 - i * 0.3), ty + Math.sin(a) * (6 - i * 0.3)]); }
    layer(() => curve(bez([40, 52], [58, 56], curl[0], 10).concat(curl.slice(1)), 3.2, 2, FUR));
    // マント
    layer(() => poly([[25, 30 + d], [43, 30 + d], [53 + R(2 * w), 55], [46, 53], [40, 58], [30, 56], [23, 58], [13 - R(w), 54]], CAPE));
    line(20, 52, 26, 37 + d, "#17603a"); line(46, 51, 42, 39 + d, "#0e3a2a");
    // 足
    layer(() => { seg(29, 48, 28, 58, 4.4, 3.4, FUR); seg(39, 48, 40, 58, 4.4, 3.4, FUR); });
    layer(() => { ell(26, 60, 5.4, 3, FUR); ell(42, 60, 5.4, 3, FUR); });
    put(23, 61, "#7a68a0"); put(26, 61, "#7a68a0"); put(42, 61, "#7a68a0"); put(45, 61, "#7a68a0");
    // 胴と胸の白斑
    layer(() => curve([[34, 34 + d], [34, 49]], 7.5, 9, FUR));
    layer(() => { poly([[29, 33 + d], [39, 33 + d], [37, 40 + R(d / 2)], [34, 46], [31, 40 + R(d / 2)]], ["#cdd2ea", "#eef0fa", "#ffffff"]); }, "#4a3a62");
    // 腕
    layer(() => curve([[28, 36 + d], [22, 42 + R(d / 2)], [30 - R(2 * bow), 43 + R(d / 3)]], 3.4, 2.8, FUR));
    layer(() => curve([[40, 36 + d], [48 + R(2 * bow), 40], [46 + R(5 * bow), 46 - R(4 * bow)]], 3.4, 2.8, FUR));
    // 頭
    const hy = 24 + d;
    layer(() => {
      poly([[21, hy - 1], [20, hy - 17], [32, hy - 9]], FUR.slice(1, 4));
      poly([[47, hy - 1], [48, hy - 17], [36, hy - 9]], FUR.slice(1, 4));
    });
    poly([[23, hy - 6], [22, hy - 13], [28, hy - 9]], "#d45a7c");
    poly([[45, hy - 6], [46, hy - 13], [40, hy - 9]], "#d45a7c");
    layer(() => { ell(34, hy, 14, 11.5, FUR); poly([[22, hy], [18, hy + 6], [25, hy + 8]], FUR.slice(1, 4)); poly([[46, hy], [50, hy + 6], [43, hy + 8]], FUR.slice(1, 4)); });
    if (bow > 0.55) {
      line(25, hy + 1, 27, hy + 3, "#ffd54a"); line(27, hy + 3, 30, hy + 1, "#ffd54a");
      line(38, hy + 1, 41, hy + 3, "#ffd54a"); line(41, hy + 3, 43, hy + 1, "#ffd54a");
    } else {
      for (const x of [28, 40]) {
        layer(() => ell(x, hy + 1, 3.8, 4, ["#8aa818", "#b8d820", "#e4f83c", "#fbff9a"]));
        rect(x - 0.4, hy - 1, 2, 6, "#14101c");
        put(x - 2, hy - 1, "#ffffff"); put(x - 1, hy - 1, "#ffffff"); put(x - 2, hy, "#ffffff");
      }
    }
    layer(() => ell(34, hy + 7, 5.5, 3, ["#4a3a62", "#63527e", "#7a68a0"]), "#231a30");
    rect(33, hy + 5, 3, 2, "#f48098"); put(34, hy + 7, K); line(32, hy + 8, 33, hy + 8, K); line(35, hy + 8, 36, hy + 8, K);
    for (const s of [-1, 1]) { line(34 + s * 8, hy + 6, 34 + s * 17, hy + 4, "#cdd2ea"); line(34 + s * 8, hy + 8, 34 + s * 16, hy + 9, "#cdd2ea"); }
    // 襟の留め具と王冠
    layer(() => ell(34, hy + 12, 2.4, 2.4, GOLD));
    layer(() => poly([[27, hy - 9], [27, hy - 18], [31, hy - 14], [34, hy - 19], [37, hy - 14], [41, hy - 18], [41, hy - 9]], GOLD.slice(1)));
    rect(28, hy - 11, 13, 1, "#c07a1c"); rect(33, hy - 13, 3, 2, "#d42e36"); put(29, hy - 12, "#62a2ec"); put(39, hy - 12, "#62a2ec");
    if (f % 24 < 10) spark(11, 16, 2, "#fff3a8"); else spark(58, 12, 2, "#fff3a8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return cait_sith_16bit;
},
function(){
const casquette_cap_16bit = (() => {
  // キャスケット帽
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = ["#8a4a14","#c07a1c","#eaa92a","#ffd54a","#fff3a8"];

  const TWEED = ["#6a4e3a", "#8e7052", "#b09474", "#d0b898", "#ecdcc0"];
  const CHECK = ["#2c1c1c", "#3e2a26", "#543a30", "#6e503e", "#8e7052"];
  function scene(f, p, t) {
    const u = (f % 24) / 24;
    const air = u < 0.6 ? Math.sin(u / 0.6 * Math.PI) : 0;
    const sq = u < 0.6 ? 0 : Math.sin((u - 0.6) / 0.4 * Math.PI);
    const dy = R(-8 * air + 2 * sq);
    const cx = 34, cy = 34 + dy + R(sq * 2), rx = 26 + sq * 2 - air, ry = 18 - sq * 3 + air;
    // 影
    layer(() => ell(34, 60, 20 - air * 7 + sq * 3, 2.6, "#aab2cc"), "#8f93b4");
    // つば
    layer(() => ell(34, cy + 14, 23 + sq, 8 - sq, CHECK));
    // クラウン
    layer(() => {
      ell(cx, cy, rx, ry, TWEED);
      ell(cx - 14, cy + 4, rx * 0.45, ry * 0.65, TWEED);
      ell(cx + 14, cy + 4, rx * 0.45, ry * 0.65, TWEED);
    });
    // 千鳥柄
    const tooth = ["##..#...", "###.....", "####....", "####...#", "#...", "....", ".#..", "..#."];
    const pattern = ["##..", "###.", ".###", "..##"];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = TWEED.indexOf(g[y * S + x]);
      if (i < 0) continue;
      const lx = ((x - cx + 64) % 6), ly = ((y - cy + 60) % 6);
      const dark = (lx < 3 && ly < 3) || (lx === 3 && ly === 0) || (lx === 0 && ly === 3) || (lx === 5 && ly === 2) || (lx === 2 && ly === 5);
      if (dark) put(x, y, CHECK[Math.min(4, i + 1)]);
    }
    // はぎ目
    const bx = cx, by = R(cy - ry + 5);
    for (const q of [[-rx + 2, 4], [-rx * 0.72, ry * 0.72], [-rx * 0.3, ry - 1], [rx * 0.3, ry - 1], [rx * 0.72, ry * 0.72], [rx - 2, 4], [-rx * 0.7, -ry * 0.55], [rx * 0.7, -ry * 0.55]]) {
      const path = bez([bx, by], [cx + q[0] * 0.85, by + (cy + q[1] - by) * 0.15], [cx + q[0], cy + q[1]], 12);
      for (let k = 0; k < 12; k++) line(path[k][0], path[k][1], path[k + 1][0], path[k + 1][1], "#2c1c1c");
      for (let k = 2; k < 10; k += 1) put(path[k][0] - 1, path[k][1], "#ecdcc0");
    }
    // 前帯とつば先
    layer(() => curve(bez([cx - 20, cy + 11], [cx, cy + 20], [cx + 20, cy + 11], 12), 2.4, 2.4, CHECK));
    layer(() => curve(bez([cx - 21, cy + 15], [cx, cy + 27], [cx + 21, cy + 15], 14), 2.6, 2.6, ["#3e2a26", "#6e503e", "#8e7052", "#b09474"]));
    for (const s of [-1, 1]) layer(() => ell(cx + s * 19, cy + 12, 2.2, 2.2, GOLD));
    // 天ボタン
    layer(() => ell(bx, by - 4 - R(air), 4, 3, CHECK.slice(1)));
    put(bx - 2, by - 5 - R(air), "#d0b898");
    if (sq > 0.5) { for (const s of [-1, 1]) { line(34 + s * 24, 58, 34 + s * 28, 56, "#8f93b4"); line(34 + s * 25, 61, 34 + s * 29, 61, "#8f93b4"); } }
    if (air > 0.7) spark(57, 12, 2, "#ffd54a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return casquette_cap_16bit;
},
function(){
const lurou_fan_16bit = (() => {
  // ルーローハン
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const GREEN = ["#143d2c","#1f6238","#348c42","#5cb84c","#a0e06a"];
  const WHITE = ["#8f93b4","#b8bdd6","#dadfee","#f2f4fb","#ffffff"];

  const BOWL = ["#1c2a66", "#2b479c", "#3f70cc", "#62a2ec", "#a8d6ff"];
  const RICE = ["#c4b8b8", "#dcd4cc", "#f2ece2", "#fffaf0", "#ffffff"];
  const PORK = ["#3a1408", "#62240a", "#8e3c0e", "#bc5e16", "#ee9a36"];
  function scene(f, p, t) {
    // 高台と碗の後ろ
    layer(() => box(23, 56, 23, 7, BOWL, 2));
    layer(() => ell(34, 36, 29, 10.5, WHITE));
    ell(34, 36, 26, 8.5, "#62a2ec");
    // 白飯
    layer(() => { ell(34, 33, 24, 11, RICE); ell(24, 32, 11, 8, RICE); ell(44, 31, 12, 9, RICE); });
    for (let i = 0; i < 30; i++) { const x = 12 + hash(i) * 44, y = 27 + hash(i + 40) * 13; put(x, y, "#c4b8b8"); put(x + 1, y, "#ffffff"); }
    // 青菜
    layer(() => { ell(15, 29, 5, 10, GREEN, -0.75); ell(21, 24, 4.5, 9, GREEN, -0.25); });
    line(19, 34, 12, 25, "#d8f8b0"); line(22, 32, 20, 18, "#d8f8b0");
    layer(() => { seg(19, 35, 17, 33, 3, 2.4, ["#8cb870", "#c4e4a0", "#e8f8cc"]); seg(23, 34, 22, 30, 2.8, 2, ["#8cb870", "#c4e4a0", "#e8f8cc"]); });
    // 刻み豚肉
    const meat = [[28, 26, 4], [35, 23, 4.4], [31, 31, 4.6], [39, 29, 4], [24, 36, 4], [38, 37, 4.4], [31, 39, 4], [45, 39, 3.8], [26, 30, 3.4], [34, 34, 4.2]];
    meat.forEach((m, i) => {
      layer(() => {
        poly([[m[0] - m[2], m[1] - 1], [m[0] - 1, m[1] - m[2]], [m[0] + m[2], m[1] - 2], [m[0] + m[2] - 1, m[1] + m[2] - 1], [m[0] - m[2] + 2, m[1] + m[2]]], PORK.slice(1, 5));
      }, "#3a1408");
      put(m[0] - 1, m[1] - m[2] + 2, "#ffd27a"); put(m[0], m[1] - m[2] + 2, "#ffd27a");
      if (i % 2) line(m[0] - 2, m[1] + 1, m[0] + 1, m[1] + 2, "#f4d8a0");
    });
    // たれ
    for (const s of [[20, 40], [42, 42], [27, 43], [49, 37], [35, 43]]) { rect(s[0], s[1], 3, 2, "#8e3c0e"); put(s[0] + 1, s[1] + 2, "#bc5e16"); }
    // 煮卵
    layer(() => ell(47, 27, 9.5, 11.5, ["#a85a1c", "#d8904a", "#f4c884", "#fce4b8"], 0.45), "#3a1408");
    layer(() => ell(47, 27, 7.4, 9.4, ["#c8b090", "#efe0c4", "#fffaea", "#ffffff"], 0.45), "#d8904a");
    layer(() => ell(46.5, 28, 4.8, 5.8, ["#b84a08", "#e47410", "#ff9c20", "#ffc840", "#ffe878"], 0.45), "#e47410");
    put(44, 25, "#ffffff"); put(45, 25, "#ffffff"); put(44, 26, "#ffffff");
    // 碗の手前
    layer(() => {
      area(5, 36, 63, 58, (x, y) => {
        const nx = (x - 34) / 29, rim = 36 + 9.5 * Math.sqrt(Math.max(0, 1 - nx * nx));
        const ny = (y - 36) / 22;
        if (y < rim || nx * nx + ny * ny > 1) return null;
        return pick(BOWL, 0.92 - Math.abs(nx + 0.35) * 0.6 - ny * 0.3);
      });
    });
    for (let x = 6; x <= 62; x++) {
      const nx = (x - 34) / 29, rim = 36 + 9.5 * Math.sqrt(Math.max(0, 1 - nx * nx));
      put(x, R(rim), "#ffffff"); put(x, R(rim) + 1, "#dadfee");
      if (x % 6 < 3 && x > 11 && x < 57) { put(x, R(rim) + 4, "#fffaf0"); put(x, R(rim) + 6, "#fffaf0"); }
    }
    line(13, 49, 18, 54, "#a8d6ff");
    // 艶
    const gx = t * 40;
    for (const m of meat) {
      const k = m[0] - 22 - gx + 8;
      if (Math.abs(k) < 5) { put(m[0] + 1, m[1] - 1, "#ffffff"); put(m[0] + 2, m[1] - 1, "#fff0b0"); put(m[0] + 1, m[1], "#fff0b0"); }
    }
    if (f % 24 < 9) spark(51, 21, 2, "#fff3a8");
    // 湯気
    for (let i = 0; i < 2; i++) for (let k = 0; k < 9; k++) {
      const v = (k + (f % 8) / 2) / 11;
      const x = 29 + i * 11 + Math.sin(v * 8 + i * 2) * 2.4, y = 18 - v * 13;
      if ((k + i) % 4 !== 3) { dot(x, y, "#b8bdd6"); dot(x + 1, y, "#dadfee"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return lurou_fan_16bit;
},
function(){
const bar_counter_16bit = (() => {
  // 小さなバーカウンター

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const WOOD = ["#4a1f16", "#7a3820", "#a9562a", "#d07f3c", "#f0ad5c"];
  const DARK = ["#2e1620", "#47222a", "#63322e", "#834634"];
  const BRASS = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  // 後ろの棚
  box(10, 6, 48, 27, DARK);
  rect(13, 9, 42, 21, "#341a26");
  const cols = [["#8e1c34", "#d0344a", "#ff7a70"], ["#1d6b46", "#32a862", "#8ce29a"], ["#2a4a9a", "#3f7ad8", "#90c4ff"], ["#8a5412", "#e09a22", "#ffe066"], ["#59307e", "#8c50bc", "#cf9af0"]];
  const on = Math.floor(f / 48 * 5);
  cols.forEach((c, i) => {
    const x = 14 + i * 8, h = i % 2 ? 2 : 0;
    const r = i === on ? [c[1], c[2], "#ffffff"] : c;
    part(() => {
      cyl(x + 2, 11 + h, 3, 6, r);
      cyl(x, 17 + h, 7, 13 - h, r);
      rect(x + 2, 10 + h, 3, 2, "#ffcb3d");
      rect(x + 1, 22, 5, 4, i === on ? "#fffff0" : "#ecd9bc");
      rect(x + 3, 23, 1, 2, c[0]);
      rect(x + 1, 18 + h, 1, 3, "#ffffff");
    });
    if (i === on) spark(x + 6, 12 + h, 2, "#ffe466");
  });
  part(() => box(9, 30, 50, 3, WOOD));
  // 前面の腰板
  part(() => {
    box(8, 44, 52, 17, WOOD.slice(0, 4));
    for (let i = 0; i < 4; i++) box(11 + i * 12, 47, 10, 9, DARK);
  });
  part(() => {
    box(5, 38, 58, 6, WOOD);
    line(8, 40, 30, 40, "#ffd58c");
    line(40, 41, 52, 41, "#ffd58c");
  });
  part(() => {
    for (const x of [10, 33, 56]) rect(x, 55, 2, 5, BRASS[1]);
    cyl(6, 57, 56, 2, [BRASS[2]]);
    line(6, 57, 61, 57, BRASS[3]);
  });
  // すべるグラス
  const gx = Math.round(34 + 19 * Math.sin(a));
  part(() => {
    cyl(gx - 4, 30, 9, 10, ["#8fb8d8", "#cde8f8", "#eefaff"]);
    cyl(gx - 3, 33, 7, 6, ["#a84e10", "#e8901c", "#ffc43c"]);
    rect(gx - 3, 32, 7, 2, "#fff6d8");
    rect(gx - 2, 34, 1, 4, "#ffffff");
  });
  const v = Math.cos(a) >= 0 ? -1 : 1;
  if (Math.abs(Math.cos(a)) > 0.5) for (let k = 0; k < 3; k++) dot(gx + v * (7 + k), 37, "#fff0cc");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bar_counter_16bit;
},
function(){
const tactile_paving_16bit = (() => {
  // 点字ブロック

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const Y = ["#a86a08", "#d99a0c", "#ffc81a", "#ffdf4a", "#fff29a"];
  const pt = (u, v) => [34 + (u - 0.5) * (42 + 15 * v), 8 + v * 47];
  poly([pt(0, 1), pt(1, 1), [62, 61], [5, 61]], ["#8a5808", "#b87a0a"]);
  part(() => poly([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], [Y[2], Y[2], Y[2], Y[3]]));
  for (const v of [0.34, 0.66]) line(...pt(0.01, v), ...pt(0.99, v), Y[0]);
  line(...pt(0.01, 0.99), ...pt(0.99, 0.99), Y[4]);
  const pos = 1.15 - f / 48 * 1.35;
  const glow = v => Math.abs(v - pos) < 0.11;
  // 線状の突起
  for (const [v0, v1] of [[0.05, 0.29], [0.39, 0.61]]) {
    for (let i = 0; i < 4; i++) {
      const u = 0.14 + i * 0.24, on = glow((v0 + v1) / 2);
      const p = pt(u, v0), q = pt(u, v1), w = 1.7 + v0;
      seg(p[0] + 1.6, p[1] + 1.6, q[0] + 1.6, q[1] + 1.6, w, w + 0.3, Y[0]);
      part(() => seg(p[0], p[1], q[0], q[1], w, w + 0.3, on ? ["#ffdf4a", "#fff29a", "#fffbd8", "#ffffff"] : [Y[1], Y[2], Y[3], Y[4]]), Y[0]);
    }
  }
  // 点状の突起
  for (const v of [0.75, 0.9]) {
    for (let i = 0; i < 5; i++) {
      const p = pt(0.1 + i * 0.2, v), on = glow(v);
      ell(p[0] + 1, p[1] + 1.5, 3.6, 3, Y[0]);
      part(() => ell(p[0], p[1], 3.4, 2.8, on ? ["#ffdf4a", "#fff29a", "#fffbd8", "#ffffff"] : [Y[1], Y[2], Y[3], Y[4]]), Y[0]);
    }
  }
  if (pos > 0 && pos < 1) {
    const l = pt(0, pos), r = pt(1, pos);
    spark(l[0] + 1, l[1], 2, "#fff29a");
    spark(r[0] - 1, r[1], 2, "#fff29a");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tactile_paving_16bit;
},
function(){
const great_aquarium_tank_16bit = (() => {
  // 水族館の大水槽

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const WALL = ["#10142a", "#1a2040", "#2a3360", "#3d4a80"];
  box(5, 7, 58, 54, WALL);
  // 水槽
  const sea = ["#8ee6f2", "#4fc4e8", "#2c9ad8", "#1f74bc", "#1a579a", "#143e78"];
  area(9, 11, 58, 47, (x, y) => {
    const t = (y - 11) / 37 * 5.99 + ((x + y) % 2 ? 0.2 : -0.2);
    return sea[Math.max(0, Math.min(5, Math.floor(t)))];
  });
  const inside = (x, y, c) => { if (x >= 9 && x <= 58 && y >= 11 && y <= 47) put(x, y, c); };
  // 光の網目
  for (let x = 9; x <= 58; x++) {
    inside(x, 14 + Math.round(2 * Math.sin(x * 0.45 + a)), "#d8fbff");
    inside(x, 18 + Math.round(2 * Math.sin(x * 0.38 - a * 2 + 2)), "#8ee6f2");
    if ((x + Math.floor(f / 4)) % 9 < 2) for (let y = 12; y < 17; y++) inside(x + (y - 12 >> 1), y, "#d8fbff");
  }
  // 奥の大きな魚影
  const bx = Math.round(33 + 10 * Math.sin(a)), by = 24 + Math.round(Math.sin(a * 2));
  poly([[bx - 11, by], [bx - 3, by - 3], [bx + 2, by - 7], [bx + 3, by - 3], [bx + 8, by - 1], [bx + 13, by - 5], [bx + 12, by + 4], [bx + 7, by + 1], [bx - 3, by + 3]], "#1a579a");
  put(bx - 7, by - 1, "#8ee6f2");
  // 魚の群れ
  const fish = [[0, 29, 1], [7, 33, 0], [13, 27, 0], [17, 36, 1], [25, 31, 0], [31, 37, 0], [38, 28, 1]];
  for (const [o, y, c] of fish) {
    const x = 9 + ((o + f) % 48) * 54 / 48 - 3, yy = y + Math.round(Math.sin(a * 2 + o));
    const col = c ? "#ffd04a" : "#e8f6ff", sh = c ? "#e07a18" : "#8fb4d8";
    for (let i = 0; i < 5; i++) inside(Math.round(x) + i, yy, col);
    for (let i = 1; i < 4; i++) { inside(Math.round(x) + i, yy - 1, col); inside(Math.round(x) + i, yy + 1, sh); }
    inside(Math.round(x) - 1, yy - 1, sh); inside(Math.round(x) - 1, yy + 1, sh);
    inside(Math.round(x) + 3, yy, K);
  }
  // 岩と海藻
  const ROCK = ["#2a2840", "#4a4a68", "#6e7290", "#9aa4bc"];
  for (let i = 0; i < 3; i++) {
    const x = [22, 45, 49][i];
    for (let y = 46; y > 32 + i * 3; y--) {
      const xx = x + Math.round(1.5 * Math.sin(y * 0.6 + a * 2 + i));
      inside(xx, y, "#2fa860"); inside(xx + 1, y, "#1c7048");
    }
  }
  part(() => {
    ell(13, 46, 6, 8, ROCK);
    ell(20, 47, 6, 4, ROCK);
    ell(54, 45, 6, 9, ROCK);
    ell(47, 48, 6, 4, ROCK);
    rect(9, 47, 50, 2, "#c9a870");
  });
  for (let i = 0; i < 6; i++) {
    const p = (f / 48 + i * 0.37) % 1;
    const x = [15, 17, 41, 43, 30, 52][i] + Math.round(Math.sin(p * 12 + i)), y = Math.round(45 - p * 32);
    inside(x, y, "#ffffff"); if (i % 2) inside(x + 1, y, "#bff0ff");
  }
  // 柱と床
  box(8, 9, 52, 2, WALL.slice(1));
  box(8, 49, 52, 2, ["#2a3360", "#55649c", "#7c90c8"]);
  rect(26, 11, 1, 38, "#2a3360");
  rect(42, 11, 1, 38, "#2a3360");
  for (let y = 52; y < 60; y += 2)
    for (let x = 12; x < 57; x++)
      if ((x + y + Math.floor(f / 6)) % 7 < 3) put(x, y, y < 56 ? "#2c6a98" : "#1f4a72");
  // 見上げる人影
  part(() => {
    ell(34, 47, 3.5, 3.5, "#0c0e1c");
    poly([[29, 60], [30, 52], [33, 50], [36, 50], [39, 52], [40, 60]], "#0c0e1c");
    ell(41, 52, 2.3, 2.3, "#0c0e1c");
    poly([[39, 60], [39, 55], [43, 55], [44, 60]], "#0c0e1c");
  }, "#6ab4e8");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return great_aquarium_tank_16bit;
},
function(){
const sand_spit_16bit = (() => {
  // 砂の岬

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const SEA = ["#1a5c9c", "#2478bc", "#3096d4", "#46b4e4"];
  ell(34, 42, 28, 17.5, ["#14447c", "#1a5c9c"]);
  ell(34, 39, 28, 18, SEA);
  // さざ波
  for (let i = 0; i < 9; i++) {
    const x = [12, 20, 14, 26, 53, 55, 46, 52, 32][i], y = [33, 26, 41, 34, 38, 46, 53, 30, 23][i];
    const o = Math.round(2 * Math.sin(a + i * 1.7));
    line(x + o, y, x + o + 3, y, "#7cd4f4");
  }
  const bez = t => {
    const u = 1 - t;
    return [u * u * 18 + 2 * u * t * 50 + t * t * 31, u * u * 49 + 2 * u * t * 49 + t * t * 22];
  };
  const wid = t => 6.5 * (1 - t) + 1.3;
  // 浅瀬と寄せる波
  const w = 1.6 + 1.5 * Math.sin(a * 2);
  for (let i = 0; i <= 30; i++) {
    const t = i / 30, p = bez(t);
    ell(p[0], p[1] + 1, wid(t) + 3.5, wid(t) + 2.5, "#6fd8e0");
  }
  for (let i = 0; i <= 30; i++) {
    const t = i / 30, p = bez(t);
    ell(p[0], p[1] + 0.5, wid(t) + w, wid(t) + w * 0.8, "#ffffff");
  }
  for (let i = 0; i <= 30; i++) {
    const t = i / 30, p = bez(t);
    ell(p[0], p[1] + 0.5, wid(t) + w - 1.1, wid(t) + w * 0.8 - 1.1, "#8ee4e8");
  }
  part(() => {
    for (let i = 0; i <= 30; i++) { const t = i / 30, p = bez(t); ell(p[0], p[1] + 1, wid(t), wid(t) * 0.85, "#c99a5c"); }
    for (let i = 0; i <= 30; i++) { const t = i / 30, p = bez(t); ell(p[0], p[1], wid(t) - 0.4, wid(t) * 0.8 - 0.3, "#f2d596"); }
    for (let i = 0; i <= 30; i++) { const t = i / 30, p = bez(t); ell(p[0] - 1, p[1] - 1, wid(t) * 0.45, wid(t) * 0.35, "#fff0c0"); }
  }, "#9a7444");
  // 松
  const PINE = ["#14402c", "#1f6038", "#338a46", "#5cb45a"];
  const sw = Math.round(Math.sin(a));
  const pine = (x, y, h, s) => {
    part(() => seg(x, y, x + 2, y - h, 1.6, 1, ["#4a2418", "#7a4022", "#a8602c"]));
    part(() => ell(x - 2 + sw, y - h * 0.55, 7 * s, 3.2 * s, PINE));
    part(() => ell(x + 5 + sw, y - h * 0.75, 7 * s, 3.2 * s, PINE));
    part(() => ell(x + 1 + sw, y - h - 1, 7.5 * s, 3.8 * s, PINE));
    for (let i = -4; i <= 4; i += 3) put(x + 1 + i * s + sw, y - h - 2, "#8cd46c");
  };
  pine(40, 29, 17, 1);
  for (let i = 0; i < 3; i++) {
    const t = 0.2 + i * 0.22, p = bez(t);
    put(p[0], p[1], "#b08450");
    if ((f + i * 16) % 48 < 8) spark([10, 56, 22][i], [30, 33, 27][i], 1, "#c8f4ff");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return sand_spit_16bit;
},
function(){
const angklung_16bit = (() => {
  // アンクルン

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const WOOD = ["#4a1f16", "#7a3820", "#a9562a", "#d07f3c", "#f0ad5c"];
  const BAM = ["#8a5a14", "#bc8a24", "#e4b63e", "#f8d868", "#fff2a8"];
  const sw = Math.sin(a * 4) * 2.4;
  const dx = Math.round(sw), lag = Math.round(Math.sin(a * 4 - 1.3) * 1.6);
  // 枠
  part(() => {
    for (const x of [12, 53]) seg(x, 56, x + dx, 11, 2, 1.8, WOOD);
    seg(32 + dx, 9, 32, 55, 0.9, 0.9, WOOD);
  });
  part(() => seg(10 + dx, 12, 55 + dx, 12, 2.6, 2.6, WOOD));
  const tubes = [[18, 17, 9], [28, 24, 8], [37, 30, 7], [46, 36, 6]];
  tubes.forEach(([x, top, w], i) => {
    const o = dx + lag, bx = x + Math.round(o * 0.5);
    line(x + dx + 2, 13, bx + 2, top, "#5a2c18");
    part(() => {
      cyl(bx, top + 10, w, 43 - top, BAM);
      cyl(bx + 1, top + 2, Math.ceil(w / 2), 9, BAM);
      ell(bx + 1 + w / 4, top + 3, w / 4 + 0.3, 3, BAM);
      rect(bx + 2, top + 4, Math.ceil(w / 2) - 2, 6, "#8a5a14");
      rect(bx + 2, top + 9, Math.ceil(w / 2) - 2, 1, "#5a3410");
      rect(bx + Math.ceil(w / 2) + 1, top + 10, w - Math.ceil(w / 2) - 2, 2, "#5a3410");
      rect(bx, top + 16, w, 1, BAM[0]);
      rect(bx, top + 17, w, 1, BAM[4]);
      rect(bx, 50, w, 2, "#7a2a20");
      rect(bx + 2, top + 20, 1, Math.max(2, 26 - top), "#fff8d0");
    });
  });
  part(() => {
    box(6 + dx, 52, 54, 6, WOOD);
    for (const x of [13, 32, 51]) rect(x + dx, 53, 2, 4, "#3a1810");
  });
  // 音の粒
  for (let i = 0; i < 4; i++) {
    const p = (f / 24 + i * 0.25) % 1;
    if (p > 0.85) continue;
    const s = i % 2 ? 1 : -1;
    const x = Math.round(34 + s * (19 + p * 7)), y = Math.round(34 - p * 14 + (i > 1 ? 14 : 0));
    const c = ["#ff6a58", "#3fa8ff", "#ffcb3d", "#5cd47a"][i];
    for (const [u, v] of [[0, 3], [1, 3], [0, 4], [1, 4], [2, 3], [2, 2], [2, 1], [2, 0], [3, 1]]) dot(x + u, y + v, c);
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return angklung_16bit;
}
]);
