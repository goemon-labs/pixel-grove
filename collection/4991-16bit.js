window.pixelBatch("4991-16bit",[
function(){
const hair_follicle_16bit = (() => {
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
  const beat = f % 12 < 3 ? 1 : 0;
  G(() => {
    R(7, 27, 58, 39, (x, y) => {
      const w = Math.round(1.5 * Math.sin(x * 0.28));
      if (y < 30 + w) return "#e8a47c";
      if (y < 34 + w) return "#ffd0a8";
      if (y < 36 + w) return "#d87c7c";
      if (y < 55 + w) return (x * 7 + y * 13) % 29 === 0 ? "#d46478" : "#f49a9c";
      return "#e8b040";
    });
  });
  for (const [x, y] of [[11, 60], [19, 62], [27, 60], [53, 60], [60, 62], [45, 63], [36, 64]]) {
    E(x, y, 3.8, 3.2, ["#d89420", "#f8c438", "#ffe068", "#fff6b0"]);
  }
  T([[8, 51], [16, 47], [25, 52], [33, 56], [40, 60]], 1.3, 1.3, "#d02c3c");
  T([[8, 54], [18, 51], [26, 55], [34, 59]], 1.2, 1.2, "#4464c8");
  G(() => T([[32, 28], [36, 36], [40, 46], [42, 52]], 4.5, 6, ["#a84c5c", "#cc6c74", "#e89090"]));
  G(() => E(43, 54, 8 + beat, 7.5 + beat, ["#8c3450", "#b85068", "#dc7884", "#f8a4a4"]));
  E(43, 54, 5.5, 5, ["#3c1c24", "#5c2c2c", "#80443c"]);
  G(() => E(43, 59, 2.6, 2.6, ["#b01c34", "#e43c50", "#ff8088"]));
  G(() => {
    for (const [x, y, r] of [[47, 39, 4], [52, 42, 4.2], [51, 36, 3.6], [55, 37, 3]]) {
      G(() => E(x, y, r, r, ["#b88408", "#e8b418", "#ffd83c", "#fff48c"]), "#8a5c08");
    }
  }, "#6a3c10");
  T([[45, 40], [39, 38]], 1.2, 1.2, "#ffd83c");
  const g1 = f < 36 ? f / 36 : (48 - f) / 12;
  const top = 15 - Math.round(10 * g1);
  const lean = Math.round(Math.sin(ph) * 1);
  G(() => T([[42, 53], [39, 44], [35, 36], [31, 28], [27, 20], [24 + lean - g1 * 2, top]], 3, 1, ["#120c16", "#2a2030", "#4c3c50", "#80708c"]), "#140c18");
  D(30, 23, "#a494b0"); D(29, 22, "#a494b0"); D(33, 30, "#a494b0");
  for (const [x, y] of [[12, 32], [20, 31], [50, 32], [58, 31], [15, 41], [60, 48], [22, 43]]) { D(x, y, "#b85868"); D(x + 1, y, "#b85868"); }
  L(9, 28, 17, 27, "#ffe4cc"); L(48, 28, 56, 28, "#ffe4cc");
  if (beat) { spark(33, 55, 1, "#ffb0b8"); spark(53, 52, 1, "#ffb0b8"); }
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
return hair_follicle_16bit;
},
function(){
const bungee_tower_16bit = (() => {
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

  function scene(f, ph) {
  const steel = ["#8c2c20", "#c84428", "#f06c34", "#ffa45c"];
  G(() => E(38, 64, 31, 3.6, ["#2c6c34", "#449c44", "#6cc454"]));
  R(42, 63, 22, 2, "#4cb4e8"); R(46, 63, 8, 1, "#c8f0ff");
  G(() => {
    T([[13, 63], [18, 12]], 1.7, 1.5, steel);
    T([[33, 63], [28, 12]], 1.7, 1.5, steel);
    for (let y = 12; y < 62; y += 10) {
      const a = 18 - (y - 12) * 0.098, b = 28 + (y - 12) * 0.098;
      L(a, y, b + 1, y + 10, steel[1]); L(b, y, a - 1, y + 10, steel[1]); L(a, y, b, y, steel[2]);
    }
  });
  G(() => {
    R(11, 11, 34, 4, (x, y) => y === 11 ? "#f4f6ff" : y === 14 ? "#707898" : "#b4bcd8");
    T([[30, 12], [53, 10]], 1.4, 1.2, ["#707898", "#b4bcd8", "#f4f6ff"]);
  });
  for (let x = 12; x <= 40; x += 7) R(x, 6, 1, 5, "#707898");
  R(12, 6, 29, 1, "#b4bcd8");
  L(23, 6, 52, 10, "#584c60");
  G(() => P([[14, 6], [14, 2], [22, 4]], "#ffd83c"));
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
    L(px, py, nx, ny, k % 2 ? "#f8d038" : "#3c3450");
    px = nx; py = ny;
  }
  G(() => {
    T([[x, y + 1], [x, y + 3]], 1.4, 1.4, "#3c5cb0");
    T([[x, y + 3], [x, y + 7]], 2.6, 2.6, ["#a01c30", "#e43c44", "#ff7c6c"]);
    T([[x - 2, y + 5], [x - 6, y + (f % 8 < 4 ? 8 : 10)]], 1, 1, "#f8c49a");
    T([[x + 2, y + 5], [x + 6, y + (f % 8 < 4 ? 10 : 8)]], 1, 1, "#f8c49a");
    E(x, y + 10, 3.2, 3.2, ["#d08858", "#f8c49a", "#ffe0bc"]);
    R(x - 3, y + 11, 7, 3, "#ffd83c");
  });
  D(x - 1, y + 9, K); D(x + 1, y + 9, K);
  if (f >= 6 && f < 14) for (const s of [-4, 4]) L(x + s, y - 8, x + s, y - 3, "#8cc8f0");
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
return bungee_tower_16bit;
},
function(){
const electric_mosquito_coil_16bit = (() => {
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
  function cyl(x0, w, ramp) {
    return x => pick(ramp, 1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }

  function scene(f, ph) {
  const white = ["#8c94b4", "#b8c0dc", "#dce2f4", "#f4f6ff", "#ffffff"];
  G(() => E(28, 62, 20, 4, white.slice(0, 4)));
  G(() => {
    P([[15, 34], [41, 34], [45, 61], [11, 61]], cyl(11, 34, white));
  });
  G(() => {
    R(17, 42, 22, 17, (x, y) => x < 20 ? "#e8fbff" : x > 35 ? "#78b4cc" : "#b4e0ec");
  }, "#586488");
  const wave = x => 47 + Math.round(Math.sin(x * 0.45 + ph * 2));
  fill(18, 45, 37, 57, (x, y) => y < wave(x) ? null : y === wave(x) ? "#d8fff4" : x > 33 ? "#4c9cb0" : x < 22 ? "#a4ecdc" : "#74d0c4");
  R(27, 40, 3, 16, "#8a6c50"); R(27, 40, 1, 16, "#c8a880");
  for (let i = 0; i < 3; i++) {
    const t = (f + i * 16) % 48;
    D(22 + i * 6, 56 - Math.floor(t / 6), "#ffffff");
  }
  L(19, 43, 19, 54, "#ffffff"); D(21, 43, "#ffffff");
  G(() => {
    E(28, 32, 15, 8, white);
    R(13, 31, 31, 6, cyl(13, 31, white));
  }, "#586488");
  G(() => E(28, 24, 8, 3.6, white.slice(1)));
  R(23, 23, 11, 1, "#586488"); R(24, 25, 9, 1, "#586488");
  const lit = f % 16 < 12;
  G(() => E(28, 34, 2.6, 2.6, lit ? ["#149c48", "#34e070", "#b4ffc8"] : ["#0c5c30", "#1c9450", "#54c87c"]));
  if (lit) { X(28, 30, "#54e888"); X(32, 34, "#54e888"); X(24, 34, "#54e888"); }
  for (let i = 0; i < 3; i++) {
    const p = ((f + i * 16) % 48) / 48;
    const r = 5 + p * 15;
    for (let a = -2.5; a <= -0.62; a += 0.9 / r) {
      const wob = Math.sin(a * 9) * 0.8;
      X(28 + Math.cos(a) * (r + wob), 23 + Math.sin(a) * (r + wob) * 0.95, p < 0.5 ? "#6cc8e8" : "#a8e0f4");
    }
  }
  const u = f / 48;
  const mx = Math.round(52 + 9 * Math.sin(u * Math.PI) + Math.sin(ph * 6));
  const my = Math.round(34 - 20 * Math.sin(u * Math.PI) + 2 * Math.sin(ph * 5));
  G(() => {
    E(mx, my, 3.4, 2, ["#1c1828", "#443c54", "#74688c"]);
    E(mx - 4, my - 1, 2, 2, ["#1c1828", "#443c54"]);
  });
  const w = f % 4 < 2;
  G(() => E(mx + 1, my - (w ? 5 : 3), 2.2, w ? 3 : 1.6, "#d4ecff"), "#6c84b0");
  L(mx - 5, my + 1, mx - 9, my + 3, "#251728");
  L(mx - 1, my + 2, mx - 3, my + 7, "#251728"); L(mx + 1, my + 2, mx + 2, my + 7, "#251728");
  D(mx - 5, my - 2, "#ff5c4c");
  if (f % 12 < 6) { X(mx + 6, my - 6, "#4cb4f0"); X(mx + 6, my - 5, "#4cb4f0"); X(mx + 6, my - 4, "#a8e0f4"); }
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
return electric_mosquito_coil_16bit;
},
function(){
const hirezake_16bit = (() => {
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
  const clay = ["#1c2448", "#2c3c6c", "#40589c", "#6484c4", "#a4c0f0"];
  const t = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : f < 44 ? (44 - f) / 8 : 0;
  const lift = Math.round(16 * t);
  G(() => E(34, 63, 22, 3.6, ["#6e3a1c", "#9c5c2c", "#c8884c", "#e8b474"]));
  G(() => {
    P([[14, 33], [54, 33], [51, 58], [47, 62], [21, 62], [17, 58]], cyl(14, 40, clay));
  });
  R(17, 45, 35, 2, "#e4e8f4"); R(17, 49, 35, 1, "#e4e8f4");
  for (let x = 20; x < 50; x += 7) { L(x, 57, x + 3, 53, "#c8d4f4"); L(x + 3, 53, x + 6, 57, "#c8d4f4"); }
  L(19, 36, 20, 43, clay[4]);
  G(() => E(34, 33, 20, 5.5, clay.slice(1)));
  E(34, 33, 17, 4, "#8a5008");
  E(34, 34, 16, 3, ["#c07c0c", "#e8a41c", "#ffc83c", "#ffe884"]);
  L(24, 34, 30, 35, "#fff4b0");
  G(() => {
    P([[36, 35], [39, 22], [43, 26], [47, 23], [49, 27], [53, 26], [46, 35]], (x, y) => y < 25 ? "#3c1c10" : y < 29 ? "#80441c" : "#b87430");
    L(40, 34, 40, 25, "#e8b464"); L(42, 34, 46, 26, "#e8b464"); L(44, 34, 51, 27, "#e8b464");
  });
  R(36, 35, 11, 1, "#ffc83c");
  if (t > 0.9) {
    const k = f - 16;
    const h = k < 4 ? 6 + k * 2 : k > 14 ? 14 - (k - 14) * 2 : 13 + (f % 3);
    const s = [0, 2, 0, -2][f % 4];
    G(() => {
      P([[18, 33], [20, 29], [21 + s, 33 - h * 0.7], [24, 29], [27 + s, 33 - h], [29, 27], [33 - s, 33 - h * 0.65], [34, 29], [35, 33], [27, 36]], "#2c74f0");
      P([[21, 33], [23, 30], [26 + s, 33 - h * 0.65], [29, 29], [32, 32], [27, 34]], "#5cd0ff");
      E(27, 32, 3, 2.4, "#e0fcff");
    }, "#14347c");
    X(20 - s, 20, "#8cd8ff"); X(35 + s, 17, "#8cd8ff");
  }
  const ly = 30 - lift, lx = 34 - Math.round(6 * t);
  G(() => {
    E(lx, ly - 2, 19, 6, clay);
    R(lx - 18, ly - 1, 37, 2, cyl(lx - 18, 37, clay));
  });
  G(() => E(lx, ly - 8, 6, 2.8, clay.slice(1)));
  R(lx - 14, ly - 2, 5, 1, clay[4]); R(lx - 3, ly - 9, 3, 1, "#e4eeff");
  L(lx - 10, ly, lx + 10, ly, "#e4e8f4");
  if (t < 0.5) { steam(52, 24, f, 13, 2); steam(14, 24, f + 12, 13, 2); }
  else { steam(52, 30, f, 13, 3); }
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
return hirezake_16bit;
},
function(){
const fukusuke_doll_16bit = (() => {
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
  function spark(x, y, r, c, c2) {
    X(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const q = k === r ? (c || "#ffcf3f") : (c2 || "#fff6c8");
      X(x - k, y, q); X(x + k, y, q); X(x, y - k, q); X(x, y + k, q);
    }
  }

  function scene(f, ph) {
  const t = f < 10 ? 0 : f < 20 ? (f - 10) / 10 : f < 30 ? 1 : f < 40 ? (40 - f) / 10 : 0;
  const b = t * t * (3 - 2 * t);
  const d = Math.round(11 * b);
  const skinc = ["#c08870", "#e8b494", "#fcd8bc", "#fff0e0"];
  const teal = ["#0c3c4c", "#14606c", "#20848c", "#48b4ac"];
  const hair = ["#120c1c", "#2c2440", "#544870"];
  G(() => {
    P([[7, 56], [65, 56], [68, 63], [62, 66], [10, 66], [4, 63]], (x, y) => y < 59 ? "#e8484c" : y < 63 ? "#c02838" : "#8a1428");
  });
  for (const x of [6, 66]) G(() => E(x, 63, 2, 2.6, ["#c88c10", "#f8c428", "#ffe878"]));
  G(() => P([[18, 46], [54, 46], [61, 56], [54, 61], [18, 61], [11, 56]], (x, y) => y > 57 ? "#3c3c60" : x % 5 === 0 ? "#7878a0" : "#585884"));
  G(() => P([[24, 40], [48, 40], [50, 55], [22, 55]], cyl(22, 28, ["#8a8cac", "#c8cce0", "#eef0fa", "#ffffff"])));
  const sy = 38 + Math.round(5 * b);
  G(() => {
    P([[8, sy], [26, sy - 3], [34, 55], [22, 55], [18, sy + 9]], cyl(8, 26, teal));
    P([[64, sy], [46, sy - 3], [38, 55], [50, 55], [54, sy + 9]], cyl(46, 26, teal));
  }, "#08242c");
  L(10, sy, 25, sy - 2, "#f8d048"); L(47, sy - 2, 62, sy, "#f8d048");
  for (const x of [19, 53]) { E(x, sy + 4, 2.4, 2.4, "#f4f6ff"); D(x, sy + 4, "#c02838"); }
  G(() => R(24, 53, 24, 4, "#e8b838"));
  R(26, 54, 20, 1, "#fff0a0");
  G(() => { E(29, 58, 5, 3, skinc); E(43, 58, 5, 3, skinc); });
  L(29, 57, 29, 59, skinc[0]); L(43, 57, 43, 59, skinc[0]);
  const hy = 28 + d * 0.8;
  G(() => { E(16, hy + 4, 4, 6, skinc); E(56, hy + 4, 4, 6, skinc); });
  R(15, hy + 3, 2, 4, skinc[0]); R(55, hy + 3, 2, 4, skinc[0]);
  G(() => E(36, hy, 19, 17 - b * 2, skinc));
  G(() => {
    fill(15, hy - 20, 57, hy + 2, (x, y) => {
      const nx = (x - 36) / 19.6, ny = (y - hy) / (17.6 - b * 2);
      if (nx * nx + ny * ny > 1.05) return null;
      const line = hy - 10 + Math.round(9 * b) + Math.round(8 * nx * nx * nx * nx);
      if (y > line) return null;
      return pick(hair, 0.7 - nx * 0.5 - ny * 0.2 - 0.3);
    });
  });
  L(24, hy - 13 + d / 4, 29, hy - 15 + d / 4, "#8878a8");
  const ky = hy - 19 + Math.round(7 * b);
  G(() => { T([[36, ky + 2], [36, ky - 2 + b * 3], [36, ky - 4 + b * 9]], 2.6, 2.2, hair); });
  G(() => R(33, ky, 7, 2, "#f4f6ff"));
  const ey = hy + 1 + Math.round(3 * b);
  if (b > 0.35) {
    for (const x of [27, 45]) { L(x - 3, ey + 2, x, ey + 3, K); L(x, ey + 3, x + 3, ey + 2, K); }
  } else {
    for (const x of [27, 45]) { E(x, ey + 1, 2.4, 3, "#251728"); R(x - 1, ey - 1, 2, 2, "#ffffff"); L(x - 3, ey - 5, x + 2, ey - 5, "#3c2c40"); }
  }
  E(23, ey + 6, 3, 1.6, "#f89090"); E(49, ey + 6, 3, 1.6, "#f89090");
  D(36, ey + 4, skinc[0]); D(35, ey + 5, skinc[0]);
  L(33, ey + 8, 35, ey + 9, "#b02830"); L(35, ey + 9, 37, ey + 9, "#b02830"); L(37, ey + 9, 39, ey + 8, "#b02830");
  if (f >= 30 && f < 46) {
    const k = f - 30;
    spark(8 + (k >> 2), 20 - (k >> 1), 2);
    spark(64 - (k >> 2), 26 - (k >> 1), 2);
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
return fukusuke_doll_16bit;
},
function(){
const corner_flag_16bit = (() => {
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
  G(() => {
    P([[3, 52], [24, 42], [68, 54], [42, 68]], (x, y) => Math.floor((x + y * 2) / 14) % 2 ? "#3c9c3c" : "#52b848");
    P([[3, 52], [42, 65], [42, 68], [3, 55]], "#256c2c");
    P([[68, 54], [42, 65], [42, 68], [68, 57]], "#1c5424");
  });
  for (let k = 0; k <= 30; k++) {
    const a = k / 30;
    const x = (1 - a) * (1 - a) * 10 + 2 * a * (1 - a) * 33 + a * a * 33;
    const y = (1 - a) * (1 - a) * 55 + 2 * a * (1 - a) * 56 + a * a * 45;
    R(x, y, 2, 2, "#f8fcff");
  }
  L(9, 55, 40, 65, "#f8fcff"); L(24, 43, 64, 53, "#f8fcff");
  for (const [x, y] of [[12, 51], [30, 47], [47, 52], [55, 57], [36, 63], [20, 57]]) { D(x, y, "#8ce064"); D(x + 1, y - 1, "#8ce064"); D(x + 2, y, "#8ce064"); }
  G(() => E(18, 53, 4, 2, "#2c7c30"));
  G(() => T([[18, 53], [18, 7]], 1.3, 1.3, ["#8c94b4", "#c8d0e8", "#ffffff"]));
  G(() => E(18, 6, 2.4, 2.4, ["#c88c10", "#f8c428", "#fff09c"]));
  const wy = x => Math.round(2.6 * Math.sin((x - 19) * 0.32 - ph * 3) * (x - 19) / 24);
  G(() => {
    for (let x = 19; x <= 45; x++) {
      const u = (x - 19) / 26;
      const y0 = 9 + u * 8 + wy(x), y1 = 30 - u * 11 + wy(x);
      const slope = wy(x + 2) - wy(x);
      for (let y = Math.round(y0); y <= y1; y++) {
        const red = (y - y0) > (y1 - y0) * 0.5;
        D(x, y, red ? (slope > 0 ? "#b01828" : slope < 0 ? "#ff6454" : "#e42c34") : (slope > 0 ? "#d89810" : slope < 0 ? "#fff070" : "#ffcc24"));
      }
    }
  });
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
  bx = Math.round(bx); by = Math.round(by);
  if (moving) {
    for (let k = 1; k <= 3; k++) {
      const u = Math.max(0, (f - 14 - k * 1.4) / 20);
      puff(31 + 30 * u + 6 * Math.sin(u * Math.PI), 52 - 95 * u * (1 - u) - 30 * u, 3.4 - k, "#a8c8f0", "#e4f2ff");
    }
  }
  if (!moving) for (let x = -4; x <= 4; x++) D(bx + x, 58, "#2c7c30");
  G(() => E(bx, by, 6, 6, ["#8c94b4", "#c4cce4", "#eef2fc", "#ffffff"]));
  E(bx + Math.cos(spin) * 1, by + Math.sin(spin) * 1, 2, 2, "#302840");
  for (let k = 0; k < 4; k++) {
    const a = spin + k * Math.PI / 2;
    D(bx + Math.cos(a) * 5, by + Math.sin(a) * 5, "#302840");
    D(bx + Math.cos(a) * 3.4, by + Math.sin(a) * 3.4, "#8c94b4");
  }
  if (f >= 13 && f < 18) { spark(27, 55, 3); puff(24, 58, 1.8, "#c8e8a8"); }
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
return corner_flag_16bit;
},
function(){
const azuki_arai_16bit = (() => {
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
  function cyl(x0, w, ramp) {
    return x => pick(ramp, 1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }

  function scene(f, ph) {
  const skinc = ["#7c6450", "#a8886c", "#ccaa88", "#e8ccac"];
  const s = Math.round(3 * Math.sin(ph * 4));
  G(() => {
    P([[3, 57], [14, 54], [34, 56], [56, 54], [69, 57], [66, 65], [52, 68], [20, 68], [6, 65]], (x, y) => y < 58 ? "#7cd4f0" : y < 63 ? "#46a8dc" : "#2c78bc");
  });
  for (let i = 0; i < 6; i++) {
    const x = 8 + (i * 13 + Math.floor(f * 54 / 48)) % 54;
    L(x, 60 + (i % 3) * 2, x + 4, 60 + (i % 3) * 2, "#d4f6ff");
  }
  for (const [x, y, r] of [[8, 53, 5], [63, 52, 6], [56, 56, 3.6]]) G(() => E(x, y, r, r * 0.7, ["#4c4860", "#6c6884", "#9894ac", "#c4c0d4"]));
  G(() => { E(25, 52, 7, 5, ["#2c2440", "#453860", "#5c4c7c"]); E(46, 52, 7, 5, ["#2c2440", "#453860", "#5c4c7c"]); });
  G(() => P([[27, 31], [45, 31], [51, 53], [21, 53]], cyl(21, 30, ["#38240c", "#5c3c1c", "#80582c", "#a87c44"])));
  L(31, 33, 37, 41, "#e0d4b4"); L(41, 33, 35, 40, "#e0d4b4");
  G(() => { E(19, 24, 4, 3, skinc); E(53, 24, 4, 3, skinc); });
  G(() => E(36, 21, 17, 14, skinc));
  for (const [x, y, dx, dy] of [[21, 16, -6, -3], [20, 20, -7, 1], [51, 16, 6, -3], [52, 20, 7, 1], [34, 8, -3, -5], [37, 7, 1, -4], [40, 8, 5, -3]]) {
    L(x, y, x + dx, y + dy + Math.round(Math.sin(ph * 2 + x)), "#eef0fa");
  }
  L(30, 11, 42, 11, skinc[0]); L(32, 13, 40, 13, skinc[0]);
  const blink = f >= 36 && f < 39;
  for (const x of [28, 44]) {
    if (blink) { L(x - 4, 22, x + 4, 22, K); continue; }
    G(() => E(x, 21, 5.4, 5.4, "#fffbe8"), "#3c2430");
    E(x + s * 0.4, 22, 2.6, 2.8, "#2c1c28");
    D(x - 1 + s * 0.4, 21, "#ffffff");
  }
  L(23, 14, 31, 15, "#f4f4fc"); L(41, 15, 49, 14, "#f4f4fc");
  D(36, 26, skinc[0]); D(37, 26, skinc[0]); D(36, 25, skinc[3]);
  G(() => P([[30, 29], [42, 29], [39, 33], [33, 33]], "#8a2c34"), "#4c1820");
  R(33, 29, 2, 2, "#fffbe8"); R(39, 29, 2, 2, "#fffbe8");
  const zx = 36 + s;
  G(() => {
    fill(zx - 19, 40, zx + 19, 55, (x, y) => {
      const nx = (x - zx) / 19, ny = (y - 41) / 14;
      if (y < 41 || nx * nx + ny * ny > 1) return null;
      if ((x - zx + y) % 4 === 0 || (x - zx - y + 200) % 4 === 0) return "#8a5418";
      return x - zx < -6 ? "#f0c068" : x - zx < 8 ? "#d49c44" : "#b07c30";
    });
    E(zx, 41, 19, 5, ["#a06820", "#d49c44", "#f0c068", "#ffe09c"]);
  }, "#4a2808");
  E(zx, 41, 16, 3.4, "#7c4c18");
  for (let i = 0; i < 22; i++) {
    const x = zx - 13 + (i * 11) % 27, y = 40 + (i * 7) % 4;
    R(x, y, 2, 2, "#a82434"); D(x, y, "#e8606c");
  }
  G(() => { E(zx - 18, 43, 3.6, 3, skinc); E(zx + 18, 43, 3.6, 3, skinc); });
  L(zx - 19, 43, zx - 17, 43, skinc[0]); L(zx + 17, 43, zx + 19, 43, skinc[0]);
  for (let i = 0; i < 6; i++) {
    const p = ((f + i * 4) % 12) / 12;
    const dir = i % 2 ? 1 : -1;
    const x = zx + dir * (8 + i + p * 9), y = 39 - Math.sin(p * Math.PI) * (7 + i % 3 * 3) + p * 8;
    G(() => R(x, y, 2, 2, "#c02c40"));
    D(x, y, "#ff8088");
    const q = ((f + i * 4 + 6) % 12) / 12;
    const wx = zx + dir * (14 + q * 9), wy = 54 - Math.sin(q * Math.PI) * (8 + i % 3 * 2);
    X(wx, wy, "#e0faff"); X(wx, wy + 1, "#6cc8f0");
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
return azuki_arai_16bit;
},
function(){
const fez_hat_16bit = (() => {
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
  function spark(x, y, r, c, c2) {
    X(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const q = k === r ? (c || "#ffcf3f") : (c2 || "#fff6c8");
      X(x - k, y, q); X(x + k, y, q); X(x, y - k, q); X(x, y + k, q);
    }
  }
  function rot(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c]);
  }

  function scene(f, ph) {
  const a = 0.17 * Math.sin(ph);
  const red = ["#4a0818", "#741022", "#9c182c", "#c42838", "#e85058"];
  const cy = 58;
  const pt = (x, y) => rot([[x, y]], 36, cy, a)[0];
  for (let x = 16; x <= 56; x++) { X(x, 64, "#8a86a4"); if (x > 22 && x < 50) X(x, 65, "#8a86a4"); }
  G(() => {
    P(rot([[14, 55], [20, 24], [26, 21], [46, 21], [52, 24], [58, 55], [48, 59], [36, 60], [24, 59]], 36, cy, a), (x, y) => {
      const u = (x - 36) * Math.cos(a) + (y - cy) * Math.sin(a);
      return pick(red, 1 - Math.abs(u / 40 + 0.2) * 1.6);
    });
  });
  const band = rot([[15, 51], [25, 54], [36, 55], [47, 54], [57, 51]], 36, cy, a);
  for (let i = 1; i < band.length; i++) {
    L(band[i - 1][0], band[i - 1][1], band[i][0], band[i][1], red[0]);
    L(band[i - 1][0], band[i - 1][1] + 1, band[i][0], band[i][1] + 1, red[1]);
  }
  const s0 = pt(22, 30), s1 = pt(19, 47);
  L(s0[0], s0[1], s1[0], s1[1], red[4]); L(s0[0] + 1, s0[1], s1[0] + 1, s1[1], red[4]);
  const top = pt(36, 23);
  G(() => P(rot([[20, 24], [24, 20], [31, 18], [41, 18], [48, 20], [52, 24], [46, 27], [36, 28], [26, 27]], 36, cy, a), red[3]), "#380410");
  const h0 = pt(27, 21), h1 = pt(40, 20);
  L(h0[0], h0[1], h1[0], h1[1], red[4]);
  const sw = -Math.sin(ph - 0.9) * 1.0;
  const knot = [top[0] + 14, top[1] - 1];
  const end = [knot[0] + Math.sin(sw * 0.75) * 15 + 1, knot[1] + Math.cos(sw * 0.75) * 17];
  const mid = [knot[0] + 4 + Math.sin(sw * 0.4) * 5, knot[1] + 4];
  G(() => T([[top[0], top[1]], [top[0] + 10, top[1] - 4], knot, mid, end], 1.1, 1.1, ["#181020", "#342840", "#64547c"]));
  G(() => E(top[0], top[1], 3.2, 2.2, ["#181020", "#342840", "#64547c"]));
  const dx = Math.sin(sw), dy = Math.cos(sw);
  G(() => {
    for (let k = -3; k <= 3; k++) {
      const ex = end[0] + dx * 11 + dy * k * 1.7, ey = end[1] + dy * 11 - dx * k * 1.7;
      T([[end[0], end[1]], [end[0] + dx * 6 + dy * k * 1.3, end[1] + dy * 6 - dx * k * 1.3], [ex, ey]], 1.2, 0.8, k % 2 ? "#181020" : k < 0 ? "#64547c" : "#342840");
    }
  });
  G(() => E(end[0] + dx, end[1] + dy, 2.8, 2.4, ["#8a5c10", "#d89c20", "#ffd44c", "#fff4ac"]));
  if (f % 24 < 8) { const p = pt(27, 36); spark(p[0], p[1], 2, "#ff9ca0", "#ffd8d8"); }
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
return fez_hat_16bit;
},
function(){
const blue_flycatcher_16bit = (() => {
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
  const lapis = ["#101c64", "#1c34a4", "#2c58dc", "#4c8cf8", "#9cd4ff"];
  const white = ["#98a0c4", "#c8d0e8", "#eef2fc", "#ffffff"];
  const sing = f % 24 >= 6 && f % 24 < 18;
  const puffv = sing ? 1 : 0;
  const open = sing && f % 6 < 4;
  G(() => T([[7, 60], [20, 56], [40, 56], [64, 50]], 2.8, 2, ["#3c2010", "#5c3418", "#84502c", "#ac7444"]));
  G(() => T([[48, 54], [55, 60], [62, 62]], 1.6, 0.8, ["#5c3418", "#84502c"]));
  for (const [x, y, k] of [[62, 45, 0], [60, 62, 1], [11, 63, 2]]) {
    const w = Math.round(Math.sin(ph + k * 2));
    G(() => E(x + w, y, 5, 2.8, ["#246c2c", "#3c9c3c", "#6cc44c", "#a8e470"]));
    L(x - 3 + w, y, x + 3 + w, y, "#246c2c");
  }
  G(() => T([[25, 44], [15, 52], [8, 55 + (f % 24 < 4 ? -2 : 0)]], 5, 2.6, lapis.slice(0, 4)));
  L(9, 55, 22, 48, lapis[0]); L(11, 52, 20, 46, lapis[3]);
  G(() => E(32, 39, 13 + puffv, 14 + puffv, lapis));
  G(() => {
    fill(26, 32, 50, 55, (x, y) => {
      const nx = (x - 37) / (9.5 + puffv), ny = (y - 42) / (11.5 + puffv);
      const d = nx * nx + ny * ny;
      if (d > 1.02 || x + y < 68) return null;
      return pick(white, 0.85 - nx * 0.3 - ny * 0.45);
    });
  }, "#4c5484");
  const hx = 39, hy = 24 - puffv;
  G(() => E(hx, hy, 11, 10.5, lapis));
  G(() => {
    fill(hx - 6, hy, hx + 14, 39, (x, y) => {
      const a = ((x - hx - 4) / 8.5) ** 2 + ((y - hy - 7) / (7 + puffv)) ** 2;
      if (a > 1.02 || y < hy + 1 + Math.max(0, hx + 3 - x) * 0.5) return null;
      return x + y < hx + hy + 10 ? "#34284c" : "#18102c";
    });
  }, "#101040");
  L(hx - 5, hy - 7, hx + 2, hy - 9, lapis[4]); D(hx - 7, hy - 4, lapis[4]);
  G(() => T([[30, 34], [24, 42], [17, 49]], 6, 1.6, lapis.slice(0, 4)), "#0c1040");
  L(21, 40, 29, 33, lapis[4]); L(21, 45, 29, 39, lapis[1]); L(18, 48, 26, 43, lapis[0]);
  G(() => E(hx + 4, hy - 1, 3, 3, "#141024"), "#4c8cf8");
  R(hx + 3, hy - 3, 2, 2, "#ffffff"); D(hx + 5, hy + 1, "#8c84b4");
  const bx = hx + 10;
  if (open) {
    G(() => P([[bx, hy - 2], [bx + 9, hy - 4], [bx + 1, hy + 2]], "#383050"));
    G(() => P([[bx, hy + 3], [bx + 8, hy + 6], [bx - 1, hy + 5]], "#241c38"));
    R(bx, hy + 2, 3, 1, "#f07484");
  } else {
    G(() => P([[bx, hy - 1], [bx + 9, hy + 2], [bx, hy + 4]], (x, y) => y < hy + 2 ? "#484060" : "#241c38"));
  }
  for (const x of [32, 40]) {
    L(x, 52, x, 55, "#4c3440"); L(x - 2, 56, x + 2, 56, "#4c3440"); D(x - 2, 57, "#4c3440"); D(x + 2, 57, "#4c3440");
  }
  for (let i = 0; i < 2; i++) {
    const p = ((f + 18 + i * 24) % 48) / 48;
    note(53 + i * 5 + Math.sin(p * 7) * 2, 6 + p * 27, i ? "#f0589c" : "#ffb024", "#fff0c0");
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
return blue_flycatcher_16bit;
},
function(){
const smorrebrod_16bit = (() => {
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
  function spark(x, y, r, c, c2) {
    X(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const q = k === r ? (c || "#ffcf3f") : (c2 || "#fff6c8");
      X(x - k, y, q); X(x + k, y, q); X(x, y - k, q); X(x, y + k, q);
    }
  }

  function scene(f, ph) {
  const w = k => Math.round(Math.sin(ph * 2 + k) * 1.1);
  G(() => {
    P([[5, 48], [42, 56], [42, 66], [5, 57]], (x, y) => (x * 5 + y * 3) % 17 === 0 ? "#7c5034" : "#4c2818");
    P([[42, 56], [67, 44], [67, 53], [42, 66]], (x, y) => (x * 3 + y * 7) % 19 === 0 ? "#5c3820" : "#321808");
  });
  G(() => P([[5, 48], [30, 37], [67, 44], [42, 56]], (x, y) => (x * 7 + y * 11) % 13 === 0 ? "#c49464" : (x * 3 + y * 5) % 11 === 0 ? "#4c2818" : "#7c4828"));
  L(6, 48, 42, 56, "#a86c3c"); L(43, 56, 66, 45, "#8a5430");
  G(() => P([[9, 47], [27, 39], [60, 44], [43, 52]], "#ffe488"), "#8a6420");
  const lettuce = [[14, 47], [22, 42], [50, 44], [42, 50], [56, 45], [28, 50]];
  for (const [x, y] of lettuce) G(() => E(x, y, 6, 3.4, ["#2c7c28", "#48a834", "#78d048", "#b8f070"]));
  const egg = (x, y) => {
    G(() => {
      E(x, y, 8, 5.6, ["#b8bcd4", "#e4e6f2", "#ffffff"]);
      E(x, y, 4, 2.8, ["#e88c0c", "#ffb818", "#ffdc48"]);
      D(x - 2, y - 1, "#fff4a8");
    }, "#5c5070");
  };
  egg(20, 42 + w(0)); egg(51, 41 + w(2));
  const shrimp = (x, y, dir) => {
    const pts = [[x + 7 * dir, y + 3], [x + 5 * dir, y - 3], [x - 1 * dir, y - 5], [x - 6 * dir, y - 1], [x - 4 * dir, y + 4]];
    G(() => T(pts, 4, 1.6, ["#b83c30", "#e8685c", "#ff9c84", "#ffc8ac", "#ffeadc"]), "#70201c");
    L(x + 5 * dir, y, x + 2 * dir, y - 2, "#f4503c");
    L(x + 1 * dir, y - 3, x - 1 * dir, y - 8, "#fff0e4");
    L(x - 3 * dir, y - 2, x - 7 * dir, y - 5, "#f4503c");
    P([[x - 4 * dir, y + 4], [x - 8 * dir, y + 8], [x - 1 * dir, y + 7]], "#f4503c");
    D(x + 7 * dir, y + 2, K);
  };
  G(() => E(36, 39, 11, 7, ["#c8a860", "#ecd090", "#fff0c0"]));
  shrimp(28, 34 + w(1), -1);
  shrimp(45, 33 + w(3), 1);
  egg(36, 41 + w(4));
  shrimp(36, 25 + w(5), 1);
  G(() => {
    E(27, 24 + w(2), 6, 6, ["#c8a010", "#f8d428", "#ffee6c"]);
    E(27, 24 + w(2), 4, 4, "#fff8b4");
  });
  for (let k = 0; k < 6; k++) L(27, 24 + w(2), 27 + Math.cos(k * 1.047) * 4, 24 + w(2) + Math.sin(k * 1.047) * 4, "#f8d428");
  const dill = (x, y, lean, k) => {
    const tx = x + lean + w(k), ty = y - 12;
    L(x, y, tx, ty, "#2c7428");
    for (let i = 1; i <= 4; i++) {
      const u = i / 4.6, px = x + (tx - x) * u, py = y + (ty - y) * u;
      L(px, py, px - 4, py - 3, i % 2 ? "#48a834" : "#78d048");
      L(px, py, px + 4, py - 2, i % 2 ? "#78d048" : "#48a834");
    }
    D(tx, ty - 1, "#b8f070");
  };
  G(() => { dill(42, 24 + w(5), 5, 1); dill(33, 22 + w(5), -2, 3); }, "#143c18");
  for (const [x, y] of [[14, 51], [33, 53], [58, 47], [47, 49]]) { D(x, y, "#e42c40"); D(x + 1, y, "#ff8088"); }
  const spots = [[22, 39], [43, 29], [52, 39], [32, 32]];
  spots.forEach(([x, y], i) => {
    const t = (f + i * 12) % 48;
    if (t < 8) spark(x, y, t < 3 || t > 5 ? 1 : 3);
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
return smorrebrod_16bit;
}
]);
