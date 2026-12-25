window.pixelBatch("4201-16bit",[
function(){
const corn_dog_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    post(() => {
      ell(sx, sy, r, r, ["#c3cde6", "#e6edfb", "#ffffff"]);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, "#f4f7ff");
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t];
    post(() => {
      for (let k = 1; k <= r; k++) {
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      put(x, y, "#ffffff");
    }, false);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const dy = Math.round(Math.sin(ph));
    const wood = ["#8a5a2c", "#c28f52", "#e6bd7e", "#fbe0aa"];
    const dough = ["#8a3a12", "#bf661a", "#e48e28", "#fbb445", "#ffd57a"];
    part(() => seg(27, 47 + dy, 15, 64 + dy, 2.6, 2.6, wood));
    const ax = 29, ay = 45 + dy, bx = 47, by = 19 + dy;
    part(() => {
      seg(ax, ay, bx, by, 11.5, 11.5, dough);
      for (let i = 0; i < 46; i++) {
        const t = (i * 0.618) % 1, o = ((i * 0.377) % 1) * 18 - 9;
        const x = ax + (bx - ax) * t + o * 0.82, y = ay + (by - ay) * t + o * 0.57;
        put(x, y, i % 3 ? "#c9741f" : "#ffdc8a");
      }
    });
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
    function wave(side, amp, shift, cols) {
      const pts = [];
      for (let s = -3; s <= len + 4; s += 1) {
        const o = side + amp * Math.sin(s * 0.78 + shift);
        pts.push([ax + ux * s - uy * o, ay + uy * s + ux * o]);
      }
      part(() => {
        chain(pts, 1.6, 1.6, cols[0]);
        for (let i = 0; i < pts.length - 1; i += 1) put(pts[i][0] - 1, pts[i][1] - 1, i % 7 < 3 ? cols[2] : cols[1]);
      }, "#7a3010");
    }
    wave(-3.5, 3.2, 0, ["#b8151f", "#e8332c", "#ff8a70"]);
    wave(4.5, 2.6, 2.4, ["#e0a100", "#ffd21f", "#fff59a"]);
    const s = (f % 24) / 24 * len;
    for (let k = -3; k <= 3; k++) {
      put(ax + ux * (s + k) + uy * 8, ay + uy * (s + k) - ux * 8, "#fff6cf");
      if (Math.abs(k) < 2) put(ax + ux * (s + k) + uy * 7, ay + uy * (s + k) - ux * 7, "#fff6cf");
    }
    steam(20, 26, f, 0, 17);
    steam(58, 40, f, 0.5, 16);
    sparkle(52, 14, f, 4);
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return corn_dog_16bit;
},
function(){
const champon_noodles_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    post(() => {
      ell(sx, sy, r, r, ["#c3cde6", "#e6edfb", "#ffffff"]);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, "#f4f7ff");
    }, "#9aa4c6");
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const china = ["#8d96bd", "#bcc4df", "#dfe5f5", "#f6f8ff", "#ffffff"];
    part(() => {
      ell(36, 46, 30, 19, (x, y, nx) => y < 45 ? null : tone(china, nx * 0.9, (y - 52) / 22));
    });
    part(() => poly([[26, 63], [46, 63], [44, 68], [28, 68]], china));
    for (let x = 8; x <= 64; x++) {
      const y = Math.round(53 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 36) / 29) ** 2)));
      put(x, y, "#c8262c"); put(x, y + 1, "#c8262c");
      if (x % 6 < 3) put(x, y - 3, "#3f57a8");
    }
    part(() => {
      ell(36, 45, 30.5, 10.5, china);
      ell(36, 45, 27, 8.5, ["#d9b97e", "#ecd6a0", "#f7e9c2", "#fdf4da"]);
    });
    const noodle = ["#c98f2a", "#f0c457", "#ffe38e"];
    part(() => {
      for (let i = 0; i < 5; i++) chain(bez([12 + i * 2, 44 + i], [24 + i * 7, 56 - i * 2], [44 + i * 4, 46 + i % 3 * 3]), 1.4, 1.4, noodle);
    });
    const cab = ["#5f9a3a", "#97c954", "#c9e784", "#ecf9bd"];
    part(() => ell(26, 40, 11, 8, cab));
    part(() => ell(45, 39, 12, 8, cab));
    part(() => ell(35, 34, 11, 9, cab));
    for (let i = 0; i < 9; i++) {
      const x = 22 + (i * 11) % 29, y = 31 + (i * 7) % 13;
      line(x, y, x + 4, y - 1 + i % 3, i % 2 ? "#fdfbe8" : "#f47a24");
      line(x, y + 1, x + 4, y + i % 3, i % 2 ? "#d8d2b0" : "#c2521a");
    }
    part(() => { ell(31, 30, 3.5, 2.5, ["#2a1d26", "#4b3440", "#6d5060"]); ell(50, 43, 3.5, 2.5, ["#2a1d26", "#4b3440", "#6d5060"]); });
    const ebi = ["#b8391f", "#ea6230", "#ff9455", "#ffd0a0"];
    part(() => {
      chain(bez([49, 40], [50, 22], [36, 27]), 4.6, 2.2, ebi);
      poly([[37, 26], [31, 23], [33, 28], [31, 32]], ebi);
    });
    for (const p of [[47, 31], [44, 27], [49, 35]]) line(p[0] - 2, p[1] + 1, p[0] + 2, p[1] - 2, "#fff0dc");
    part(() => chain(bez([16, 41], [13, 24], [28, 30]), 4, 3.2, (x, y) => (x + y) % 4 === 0 || (x - y + 64) % 4 === 0 ? "#cdbfd6" : y < 32 ? "#ffffff" : "#f0e8f2"), "#6a4a62");
    for (const k of [[24, 46], [43, 49]]) {
      part(() => {
        ell(k[0], k[1], 6.5, 7, (x, y, nx, ny) => y > k[1] + 1 ? null : nx * nx + ny * ny > 0.42 ? "#ff6f96" : "#fff8f2");
        line(k[0] - 4, k[1] - 3, k[0] - 1, k[1] - 6, "#ffc0cc");
      });
    }
    steam(21, 26, f, 0, 17);
    steam(36, 22, f, 0.35, 17);
    steam(52, 27, f, 0.68, 18);
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return champon_noodles_16bit;
},
function(){
const goya_champuru_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    post(() => {
      ell(sx, sy, r, r, ["#c3cde6", "#e6edfb", "#ffffff"]);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, "#f4f7ff");
    }, "#9aa4c6");
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const clay = ["#8b6a48", "#c4a476", "#e4cc9c", "#f5e6bf"];
    part(() => ell(36, 55, 31, 13, ["#5a3422", "#80492c", "#a5653a"]));
    part(() => {
      ell(36, 52, 31, 13, clay);
      ell(36, 52, 24, 9, ["#d6bd8c", "#e9d6a8", "#f3e4bc"]);
    });
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * 6.283, x = 36 + Math.cos(a) * 27.5, y = 52 + Math.sin(a) * 11;
      ell(x, y, 1.8, 1.2, i % 2 ? "#2f5c9a" : "#8a4a22");
    }
    const pork = ["#7d3426", "#b05a3e", "#d98a66", "#f4bb98"];
    const tofu = ["#c9a45e", "#e9d49a", "#fff3cc", "#fffbe8"];
    const egg = ["#c87a08", "#f2ab14", "#ffd63a", "#fff190"];
    function cube(x, y) {
      part(() => {
        poly([[x, y], [x + 6, y - 3], [x + 12, y], [x + 6, y + 3]], "#fffbe8");
        poly([[x, y], [x + 6, y + 3], [x + 6, y + 10], [x, y + 7]], "#f0dca6");
        poly([[x + 6, y + 3], [x + 12, y], [x + 12, y + 7], [x + 6, y + 10]], "#d3b06c");
        line(x + 1, y + 1, x + 5, y + 3, "#c4822c");
      });
    }
    function goya(cx, cy, r, rot) {
      part(() => {
        paint(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
          const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
          const side = dx * Math.cos(rot) + dy * Math.sin(rot);
          const bump = Math.cos(Math.atan2(dy, dx) * 11) * 0.8;
          if (side > 1.5 || d > r + bump || d < r * 0.35) return null;
          if (d > r - 2.2) return dx + dy < 0 ? "#4f9a2c" : "#2f6e22";
          if (d > r - 3.6) return "#a9dc5c";
          return "#e2f4a8";
        });
      });
    }
    part(() => ell(22, 46, 8, 6, egg));
    part(() => ell(49, 47, 9, 6, egg));
    cube(30, 31);
    part(() => poly([[13, 46], [23, 40], [28, 46], [18, 52]], pork));
    goya(25, 39, 9, 1.2);
    goya(47, 38, 9, 2.0);
    cube(14, 44);
    goya(37, 48, 9.5, 1.5);
    part(() => ell(36, 39, 7, 5, egg));
    part(() => poly([[45, 46], [56, 42], [59, 48], [49, 53]], pork));
    line(47, 47, 55, 44, "#ffd9c0");
    cube(20, 49);
    goya(52, 51, 7, 1.0);
    const flakes = [[24, 34, 0], [35, 29, 1.7], [46, 32, 3.1], [33, 41, 4.4], [50, 40, 5.2]];
    for (const [x, y, o] of flakes) {
      const lift = Math.round(2 + 2 * Math.sin(ph * 2 + o));
      const tw = Math.sin(ph * 3 + o) * 3;
      part(() => {
        poly([[x - 5, y - lift + tw], [x - 1, y - 3 - lift], [x + 5, y - 1 - lift - tw], [x + 2, y + 2 - lift], [x - 1, y - lift]], ["#c47a4e", "#e9ac7a", "#ffd9ae"]);
        line(x - 3, y - lift + tw / 2, x + 3, y - 1 - lift - tw / 2, "#fff0d6");
      }, "#8a4a2c");
    }
    steam(17, 27, f, 0.2, 15);
    steam(56, 25, f, 0.7, 15);
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return goya_champuru_16bit;
},
function(){
const sata_andagi_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t];
    post(() => {
      for (let k = 1; k <= r; k++) {
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      put(x, y, "#ffffff");
    }, false);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    part(() => poly([[4, 54], [36, 40], [68, 53], [37, 69]], ["#c7cfe6", "#e9eefb", "#ffffff"]));
    line(8, 55, 37, 66, "#d9605a"); line(37, 66, 64, 54, "#d9605a");
    const crust = ["#5e2408", "#8c3c0e", "#b85a16", "#d97e24", "#f3a53c"];
    function ball(cx, cy, rx, ry, tilt) {
      part(() => ell(cx, cy, rx, ry, crust));
      {
        const mx = cx + tilt, my = cy - ry * 0.35;
        part(() => poly([[mx - 10, my - 2], [mx - 3, my - 2], [mx - 2, my - 8], [mx + 2, my - 3], [mx + 7, my - 6], [mx + 4, my], [mx + 10, my + 3], [mx + 2, my + 2], [mx + 3, my + 8], [mx - 2, my + 3], [mx - 7, my + 6], [mx - 4, my + 1]], ["#eaa23a", "#ffd062", "#ffeaa0"]), "#6a2a06");
        line(mx - 5, my, mx + 4, my + 1, "#a85414");
        line(mx - 1, my - 3, mx + 1, my + 3, "#a85414");
        for (let i = 0; i < 14; i++) {
          put(cx + ((i * 7) % 17 - 8) * rx / 11, cy + ((i * 5) % 13 - 3) * ry / 11, i % 4 ? "#a04a12" : "#fff2cc");
        }
      }
    }
    ball(22, 49, 14, 12, -2);
    ball(50, 49, 14, 12, 2);
    const hop = Math.max(0, Math.sin(ph * 2));
    const squash = Math.sin(ph * 2) < -0.5 ? 1 : 0;
    ball(36 + Math.round(Math.sin(ph) * 2), 31 - Math.round(hop * 11) + squash, 14 + squash, 12.5 - squash, 0);
    sparkle(18, 45, f, 0, "#fff6cf");
    sparkle(55, 44, f, 8, "#fff6cf");
    sparkle(43, 56, f, 16, "#fff6cf");
    sparkle(58, 22, f, 12);
    sparkle(13, 26, f, 3);
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sata_andagi_16bit;
},
function(){
const sasa_dango_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t];
    post(() => {
      for (let k = 1; k <= r; k++) {
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      put(x, y, "#ffffff");
    }, false);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sway = Math.sin(ph) * 4;
    const sx = y => sway * (y - 6) / 60;
    const leaf = ["#1f4f26", "#2f7a32", "#49a23c", "#72c24c", "#aadc6c"];
    const straw = ["#8a6a1e", "#c9a63c", "#f0d670"];
    function dango(x, y, r, len) {
      const x0 = 36, y0 = 9;
      const tx = x + sx(y), bx = x + (x - 36) * 0.25 + sx(y + len);
      line(x0 + sx(y0), y0, tx, y - 4, "#c9a63c");
      line(x0 + sx(y0) + 1, y0, tx + 1, y - 4, "#8a6a1e");
      part(() => {
        const mx = (tx + bx) / 2, my = y + len / 2;
        poly([[tx - 1, y - 7], [tx + 2, y - 7], [tx + 2, y], [tx - 2, y]], leaf);
        chain([[tx, y], [mx, my], [bx, y + len]], 3, r, leaf);
        chain([[mx, my], [bx, y + len]], r, 2, leaf);
        line(tx, y, mx - 2, my, "#c8ec8a");
        line(mx - 2, my, bx - 1, y + len - 1, "#1f4f26");
        for (const t of [0.22, 0.52, 0.8]) {
          const cx = tx + (bx - tx) * t, cy = y + len * t, w = t < 0.5 ? 3 + (r - 3) * t * 2 : r + (2 - r) * (t - 0.5) * 2;
          seg(cx - w, cy, cx + w, cy + 1, 1, 1, straw);
        }
      });
    }
    dango(21, 20, 7, 33);
    dango(51, 20, 7, 33);
    dango(36, 16, 7, 30);
    // 手前の開いた一本
    const ox = sx(50);
    line(36 + sway * 0.05, 9, 39 + ox, 31, "#f0d670");
    part(() => {
      chain(bez([36 + ox, 52], [20 + ox, 45], [19 + ox, 31]), 4.5, 1, leaf);
      chain(bez([44 + ox, 52], [58 + ox, 48], [59 + ox, 34]), 4.5, 1, leaf);
    });
    line(34 + ox, 49, 23 + ox, 37, "#c8ec8a"); line(47 + ox, 49, 56 + ox, 39, "#c8ec8a");
    part(() => ell(40 + ox, 43, 9, 13, ["#3b5e1c", "#59812a", "#7ea53c", "#a4c956", "#d6ea8c"]));
    ell(37 + ox, 37, 1.8, 2.8, "#eef7b8");
    part(() => {
      poly([[30 + ox, 49], [40 + ox, 53], [50 + ox, 48], [46 + ox, 60], [40 + ox, 67], [35 + ox, 59]], leaf);
      line(40 + ox, 54, 40 + ox, 65, "#c8ec8a");
      seg(32 + ox, 54, 49 + ox, 54, 1.3, 1.3, straw);
    });
    part(() => {
      ell(36 + sx(9), 9, 4, 3.5, straw);
      line(32 + sx(9), 8, 26 + sx(9), 4, "#c9a63c");
      line(40 + sx(9), 8, 47 + sx(9), 5, "#c9a63c");
    });
    sparkle(Math.round(43 + ox), 38, f, 6, "#f4ffd0");
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sasa_dango_16bit;
},
function(){
const pumpkin_pie_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    post(() => {
      ell(sx, sy, r, r, ["#c3cde6", "#e6edfb", "#ffffff"]);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, "#f4f7ff");
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t];
    post(() => {
      for (let k = 1; k <= r; k++) {
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      put(x, y, "#ffffff");
    }, false);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const crust = ["#8a4a14", "#bd7422", "#e39f3c", "#f8c566", "#ffe29c"];
    const fill = ["#a8430c", "#d2600f", "#ee8018", "#ff9d2e", "#ffba55"];
    part(() => {
      ell(36, 57, 30, 10, crust);
      for (let i = 0; i < 22; i++) {
        const a = i / 22 * 6.283;
        ell(36 + Math.cos(a) * 29, 52 + Math.sin(a) * 11.5, 3, 2.6, crust);
      }
    });
    for (let x = 12; x < 62; x += 5) line(x, 62 + (x < 20 || x > 52 ? -2 : 1), x + 1, 65 - (x < 20 || x > 52 ? 2 : 0), "#8a4a14");
    part(() => ell(36, 52, 25, 9, (x, y, nx, ny) => tone(fill, nx * 0.5, ny * 0.6)));
    part(() => {
      poly([[36, 52], [23, 63], [32, 66], [42, 66], [50, 62]], "#6e3010");
      poly([[36, 52], [27, 60], [45, 60]], "#8e4416");
    });
    const b = Math.round(Math.sin(ph) * 1.5);
    part(() => {
      poly([[14, 27 + b], [48, 40 + b], [48, 46 + b], [14, 33 + b]], fill.slice(0, 3));
      poly([[14, 33 + b], [48, 46 + b], [48, 49 + b], [14, 36 + b]], crust.slice(1, 4));
      poly([[48, 40 + b], [61, 27 + b], [61, 36 + b], [48, 49 + b]], crust.slice(0, 3));
      poly([[14, 27 + b], [33, 21 + b], [61, 27 + b], [48, 40 + b]], fill.slice(2));
    });
    part(() => {
      for (let i = 0; i <= 5; i++) ell(61 - i * 2.6, 27 + i * 2.6 + b, 3.4, 3, crust);
    });
    const w = Math.round(Math.sin(ph * 4) * 1.4);
    const cream = ["#c9b9b0", "#ece0d6", "#fdf7ee", "#ffffff"];
    part(() => {
      ell(36, 27 + b, 11, 5.5, cream);
      ell(36 + w * 0.5, 22 + b, 8, 5, cream);
      ell(36 + w, 17 + b, 5, 4, cream);
      poly([[33 + w, 15 + b], [39 + w, 15 + b], [39 + w * 2, 9 + b]], "#fdf7ee");
    });
    line(29, 27 + b, 43, 28 + b, "#d8c8c0");
    line(31 + w, 21 + b, 41 + w, 22 + b, "#d8c8c0");
    put(32, 25 + b, "#a8601c"); put(40, 24 + b, "#a8601c"); put(36 + w, 16 + b, "#a8601c"); put(44, 28 + b, "#a8601c");
    steam(13, 22, f, 0, 15);
    steam(58, 20, f, 0.5, 14);
    sparkle(24, 31 + b, f, 3);
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pumpkin_pie_16bit;
},
function(){
const tajine_pot_dish_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, map) {
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) if (map[r[i]]) put(x + i, y + j, map[r[i]]);
    });
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    post(() => {
      ell(sx, sy, r, r, ["#c3cde6", "#e6edfb", "#ffffff"]);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, "#f4f7ff");
    }, "#9aa4c6");
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const clay = ["#6e2a18", "#9c4022", "#c4592c", "#e07a3e", "#f6a35e"];
    const teal = ["#0f4a5c", "#17707e", "#23989a", "#4cc2b4", "#a0e8d0"];
    const gold = ["#b86c08", "#e89a12", "#ffc52e", "#ffe47a"];
    part(() => ell(36, 57, 30, 11, clay));
    part(() => {
      ell(36, 53, 30, 9, clay);
      ell(36, 53, 25, 6.5, ["#7e3a10", "#a85414", "#c97420"]);
    });
    for (let x = 12; x <= 60; x += 6) {
      const y = Math.round(58 + 5 * Math.sqrt(1 - ((x - 36) / 30) ** 2));
      art(x - 1, y - 1, [".Y.", "YTY", ".Y."], { Y: "#ffc52e", T: "#23989a" });
    }
    const meat = ["#7a3608", "#ac5a12", "#d9861f", "#f6b044", "#ffd986"];
    part(() => ell(26, 49, 9, 6.5, meat));
    part(() => ell(46, 48, 10, 7, meat));
    part(() => ell(36, 46, 9, 7, meat));
    part(() => seg(50, 45, 55, 41, 1.6, 2.2, ["#cbb89a", "#f6ecd4", "#ffffff"]));
    for (const l of [[18, 51, 0], [41, 53, 1]]) {
      part(() => {
        ell(l[0], l[1], 7, 5, gold);
        ell(l[0], l[1], 5, 3.4, "#fff3a8");
        for (let a = 0; a < 6; a++) line(l[0], l[1], l[0] + Math.cos(a) * 4, l[1] + Math.sin(a) * 2.6, "#f2c31e");
      });
    }
    for (const o of [[29, 54], [52, 53], [33, 42], [51, 45]]) {
      part(() => ell(o[0], o[1], 3.4, 2.8, ["#3a4a10", "#5c741a", "#84a02a", "#c4d866"]));
    }
    line(23, 45, 26, 44, "#4c9a2c"); line(40, 48, 43, 50, "#4c9a2c"); line(45, 43, 47, 45, "#4c9a2c");
    // 持ち上がる三角帽子の蓋
    const up = Math.round(1.5 + 1.5 * Math.sin(ph));
    const t = Math.round(Math.sin(ph * 2));
    const by = 32 - up, ax = 41 + t, ay = 9 - up;
    part(() => {
      const L = bez([14, by], [31, by - 8], [ax - 4, ay + 2]);
      const R = bez([ax + 4, ay + 2], [46, by - 12], [60, by - 5]);
      poly(L.concat(R, bez([60, by - 5], [40, by + 9], [14, by], 10)), (x, y) => {
        const v = (x - ax) * 0.9 / (y - ay + 8);
        const k = v < -0.45 ? 4 : v < -0.1 ? 3 : v < 0.3 ? 2 : v < 0.6 ? 1 : 0;
        const d = y - ay - (x - 36) * (x - 36) * -0.006 + (x - 36) * 0.12;
        if (d > 18 && d < 22) return ((x + y) % 6 < 3 ? gold[Math.min(3, k)] : teal[k]);
        if (d > 16 && d < 24) return "#fff0cc";
        if (d > 7 && d < 10) return gold[Math.min(3, k)];
        return teal[k];
      });
    });
    part(() => ell(ax, ay, 5, 3.5, gold));
    steam(14, 41, f, 0, 18);
    steam(56, 38, f, 0.4, 19);
    steam(31, 41, f, 0.75, 9);
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tajine_pot_dish_16bit;
},
function(){
const nasi_goreng_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    post(() => {
      ell(sx, sy, r, r, ["#c3cde6", "#e6edfb", "#ffffff"]);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, "#f4f7ff");
    }, "#9aa4c6");
  }
  function noise(x, y) { return (((x * 374761 + y * 668265) ^ (x * y * 2246)) >>> 3) % 100; }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const china = ["#8d96bd", "#bcc4df", "#dfe5f5", "#f6f8ff", "#ffffff"];
    const cracker = ["#d98c5c", "#f4bd8a", "#ffdcae", "#fff2d6"];
    part(() => ell(36, 53, 32, 15, china));
    ell(36, 52, 26, 11, "#d5dcf0");
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * 6.283;
      put(36 + Math.cos(a) * 29, 53 + Math.sin(a) * 13, "#3f57a8");
    }
    for (const c of [[15, 36, 9, 8], [57, 35, 9, 8]]) {
      part(() => ell(c[0], c[1], c[2], c[3], cracker));
      for (let i = 0; i < 9; i++) put(c[0] + (i * 5) % 11 - 5, c[1] + (i * 3) % 9 - 4, i % 2 ? "#d98c5c" : "#fff2d6");
    }
    const rice = ["#7a3a10", "#a85c18", "#cf8226", "#eaa63c", "#ffcb68"];
    part(() => {
      ell(36, 46, 23, 15, rice);
      for (let y = 32; y < 60; y += 2) {
        for (let x = 15 + (y % 4); x < 59; x += 3) {
          const nx = (x - 36) / 21, ny = (y - 46) / 13;
          if (nx * nx + ny * ny > 1) continue;
          const v = noise(x, y);
          put(x, y, v < 8 ? "#d8342a" : v < 17 ? "#4f9a2c" : v < 55 ? "#ffd98a" : "#8a4612");
        }
      }
    });
    const w = Math.round(Math.sin(ph * 4) * 1.3);
    part(() => {
      ell(35, 34, 16, 8, ["#c9bcc4", "#ece5e8", "#fbf8f6", "#ffffff"]);
      ell(25, 37, 7, 5, "#fbf8f6"); ell(46, 36, 6, 5, "#ece5e8");
    }, "#8a4a14");
    part(() => ell(35 + w, 31 - Math.abs(w) * 0.5, 7.5 + Math.abs(w) * 0.4, 6.5 - Math.abs(w) * 0.4, ["#d2680a", "#f59412", "#ffb81e", "#ffd83a", "#fff08a"]), "#b85a0a");
    ell(32 + w, 29, 1.6, 1.3, "#ffffff");
    for (const c of [[13, 54], [19, 59], [27, 61]]) {
      part(() => {
        ell(c[0], c[1], 6, 4.5, ["#1f5a24", "#2f7a2c", "#48983a"]);
        ell(c[0], c[1] - 0.5, 4.6, 3.2, "#cdeb98");
        ell(c[0], c[1] - 0.5, 2, 1.4, "#eaf8c4");
        put(c[0] - 1, c[1] - 1, "#8fc45a"); put(c[0] + 1, c[1], "#8fc45a");
      });
    }
    for (const t of [[52, 57, 0], [59, 52, 1]]) {
      part(() => {
        poly([[t[0] - 8, t[1] - 2], [t[0] + 5, t[1] - 7], [t[0] + 5, t[1] - 1], [t[0], t[1] + 4], [t[0] - 5, t[1] + 3]], ["#9a1418", "#cf2a24", "#f04a34", "#ff8060"]);
        line(t[0] - 6, t[1] - 2, t[0] + 3, t[1] - 5, "#ffd0a8");
        put(t[0] - 1, t[1] - 1, "#ffe08a"); put(t[0] + 2, t[1] - 3, "#ffe08a");
      });
    }
    steam(26, 25, f, 0, 16);
    steam(48, 24, f, 0.5, 16);
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return nasi_goreng_16bit;
},
function(){
const raclette_cheese_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    post(() => {
      ell(sx, sy, r, r, ["#c3cde6", "#e6edfb", "#ffffff"]);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, "#f4f7ff");
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t];
    post(() => {
      for (let k = 1; k <= r; k++) {
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      put(x, y, "#ffffff");
    }, false);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const china = ["#3c466e", "#586494", "#7986b6", "#a4b0d8"];
    const cheese = ["#c97e08", "#eaa411", "#ffc928", "#ffe25c", "#fff3a4"];
    const rind = ["#6a3410", "#96521a", "#c07a28", "#e0a448"];
    const potato = ["#8a5a1c", "#bb8630", "#e2b14c", "#f9d578", "#ffeaa4"];
    part(() => ell(37, 59, 31, 9, china));
    ell(37, 58, 26, 6, "#586494");
    part(() => ell(50, 57, 11, 8, potato));
    part(() => ell(28, 60, 10, 7, potato));
    part(() => ell(61, 55, 6, 6, potato));
    for (const d of [[47, 55], [54, 59], [25, 62], [61, 53]]) put(d[0], d[1], "#8a5a1c");
    part(() => ell(14, 59, 4, 6, ["#2f5a1a", "#4a8226", "#76ae38", "#b0d860"]));
    // 傾いた半円のチーズ
    part(() => {
      const top = bez([4, 20], [9, -2], [40, 6], 10);
      poly(top.concat([[51, 27], [15, 41]]), rind);
    });
    part(() => poly([[6, 21], [39, 8], [49, 26], [15, 39]], ["#eaa411", "#ffc928", "#ffe25c", "#fff3a4"]));
    for (const h of [[17, 25, 2.5], [29, 17, 2], [34, 27, 3], [22, 32, 1.6]]) {
      ell(h[0], h[1], h[2], h[2] * 0.8, "#d98e0a");
      ell(h[0] + 0.5, h[1] + 0.5, h[2] - 1, h[2] * 0.8 - 1, "#f2b31c");
    }
    line(9, 22, 37, 11, "#fff9cc");
    // とろける流れ
    const s = Math.sin(ph);
    part(() => {
      poly([[14, 38], [49, 24], [52, 32], [50, 37], [47, 33], [40, 36], [33, 40], [31, 45 + s * 2], [28, 40], [22, 42], [18, 47 + Math.sin(ph + 2) * 2], [15, 43]], (x, y) => y - (38 - (x - 14) * 0.4) < 3 ? "#fff3a4" : "#ffc928");
      chain([[46, 27], [50, 36], [48 + s, 44], [49, 54]], 5.5, 3.5 - s * 0.8, cheese);
      ell(49, 52, 10 + s, 4.5, cheese);
      chain([[42, 53], [39, 57 + s]], 2.5, 2, cheese);
      chain([[58, 53], [59, 57 - s]], 2.5, 1.8, cheese);
    });
    for (let k = 0; k < 2; k++) {
      const t = ((f % 24) / 24 + k * 0.5) % 1;
      const y = 29 + t * 22, x = 46 + Math.min(1, t * 2.5) * 3;
      line(x, y, x, y + 3, "#fff9cc");
    }
    ell(46, 50, 2.5, 1, "#fff9cc");
    steam(62, 42, f, 0, 17);
    steam(10, 53, f, 0.5, 8);
    sparkle(26, 14, f, 2, "#ffffff");
    sparkle(55, 51, f, 14, "#ffffff");
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return raclette_cheese_16bit;
},
function(){
const croquembouche_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t];
    post(() => {
      for (let k = 1; k <= r; k++) {
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      put(x, y, "#ffffff");
    }, false);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const puff = ["#8a4410", "#bd6e1a", "#e59a2e", "#fbc24e", "#ffe394"];
    part(() => ell(36, 64, 27, 4.5, ["#6a7098", "#9ca4c8", "#d0d6ee", "#ffffff"]));
    const rows = [[7, 58], [6, 51], [5, 44], [4, 37], [3, 30], [2, 23], [1, 16]];
    for (const [n, y] of rows) {
      for (let i = 0; i < n; i++) {
        const x = 36 + (i - (n - 1) / 2) * 7.2;
        part(() => {
          ell(x, y, 4.8, 4.6, puff);
          ell(x - 0.5, y - 2.5, 3, 1.5, "#a84e0c");
          put(x - 2, y - 3, "#ffd77a");
        }, "#5a2408");
      }
    }
    // 飴の糸
    const threads = [[[12, 58], [30, 68], [59, 51]], [[15, 50], [40, 56], [52, 36]], [[20, 42], [34, 46], [50, 29]], [[25, 29], [40, 34], [41, 18]], [[55, 58], [30, 36], [30, 17]], [[24, 62], [56, 46], [36, 8]]];
    threads.forEach((t, k) => {
      const p = bez(t[0], t[1], t[2], 14);
      for (let i = 0; i < p.length - 1; i++) {
        line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (i + k * 3 - Math.floor(f / 2) + 24) % 8 < 2 ? "#fffbe0" : "#ffd23a");
      }
    });
    const bloom = (x, y, c, d) => {
      part(() => {
        for (let a = 0; a < 5; a++) ell(x + Math.cos(a * 1.2566 - 1.57) * 2.6, y + Math.sin(a * 1.2566 - 1.57) * 2.6, 2.1, 2.1, c);
        ell(x, y, 1.6, 1.6, d);
      }, "#8a2a50");
    };
    const pink = ["#d8427c", "#ff79a8", "#ffb4cc"], white = ["#d0c4dc", "#f6f0fa", "#ffffff"];
    part(() => { seg(13, 60, 8, 55, 2, 1, ["#2f6a28", "#56a03a", "#a0d860"]); seg(60, 61, 65, 57, 2, 1, ["#2f6a28", "#56a03a", "#a0d860"]); });
    bloom(14, 60, pink, "#ffd23a");
    bloom(58, 61, white, "#ffb61e");
    bloom(46, 47, pink, "#ffd23a");
    bloom(26, 37, white, "#ffb61e");
    bloom(42, 24, pink, "#ffd23a");
    bloom(36, 8, white, "#ffb61e");
    sparkle(19, 45, f, 0);
    sparkle(56, 38, f, 8);
    sparkle(24, 17, f, 16);
    sparkle(48, 14, f, 5);
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return croquembouche_16bit;
}
]);
