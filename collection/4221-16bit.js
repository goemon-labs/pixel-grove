window.pixelBatch("4221-16bit",[
function(){
const calligrapher_16bit = (() => {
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
  function art(x, y, rows, map) {
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) if (map[r[i]]) put(x + i, y + j, map[r[i]]);
    });
  }
  function eye(x, y, closed) {
    if (closed) art(x - 1, y + 1, ["KKKK"], { K });
    else art(x, y, ["WK", "KK", "KK"], { K, W: "#ffffff" });
  }
  function post(fn, ol) { later.push([fn, ol]); }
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
    const skin = ["#c97a58", "#eaa47a", "#ffc99c", "#ffe2c2"];
    const hair = ["#140e1c", "#2a2038", "#463a5c", "#6c5e88"];
    const navy = ["#121a3e", "#1f2e64", "#30468c", "#4a66b4"];
    const white = ["#a9aecb", "#d2d6ea", "#f2f3fb", "#ffffff"];
    const red = ["#8a1220", "#c8262c", "#f4604a"];
    const ink = "#17121f";
    const u = (f + 20) % 48;
    const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    const sw = u < 34 ? ease((u - 10) / 10) : 1 - ease((u - 34) / 14);
    const deg = a => a * Math.PI / 180;
    const a = deg(8 + sw * 105);
    const px = 31 + Math.round(sw * 4), py = 44;
    const P = d => [px + Math.sin(a) * d, py - Math.cos(a) * d];
    // ポニーテール
    part(() => chain(bez([20, 17], [6, 16], [8 - sw * 3, 36 + Math.sin(ph * 2) * 2], 10), 5, 1.5, hair));
    // 袴
    part(() => {
      poly([[18, 46], [35, 46], [43, 65], [11, 65]], navy.slice(0, 3));
      for (const x of [[22, 17], [27, 27], [32, 37]]) { line(x[0], 49, x[1], 64, "#121a3e"); line(x[0] + 1, 49, x[1] + 1, 64, "#4a66b4"); }
    });
    part(() => { ell(17, 66, 6, 2.6, white); ell(37, 66, 6, 2.6, white); });
    part(() => poly([[18, 33], [35, 33], [37, 48], [16, 48]], white));
    seg(16, 47, 37, 47, 1.8, 1.8, "#121a3e");
    line(27, 33, 24, 40, "#a9aecb"); line(27, 33, 31, 40, "#a9aecb");
    line(19, 34, 34, 45, "#c8262c"); line(20, 34, 35, 45, "#f4604a");
    line(34, 34, 19, 45, "#c8262c"); line(33, 34, 18, 45, "#f4604a");
    // 頭
    part(() => ell(27, 22, 13, 12, skin));
    part(() => {
      ell(26, 17, 14.5, 10, (x, y, nx, ny) => y > 17 && x > 19 ? null : tone(hair, nx, ny));
      poly([[13, 16], [22, 14], [18, 29], [14, 24]], hair);
      poly([[19, 14], [42, 15], [40, 20], [36, 16], [32, 20], [29, 16], [22, 21]], hair);
    });
    line(19, 11, 27, 9, "#8a7cac");
    part(() => { ell(15, 15, 3, 4, red); });
    eye(27, 22); eye(36, 22);
    line(26, 20, 29, 20, ink); line(35, 20, 38, 20, ink);
    ell(24, 28, 2, 1.2, "#ff8c82"); ell(38, 28, 1.6, 1.2, "#ff8c82");
    line(32, 29, 34, 29, "#8a3a30");
    // 墨の弧
    if (u >= 12 && u < 40) {
      const from = deg(8 + 105 * ease((u - 24) / 16));
      post(() => {
        for (let t = from; t <= a; t += 0.035) {
          const k = (t - from) / (a - from + 0.01);
          const r = 33 + Math.sin(t * 7) * 0.6;
          const x = px + Math.sin(t) * r, y = py - Math.cos(t) * r;
          ell(x, y, 0.8 + k * 2.8, 0.8 + k * 2.8, ink);
          if (noise(Math.round(t * 40), 3) > 72) put(x + Math.sin(t) * 2, y - Math.cos(t) * 2, "#6a6488");
        }
      }, false);
    }
    // 大筆
    part(() => {
      const s = P(-13), e = P(20);
      seg(s[0], s[1], e[0], e[1], 2.4, 2.4, ["#6a3410", "#a8601c", "#d98e34", "#f8c066"]);
      ell(s[0], s[1], 2.8, 2.8, red);
    });
    part(() => {
      const c0 = P(19), c1 = P(23);
      seg(c0[0], c0[1], c1[0], c1[1], 4.2, 4.2, ["#4a3420", "#8a6a3a", "#c8a860", "#f0d890"]);
    });
    part(() => {
      const b0 = P(25), b1 = P(29), b2 = P(37);
      const bend = Math.sin(a) * 2 * (sw > 0 && sw < 1 ? 1 : 0.3);
      seg(b0[0], b0[1], b1[0], b1[1], 4, 5, ["#8a7a6a", "#c8bca8", "#f2e9d8", "#fffaf0"]);
      seg(b1[0], b1[1], b2[0] - bend, b2[1] + bend, 5, 0.8, [ink, "#2a2038", "#463a5c"]);
    });
    // 腕と手
    const h1 = P(-4), h2 = P(8);
    part(() => chain([[19, 37], [21, 47], h1], 4.4, 3.4, white));
    part(() => ell(h1[0], h1[1], 3.2, 3, skin));
    part(() => chain([[34, 36], [40, 40 + sw * 4], h2], 4.4, 3.2, white));
    part(() => ell(h2[0], h2[1], 3.2, 3, skin));
    if (u >= 17 && u < 34) {
      const t = (u - 17) / 17;
      for (const d of [[57, 50, 9, 6], [50, 57, 4, 9], [62, 40, 5, -4], [59, 58, 7, 8], [44, 61, -3, 6]]) {
        const x = d[0] + d[2] * t, y = d[1] + d[3] * t + t * t * 3, r = 2.2 * (1 - t * 0.6);
        post(() => ell(x, Math.min(y, 67), r, r, ink), false);
      }
    }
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
return calligrapher_16bit;
},
function(){
const gyoji_referee_16bit = (() => {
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, map) {
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) if (map[r[i]]) put(x + i, y + j, map[r[i]]);
    });
  }
  function eye(x, y, closed) {
    if (closed) art(x - 1, y + 1, ["KKKK"], { K });
    else art(x, y, ["WK", "KK", "KK"], { K, W: "#ffffff" });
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
    const skin = ["#c97a58", "#eaa47a", "#ffc99c", "#ffe2c2"];
    const gold = ["#8a5408", "#c48a10", "#f0b81e", "#ffdc50", "#fff4a8"];
    const purple = ["#2e1450", "#4c2278", "#6e36a4", "#9656cc"];
    const black = ["#0e0a16", "#221a30", "#3a2e50", "#665884"];
    const red = ["#8a1220", "#c8262c", "#f4604a", "#ffa080"];
    const lift = Math.max(0, Math.min(1, 0.5 - 0.85 * Math.cos(ph)));
    const L = Math.round(lift * 11);
    const brocade = base => (x, y) => {
      const u = (x + y) % 8, v = (x - y + 80) % 8;
      if (u === 0 && v % 4 === 0) return "#fff4a8";
      if ((u === 0 && (v === 1 || v === 7)) || (v === 0 && (u === 1 || u === 7))) return "#f0b81e";
      const k = x < 24 ? 3 : x < 38 ? 2 : 1;
      return base[y > 62 ? k - 1 : k];
    };
    part(() => {
      poly([[19, 46], [43, 46], [49, 65], [13, 65]], brocade(purple));
      line(31, 52, 31, 65, "#2e1450"); line(24, 50, 20, 64, "#2e1450"); line(38, 50, 42, 64, "#2e1450");
    });
    part(() => { ell(21, 66, 6, 2.6, ["#a9aecb", "#d2d6ea", "#ffffff"]); ell(41, 66, 6, 2.6, ["#a9aecb", "#d2d6ea", "#ffffff"]); });
    part(() => poly([[20, 34], [42, 34], [43, 49], [19, 49]], brocade(purple)));
    part(() => poly([[25, 34], [31, 44], [37, 34]], ["#d2d6ea", "#ffffff"]));
    line(24, 34, 31, 46, "#f0b81e"); line(38, 34, 31, 46, "#f0b81e");
    part(() => seg(19, 48, 43, 48, 2.4, 2.4, gold));
    // 左の袖
    part(() => poly([[20, 35], [12, 41], [7, 53], [16, 56], [22, 44]], brocade(purple)));
    line(7, 53, 16, 56, "#ffdc50");
    part(() => ell(11, 56, 3, 3, skin));
    // 頭
    part(() => ell(30, 25, 12.5, 11, skin));
    part(() => { poly([[17, 20], [22, 17], [21, 31], [18, 29]], black); poly([[38, 17], [43, 20], [42, 29], [39, 31]], black); });
    part(() => {
      poly([[18, 19], [19, 10], [24, 4], [33, 3], [40, 7], [42, 19], [30, 16]], black);
      line(23, 8, 29, 5, "#8a7cac");
      seg(18, 18, 42, 18, 1.8, 1.8, black);
    });
    line(19, 20, 25, 35, "#f4f0ff"); line(41, 20, 35, 35, "#f4f0ff");
    put(30, 36, "#ffffff"); put(29, 37, "#ffffff"); put(31, 37, "#ffffff");
    eye(24, 24); eye(34, 24);
    line(22, 22, 27, 21, "#140e1c"); line(33, 21, 38, 22, "#140e1c");
    ell(21, 30, 2, 1.2, "#ff8c82"); ell(39, 30, 2, 1.2, "#ff8c82");
    if (f % 24 < 12) { ell(30, 32, 2, 1.8, "#8a2a2a"); }
    else line(28, 32, 32, 32, "#8a3a30");
    // 軍配を持つ腕
    const hx = 49, hy = 47 - L;
    part(() => chain([[40, 37], [47, 44 - L * 0.4], [hx, hy]], 4.6, 4, gold));
    part(() => poly([[41, 37], [49, 41 - L * 0.5], [47, 54 - L * 0.7], [40, 48 - L * 0.3]], brocade(purple)));
    part(() => seg(hx, hy + 6, hx + 3, hy - 12, 1.6, 1.6, ["#4a2008", "#8a4a14", "#c07a28"]));
    const fx = hx + 5, fy = hy - 20;
    part(() => {
      ell(fx, fy - 4, 10, 9, gold);
      ell(fx - 1, fy + 5, 7.5, 6.5, gold);
    });
    ell(fx, fy - 4, 8, 7, (x, y, nx, ny) => tone(black, nx, ny));
    ell(fx - 1, fy + 5, 5.5, 4.5, (x, y, nx, ny) => tone(black, nx, ny));
    ell(fx, fy - 3, 3.6, 3.6, red);
    line(fx - 5, fy - 7, fx - 2, fy - 10, "#ffffff");
    part(() => ell(hx + 0.5, hy, 3.4, 3.2, skin));
    const t = Math.sin(ph - 1) * 3;
    part(() => {
      chain([[hx, hy + 7], [hx - 2 + t, hy + 12], [hx - 2 + t * 1.5, hy + 15]], 1, 2.6, red);
      chain([[hx + 1, hy + 7], [hx + 5 + t * 0.6, hy + 11], [hx + 6 + t, hy + 14]], 1, 2.4, red);
      ell(hx, hy + 7, 2, 2, gold);
    });
    sparkle(fx + 6, fy - 9, f, 4);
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
return gyoji_referee_16bit;
},
function(){
const yamabushi_16bit = (() => {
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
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
    const skin = ["#b86a48", "#dc946a", "#f8ba8c", "#ffd8b4"];
    const white = ["#9ca2c4", "#c8cde4", "#eceef8", "#ffffff"];
    const black = ["#0e0a16", "#221a30", "#3a2e50", "#665884"];
    const orange = ["#a83c08", "#e06410", "#ff9428", "#ffc468"];
    const gold = ["#8a5408", "#c48a10", "#f0b81e", "#ffdc50", "#fff4a8"];
    const shell = ["#a8663c", "#d49a66", "#f2c692", "#ffe8c4", "#fff8ea"];
    const puff = (f % 24) < 16 ? 1 : 0;
    // 錫杖
    part(() => seg(8, 19, 8, 67, 1.4, 1.4, ["#4a2a14", "#7a4a20", "#b07c3c"]));
    part(() => {
      paint(2, 4, 14, 18, (x, y) => {
        const d = Math.hypot((x - 8) / 5.6, (y - 11) / 7);
        return d <= 1 && d > 0.62 ? (x + y < 19 ? "#ffdc50" : "#c48a10") : null;
      });
      seg(8, 5, 8, 17, 0.8, 0.8, "#f0b81e");
      ell(8, 5, 1.8, 2, gold); ell(8, 18, 2.6, 1.8, gold);
    });
    const j = Math.round(Math.sin(ph * 4));
    for (const x of [4, 12]) part(() => paint(x - 3, 14, x + 3, 21, (X, Y) => {
      const d = Math.hypot(X - x - (x < 8 ? j : -j) * 0.5, Y - 17);
      return d <= 2.8 && d > 1.3 ? "#ffdc50" : null;
    }), "#6a3a08");
    // 脚と胴
    for (const x of [20, 34]) part(() => { seg(x, 56, x, 62, 4, 3.4, white); ell(x + 1, 66, 5.5, 2.4, ["#5a3414", "#8a5a24", "#bc8c44"]); });
    part(() => {
      poly([[17, 44], [36, 44], [42, 58], [29, 59], [27, 54], [25, 59], [12, 58]], white.slice(0, 3));
      line(21, 47, 18, 57, "#9ca2c4"); line(33, 47, 36, 57, "#9ca2c4");
    });
    part(() => poly([[17, 33], [35, 33], [38, 47], [15, 47]], white));
    part(() => seg(15, 46, 38, 46, 2, 2, black));
    line(21, 33, 24, 44, "#c48a10"); line(22, 33, 25, 44, "#ffdc50");
    line(35, 33, 31, 44, "#c48a10"); line(34, 33, 30, 44, "#ffdc50");
    for (const p of [[22, 37], [23, 43], [33, 37], [32, 43]]) {
      part(() => {
        ell(p[0], p[1], 3, 3, orange);
        put(p[0] - 1, p[1] - 1, "#ffe4a8");
      }, "#5a1e04");
    }
    part(() => chain([[18, 36], [11, 44], [9, 41]], 4.4, 3, white));
    part(() => ell(8.5, 40, 3, 3, skin));
    // 頭
    part(() => ell(27, 22, 12.5, 11.5, skin));
    part(() => {
      ell(24, 20, 12.5, 11, (x, y, nx, ny) => (y > 16 && x > 20) ? null : tone(black, nx, ny));
      poly([[13, 18], [21, 17], [20, 31], [14, 28]], black);
    });
    part(() => poly([[27, 8], [32, 6], [37, 8], [38, 14], [32, 15], [27, 13]], black));
    line(29, 9, 32, 8, "#8a7cac");
    line(27, 14, 16, 16, "#c48a10"); line(38, 14, 39, 19, "#c48a10");
    line(28, 20, 31, 22, "#140e1c"); line(37, 21, 39, 20, "#140e1c");
    line(29, 24, 31, 23, "#140e1c"); line(31, 23, 33, 24, "#140e1c");
    put(38, 23, "#140e1c"); put(39, 23, "#140e1c");
    ell(25, 28, 2.4 + puff * 0.6, 1.8 + puff * 0.5, "#ff8c82");
    // 法螺貝
    part(() => {
      poly([[34, 29], [40, 26], [45, 23], [53, 25], [55, 33], [52, 42], [45, 40], [39, 34], [34, 32]], shell);
      line(40, 27, 41, 35, "#a8663c"); line(45, 24, 44, 39, "#a8663c"); line(50, 25, 48, 40, "#a8663c");
      for (const d of [[42, 29], [47, 28], [47, 34], [42, 33], [51, 29]]) ell(d[0], d[1], 1.2, 1.2, "#b8703c");
    });
    part(() => {
      ell(53, 34, 4.5, 9, shell);
      ell(54, 34.5, 2.6, 6.5, ["#8a3420", "#c86048", "#f49a7c"]);
    });
    part(() => seg(33, 30, 36, 30, 1.4, 1.4, gold));
    part(() => chain([[33, 38], [42, 44], [44, 38]], 4.4, 3, white));
    part(() => ell(44, 37, 3.6, 3.4, skin));
    // 音の輪
    for (let k = 0; k < 3; k++) {
      const t = (f / 24 + k / 3) % 1, r = 4 + t * 9;
      post(() => paint(54, 34 - r - 1, 54 + r + 1, 34 + r + 1, (x, y) => {
        const d = Math.hypot(x - 54, y - 34), a = Math.atan2(y - 34, x - 54);
        return Math.abs(d - r) <= 0.8 && Math.abs(a) < 1.05 && x > 58 ? (t < 0.5 ? "#ffe04a" : "#ffb22a") : null;
      }), "#8a4a10");
    }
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
return yamabushi_16bit;
},
function(){
const chocolatier_16bit = (() => {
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
  function art(x, y, rows, map) {
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) if (map[r[i]]) put(x + i, y + j, map[r[i]]);
    });
  }
  function eye(x, y, closed) {
    if (closed) art(x - 1, y + 1, ["KKKK"], { K });
    else art(x, y, ["WK", "KK", "KK"], { K, W: "#ffffff" });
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
    const skin = ["#c97a58", "#eaa47a", "#ffc99c", "#ffe2c2"];
    const hair = ["#5a2a14", "#86431c", "#b4642a", "#dc8c42"];
    const white = ["#a9aecb", "#d2d6ea", "#f2f3fb", "#ffffff"];
    const brown = ["#3a1c14", "#5e2e1c", "#844428", "#aa603a"];
    const choco = ["#2c120c", "#4a2012", "#6e321a", "#984c26", "#d08850"];
    const silver = ["#6a7090", "#949cba", "#bec6dc", "#e4e9f6", "#ffffff"];
    const s = Math.sin(ph * 2);
    const sx = 35 + Math.round(s * 12);
    part(() => poly([[22, 32], [48, 32], [52, 50], [19, 50]], white));
    part(() => poly([[27, 37], [43, 37], [45, 52], [25, 52]], brown));
    line(28, 37, 24, 32, "#844428"); line(42, 37, 46, 32, "#844428");
    line(31, 43, 39, 43, "#aa603a");
    part(() => poly([[31, 32], [35, 36], [39, 32]], ["#c8262c", "#f4604a"]));
    part(() => ell(35, 23, 12, 10.5, skin));
    part(() => {
      ell(35, 19, 13.5, 8, (x, y, nx, ny) => y > 19 ? null : tone(hair, nx, ny));
      poly([[22, 18], [27, 17], [25, 29], [22, 26]], hair);
      poly([[43, 17], [48, 18], [48, 26], [45, 29]], hair);
      poly([[25, 18], [34, 16], [28, 22]], hair);
    });
    part(() => {
      ell(29, 9, 6.5, 5.5, white); ell(41, 9, 6.5, 5.5, white); ell(35, 8, 7.5, 6, white);
      poly([[26, 9], [44, 9], [43, 17], [27, 17]], white);
    });
    line(28, 14, 42, 14, "#a9aecb"); line(31, 10, 31, 13, "#d2d6ea"); line(39, 10, 39, 13, "#d2d6ea");
    const blink = f % 48 > 44;
    eye(30, 22, blink); eye(39, 22, blink);
    ell(27, 28, 2, 1.2, "#ff8c82"); ell(44, 28, 2, 1.2, "#ff8c82");
    line(33, 29, 34, 30, "#8a3a30"); line(34, 30, 36, 30, "#8a3a30"); line(36, 30, 37, 29, "#8a3a30");
    // 銀の台
    for (const x of [11, 58]) part(() => seg(x, 57, x, 66, 2.4, 2, silver));
    part(() => poly([[11, 45], [61, 45], [68, 57], [4, 57]], (x, y) => ((x + y * 2) % 23 < 4 ? "#ffffff" : y < 48 ? "#bec6dc" : "#e4e9f6")));
    part(() => poly([[4, 58], [68, 58], [68, 62], [4, 62]], silver.slice(0, 4)));
    part(() => {
      ell(35, 52, 24, 5, (x, y, nx, ny) => choco[ny < -0.45 ? 1 : ny > 0.55 ? 3 : 2]);
      ell(13, 54, 5, 2, choco.slice(1, 4));
    });
    const dir = Math.cos(ph * 2) > 0 ? 1 : -1;
    for (const k of [0, 1]) {
      const wx = sx - dir * (10 + k * 7);
      if (wx < 15 || wx > 55) continue;
      part(() => chain(bez([wx - dir * 4, 49], [wx + dir * 4, 51 - k], [wx - dir * 2, 55], 8), 2.2 - k * 0.6, 1.2, choco.slice(1)), "#2c120c");
      line(wx - 1, 49, wx + 1, 50, "#f8c890");
    }
    line(16, 52, 22, 50, "#e8a870"); line(46, 55, 53, 54, "#e8a870");
    part(() => seg(sx + dir * 2, 48, sx - dir * 4, 38, 1.8, 2.2, ["#8a5418", "#c08030", "#eab058", "#ffd890"]));
    part(() => {
      poly([[sx - 7, 52], [sx - 5, 45], [sx + 6, 45], [sx + 8, 52]], (x, y) => (x - sx + y) % 11 < 3 ? "#ffffff" : y > 49 ? "#949cba" : "#dce2f2");
      line(sx - 6, 52, sx + 7, 52, "#4a2012");
    });
    part(() => seg(sx + dir * 9, 52, sx + dir * 11, 53, 2.2, 1.4, choco.slice(2)));
    // 両腕
    const h = [sx - dir * 4, 37];
    part(() => chain([[47, 35], [55, 42], [h[0] + 3, h[1]]], 4.2, 3, white));
    part(() => chain([[23, 35], [15, 42], [h[0] - 3, h[1] + 1]], 4.2, 3, white));
    part(() => { ell(h[0] - 2.5, h[1], 3.2, 3, skin); ell(h[0] + 2.5, h[1] - 0.5, 3.2, 3, skin); });
    sparkle(17, 50, f, 0, "#fff2c0");
    sparkle(53, 51, f, 12, "#fff2c0");
    sparkle(58, 20, f, 7);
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
return chocolatier_16bit;
},
function(){
const tengu_yokai_16bit = (() => {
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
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
    const red = ["#7a1014", "#ac1c1c", "#d83428", "#f4563c", "#ff8a66"];
    const wing = ["#14101e", "#241e36", "#3a3254", "#574c78"];
    const white = ["#9ca2c4", "#c8cde4", "#eceef8", "#ffffff"];
    const green = ["#1c5224", "#2c7a2c", "#48a438", "#80cc48", "#c4ee78"];
    const orange = ["#a83c08", "#e06410", "#ff9428", "#ffc468"];
    const black = ["#0e0a16", "#221a30", "#3a2e50", "#665884"];
    const flap = Math.sin(ph * 2);
    const b = Math.round(-Math.cos(ph * 2) * 2);
    for (const d of [-1, 1]) {
      const m = (x, y) => [32 + d * x, y + b];
      const lift = flap * 8;
      part(() => {
        poly([m(7, 33), m(17, 16 - lift * 0.6), m(30, 13 - lift), m(28, 21 - lift * 0.8), m(31, 27 - lift * 0.7), m(27, 33 - lift * 0.5), m(29, 42 - lift * 0.4), m(23, 42 - lift * 0.3), m(24, 52 - lift * 0.2), m(16, 48), m(8, 45)], wing);
        for (const q of [[27, 18], [27, 30], [25, 40], [18, 45]]) {
          const s = m(9, 34), e = m(q[0], q[1] - lift * q[0] / 30);
          line(s[0], s[1], e[0], e[1], "#6c5e96");
        }
        const s = m(8, 31), c = m(17, 15 - lift * 0.6), e = m(29, 13 - lift);
        chain([s, c, e], 2.2, 1.2, wing);
      });
    }
    // 脚と一本歯の下駄
    for (const x of [26, 39]) part(() => {
      seg(x, 52 + b, x, 59 + b, 3.6, 3, white);
      seg(x - 4, 62 + b, x + 4, 62 + b, 1.4, 1.4, ["#6a3410", "#a8601c", "#d98e34"]);
      poly([[x - 2, 63 + b], [x + 2, 63 + b], [x + 2, 66 + b], [x - 2, 66 + b]], ["#6a3410", "#a8601c"]);
    });
    part(() => poly([[23, 44 + b], [41, 44 + b], [46, 55 + b], [34, 56 + b], [32, 52 + b], [30, 56 + b], [18, 55 + b]], ["#2e1450", "#4c2278", "#6e36a4"]));
    part(() => poly([[23, 33 + b], [41, 33 + b], [43, 46 + b], [21, 46 + b]], white));
    part(() => seg(21, 45 + b, 43, 45 + b, 2, 2, black));
    line(27, 34 + b, 29, 43 + b, "#c48a10"); line(38, 34 + b, 36, 43 + b, "#c48a10");
    for (const p of [[27, 37], [28, 42], [38, 37], [37, 42]]) part(() => ell(p[0], p[1] + b, 2.6, 2.6, orange), "#5a1e04");
    // 白髪と顔
    part(() => {
      ell(30, 23 + b, 12.5, 12.5, white);
      for (const p of [[21, 30], [23, 34], [42, 32], [20, 24]]) ell(p[0], p[1] + b, 3.8, 3.8, white);
    });
    part(() => ell(33, 24 + b, 11, 11, red));
    part(() => { poly([[20, 16 + b], [30, 11 + b], [44, 16 + b], [36, 17 + b], [31, 15 + b], [26, 20 + b]], white); });
    part(() => poly([[30, 8 + b], [33, 5 + b], [38, 7 + b], [39, 13 + b], [34, 14 + b], [30, 12 + b]], black));
    line(32, 8 + b, 34, 7 + b, "#8a7cac");
    line(26, 17 + b, 32, 21 + b, "#ffffff"); line(26, 18 + b, 31, 21 + b, "#ffffff");
    line(40, 21 + b, 45, 18 + b, "#ffffff"); line(40, 20 + b, 44, 17 + b, "#ffffff");
    for (const x of [29, 40]) {
      ell(x, 23.5 + b, 2.4, 2, K); ell(x, 23.5 + b, 1.4, 1.2, "#ffd830"); put(x + 1, 23 + b, K);
    }
    part(() => { poly([[26, 30 + b], [33, 31 + b], [41, 30 + b], [39, 36 + b], [35, 34 + b], [33, 40 + b], [29, 34 + b]], white); });
    line(30, 31 + b, 39, 31 + b, "#5a0c10");
    put(31, 32 + b, "#ffffff"); put(37, 32 + b, "#ffffff");
    part(() => { seg(36, 27 + b, 50, 27 + b, 3, 2.8, red); ell(50, 27 + b, 3.6, 3.4, red); });
    put(49, 26 + b, "#ffc0a0"); put(50, 25 + b, "#ffc0a0");
    // 腕と葉団扇
    part(() => chain([[24, 36 + b], [17, 45 + b], [21, 50 + b]], 4, 2.8, white));
    part(() => ell(22, 50 + b, 3, 3, red));
    const wave = Math.sin(ph * 4) * 0.22;
    const hx = 50, hy = 44 + b;
    part(() => chain([[40, 36 + b], [46, 45 + b], [hx, hy]], 4, 2.8, white));
    const R = (a, r) => [hx + 4 + Math.sin(a + wave) * r, hy - 5 - Math.cos(a + wave) * r];
    part(() => {
      seg(hx - 1, hy + 4, hx + 4, hy - 5, 1.3, 1.3, ["#6a3410", "#a8601c", "#d98e34"]);
      const pts = [R(3.14, 1)];
      [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5, 2.1].forEach(a => {
        pts.push(R(a - 0.3, 6), R(a, 13 - Math.abs(a - 0.2) * 1.2));
      });
      pts.push(R(2.45, 5));
      poly(pts, green);
      for (const a of [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5, 2.1]) {
        const s = R(0, 0), e = R(a, 10 - Math.abs(a - 0.2));
        line(s[0], s[1], e[0], e[1], "#d8f890");
      }
    });
    part(() => ell(hx, hy, 3.2, 3.2, red));
    // 風の渦
    for (let k = 0; k < 2; k++) {
      const t = (f / 24 + k * 0.5) % 1;
      const cx = 57 + t * 2 - k * 2, cy = 56 - k * 3 + t * 2, size = 5 + t * 4.5;
      post(() => {
        for (let q = 0; q < 1; q += 0.02) {
          const a = q * 8.5 - f * 0.52 + k * 3, r = size * (0.2 + q * 0.8);
          ell(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, 1.1, 1.1, q > 0.6 ? "#ffffff" : "#a8ecff");
        }
      }, "#2a6aa0");
    }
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
return tengu_yokai_16bit;
},
function(){
const yukionna_16bit = (() => {
  const S = 72, N = 48, OX = 1, OY = -2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", h: "#1c1a3a", i: "#35356b", j: "#5b64a8",
    s: "#a9b8da", t: "#d5e2f4", u: "#eef6ff", W: "#ffffff",
    a: "#8fa3cc", b: "#c3d2ee", c: "#e6efff",
    p: "#5a4aa0", q: "#8a78d0", e: "#2a6ec8", f: "#7fd6ff", r: "#c9516e", x: "#e9a6c8"
  };
  function scene(f, t) {
    const sw = Math.sin(t), sw2 = Math.sin(t * 2 - 1);
    // 後ろ髪
    part(() => {
      poly([[24, 16], [48, 14], [52 + sw * 2, 34], [58 + sw * 3, 48], [63 + sw2 * 2, 56], [54 + sw * 3, 53], [55 + sw2 * 3, 62], [46 + sw, 52], [40, 38], [23, 36]], "i");
      curve(bez([44, 18], [50, 36], [58 + sw * 3, 52], 8), 2.4, 0.8, "hij");
      curve(bez([24, 18], [19, 34], [17 + sw * 2, 46], 8), 3, 0.8, "hhij");
    });
    // 着物
    part(() => {
      poly([[24, 36], [44, 36], [47, 50], [52 + sw, 66], [17 + sw, 66], [21, 50]], (x, y) => x < 27 ? "c" : x < 39 ? "u" : x < 45 ? "c" : "b");
      line(33, 49, 30 + sw, 65, "a");
      line(39, 49, 43 + sw, 65, "b");
      for (const [x, y] of [[24, 60], [43, 58], [35, 63]]) {
        line(x - 2 + sw, y, x + 2 + sw, y, "f"); line(x + sw, y - 2, x + sw, y + 2, "f"); px(x + sw, y, "e");
      }
    });
    part(() => {
      poly([[23, 43], [45, 43], [46, 49], [22, 49]], (x, y) => y < 45 ? "q" : "p");
      line(23, 46, 45, 46, "x");
    });
    // 左の袖
    part(() => {
      poly([[26, 36], [18, 40], [13 + sw2 * 2, 54], [21 + sw2, 57], [27, 46]], (x, y) => x < 18 ? "c" : y > 50 ? "b" : "u");
      line(14 + sw2 * 2, 52, 21 + sw2, 55, "f");
    });
    // 顔
    part(() => {
      ell(34, 24, 11, 11, "sttuuu");
    });
    part(() => {
      poly([[21, 23], [21, 15], [27, 9], [37, 8], [45, 12], [48, 21], [47, 30], [43, 22], [41, 18], [38, 21], [36, 16], [31, 20], [28, 17], [25, 22], [24, 31], [21, 30]], "i");
      ell(32, 13, 9, 3.4, "ij", "i");
      line(27, 12, 36, 10, "j", "ij");
      line(45, 16, 47, 27, "h");
      line(22, 18, 23, 28, "h");
    });
    // 髪飾り
    part(() => { ell(44, 13, 2.6, 2.6, "eff"); px(44, 13, "W"); });
    // 目
    const blink = f % 24 === 20 || f % 24 === 21;
    for (const ex of [28, 38]) {
      if (blink) line(ex - 1, 25, ex + 2, 25, "h");
      else {
        line(ex - 1, 23, ex + 2, 23, "h");
        rect(ex, 24, 2, 3, "e");
        px(ex, 24, "W"); px(ex + 1, 26, "f");
      }
    }
    rect(25, 27, 2, 1, "x"); rect(41, 27, 2, 1, "x");
    // 口元を隠す袖
    part(() => {
      poly([[23, 27.5], [31, 26.5], [42, 30], [51 + sw, 43], [54 + sw2 * 2, 55], [45 + sw2, 53], [38, 40], [24, 34]], (x, y) => y < 29 ? "W" : x > 46 ? "b" : y > 32 && x < 40 ? "b" : "c");
      line(24, 30, 36, 30, "u"); line(30, 33, 42, 37, "a");
      line(24, 28, 24, 33, "q"); line(25, 28, 25, 33, "p");
      line(43, 39, 49 + sw, 51, "a");
      line(46 + sw2, 51, 52 + sw2 * 2, 53, "f");
    });
    part(() => { ell(22.5, 31, 2.6, 2.6, "stu"); });
    // 吐息の雪の結晶
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      const x = 19 - u * 13 + Math.sin(u * 9 + k) * 2;
      const y = 33 - u * 24 + (k % 2) * u * 14;
      const r = u < 0.15 || u > 0.85 ? 1 : 2;
      spark(x, y, r, "f", "e");
      if (r === 2) { glint(x - 1, y - 1, "f"); glint(x + 1, y + 1, "f"); glint(x + 1, y - 1, "f"); glint(x - 1, y + 1, "f"); glint(x, y, "W"); }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = k === r && c2 ? c2 : c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return yukionna_16bit;
},
function(){
const salamander_spirit_16bit = (() => {
  const S = 68, N = 48, OX = -1, OY = -2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#7d1a1e", b: "#b92a1d", c: "#e2481f", d: "#fa6f24", e: "#ff9a3c",
    y: "#ffd23c", Y: "#fff08a", W: "#ffffff", m: "#ffb02a", n: "#f8651c", q: "#d8321c", i: "#ffd9a0"
  };
  function scene(f, t) {
    const sw = Math.sin(t * 2), br = Math.round(Math.sin(t * 2) * 0.6);
    const flame = (x, y, h, lean, w) => {
      const fl = Math.sin(t * 4 + x * 0.7);
      const hh = h + fl * 2;
      poly([[x - w, y], [x - w * 0.8, y - hh * 0.45], [x + lean + fl, y - hh], [x + w * 0.3, y - hh * 0.55], [x + w * 1.1, y - hh * 0.6], [x + w, y]], "q");
      poly([[x - w * 0.6, y], [x - w * 0.3, y - hh * 0.4], [x + lean * 0.6 + fl, y - hh * 0.72], [x + w * 0.7, y - hh * 0.25], [x + w * 0.7, y]], "n");
      poly([[x - w * 0.35, y], [x + lean * 0.3, y - hh * 0.45], [x + w * 0.45, y]], "y");
    };
    // 尾
    const tip = [57 + sw * 3, 21 + Math.abs(sw)];
    part(() => flame(tip[0] - 1, tip[1] + 3, 12, 2, 4));
    part(() => {
      curve(bez([44, 46], [64, 50], tip, 12), 6, 1.6, "abcde");
      ell(55, 43, 1.6, 1.4, "y"); px(59 + sw, 33, "y");
    });
    // たてがみ
    part(() => {
      flame(31, 34 + br, 19, 3, 4.5);
      flame(39, 38 + br, 20, 4, 4.5);
      flame(46, 43 + br, 15, 5, 4);
    });
    // 奥の脚
    part(() => { seg(27, 50, 24, 58, 3.4, 2.6, "aab"); seg(46, 49, 50, 58, 3.6, 2.6, "aab"); });
    // 胴
    part(() => {
      ell(35, 44 + br, 15, 10, "abcdde");
      ell(33, 49 + br, 11, 5, "miiY", "abcde");
      for (const [x, y, r] of [[37, 41, 2.4], [44, 45, 2], [30, 39, 1.6], [42, 38, 1.3]]) ell(x, y + br, r, r * 0.85, "mYy");
    });
    // 手前の脚
    for (const [x0, y0, x1] of [[27, 47, 19], [43, 48, 41]]) {
      part(() => {
        seg(x0, y0, x1 + 1, 58, 4.4, 3, "bcde");
        seg(x1 + 2, 59, x1 - 3, 60, 2.6, 2, "bcde");
        for (const d of [-5, -2, 1]) px(x1 + d, 62, "i");
      });
    }
    // 頭
    part(() => {
      ell(20, 33 + br, 13, 11, "abcdde");
      ell(13, 37 + br, 8, 6, "bcde");
      ell(18, 41 + br, 9, 3.5, "miiY", "abcde");
      ell(26, 28 + br, 2.2, 1.8, "mYy"); ell(21, 24 + br, 1.4, 1.2, "y");
    });
    // 目
    const blink = f % 48 > 43 && f % 48 < 46;
    part(() => {
      if (blink) rect(15, 31 + br, 7, 2, "a");
      else {
        ell(18.5, 31 + br, 4.2, 4.6, "y");
        ell(17.8, 31.5 + br, 2.2, 3.4, "K");
        rect(17, 29 + br, 2, 2, "W");
      }
    });
    px(7, 36 + br, "K"); px(10, 35 + br, "a");
    line(7, 39 + br, 10, 41 + br, "a"); line(10, 41 + br, 17, 39 + br, "a");
    ell(23, 37 + br, 2, 1.2, "n");
    // 火の粉
    for (let k = 0; k < 7; k++) {
      const u = ((f * 2 + k * 14) % 48) / 48;
      const x = 26 + (k * 17) % 36 + Math.sin(u * 7 + k) * 2;
      const y = 24 - u * 17 + (k % 3) * 3;
      glint(x, y, u < 0.4 ? "y" : u < 0.7 ? "n" : "q");
      if (u < 0.5) { glint(x + 1, y, "n"); glint(x, y + 1, "q"); }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return salamander_spirit_16bit;
},
function(){
const hippogriff_16bit = (() => {
  const S = 76, N = 48, OX = 0, OY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const PAL = {
    K: "#251728", a: "#4a2418", b: "#73391f", c: "#a0582a", d: "#c97c3a", e: "#e6a55c",
    s: "#a89aa8", t: "#d6ccd2", u: "#f6f0ea", W: "#ffffff",
    m: "#b06a10", y: "#f2a81e", Y: "#ffda55", r: "#e8552a"
  };
  function scene(f, t) {
    const fl = Math.sin(t * 2), lift = Math.round(Math.sin(t * 2 - 1));
    const claw = Math.round(Math.sin(t * 2 + 0.6) * 2);
    // 翼 (肩を中心にはばたく)
    const wing = (ang, dx, ramp) => {
      const sx = 35 + dx, sy = 31 + lift;
      const R = p => rot(p.map(q => [sx + (q[0] - sx) * 1.02, sy + (q[1] - sy) * 0.8]), sx, sy, ang);
      part(() => poly(R([[sx, sy], [sx + 4, sy - 16], [sx + 14, sy - 24], [sx + 27, sy - 25], [sx + 22, sy - 20], [sx + 27, sy - 17], [sx + 21, sy - 13], [sx + 25, sy - 8], [sx + 18, sy - 6], [sx + 20, sy - 1], [sx + 12, sy], [sx + 10, sy + 5]]), ramp[0]));
      for (const [ex, ey] of [[26, -24], [25, -17], [23, -9], [18, -2]]) {
        const q = R([[sx + 8, sy - 7], [sx + ex, sy + ey]]);
        seg(q[0][0], q[0][1], q[1][0], q[1][1], 2.2, 1, ramp.slice(1));
      }
      part(() => {
        const q = R([[sx, sy], [sx + 5, sy - 15], [sx + 16, sy - 22]]);
        curve(q, 4.5, 2, ramp.slice(1));
      });
    };
    wing(-0.3 + fl * 0.18, -7, "bbcd");
    // 尾
    part(() => {
      curve(bez([53, 41], [65 + fl, 41], [61 + fl * 2, 60], 10), 3, 3.6, "abcd");
      curve(bez([54, 42], [63, 45], [60 + fl * 2, 57], 8), 1, 1, "e");
    });
    // 奥の後脚
    part(() => { curve([[41, 45], [33, 52], [38, 57], [35, 64]], 4, 2.2, "abbc"); poly([[32, 62], [38, 62], [39, 66], [31, 66]], "s"); });
    // 胴
    part(() => {
      ell(44, 42, 13, 10.5, "abccde");
      seg(42, 40, 32, 34 + lift, 10, 9, "abcde");
    });
    // 手前の後脚
    part(() => {
      curve([[50, 43], [54, 52], [49, 57]], 6, 3, "bcde");
      curve([[52, 54], [49, 57], [52, 63]], 2.8, 2.2, "bcde");
      poly([[48, 62], [55, 62], [56, 66], [47, 66]], (x, y) => y < 64 ? "s" : "a");
    });
    // 奥の前脚
    part(() => {
      curve([[31, 40], [21, 45 - claw], [16, 42 - claw]], 3.4, 2, "mmy");
      for (const [dx, dy] of [[-4, -1], [-4, 3], [0, 4]]) seg(16, 42 - claw, 16 + dx, 42 + dy - claw, 1.3, 0.8, "my");
    });
    // 白い胸と首
    part(() => {
      seg(32, 36 + lift, 26, 21 + lift, 8.5, 7, "sttuu");
      for (const [x, y] of [[26, 37], [30, 40], [34, 42], [30, 34], [36, 37]]) {
        poly([[x - 3, y - 2 + lift], [x + 3, y - 2 + lift], [x, y + 4 + lift]], "u");
        px(x, y + 2 + lift, "t");
      }
    });
    wing(0.08 + fl * 0.22, 3, "cbdeW");
    // 頭
    part(() => {
      ell(24, 18 + lift, 10, 9, "sttuuW");
      poly([[29, 11 + lift], [39, 10 + lift], [34, 15 + lift], [39, 17 + lift], [31, 20 + lift]], "u");
      line(32, 16 + lift, 37, 16 + lift, "t");
    });
    part(() => {
      poly([[17, 14 + lift], [11, 15 + lift], [6, 19 + lift], [5, 26 + lift], [9, 23 + lift], [17, 23 + lift]], (x, y) => y < 17 + lift ? "Y" : y < 21 + lift ? "y" : "m");
      line(9, 21 + lift, 17, 21 + lift, "a");
    });
    part(() => { ell(21, 16 + lift, 3, 3, "Y"); rect(20, 15 + lift, 2, 3, "K"); px(20, 15 + lift, "W"); });
    line(17, 12 + lift, 24, 13 + lift, "a");
    // 上げた前の鉤爪
    part(() => {
      curve([[31, 44 + lift], [20, 34 + claw], [11, 35 + claw]], 4, 2.4, "myyY");
    });
    for (const [dx, dy] of [[-5, -2], [-5, 3], [-1, 6]]) {
      part(() => seg(11, 35 + claw, 11 + dx, 35 + claw + dy, 1.8, 1.2, "yY"));
      px(11 + dx, 36 + claw + dy, "a");
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hippogriff_16bit;
},
function(){
const golden_pagoda_16bit = (() => {
  const S = 75, N = 48, OX = 1, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#7a4a10", b: "#b07414", c: "#dc9c1c", d: "#f8c22c", e: "#ffe25a", y: "#fff6b0",
    s: "#9a96b0", t: "#c9c6da", u: "#ecebf4", W: "#ffffff", r: "#c8362a", q: "#f06a48"
  };
  function scene(f, t) {
    const gold = (cx, y, h, w0, w1) => {
      for (let j = 0; j < h; j++) {
        const w = w0 + (w1 - w0) * (h > 1 ? j / (h - 1) : 0);
        for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
          const v = (x - cx) / (w + 0.5);
          px(x, y + j, v < -0.75 ? "c" : v < -0.45 ? "e" : v < -0.25 ? "y" : v < 0.15 ? "e" : v < 0.45 ? "d" : v < 0.75 ? "c" : "b");
        }
      }
    };
    // 基壇
    const step = (y, w, h) => part(() => {
      rect(36 - w, y, w * 2 + 1, h, "u");
      rect(36 - w, y, w * 2 + 1, 1, "W");
      rect(36 - w, y + h - 1, w * 2 + 1, 1, "s");
      rect(36 + Math.round(w * 0.45), y + 1, Math.round(w * 0.55) + 1, h - 2, "t");
    });
    step(60, 27, 7);
    step(54, 23, 6);
    step(50, 19, 4);
    for (let x = 14; x <= 58; x += 6) { rect(x, 62, 2, 4, "s"); px(x, 62, "t"); }
    line(14, 56, 58, 56, "d"); line(12, 64, 12, 65, "s");
    // 脇の小塔
    for (const x of [14, 58]) {
      part(() => { gold(x, 51, 3, 4, 4); gold(x, 45, 6, 2, 4); gold(x, 38, 7, 0, 2); });
      px(x, 37, "r");
    }
    // 鐘形の塔身
    part(() => { gold(36, 47, 3, 16, 16); });
    part(() => { gold(36, 44, 3, 14, 14); });
    part(() => {
      gold(36, 29, 4, 6, 9);
      gold(36, 33, 7, 9, 10.5);
      gold(36, 40, 4, 11, 13);
    });
    line(27, 36, 45, 36, "b"); line(27, 35, 45, 35, "y");
    for (let x = 29; x <= 43; x += 4) px(x, 38, "r");
    part(() => { gold(36, 27, 3, 7, 7); });
    part(() => { gold(36, 24, 3, 5, 5); });
    part(() => { gold(36, 14, 10, 2, 4); });
    for (let y = 16; y < 24; y += 3) line(33, y, 39, y, "b", "bcdey");
    part(() => { gold(36, 11, 3, 6, 7); });
    part(() => { gold(36, 6, 5, 0.6, 2); });
    part(() => { ell(36, 5, 1.8, 1.8, "cey"); });
    px(36, 3, "r");
    // 鈴飾り
    [[29, 14], [43, 14], [23, 45], [49, 45]].forEach(([x, y], i) => {
      const s = Math.round(Math.sin(t * 3 + i * 1.7) * 1.4);
      line(x, y, x + s, y + 3, "a");
      part(() => { poly([[x + s - 1, y + 3], [x + s + 1, y + 3], [x + s + 2.4, y + 7], [x + s - 2.4, y + 7]], (px0) => px0 < x + s ? "e" : "c"); });
      px(x + s, y + 8, "q");
    });
    // 金の面を巡る光
    const sweep = (f / 48) * 110 - 15;
    area(8, 3, 64, 53, (x, y) => {
      const d = x + y * 0.6 - sweep;
      return d >= 0 && d < 4 ? "y" : d >= 6 && d < 7 ? "y" : null;
    }, "bcde");
    [[28, 33], [46, 47], [36, 8], [58, 40], [14, 42]].forEach(([x, y], i) => {
      const p = (f + i * 10) % 24;
      if (p < 6) spark(x, y, p < 2 ? 1 : p < 4 ? 3 : 2, "W", "e");
    });
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = k === r && c2 ? c2 : c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return golden_pagoda_16bit;
},
function(){
const yaoya_greengrocer_16bit = (() => {
  const S = 75, N = 48, OX = 1, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const PAL = {
    K: "#251728", a: "#5a2e1a", b: "#86491f", c: "#b56c2c", d: "#d9964a", e: "#f2c178",
    g: "#1f6a3a", h: "#2f9648", i: "#5cc456", j: "#a8e66a", u: "#fff7e4", t: "#d8ccc0",
    r: "#c4252c", q: "#f04a36", p: "#ff9a70", o: "#f47c18", y: "#ffcc28", Y: "#fff08a",
    m: "#4a2670", n: "#7a44a8", v: "#2b1c2c", w: "#40282e", W: "#ffffff"
  };
  function scene(f, t) {
    // 店の奥と柱
    part(() => {
      rect(9, 20, 55, 46, "w");
      rect(9, 20, 55, 9, "v");
      for (const y of [36, 44]) rect(10, y, 53, 1, "v");
    });
    for (const x of [7, 61]) part(() => { rect(x, 18, 5, 49, "c"); rect(x, 18, 1, 49, "e"); rect(x + 3, 18, 2, 49, "b"); });
    // 屋根の看板
    part(() => {
      poly([[18, 4], [54, 4], [57, 14], [15, 14]], (x, y) => y < 6 ? "e" : y > 11 ? "b" : "c");
    });
    part(() => {
      ell(36, 9, 7, 3.2, "tuu");
      poly([[42, 9], [48, 5], [46, 10], [49, 12]], "h");
      line(33, 8, 33, 10, "t"); line(37, 9, 37, 11, "t");
    });
    // 奥の棚の野菜
    for (let x = 17; x <= 29; x += 6) part(() => { ell(x, 34, 3.4, 3, "ghij"); px(x, 33, "j"); });
    for (let x = 45; x <= 57; x += 6) part(() => { ell(x, 34, 3, 3, "rqp"); px(x, 31, "h"); });
    part(() => rect(12, 37, 49, 2, "d"));
    // 吊り籠
    const s = Math.round(Math.sin(t) * 2);
    line(36, 24, 31 + s, 32, "e"); line(36, 24, 41 + s, 32, "e");
    part(() => { for (const dx of [-3, 2]) ell(36 + s + dx, 32, 3, 2.6, "ooyY"); ell(36 + s, 30, 3, 2.6, "ooyY"); });
    part(() => {
      poly([[29 + s, 32], [44 + s, 32], [41 + s, 38], [32 + s, 38]], (x, y) => ((x + y) & 2) ? "d" : "c");
      rect(29 + s, 32, 15, 1, "e");
    });
    // 木箱と品物
    const crate = (x, y, w, h) => part(() => {
      rect(x, y, w, h, "d");
      rect(x, y, w, 1, "e");
      rect(x, y + Math.floor(h / 2), w, 1, "a");
      rect(x, y + h - 1, w, 1, "b");
      for (const dx of [0, w - 2]) rect(x + dx, y, 2, h, "c");
      px(x + 1, y + 2, "a"); px(x + w - 2, y + 2, "a");
    });
    // 左: トマト
    for (const [x, y] of [[14, 45], [20, 44], [26, 45], [17, 49], [23, 49]]) part(() => { ell(x, y, 3.5, 3.2, "rrqp"); px(x, y - 3, "h"); px(x + 1, y - 2, "h"); });
    crate(10, 51, 20, 8);
    // 中: キャベツ
    for (const [x, y] of [[33, 47], [41, 47], [37, 44]]) part(() => { ell(x, y, 4.6, 4.2, "ghij"); line(x, y - 3, x, y + 1, "j"); line(x, y, x - 2, y - 2, "j"); });
    crate(29, 51, 17, 8);
    // 右: なすとにんじん
    for (const x of [48, 53, 58]) part(() => { seg(x + 1, 44, x - 1, 50, 2, 2.8, "mmnp"); rect(x, 41, 3, 2, "h"); });
    crate(46, 51, 18, 8);
    // 下段
    for (let x = 15; x <= 27; x += 6) part(() => { poly([[x - 3, 59], [x + 3, 59], [x + 1, 64]], "o"); line(x - 1, 60, x, 60, "y"); seg(x, 59, x - 2, 57, 1, 1, "i"); });
    part(() => { for (let k = 0; k < 3; k++) curve(bez([33 + k, 60 + k * 2], [40, 66], [48, 59 + k * 2], 6), 1.7, 1.4, "oyyY"); });
    for (const [x, y] of [[54, 62], [59, 63]]) part(() => { ell(x, y, 3.6, 3.2, "ooyY"); px(x, y - 2, "h"); });
    // 縞の庇
    part(() => {
      for (let x = 4; x <= 67; x++) {
        const u = (x - 4) / 63;
        const top = x < 9 ? 14 + (9 - x) : x > 62 ? 14 + (x - 62) : 14;
        const band = Math.floor((x - 4) / 8);
        const lx = (x - 4) % 8;
        const wave = Math.round(Math.sin(t * 2 - band * 0.9) * 1.2);
        const bottom = 23 + wave + Math.round(Math.sqrt(Math.max(0, 16 - (lx - 3.5) * (lx - 3.5))) * 0.8);
        const green = band % 2 === 0;
        for (let y = top; y <= bottom; y++) {
          px(x, y, green ? (y < 16 ? "i" : y > 22 + wave ? "g" : "h") : (y < 16 ? "W" : y > 22 + wave ? "t" : "u"));
        }
      }
      line(5, 22, 66, 22, "g", "h");
    });
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return yaoya_greengrocer_16bit;
}
]);
