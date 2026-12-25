window.pixelBatch("4551-16bit",[
function(){
const zither_16bit = (() => {
  const PAL = { a: "#4a1d12", b: "#7a2f18", c: "#a8491f", d: "#cf6c2a", e: "#f09a45", h: "#ffd08a",
    s: "#8d8f9e", w: "#eef2ff", y: "#ffd34d", o: "#c9871c", r: "#ffffff", i: "#1d0f14", n: "#5ec8ff", m: "#ff7fb0" };
  function scene(f, ph) {
    const body = [[4, 27], [30, 24], [40, 25], [47, 29], [56, 32], [63, 34], [63, 61], [4, 61]];
    poly(body.map(p => [p[0], p[1] + 3]), lin("cbaa", 4, 40, 63, 66));
    layer(() => {
      poly(body.map(p => [p[0], p[1]]), lin("eddcc", 4, 24, 58, 62));
      for (const y of [31, 44, 55]) line(6, y, 60, y + 1, "d");
      line(6, 28, 30, 25, "h"); line(30, 25, 40, 26, "h"); line(6, 29, 6, 56, "e");
    });
    ell(24, 43, 10, 10, "b"); ell(24, 43, 9, 9, "y"); ell(24, 43, 8, 8, "o"); ell(24, 43, 7, 7, "i");
    for (let k = 0; k < 8; k++) px(24 + 8.6 * Math.cos(k * TAU / 8), 43 + 8.6 * Math.sin(k * TAU / 8), "h");
    rect(8, 30, 3, 28, "a"); rect(8, 30, 1, 28, "h");
    seg(52, 33, 55, 58, 1.5, 1.5, "abc");
    const hit = Math.floor(f / 4) % 9;
    for (let k = 0; k < 9; k++) {
      const y = 32 + k * 3, on = k === hit;
      for (let x = 11; x <= 58; x++) {
        if (on) {
          const amp = Math.sin((x - 11) / 47 * Math.PI) * (f % 2 ? -1.6 : 1.6) * (f % 4 < 2 ? 1 : 0.7);
          px(x, y + amp, "r");
        } else px(x, y, k % 3 === 2 ? "y" : (x > 17 && x < 31 ? "s" : "w"));
      }
      px(59, y, "w"); px(60, y, "s");
      px(10, y, "y");
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const x = [17, 34, 49][k] + Math.round(3 * Math.sin(t * TAU)), y = Math.round(24 - t * 17);
      const c = ["n", "m", "y"][k];
      layer(() => {
        stamp(x, y - 3, k === 1 ? ["..xxxxx", "..x...x", "..x...x", "xxx.xxx", "xxx.xxx"] : ["..xx.", "..x.x", "..x..", "xxx..", "xxx.."], c);
      });
    }
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return zither_16bit;
},
function(){
const popup_book_16bit = (() => {
  const PAL = { a: "#7d1630", b: "#b4243c", c: "#e0454e", p: "#c9b08c", q: "#ead7b2", r: "#fff3da", w: "#ffffff",
    s: "#8b86a8", t: "#bcb8d4", u: "#e6e4f4", v: "#2f5fb0", x: "#5b98e8", g: "#1f6b3d", h: "#35a04f", i: "#7ed464",
    j: "#7a4a26", d: "#1f8a86", e: "#38c4a8", f: "#a4f0c4", y: "#ffd23f", o: "#e07b20", k: "#3a2440" };
  function scene(f, ph) {
    let s = 1, turn = -1;
    if (f >= 26 && f < 32) s = 1 - (f - 25) / 6 * 0.92;
    else if (f >= 32 && f < 38) { s = 0.08; turn = (f - 32) / 5; }
    else if (f >= 38 && f < 46) s = [0.2, 0.4, 0.62, 0.84, 1.01, 1.04, 1.03, 1.01][f - 38];
    const bob = f < 26 ? Math.sin(f / 26 * TAU * 2) : 0;
    // 表紙と頁
    poly([[9, 46], [58, 46], [65, 62], [2, 62]], lin("cba", 2, 46, 60, 66));
    poly([[10, 45], [33, 47], [33, 59], [4, 58]], lin("rrq", 10, 45, 30, 62));
    poly([[34, 47], [57, 45], [63, 58], [34, 59]], lin("rqq", 34, 45, 60, 62));
    line(4, 59, 32, 60, "p"); line(35, 60, 63, 59, "p");
    line(33, 46, 33, 60, "p"); line(34, 46, 34, 60, "s");
    const B = 51, Y = v => B - v * s;
    // 城
    layer(() => {
      rect(23, Y(22), 22, B - Y(22) + 1, lin("uutts", 23, 0, 45, 0));
      for (let x = 23; x < 45; x += 5) rect(x, Y(25), 3, Y(22) - Y(25), "u");
    });
    for (const [tx, h] of [[17, 27], [44, 27], [29, 34]]) {
      const w = tx === 29 ? 10 : 7;
      layer(() => {
        rect(tx, Y(h), w, B - Y(h) + 1, lin("uutts", tx, 0, tx + w, 0));
        poly([[tx - 2, Y(h)], [tx + w / 2, Y(h + 11 + bob)], [tx + w + 1, Y(h)]], lin("xxv", tx, 0, tx + w, 0));
        if (s > 0.6) { rect(tx + w / 2 - 1, Y(h - 4), 2, 4 * s, "k"); }
      });
      line(tx + w / 2, Y(h + 11), tx + w / 2, Y(h + 15), "j");
      const wav = Math.round(Math.sin(ph * 4 + tx));
      poly([[tx + w / 2 + 1, Y(h + 16)], [tx + w / 2 + 6, Y(h + 14) + wav], [tx + w / 2 + 1, Y(h + 12)]], "c");
    }
    if (s > 0.4) { ell(34, Y(6), 4, 4 * s, "j"); rect(30, Y(6), 9, B - Y(6), "j"); line(34, Y(9), 34, B, "k"); px(36, Y(4), "y"); }
    // 木
    layer(() => {
      rect(10, Y(12), 3, B - Y(12) + 4, "j");
      ell(11, Y(14), 8, 7 * s + 0.5, "ghhi");
      ell(11, Y(21 + bob), 6, 6 * s + 0.5, "ghhi");
    });
    // 竜
    layer(() => {
      seg(55, Y(3) + 3, 63, Y(8) + 2, 3, 1, "ddee");
      ell(54, Y(9) + 2, 6, 8 * s + 0.5, "ddef");
      poly([[56, Y(13)], [64, Y(25 + bob * 2)], [63, Y(17)], [60, Y(16)], [59, Y(10)]], "o");
      seg(53, Y(14), 51, Y(21), 3, 3, "ddef");
      ell(50, Y(22 + bob) + 1, 6, 4 * s + 0.5, "deef");
      if (s > 0.6) {
        poly([[52, Y(25)], [57, Y(30)], [55, Y(23)]], "y");
        px(49, Y(23 + bob), "K"); px(49, Y(24 + bob), "K"); px(45, Y(21 + bob), "k");
        line(53, Y(12), 53, Y(3), "y"); line(52, Y(11), 52, Y(4), "y");
      }
    });
    if (turn >= 0) {
      const a = turn * Math.PI, x = 33.5 + 27 * Math.cos(a), lift = 22 * Math.sin(a);
      layer(() => poly([[33, 46], [x, 45 - lift], [x + 3 * Math.cos(a), 57 - lift], [33, 59]], lin("rrqp", 33, 46, x, 46 - lift)));
    }
    if (f < 26) {
      sparkle(6, 12, (f % 12 < 6) ? 2 : 1, "y", "w");
      sparkle(60, 10 + 1, (f % 12 < 6) ? 1 : 2, "y", "w");
    }
    if (f >= 42) sparkle(34, 4, 2, "y", "w");
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return popup_book_16bit;
},
function(){
const biplane_16bit = (() => {
  const PAL = { a: "#7a0f22", b: "#b31a2b", c: "#e23333", d: "#ff6a4d", e: "#ffb08a", m: "#54596e", n: "#8e96ad",
    o: "#ccd3e4", w: "#ffffff", s: "#e8b48c", t: "#ffd6b0", j: "#6b3e22", h: "#a8652f", y: "#ffd34d", x: "#6fd0ff", v: "#dbe8ff" };
  function scene(f, ph) {
    const dy = Math.round(2 * Math.sin(ph));
    // 飛行雲
    for (let k = 0; k < 4; k++) {
      const t = ((f * 2 + k * 12) % 48) / 48;
      const x = 17 - t * 12, y = 37 + dy + Math.sin(k * 2 + t * 5);
      ell(x, y, 3.2 - t * 1.8, 2.8 - t * 1.6, t < 0.5 ? "vww" : "vv");
    }
    // 尾翼
    layer(() => poly([[17, 35 + dy], [14, 19 + dy], [21, 19 + dy], [29, 32 + dy]], lin("edccb", 14, 19, 28, 35)));
    layer(() => ell(20, 24 + dy, 2.5, 2.5, "w"));
    // 上翼の支柱
    for (const x of [33, 47]) { seg(x, 22 + dy, x - 2, 49 + dy, 1, 1, "jh"); }
    line(33, 24 + dy, 45, 48 + dy, "n");
    // 胴体
    layer(() => {
      poly([[15, 35 + dy], [30, 30 + dy], [50, 29 + dy], [56, 31 + dy], [56, 45 + dy], [46, 47 + dy], [30, 44 + dy], [15, 38 + dy]], lin("edcccbba", 30, 29 + dy, 33, 47 + dy));
      line(26, 36 + dy, 50, 36 + dy, "y"); line(27, 37 + dy, 50, 37 + dy, "w");
    });
    // 操縦士
    layer(() => {
      const flap = Math.round(2 * Math.sin(ph * 4));
      seg(35, 29 + dy, 27, 27 + dy + flap, 1.8, 1, "vww");
      ell(38, 25 + dy, 4.5, 4.5, "stt");
      ell(37.5, 23 + dy, 5, 3.5, "jjh");
      rect(39, 23 + dy, 4, 3, "y"); rect(40, 24 + dy, 2, 1, "x");
      px(41, 28 + dy, "a");
      rect(33, 29 + dy, 10, 2, "a");
    });
    // 丸い鼻
    layer(() => {
      ell(54, 38 + dy, 6, 8.5, "mnnoow");
      for (let k = -4; k <= 4; k += 4) px(55, 38 + dy + k, "m");
    });
    // 上翼
    layer(() => {
      poly([[25, 14 + dy], [56, 14 + dy], [59, 17 + dy], [56, 21 + dy], [24, 21 + dy], [21, 18 + dy]], lin("edccba", 24, 14 + dy, 25, 22 + dy));
      for (let x = 29; x < 56; x += 7) line(x, 16 + dy, x - 1, 20 + dy, "b");
    });
    // 下翼
    layer(() => {
      poly([[29, 42 + dy], [53, 42 + dy], [55, 45 + dy], [50, 50 + dy], [25, 50 + dy], [23, 47 + dy]], lin("edccba", 25, 41 + dy, 27, 52 + dy));
      for (let x = 31; x < 50; x += 7) line(x, 44 + dy, x - 2, 48 + dy, "b");
      ell(37, 46 + dy, 3, 3, "w"); ell(37, 46 + dy, 1.4, 1.4, "c");
    });
    // 脚と車輪
    seg(46, 50 + dy, 49, 55 + dy, 1, 1, "mn"); seg(38, 50 + dy, 47, 55 + dy, 1, 1, "mn");
    layer(() => { ell(48, 56 + dy, 4.5, 4.5, "K"); ell(48, 56 + dy, 2, 2, "mno"); });
    // プロペラ
    const len = [13, 10, 4, 10][f % 4];
    layer(() => {
      seg(61, 38 + dy, 61, 38 - len + dy, 1.6, 1, "jhy");
      seg(61, 38 + dy, 61, 38 + len + dy, 1.6, 1, "jhy");
      ell(61, 38 + dy, 2.5, 2.5, "ahyw");
    });
    if (f % 4 === 2) { for (let k = 6; k < 14; k += 2) { glint(62, 38 + dy - k, "o"); glint(60, 38 + dy + k, "o"); } }
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return biplane_16bit;
},
function(){
const trullo_house_16bit = (() => {
  const PAL = { a: "#4b4a5c", b: "#6d6c80", c: "#9493a6", d: "#bcbccb", e: "#dfe0ea", w: "#ffffff", u: "#c4c3d8",
    v: "#ecebf6", p: "#1c3f86", q: "#2f6cc4", r: "#62a6f0", y: "#ffd84a", z: "#fff6b8", g: "#2c7a3c", h: "#57b548",
    m: "#e23c6a", n: "#ff8fb0", o: "#c9602c", t: "#8a3a1c", j: "#5d4632" };
  function cone(cx, top, base, half) {
    poly([[cx - 2, top], [cx + 2, top], [cx + half * 0.55, (top + base) / 2], [cx + half + 1, base], [cx - half - 1, base], [cx - half * 0.55, (top + base) / 2]],
      (x, y) => {
        const row = Math.floor((y - top) / 4), k = (y - top) - row * 4;
        const u = (x - cx) / (half * ((y - top) / (base - top)) + 3);
        let i = u < -0.55 ? 3 : u < -0.05 ? 3 : u < 0.45 ? 2 : 1;
        if (k === 3) i = Math.max(0, i - 2);
        else if (((x + row * 3) % 6 + 6) % 6 === 0) i = Math.max(0, i - 1);
        else if (k === 0) i = Math.min(4, i + 1);
        return "abcde"[i];
      });
  }
  function finial(x, y, f, off) {
    layer(() => {
      rect(x - 2, y - 1, 5, 3, "d"); rect(x - 1, y - 3, 3, 2, "c");
      ell(x, y - 5.5, 2.6, 2.6, "oyyz");
    });
    const k = (f + off) % 24;
    if (k < 12) sparkle(x, y - 6, k < 3 || k > 8 ? 3 : 4, "y", "z");
  }
  function scene(f, ph) {
    layer(() => {
      rect(33, 37, 27, 23, lin("wwvvuu", 33, 0, 60, 0));
      rect(33, 37, 27, 2, "u");
    });
    layer(() => cone(46, 13, 38, 16));
    layer(() => {
      rect(7, 39, 29, 22, lin("wwwvvu", 7, 0, 36, 0));
      rect(7, 39, 29, 2, "u");
    });
    layer(() => cone(21, 18, 40, 17));
    finial(46, 13, f, 12);
    finial(21, 18, f, 0);
    layer(() => {
      ell(21, 49, 6, 5, "q");
      rect(15, 49, 13, 12, lin("rqqp", 15, 0, 28, 0));
      line(21, 45, 21, 60, "p"); px(24, 53, "y"); px(19, 53, "y");
    });
    layer(() => {
      rect(43, 45, 9, 8, "y"); line(47, 45, 47, 52, "j"); line(43, 49, 51, 49, "j");
      rect(42, 43, 11, 2, "q"); rect(42, 53, 11, 2, "p");
    });
    for (const [x, y] of [[11, 45], [31, 52], [56, 42], [38, 55]]) { px(x, y, "u"); px(x + 1, y, "u"); px(x + 2, y + 1, "u"); }
    rect(4, 61, 59, 3, lin("edcb", 4, 61, 4, 65));
    for (let x = 8; x < 62; x += 8) line(x, 61, x, 63, "b");
    const flowers = [[5, 55, "m"], [11, 57, "y"], [33, 56, "n"], [53, 57, "m"], [60, 55, "n"], [45, 58, "y"]];
    flowers.forEach(([x, y, c], i) => {
      const s = Math.round(1.3 * Math.sin(ph * 2 + i * 1.3));
      layer(() => {
        ell(x, 61, 4, 2.5, "ggh");
        line(x, 60, x + s, y + 1, "g");
        stamp(x + s - 2, y - 2, [".xxx.", "xxxxx", "xx.xx", "xxxxx", ".xxx."], c);
        px(x + s, y, c === "y" ? "o" : "y");
      });
    });
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return trullo_house_16bit;
},
function(){
const soft_rime_tree_16bit = (() => {
  const PAL = { a: "#5f79ae", b: "#8aa8d6", c: "#b6d3f0", d: "#dcefff", w: "#ffffff", g: "#14503f", h: "#24795a", j: "#5a3a2a", i: "#8c5e40" };
  function scene(f, ph) {
    // 雪の吹き流し（奥）
    for (let k = 0; k < 9; k++) {
      const x = 3 + (k * 17 + f * 62 / 48 * (k % 2 + 1)) % 62, y = 6 + (k * 23) % 50 + Math.round(2 * Math.sin(ph * 2 + k));
      glint(x, y, "c"); glint(x - 1, y, "b"); if (k % 3 === 0) glint(x - 2, y, "b");
    }
    rect(24, 50, 7, 11, lin("iij", 24, 0, 31, 0));
    for (const [x, y, w] of [[27, 51, 16], [28, 42, 13]]) poly([[x - w, y + 5], [x, y - 8], [x + w, y + 5]], lin("hhg", x - w, 0, x + w, 0));
    const sw = Math.round(Math.sin(ph) * 0.9);
    const blob = (x, y, rx, ry, ang) => layer(() => {
      ell(x, y, rx, ry, "bccddwww", ang || 0);
    }, "a");
    // 下から順に積み重なる氷の塊
    blob(22, 52, 14, 7, -0.15);
    blob(36, 51, 12, 6, 0.2);
    blob(47 + sw, 50, 8, 4, 0.35);
    blob(29, 43, 14, 8, 0.1);
    blob(45 + sw, 40, 11, 4.5, 0.28);
    blob(55 + sw, 43, 6, 3.5, 0.55);
    blob(20, 40, 8, 7, -0.3);
    blob(29 + sw, 32, 12, 8, 0.2);
    blob(46 + sw, 28, 10, 4.5, 0.2);
    blob(56 + sw, 31, 5, 3.2, 0.6);
    blob(29 + sw, 21, 10, 9, 0.1);
    blob(40 + sw, 17, 10, 5.5, 0.15);
    blob(50 + sw, 19, 6, 3.5, 0.5);
    blob(31 + sw, 11, 7, 6, -0.2);
    blob(39 + sw, 9, 6, 4, 0.35);
    // 怪物めいた窪みの目
    for (const x of [31, 39]) { rect(x + sw, 20, 3, 4, "a"); px(x + sw + 1, 21, "K"); px(x + sw + 1, 22, "K"); }
    line(34 + sw, 27, 38 + sw, 26, "a");
    // のぞく針葉
    for (const [x, y] of [[13, 55], [19, 47], [36, 56], [42, 46], [20, 33], [33, 38]]) {
      stamp(x, y, ["..g..", ".ghg.", "ghhhg"]);
    }
    // 氷のとげ
    for (const [x, y, l] of [[52, 53, 4], [59, 45, 3], [58, 33, 4], [52, 22, 3], [44, 8, 3]]) line(x + sw, y, x + l + sw, y + 1, "d");
    layer(() => { ell(30, 62, 27, 4, "bcdw"); ell(44, 60, 12, 3, "cddw"); }, "a");
    const sp = [[24, 17], [44, 39], [18, 50], [47, 27], [35, 7], [33, 46]];
    sp.forEach(([x, y], i) => {
      const k = (f + i * 8) % 24;
      if (k < 8) sparkle(x, y, k < 2 || k > 5 ? 1 : 2, "c", "w");
    });
    for (let k = 0; k < 7; k++) {
      const x = 3 + (k * 29 + 10 + f * 62 / 48) % 62, y = 4 + (k * 13) % 56;
      glint(x, y, "w"); glint(x - 1, y, "d"); glint(x - 2, y, "c");
    }
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return soft_rime_tree_16bit;
},
function(){
const momo_dumpling_16bit = (() => {
  const PAL = { a: "#6b4318", b: "#97662a", c: "#c4923f", d: "#e4bd68", e: "#f8dd96", s: "#c9a47e", t: "#e8cfa8",
    u: "#f7e9cc", v: "#fff8e8", w: "#ffffff", p: "#7d1320", q: "#c4262a", r: "#f4553a", o: "#ffb04a", g: "#3f9a46", x: "#dce6f5", y: "#b8c6e0" };
  function momo(x, y) {
    layer(() => {
      ell(x, y + 1, 8, 6, "stuvvw");
      poly([[x - 5, y - 2], [x - 1, y - 8], [x + 1, y - 8], [x + 5, y - 2]], lin("vvut", x - 5, y - 8, x + 5, y - 2));
      line(x - 1, y - 6, x - 5, y + 1, "s"); line(x, y - 6, x - 1, y, "s"); line(x + 1, y - 6, x + 4, y, "s");
      line(x - 2, y - 5, x - 4, y - 1, "w");
      px(x, y - 8, "s");
    });
  }
  function scene(f, ph) {
    // 蒸籠の側面
    ell(34, 50, 30, 13, "a");
    poly([[4, 40], [64, 40], [64, 50], [4, 50]], lin("deddcba", 4, 0, 64, 0));
    shape(4, 45, 64, 64, (x, y) => {
      const u = (x - 34) / 30; if (Math.abs(u) > 1) return null;
      const yy = y - 13 * Math.sqrt(1 - u * u);
      if (yy < 40 || yy > 50) return null;
      if (yy > 44 && yy < 46) return "a";
      return "deddccbba"[Math.floor((u + 1) * 4.4)];
    });
    layer(() => {
      ell(34, 40, 30, 14, lin("edc", 10, 28, 50, 56));
      ell(34, 40, 26, 11, "b");
      shape(9, 30, 59, 50, (x, y) => ((x - 34) / 25) ** 2 + ((y - 40) / 10) ** 2 < 1 ? ((x + y * 2) % 5 === 0 ? "a" : (x % 4 === 0 ? "c" : "b")) : null);
    });
    for (const x of [8, 20, 34, 48, 60]) { const y = 40 + 13 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 30) ** 2)) + 4; rect(x, y - 2, 2, 4, "c"); }
    momo(25, 33); momo(43, 33);
    momo(14, 39); momo(54, 39);
    layer(() => {
      ell(34, 41, 9, 5.5, "xyxw");
      ell(34, 40, 7, 3.6, "pqq");
      ell(32, 39, 2, 1, "r");
      px(36, 40, "o"); px(33, 42, "g"); px(37, 39, "g"); px(31, 40, "o");
    });
    momo(21, 47); momo(47, 47); momo(34, 50);
    // 湯気
    [[16, 0], [34, 16], [52, 32], [26, 40], [44, 8]].forEach(([x, o], i) => {
      const t = ((f + o) % 48) / 48;
      const yy = 28 - t * 23, r = t < 0.15 ? 1 : t > 0.75 ? 1 : 2;
      for (let k = 0; k < 6; k++) {
        const xx = x + Math.round(2.2 * Math.sin(k * 0.9 + ph * 2 + i));
        if (yy + k > 3) { glint(xx, yy + k, "w"); if (r > 1) glint(xx + 1, yy + k, "x"); if (r > 1 && k > 1 && k < 5) glint(xx - 1, yy + k, "y"); }
      }
    });
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return momo_dumpling_16bit;
},
function(){
const seiryu_16bit = (() => {
  const PAL = { a: "#0c4250", b: "#11727a", c: "#1ba896", d: "#4fd9ae", e: "#b6f8d2", y: "#ffd23f", z: "#fff2a8", o: "#c77b16",
    m: "#f2d79a", n: "#d6a75c", w: "#ffffff", x: "#d3e6ff", v: "#9cb8ec", r: "#e83a48", q: "#2a86e0", s: "#66d4ff" };
  function cloud(x, y) {
    layer(() => { ell(x, y, 8, 4, "vxxw"); ell(x - 6, y + 2, 5, 3, "vxxw"); ell(x + 7, y + 2, 5, 3, "vxxw"); ell(x + 1, y - 3, 5, 3.5, "vxww"); }, "v");
  }
  function scene(f, ph) {
    const d = Math.round(1.5 * Math.sin(ph));
    cloud(14 + d, 16); cloud(50 - d, 56);
    const pt = u => [9 + 36 * u + 7 * Math.sin(u * TAU) , 46 - 14 * u + 10 * Math.sin(u * TAU * 1.25 - ph) * (1 - u * 0.45)];
    const n = 26, pts = [];
    for (let i = 0; i <= n; i++) pts.push(pt(i / n));
    // 尾の房
    const t0 = pts[0];
    layer(() => poly([[t0[0] + 2, t0[1] - 2], [t0[0] - 5, t0[1] - 9], [t0[0] - 2, t0[1] - 3], [t0[0] - 6, t0[1] - 1], [t0[0] - 1, t0[1] + 1], [t0[0] - 4, t0[1] + 7], [t0[0] + 3, t0[1] + 2]], lin("zyyo", t0[0] - 4, t0[1] - 8, t0[0], t0[1] + 6)));
    for (const i of [7, 19]) {
      const [x, y] = pts[i];
      seg(x, y + 2, x + 3, y + 10, 2.5, 1.6, "bcd");
      stamp(x + 1, y + 10, ["yyyyy", "y.y.y"]);
    }
    layer(() => {
      for (let i = 1; i < n; i += 3) { const [x, y] = pts[i]; poly([[x - 2, y - 2], [x - 1, y - 8], [x + 3, y - 3]], "y"); }
      for (let i = 1; i <= n; i++) {
        const r = 1.5 + Math.min(1, i / 9) * 3.6;
        seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, "abcccdde");
      }
      for (let i = 2; i < n; i += 2) {
        const [x, y] = pts[i];
        px(x, y, "e"); px(x - 1, y + 1, "b"); px(x, y + 2, "b"); px(x + 1, y + 1, "b");
        px(x, y + (i < 6 ? 2 : 4), "m"); px(x + 1, y + (i < 6 ? 2 : 4), "n");
      }
    });
    const [hx, hy0] = pts[n], hy = Math.max(17, Math.min(46, hy0));
    // 角
    layer(() => {
      seg(hx - 1, hy - 5, hx - 9, hy - 12, 1.8, 0.7, "oyz");
      seg(hx - 6, hy - 10, hx - 6, hy - 14, 1, 0.6, "oyz");
      seg(hx + 3, hy - 5, hx - 2, hy - 14, 1.8, 0.7, "oyz");
    });
    // たてがみ
    layer(() => poly([[hx - 1, hy - 5], [hx - 11, hy - 6], [hx - 6, hy - 2], [hx - 11, hy + 2], [hx - 5, hy + 3], [hx - 8, hy + 8], [hx + 2, hy + 5]], lin("sqq", hx - 10, hy - 6, hx, hy + 8)));
    layer(() => {
      ell(hx + 1, hy, 6.5, 6, "bccdde");
      ell(hx + 8, hy + 1, 5, 3.5, "bcdde");
      seg(hx + 2, hy + 5, hx + 9, hy + 6, 1.8, 1.2, "nmm");
      line(hx + 4, hy + 4, hx + 11, hy + 4, "r");
      px(hx + 6, hy + 4, "w"); px(hx + 10, hy + 4, "w");
      rect(hx + 1, hy - 3, 4, 3, "z"); rect(hx + 3, hy - 3, 1, 3, "K"); line(hx, hy - 4, hx + 5, hy - 4, "a");
      px(hx + 11, hy - 1, "a"); px(hx + 11, hy - 2, "e");
    });
    // ひげ
    for (let k = 1; k < 13; k++) {
      const w = Math.sin(k * 0.55 - ph * 2) * 1.6;
      px(hx + 10 - k * 0.9, hy + 3 + k * 0.85 + w * 0.6, "z");
      px(hx + 10 + Math.sin(k * 0.4) * 3 - k * 0.6, hy - 2 - k * 0.9 + w * 0.5, "z");
    }
    // 宝珠
    const ox = 56 + Math.round(Math.sin(ph * 2)), oy = Math.max(9, hy - 16 + Math.round(2 * Math.cos(ph * 2)));
    layer(() => {
      for (let k = 0; k < 3; k++) {
        const a = -2.45 + k * 0.75, l = 10 + Math.round(2 * Math.sin(ph * 4 + k * 2));
        poly([[ox + 5 * Math.cos(a - 0.6), oy + 5 * Math.sin(a - 0.6)], [ox + l * Math.cos(a), oy + l * Math.sin(a)], [ox + 5 * Math.cos(a + 0.6), oy + 5 * Math.sin(a + 0.6)]], k === 1 ? "y" : "o");
      }
    }, "o");
    layer(() => { ell(ox, oy, 6, 6, "qqssxw"); px(ox - 2, oy - 2, "w"); px(ox - 3, oy - 2, "w"); });
    for (let k = 0; k < 4; k++) {
      const a = ph * 2 + k * TAU / 4;
      sparkle(Math.round(ox + 8 * Math.cos(a)), Math.round(oy + 8 * Math.sin(a)), k % 2 ? 1 : 0, "s", "w");
    }
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return seiryu_16bit;
},
function(){
const glass_slippers_16bit = (() => {
  const PAL = { a: "#2f6f9e", b: "#54a6d0", c: "#8ad3ee", d: "#c4eefc", w: "#ffffff", p: "#4e0820", q: "#870f2e",
    r: "#bc1a3c", s: "#e63a55", m: "#8a5a10", y: "#e9ac2c", z: "#ffe27a" };
  function shoe(ox, oy, ramp, f) {
    layer(() => {
      // 細いかかと
      poly([[ox + 2, oy + 12], [ox + 8, oy + 14], [ox + 5, oy + 27], [ox + 2, oy + 27]], lin(ramp, ox + 9, 0, ox, 0));
      // 甲と底
      poly([[ox + 1, oy], [ox + 5, oy - 1], [ox + 10, oy + 7], [ox + 18, oy + 13], [ox + 25, oy + 14], [ox + 33, oy + 18], [ox + 38, oy + 23],
        [ox + 37, oy + 27], [ox + 25, oy + 27], [ox + 17, oy + 23], [ox + 11, oy + 17], [ox + 3, oy + 15], [ox, oy + 9]], lin(ramp, ox + 26, oy + 30, ox + 4, oy - 2));
      // 履き口
      poly([[ox + 5, oy + 2], [ox + 10, oy + 9], [ox + 18, oy + 15], [ox + 24, oy + 16], [ox + 20, oy + 18], [ox + 12, oy + 15], [ox + 4, oy + 9]], "b");
      line(ox + 1, oy + 1, ox + 1, oy + 9, "w"); line(ox + 2, oy + 2, ox + 2, oy + 6, "w");
      line(ox + 5, oy, ox + 10, oy + 8, "w"); line(ox + 10, oy + 8, ox + 18, oy + 14, "w"); line(ox + 18, oy + 14, ox + 25, oy + 15, "w");
      line(ox + 4, oy + 14, ox + 12, oy + 17, "a"); line(ox + 12, oy + 17, ox + 19, oy + 23, "a"); line(ox + 19, oy + 23, ox + 26, oy + 26, "a"); line(ox + 26, oy + 26, ox + 36, oy + 26, "a");
      line(ox + 28, oy + 19, ox + 34, oy + 22, "w"); px(ox + 35, oy + 24, "w");
      line(ox + 3, oy + 17, ox + 3, oy + 25, "w");
      // リボン飾り
      stamp(ox + 26, oy + 13, ["ww.ww", "wdwdw", ".wcw.", "wdwdw"]);
      // 光の帯
      const sx = ((f * 2) % 96) - 20;
      for (let y = oy - 1; y <= oy + 27; y++) {
        for (let k = 0; k < 4; k++) {
          const x = sx + k + Math.round((oy + 27 - y) * 0.5);
          const i = (y + O) * S + x + O;
          if (g[i]) g[i] = k === 3 ? "d" : "w";
        }
      }
    }, "a");
  }
  function scene(f, ph) {
    // 台座
    layer(() => {
      rect(12, 56, 44, 6, lin("zyym", 12, 56, 20, 63));
      rect(8, 61, 52, 4, lin("zym", 8, 61, 10, 65));
    });
    layer(() => {
      ell(34, 53, 30, 7, "pqqrrs");
      line(7, 54, 61, 54, "y"); line(9, 55, 59, 55, "m");
      for (let x = 14; x < 60; x += 8) px(x, 54, "z");
    });
    for (const x of [4, 63]) {
      const s = Math.round(Math.sin(ph * 2 + x));
      layer(() => { ell(x, 54, 1.8, 1.8, "yz"); poly([[x - 1, 55], [x + 1, 55], [x + 2 + s, 62], [x - 2 + s, 62]], "y"); });
    }
    shoe(21, 15, "abbccd", f);
    shoe(10, 25, "bccddw", (f + 6) % 48);
    const st = [[10, 11], [54, 16], [44, 7], [7, 34], [59, 40], [28, 6]];
    st.forEach(([x, y], i) => {
      const k = (f + i * 8) % 24;
      if (k < 12) sparkle(x, y, [0, 1, 2, 3, 3, 2, 2, 1, 1, 0, 0, 0][k], i % 2 ? "c" : "z", "w");
    });
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return glass_slippers_16bit;
},
function(){
const coconut_crab_16bit = (() => {
  const PAL = { a: "#2a1c5c", b: "#453394", c: "#5f55c4", d: "#7f86e8", e: "#b4c4ff", o: "#c25a32", p: "#f09050",
    j: "#4a240e", k: "#7a421a", l: "#a8682a", m: "#d29a52", n: "#f0cc8c", w: "#ffffff" };
  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    // 脚
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const lift = Math.round(Math.sin(ph * 2 + i * 2 + s) * 1.2);
        const x0 = 34 + s * 14, y0 = 32 + i * 5, x1 = 34 + s * (26 + (i === 1 ? 3 : 0)), y1 = 28 + i * 10 + lift;
        layer(() => {
          seg(x0, y0, x1, y1, 3, 2.3, "abccd");
          seg(x1, y1, x1 + s * 2, y1 + 9, 2.2, 0.8, "abcd");
          px(x1, y1, "e");
        });
      }
    }
    // 胴
    layer(() => {
      ell(34, 29 + bob, 18, 15, "abbccdde");
      line(34, 16 + bob, 34, 26 + bob, "b");
      for (const [x, y] of [[24, 22], [28, 18], [41, 21], [46, 27], [22, 29], [39, 17]]) { px(x, y + bob, "e"); px(x + 1, y + 1 + bob, "a"); }
      line(22, 33 + bob, 29, 36 + bob, "a"); line(46, 33 + bob, 39, 36 + bob, "a");
    });
    // 触角
    for (const s of [-1, 1]) {
      const w = Math.round(Math.sin(ph * 3 + s) * 3);
      path([[34 + s * 5, 20 + bob], [34 + s * 10, 10 + bob], [34 + s * 17 + w, 5 + Math.abs(w)]], 0.7, "o");
      px(34 + s * 17 + w, 5 + Math.abs(w), "p");
    }
    // 目
    for (const s of [-1, 1]) {
      layer(() => { seg(34 + s * 6, 24 + bob, 34 + s * 7, 20 + bob, 2, 2, "bcd"); ell(34 + s * 7, 19 + bob, 3, 3, "K"); px(34 + s * 7 - 1, 18 + bob, "w"); });
    }
    // 抱えた実
    layer(() => {
      ell(34, 45 + bob, 12, 12, "jkklmn");
      for (let i = 0; i < 22; i++) {
        const x = 25 + (i * 7) % 19, y = 37 + (i * 11) % 17;
        line(x, y + bob, x + 1, y + 2 + bob, i % 3 ? "j" : "m");
      }
      for (const [x, y] of [[31, 41], [37, 41], [34, 45]]) { rect(x - 1, y + bob, 2, 2, "j"); px(x - 1, y + bob, "K"); }
    });
    // はさみ（実を左右から挟む）
    const beat = f % 16 < 8 ? [0, 1, 2, 3, 3, 2, 1, 0][f % 8] : 0;
    for (const s of [-1, 1]) {
      const cx = 34 + s * 18, cy = 44 + bob;
      layer(() => seg(34 + s * 13, 31 + bob, cx + s * 3, cy - 2, 4, 4, "abccd"));
      layer(() => {
        ell(cx, cy + 2, 7, 7.5, "bccdde");
        seg(cx - s * 1, cy - 2, 34 + s * 11, cy - 10 - beat, 5, 3.2, "cdee");
        seg(34 + s * 11, cy - 10 - beat, 34 + s * 3, cy - 8 - beat * 1.5, 3, 0.8, "cdee");
      });
      layer(() => {
        seg(cx - s * 2, cy + 6, 34 + s * 10, cy + 12 + beat * 0.5, 4, 2.6, "bcdd");
        seg(34 + s * 10, cy + 12 + beat * 0.5, 34 + s * 3, cy + 11 + beat, 2.4, 0.8, "bcdd");
      });
      px(cx - 2, cy, "w"); px(cx - 1, cy, "w"); px(cx + 2, cy + 4, "e"); px(cx, cy + 6, "a");
      line(34 + s * 3, cy - 8 - beat * 1.5, 34 + s * 6, cy - 9 - beat * 1.3, "p");
      line(34 + s * 3, cy + 11 + beat, 34 + s * 6, cy + 12 + beat * 0.8, "p");
      if (beat === 0 && f % 16 < 8) sparkle(34 + s * 17, cy - 13, 2, "e", "w");
    }
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return coconut_crab_16bit;
},
function(){
const smores_16bit = (() => {
  const PAL = { a: "#6e3a12", b: "#a05f20", c: "#cc8a34", d: "#e8ad50", e: "#f8cf7c", s: "#c9a88e", t: "#ecd8c0",
    u: "#fbf0df", w: "#ffffff", j: "#2c120c", k: "#4e2416", l: "#733a22", m: "#9c5834", o: "#d98f3c", p: "#a85a1e", y: "#ffd86a", r: "#ff8a3a" };
  function cracker(oy) {
    layer(() => {
      poly([[5, oy + 9], [27, oy], [63, oy + 7], [63, oy + 12], [41, oy + 23], [5, oy + 14]], lin("baa", 5, oy, 63, oy + 12));
      poly([[5, oy + 9], [27, oy], [63, oy + 7], [41, oy + 17]], lin("eeddc", 10, oy, 55, oy + 18));
      line(6, oy + 9, 41, oy + 17, "e"); line(41, oy + 18, 62, oy + 8, "d");
      line(16, oy + 4, 52, oy + 12, "c"); line(17, oy + 4, 53, oy + 12, "c");
      for (const [x, y] of [[20, 7], [28, 5], [36, 4], [45, 7], [53, 9], [28, 11], [38, 13], [15, 10]]) { px(x, oy + y, "b"); px(x + 1, oy + y, "a"); px(x, oy + y + 1, "e"); }
    });
  }
  function scene(f, ph) {
    const sq = Math.round(Math.sin(ph) * 1);
    cracker(39);
    // 板チョコ
    layer(() => {
      poly([[9, 41], [28, 35], [60, 43], [60, 46], [40, 55], [9, 46]], "k");
      poly([[9, 41], [28, 35], [60, 43], [40, 51]], lin("mlll", 14, 36, 52, 52));
      line(20, 38, 51, 47, "j"); line(21, 39, 50, 48, "m");
    });
    // とろけるマシュマロ
    layer(() => {
      ell(22, 37 + sq, 13, 7, "stuuw");
      ell(45, 39 + sq, 14, 7, "stuuw");
      ell(33, 35 + sq, 18, 9, "stuuuw");
      ell(14, 41 + sq, 6, 5, "stuw");
      ell(53, 43 + sq, 6, 4.5, "stuw");
      ell(38, 44 + sq, 8, 4, "stuu");
    });
    // 焼き目
    for (const [x, y, rx] of [[18, 37, 5], [31, 41, 4], [46, 40, 5], [54, 44, 3]]) {
      ell(x, y + sq, rx, 2.6, "poo");
      px(x - 1, y + sq, "a"); px(x + 1, y + sq + 1, "a"); px(x - 2, y - 2 + sq, "y");
    }
    // チョコとマシュマロの垂れ
    const t = f / 48;
    const L = 4 + Math.round(9 * Math.sin(t * Math.PI));
    layer(() => { seg(12, 43 + sq, 12, 46 + L, 2.6, 1.2, "stuw"); ell(12, 47 + L, 2.4, 2.8, "stuw"); });
    const M = 3 + Math.round(5 * (0.5 - 0.5 * Math.cos(ph + 2)));
    layer(() => { seg(50, 48, 50, 50 + M, 2, 1.2, "jklm"); ell(50, 52 + M, 2.2, 2.6, "jklm"); px(49, 51 + M, "m"); });
    cracker(17 + sq);
    // こんがり上面
    px(24, 23 + sq, "p"); px(48, 27 + sq, "p");
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, x = [20, 35, 49][k], yy = 17 - u * 12;
      for (let j = 0; j < 5; j++) if (u < 0.85) glint(x + Math.round(1.6 * Math.sin(j + ph * 2 + k)), yy + j, j < 3 ? "w" : "t");
    }
    if (f % 24 < 8) sparkle(59, 17, f % 24 < 4 ? 2 : 1, "y", "w");
  }

  const S = 76, O = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  PAL.K = "#251728";
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= -O && y >= -O && x < S - O && y < S - O) g[(y + O) * S + x + O] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - O - 1, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - O - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  const paintOf = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, (i, j) => paintOf(c, i, j));
  }
  // 球面陰影の楕円（rampは暗→明）
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const n = ramp.length, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const l = -0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n + 0.25)))];
    });
  }
  // 太線（rampが複数色なら円筒の陰影）
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      if (typeof ramp === "function") return ramp(x, y, t);
      const n = ramp.length;
      if (n === 1) return ramp;
      const s = (dx * nx + dy * ny) / (r + 0.3);
      return ramp[Math.max(0, Math.min(n - 1, Math.floor((s + 1) / 2 * n)))];
    });
  }
  function path(pts, r, ramp) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, ramp);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paintOf(c, x, y) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 直線グラデーション
  function lin(ramp, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / L2;
      return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
    };
  }
  // 別レイヤーに描き、下の絵との境目に輪郭線を引いて重ねる
  function layer(fn, edge = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function stamp(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, c || row[i]);
    });
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    if (r < 0) return;
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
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
return smores_16bit;
}
]);
