window.pixelBatch("4571-16bit",[
function(){
const gold_leaf_16bit = (() => {
  const PAL = { a: "#8a5806", b: "#bc820c", c: "#e8b01c", d: "#ffd23c", e: "#ffee82", w: "#ffffff", p: "#a89c88", q: "#d6ccb4",
    r: "#f2ebd8", s: "#fffaf0", j: "#5c6a1e", k: "#98a63c", l: "#cfd468", m: "#8a5a22", n: "#c8903c" };
  function sheetQuad(oy, ramp, inset, ax, bx) {
    poly([[6 + inset, oy + 8], [30, oy - 3 + inset * 0.5], [58 - inset, oy + 5], [34, oy + 18 - inset * 0.5]], lin(ramp, ax, oy - 4, bx, oy + 18));
  }
  function scene(f, ph) {
    // 束ねた薄紙
    layer(() => {
      poly([[6, 46], [34, 56], [58, 43], [58, 49], [34, 62], [6, 52]], lin("qqp", 6, 0, 58, 0));
      for (const d of [2, 4]) { line(6, 46 + d, 34, 56 + d, d === 2 ? "d" : "s"); line(34, 56 + d, 58, 43 + d, d === 2 ? "c" : "r"); }
    });
    layer(() => { sheetQuad(38, "ssrq", 0, 10, 58); });
    layer(() => { sheetQuad(38, "eeddcdecb", 4, 14, 50); line(15, 45, 30, 39, "e"); line(34, 50, 46, 44, "b"); });
    // 浮き上がる一枚
    const rise = 0.5 - 0.5 * Math.cos(ph);
    const lift = 9 + rise * 9;
    const C = [[11, 45], [31, 36], [54, 43], [34, 53]];
    const top = [], n = 8;
    const at = (u, v) => {
      const x = (C[0][0] * (1 - u) + C[1][0] * u) * (1 - v) + (C[3][0] * (1 - u) + C[2][0] * u) * v;
      const y = (C[0][1] * (1 - u) + C[1][1] * u) * (1 - v) + (C[3][1] * (1 - u) + C[2][1] * u) * v;
      return [x, y - lift - Math.sin(u * 4 + v * 2 - ph * 3) * 3];
    };
    layer(() => {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const u = i / n, v = j / n, e = 1.04 / n;
          const sl = Math.cos((u + e / 2) * 4 + (v + e / 2) * 2 - ph * 3);
          const c = sl > 0.8 ? "e" : sl > 0.2 ? "d" : sl > -0.5 ? "c" : "b";
          poly([at(u, v), at(u + e, v), at(u + e, v + e), at(u, v + e)], (x, y) => (x * 3 + y * 5) % 17 === 0 ? (c === "b" ? "c" : "e") : c);
        }
      }
    }, "a");
    // 竹箸
    const tip = at(0.92, 0.5);
    layer(() => seg(tip[0] + 1, tip[1] - 1, 62, tip[1] - 17, 0.9, 2, "jkkl"));
    layer(() => seg(tip[0], tip[1] + 2, 63, tip[1] - 9, 0.9, 2, "jkkl"));
    layer(() => { line(59, tip[1] - 14, 60, tip[1] - 7, "m"); line(60, tip[1] - 14, 61, tip[1] - 7, "n"); });
    // 金粉
    for (let i = 0; i < 14; i++) {
      const t = ((f + i * 11) % 48) / 48;
      const x = 8 + (i * 13) % 50 + Math.sin(t * TAU + i) * 3, y = 40 - t * 34 + (i % 3) * 3;
      if (t < 0.85) { glint(x, y, i % 2 ? "d" : "c"); if (i % 3 === 0) { glint(x + 1, y, "c"); glint(x, y + 1, "b"); } }
    }
    [[13, 14], [45, 9], [27, 24]].forEach(([x, y], i) => {
      const k = (f + i * 8) % 24;
      if (k < 10) sparkle(x, y, [1, 2, 3, 3, 2, 2, 1, 1, 0, 0][k], "d", "w");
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
return gold_leaf_16bit;
},
function(){
const folding_umbrella_16bit = (() => {
  const PAL = { a: "#10163e", b: "#1c2a6a", c: "#2c4496", d: "#4666c0", e: "#7a9ae8", w: "#ffffff", s: "#8890a8", t: "#cdd4e6",
    j: "#5a2e16", k: "#8c4c24", l: "#c47c3c", x: "#54b4f4", y: "#b4e6ff" };
  function scene(f, ph) {
    let open = 1, ext = 1;
    if (f >= 28 && f < 33) open = 1 - (f - 27) / 5;
    else if (f >= 33 && f < 38) { open = 0; ext = 1 - (f - 32) / 5; }
    else if (f >= 38 && f < 43) { open = 0; ext = (f - 37) / 5; }
    else if (f >= 43) open = [0.3, 0.65, 0.95, 1.12, 1.04][f - 43];
    const top = Math.round(34 - 22 * ext - (1 - ext) * 2);
    // 三段の軸
    layer(() => {
      const mid1 = top + (50 - top) * 0.34, mid2 = top + (50 - top) * 0.67;
      seg(34, top, 34, mid1, 0.6, 0.6, "t");
      seg(34, mid1, 34, mid2, 1.2, 1.2, "stw");
      seg(34, mid2, 34, 52, 1.7, 1.7, "sstw");
    });
    layer(() => {
      rect(31, 51, 7, 9, lin("lkkj", 31, 0, 38, 0));
      ell(34, 60, 3.6, 3, "jkl");
      rect(31, 53, 7, 1, "t");
      path([[37, 60], [41, 62], [43, 58], [40, 55]], 0.8, "b");
    });
    if (open > 0.02) {
      const hw = 8 + 22 * open, apex = top - 1, rim = apex + 30 - 10 * Math.min(1, open);
      const rot = f < 28 ? f / 28 * 2 : 0;
      layer(() => {
        const pts = [];
        for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI; pts.push([34 + Math.cos(a) * hw, rim + Math.sin(a) * (rim - apex)]); }
        for (let i = 11; i >= 0; i--) pts.push([34 - hw + 2 * hw * i / 12, rim + (i % 3 === 0 ? 0 : -3)]);
        poly(pts, (x, y) => {
          const h = (rim - y) / (rim - apex);
          const half = hw * Math.sqrt(Math.max(0.04, 1 - Math.max(0, h) ** 2));
          const lon = Math.asin(Math.max(-1, Math.min(1, (x - 34) / half))) / Math.PI + 0.5;
          const g6 = lon * 4 + rot;
          const panel = Math.floor(g6), fr = g6 - panel;
          const seamW = 1 / Math.max(2, half * 0.7);
          if (fr < seamW) return lon < 0.5 ? "e" : "a";
          const du = (((g6 * 2) % 1) - 0.5) * half / 4, dv = (((y - apex + (Math.floor(g6 * 2) % 2) * 4) % 8) + 8) % 8 - 4;
          if (du * du * 1.4 + dv * dv < 3.4) return lon > 0.75 ? "t" : "w";
          return lon < 0.2 ? "d" : lon < 0.42 ? (panel % 2 ? "c" : "d") : lon < 0.72 ? "c" : "b";
        });
        for (let i = 0; i <= 4; i++) px(34 - hw + hw * i / 2, rim + 1, "t");
      }, "a");
      layer(() => { rect(33, apex - 3, 3, 4, "t"); px(35, apex - 1, "s"); });
    } else {
      // すぼんだ布
      layer(() => {
        poly([[33, top], [36, top], [40, top + 8], [38, 48], [34, 51], [30, 48], [28, top + 8]], lin("edccbba", 28, 0, 40, 0));
        line(32, top + 3, 31, 47, "a"); line(36, top + 3, 37, 47, "a");
        for (let y = top + 6; y < 46; y += 7) { rect(33, y, 2, 2, "w"); rect(29, y + 3, 2, 2, "t"); }
      });
    }
    // 雨粒と跳ね返り
    for (let i = 0; i < 9; i++) {
      const x = 5 + i * 7 + (i % 2), t = ((f * 2 + i * 7) % 24) / 24;
      const hw = 8 + 22 * open, dx = (x - 34) / hw;
      const hit = open > 0.6 && Math.abs(dx) < 0.95 ? top - 1 + 20 * (1 - Math.sqrt(1 - dx * dx)) - 1 : 60;
      const y = 2 + t * 40;
      if (y < hit - 2) { glint(x, y, "y"); glint(x, y + 1, "x"); glint(x, y + 2, "x"); }
      else if (hit < 60 && y < hit + 8) { const k = (y - hit + 2) / 2; glint(x - 1 - k, hit - 1 - (k < 2 ? k : 2), "y"); glint(x + 1 + k, hit - 1 - (k < 2 ? k : 2), "y"); glint(x - 1, hit - 1, "x"); }
    }
    if (f >= 46 || f < 2) { sparkle(8, 36, 2, "y", "w"); sparkle(59, 36, 2, "y", "w"); }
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
return folding_umbrella_16bit;
},
function(){
const affection_meter_16bit = (() => {
  const PAL = { a: "#8a1450", b: "#cc2874", c: "#ff4f94", d: "#ff8cba", e: "#ffc8de", w: "#ffffff", p: "#3c2858", q: "#5c4480",
    r: "#8466ac", g: "#a8740c", y: "#f4be2c", z: "#ffee8c", s: "#d8c8ee" };
  function heart(x, y, r, fill) {
    const pt = (i, j) => { const u = (i - x) / r, v = -(j - y) / r + 0.15; return (u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0; };
    shape(x - r * 1.3, y - r * 1.3, x + r * 1.3, y + r * 1.3, (i, j) => pt(i, j) ? fill(i, j) : null);
  }
  function scene(f, ph) {
    const t = (f + 20) % 48;
    const filled = t / 6;
    const full = t >= 30;
    // 台座パネル
    layer(() => {
      rect(5, 33, 58, 22, lin("rqqp", 5, 33, 9, 56));
      rect(3, 35, 62, 18, lin("rqqp", 5, 33, 9, 56));
    });
    rect(6, 34, 56, 1, "s"); rect(6, 53, 56, 1, "p"); rect(5, 37, 1, 14, "r");
    layer(() => { rect(6, 37, 56, 14, "p"); });
    for (const x of [8, 59]) { px(x, 55, "y"); }
    // 目盛りの下帯
    layer(() => {
      rect(12, 57, 44, 6, "p");
      const w = Math.round(Math.min(1, t / 30) * 40);
      rect(14, 59, w, 3, lin("edcb", 14, 59, 14, 62));
    });
    for (let k = 0; k < 5; k++) {
      const x = 12 + k * 11, lv = Math.max(0, Math.min(1, filled - k));
      let r = 4.1, y = 43;
      if (full) { const b = Math.max(0, Math.sin((t - 30 - k * 1.5) * 0.7)); if (t - 30 > k * 1.5 && t < 45) { r += b * 1.1; y -= Math.round(b * 4); } }
      else if (lv > 0 && lv < 1) r += 0.5;
      layer(() => {
        heart(x, y, r + 1, () => "e");
        heart(x, y, r, (i, j) => {
          if (j < y + r - lv * r * 2.1) return j < y - 1 ? "q" : "p";
          const u = (i - x) / r + (j - y) / r;
          return u < -0.5 ? "d" : u < 0.55 ? "c" : "b";
        });
        if (lv >= 0.8) { px(x - 3, y - 2, "w"); px(x - 2, y - 2, "w"); px(x - 3, y - 1, "w"); }
      }, "a");
    }
    // 上の大きなハート
    const beat = full ? Math.max(0, Math.sin((t - 30) * 0.8)) * 2 : (t % 6 < 2 ? 0.7 : 0);
    const big = 8 + Math.min(1, t / 30) * 2 + beat;
    layer(() => {
      heart(34, 19, big + 1.6, lin("zyg", 24, 9, 46, 32));
      heart(34, 19, big - 0.6, (i, j) => { const u = (i - 34) / big + (j - 19) / big; return u < -0.6 ? "d" : u < 0.5 ? "c" : "b"; });
      ell(29, 15, 2.6, 1.8, "w", -0.6);
    });
    if (full) {
      for (let i = 0; i < 8; i++) {
        const u = (t - 30) / 18, a = -Math.PI + (i + 0.5) * Math.PI / 8 * 1.0;
        const x = 34 + Math.cos(a) * (13 + u * 17), y = 24 + Math.sin(a) * (10 + u * 9) - u * 3;
        if (y > 4) layer(() => stamp(Math.round(x) - 2, Math.round(y) - 2, ["ee.ee", "eeeee", ".eee.", "..e.."], i % 2 ? "d" : "c"), "a");
      }
      sparkle(10, 24, t % 4 < 2 ? 3 : 2, "z", "w"); sparkle(58, 24, t % 4 < 2 ? 2 : 3, "z", "w");
    } else {
      sparkle(13, 16, t % 12 < 6 ? 2 : 1, "z", "w"); sparkle(55, 12, t % 12 < 6 ? 1 : 2, "z", "w");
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
return affection_meter_16bit;
},
function(){
const golden_monkey_16bit = (() => {
  const PAL = { a: "#7a2e08", b: "#b44e0c", c: "#e27714", d: "#ffa424", e: "#ffcd55", h: "#ffeca0", p: "#4c7ca8", q: "#7eb6d8",
    r: "#b4e0f0", s: "#e2f8ff", m: "#c0506a", w: "#ffffff", j: "#3a2a28", k: "#5c4438", t: "#f4d8a0" };
  function scene(f, ph) {
    const w = Math.sin(ph), w2 = Math.sin(ph * 2 - 1);
    const br = Math.round(Math.sin(ph * 2) * 0.7);
    // 尾
    const tail = [[44, 54], [56, 55], [60, 47], [57 + w * 2, 39], [60 + w * 4, 31]];
    layer(() => { for (let i = 1; i < 5; i++) seg(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], 4.2 - i * 0.2, 4 - i * 0.2, "abccdde"); });
    // 枝
    layer(() => { seg(5, 61, 63, 60, 3, 3, "jkk"); line(10, 59, 30, 59, "t"); line(40, 62, 56, 61, "j"); });
    // 胴の長毛
    layer(() => {
      ell(32, 42, 17, 17, "abccddee");
      for (let i = 0; i < 7; i++) {
        const y = 30 + i * 4, s = Math.round(w2 * (i % 3 === 0 ? 2 : 1));
        poly([[19, y], [9 + (i > 4 ? 3 : 0) + s, y + 7], [20, y + 6]], i % 2 ? "c" : "d");
        poly([[45, y], [55 - (i > 4 ? 3 : 0) + s, y + 7], [44, y + 6]], i % 2 ? "b" : "c");
      }
      for (const [x, y] of [[20, 36], [23, 44], [42, 33], [46, 42], [18, 48], [41, 50]]) line(x, y, x - 1 + Math.round(w2), y + 6, "h");
    });
    // 足
    for (const s of [-1, 1]) {
      layer(() => { ell(32 + s * 12, 53, 8, 6, "bcdde"); ell(32 + s * 11, 59, 5, 2.6, "pqrs"); });
    }
    // 頭
    layer(() => {
      ell(31, 21 + br, 16, 14, "abcddeeh");
      for (const s of [-1, 1]) {
        const fl = Math.round(w2);
        poly([[31 + s * 11, 17 + br], [31 + s * 22, 24 + br + fl], [31 + s * 14, 25 + br], [31 + s * 19, 31 + br + fl], [31 + s * 7, 32 + br]], s < 0 ? "e" : "c");
      }
      poly([[26, 9 + br], [30 + w * 2, 3 + br], [32, 8 + br], [37 + w * 2, 5 + br], [36, 11 + br]], "d");
      for (let x = 24; x <= 38; x += 3) line(x, 10 + br, x + Math.round((x - 31) / 4), 14 + br, "h");
    });
    // 青白い顔
    layer(() => {
      ell(26.5, 21 + br, 6, 6.5, "qrrss"); ell(35.5, 21 + br, 6, 6.5, "qrrss"); ell(31, 26 + br, 7.5, 6, "qrrs");
      const blink = f % 48 >= 30 && f % 48 < 33;
      for (const x of [26, 35]) {
        if (blink) line(x - 1, 21 + br, x + 2, 21 + br, "K");
        else { rect(x, 19 + br, 3, 4, "K"); px(x, 19 + br, "w"); }
        line(x - 1, 17 + br, x + 3, 17 + br, "p");
      }
      px(29, 24 + br, "K"); px(33, 24 + br, "K"); px(30, 23 + br, "s"); px(31, 23 + br, "s"); px(32, 23 + br, "s"); px(31, 24 + br, "q");
      ell(31, 29 + br, 4.5, 2.4, "srs");
      line(29, 29 + br, 33, 29 + br, "m"); px(28, 28 + br, "p"); px(34, 28 + br, "p");
    }, "b");
    // 子猿
    layer(() => {
      ell(30, 47, 7, 8, "cdeeh");
      ell(30, 39 + br, 8, 7, "cdehh");
      line(28, 33 + br, 30 + Math.round(w), 30 + br, "e");
    });
    layer(() => {
      ell(30, 40 + br, 5, 4.6, "qrss");
      for (const x of [27, 32]) { rect(x, 39 + br, 2, 2, "K"); px(x, 39 + br, "w"); }
      px(30, 42 + br, "p"); line(29, 44 + br, 31, 44 + br, "m");
    }, "b");
    // 抱く腕
    layer(() => { seg(18, 37, 18, 49, 5, 4.5, "bcdde"); seg(18, 49, 30, 52, 4.5, 3.5, "bcdde"); });
    layer(() => { seg(46, 37, 44, 46, 5, 4.5, "abcde"); seg(44, 46, 34, 49, 4.5, 3.5, "abcde"); });
    layer(() => { ell(31, 52, 3.4, 2.8, "pqrs"); ell(34, 49, 3.2, 2.8, "pqrs"); });
    // 風
    for (let k = 0; k < 3; k++) {
      const x = 3 + ((f * 62 / 48) + k * 21) % 58, y = [8, 14, 50][k];
      for (let i = 0; i < 6; i++) glint(x + i - 2, y + Math.round(Math.sin(i * 0.8)), i < 2 ? "r" : "s");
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
return golden_monkey_16bit;
},
function(){
const shiromuku_16bit = (() => {
  const PAL = { a: "#7c7c9c", b: "#aeaecb", c: "#d3d4e8", d: "#eeeef9", w: "#ffffff", p: "#8c0c24", q: "#d01c34", r: "#f4505a",
    y: "#e8ac24", z: "#ffe478", j: "#3c1c14", k: "#6c3420", l: "#a45c30", h: "#241626", i: "#44304c", s: "#e4bca8", f: "#fbe6da" };
  function scene(f, ph) {
    // 飾り台
    layer(() => { rect(5, 60, 58, 4, lin("lkj", 5, 60, 8, 64)); rect(8, 60, 52, 1, "z"); });
    // 打掛の裾と身頃
    layer(() => {
      poly([[24, 27], [44, 27], [47, 40], [52, 52], [61, 58], [56, 61], [12, 61], [7, 58], [16, 52], [21, 40]], lin("wwddccb", 12, 0, 58, 0));
      line(24, 42, 17, 58, "b"); line(44, 42, 51, 58, "b"); line(28, 48, 24, 60, "c"); line(41, 48, 45, 60, "c");
    });
    // 袖
    for (const s of [-1, 1]) {
      layer(() => {
        poly([[34 + s * 9, 27], [34 + s * 16, 31], [34 + s * 23, 47], [34 + s * 23, 52], [34 + s * 20, 54], [34 + s * 11, 52], [34 + s * 10, 38]], s < 0 ? lin("wwdc", 10, 30, 26, 52) : lin("ddcb", 42, 30, 58, 52));
        line(34 + s * 13, 32, 34 + s * 18, 49, s < 0 ? "c" : "b");
        line(34 + s * 11, 52, 34 + s * 20, 54, "q"); line(34 + s * 20, 54, 34 + s * 23, 52, "q");
        line(34 + s * 11, 51, 34 + s * 20, 53, "r");
      });
    }
    // 裾の赤い差し色
    layer(() => { poly([[7, 58], [12, 57], [22, 60], [46, 60], [56, 57], [61, 58], [58, 61], [10, 61]], lin("rqqp", 7, 0, 61, 0)); }, "p");
    // 襟と帯
    layer(() => {
      poly([[27, 27], [34, 40], [41, 27], [38, 27], [34, 34], [30, 27]], "q");
      line(28, 27, 34, 38, "r"); line(31, 27, 34, 32, "w"); line(37, 27, 34, 32, "w");
      line(34, 41, 29, 60, "c"); line(34, 41, 39, 60, "c"); line(34, 43, 34, 59, "r"); line(35, 43, 35, 59, "q");
    });
    layer(() => {
      rect(25, 40, 19, 5, lin("wdcb", 25, 40, 30, 46));
      rect(25, 42, 19, 1, "y");
      stamp(36, 33, ["jyj", "yzy", "qqq", "qpq", "qqq"]);
    }, "a");
    // 末広
    layer(() => { poly([[31, 46], [37, 46], [36, 53], [32, 53]], lin("zyy", 31, 0, 38, 0)); line(34, 46, 34, 53, "p"); });
    // 綿帽子
    layer(() => {
      ell(34, 17, 17, 13, "bccddww");
      poly([[18, 17], [50, 17], [48, 27], [42, 30], [26, 30], [20, 27]], lin("wwddccb", 18, 0, 50, 0));
    });
    // 内側の赤い裏地と、綿帽子からのぞく白い顔
    layer(() => {
      ell(34, 21.5, 11, 8.5, "r");
      ell(34, 22, 9.5, 8, "q");
    }, "a");
    layer(() => {
      ell(27.5, 21, 3, 6, "hhi"); ell(40.5, 21, 3, 6, "hhi");
      ell(34, 22.5, 6.5, 7, "sfffw");
      poly([[30, 27], [38, 27], [37, 31], [31, 31]], "f");
    }, "p");
    line(33, 26, 35, 26, "q"); px(34, 27, "p");
    px(29, 24, "r"); px(39, 24, "r");
    stamp(24, 21, [".w.", "wzw", ".w."]); stamp(41, 21, [".r.", "rzr", ".r."]);
    for (const x of [25, 42]) { const d = Math.round(Math.sin(ph * 2 + x)); px(x, 24, "y"); px(x + d, 25, "y"); px(x + d, 26, "z"); }
    layer(() => {
      poly([[20, 17], [23, 12], [34, 9], [45, 12], [48, 17], [44, 22], [39, 20], [34, 19], [29, 20], [24, 22]], lin("wwwdc", 20, 0, 48, 0));
    }, "b");
    line(21, 24, 25, 28, "b"); line(47, 24, 43, 28, "a"); line(26, 8, 22, 12, "w"); line(27, 8, 30, 7, "w");
    stamp(43, 19, [".q.", "qzq", ".q."]);
    // 織り柄（順に光る）
    const motifs = [[14, 47], [50, 47], [20, 55], [46, 55], [28, 54], [39, 50], [56, 57], [13, 55]];
    const order = [0, 4, 2, 6, 1, 5, 3, 7];
    motifs.forEach(([x, y], i) => {
      const on = Math.floor(f / 6) === order[i];
      stamp(x - 2, y - 2, ["..x..", ".x.x.", "x.x.x", ".x.x.", "..x.."], on ? "z" : "b");
      if (on) { px(x, y, "w"); sparkle(x, y, f % 6 < 3 ? 3 : 4, "z", "w"); }
    });
    const fl = f % 24;
    if (fl < 8) sparkle(54, 10, fl < 4 ? 2 : 1, "z", "w");
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      const x = [8, 60, 11, 57][k] + Math.round(2 * Math.sin(ph * 2 + k)), y = 5 + t * 34 + k * 3;
      glint(x, y, "r"); glint(x + 1, y, "q"); glint(x, y + 1, "q");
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
return shiromuku_16bit;
},
function(){
const lobster_roll_16bit = (() => {
  // ロブスターロール
  const S = 68;
  const PAD = 0;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const bun = ["#8a4a1c", "#b96a24", "#dd9433", "#f4bb55", "#ffdc8a"];
    // 奥側のパン
    part(() => {
      ell(12, 34, 8, 9, bun);
      ell(56, 30, 8, 9, bun);
      poly([[11, 26], [56, 21], [58, 38], [10, 44]], "#dd9433");
      poly([[13, 28], [55, 23], [55, 27], [13, 33]], "#f4bb55");
      line(14, 27, 54, 22, "#ffdc8a");
    });
    // 海老の身
    const meat = [[16, 33, 7, 6], [28, 27, 8, 7], [41, 25, 8, 7], [53, 28, 7, 6], [21, 37, 7, 6], [34, 33, 8, 7], [47, 33, 8, 7], [56, 34, 5, 5], [34, 21, 6, 5]];
    meat.forEach((m, i) => {
      const b = Math.round(Math.max(0, Math.sin(p * 2 - i * 0.9)) * 2);
      part(() => {
        const cx = m[0], cy = m[1] - b;
        ell(cx, cy, m[2], m[3], ["#d9a58c", "#f6cdb4", "#ffe6d2", "#fff6ea", "#ffffff"]);
        ell(cx, cy, m[2], m[3], (lx, ly, nx, ny) => {
          const s = i % 2 ? nx - ny * 0.6 : -ny - nx * 0.5;
          if (s > 0.15) return nx + ny > 0.6 ? "#a81f24" : s > 0.62 ? "#ff6a45" : "#e23a2e";
          if (s > -0.05) return "#ff9b72";
          return null;
        });
        dot(cx - 2, cy - 3, "#ffffff");
      }, "#8c2a26");
    });
    // 手前のパン
    part(() => {
      ell(11, 46, 7, 10, bun);
      ell(57, 42, 7, 10, bun);
      poly([[10, 37], [20, 40], [34, 38], [48, 35], [58, 33], [60, 51], [54, 53], [12, 57]], (x, y) => {
        const top = 38 - (x - 34) * 0.1, d = y - top;
        if (d < 3) return "#ffdc8a";
        if (y > 53 - (x - 12) * 0.1) return "#b96a24";
        return "#f4bb55";
      });
      // 焼き目の面
      poly([[13, 44], [55, 39], [57, 47], [53, 49], [14, 53], [11, 49]], (x, y) => {
        const v = Math.sin(x * 0.55) + Math.sin(x * 0.23 + y * 0.8);
        return v > 0.9 ? "#8a4a1c" : v > -0.2 ? "#b96a24" : "#dd9433";
      });
    });
    // 刻み葉
    [[18, 29], [26, 22], [31, 28], [39, 19], [44, 27], [50, 23], [57, 30], [23, 34], [41, 33], [34, 17], [52, 34], [15, 36]].forEach((c, i) => {
      const b = Math.round(Math.max(0, Math.sin(p * 2 - (i % 9) * 0.9)) * 2);
      const x = c[0], y = c[1] - b;
      if (i % 2) { dot(x, y, "#2f7d32"); dot(x + 1, y, "#7ed04a"); dot(x + 1, y - 1, "#b8ee6c"); }
      else { dot(x, y, "#7ed04a"); dot(x, y + 1, "#2f7d32"); dot(x + 1, y + 1, "#4fa83d"); }
    });
    // バターの照り
    const gx = 14 + Math.floor(t * 46 / N);
    for (let k = 0; k < 4; k++) fx(gx + k, Math.round(41 - (gx - 14) * 0.1) - (k > 1 ? 1 : 0), "#fffbd0");
    if (t % 24 < 8) spark(29, 23, t % 24 < 4 ? 2 : 1, "#ffe98a", "#ffffff");
    if ((t + 12) % 24 < 8) spark(50, 28, 1, "#ffe98a", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return lobster_roll_16bit;
},
function(){
const peacock_chair_16bit = (() => {
  // 籐のピーコックチェア
  const S = 72;
  const PAD = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const dk = "#7a3f16", md = "#b86b22", lt = "#dc9838", hi = "#f6c566";
    const sweep = t * 110 / N - 10;
    const lit = (x, y) => Math.abs(x + y * 0.6 - sweep) < 5;
    // 孔雀の尾の背もたれ
    part(() => {
      for (let i = 0; i < 17; i++) {
        const a = Math.PI * (0.83 + i * 1.34 / 16);
        ell(34 + Math.cos(a) * 25, 28 + Math.sin(a) * 22, 4.2, 4.2, [dk, md, lt, hi]);
      }
      ell(34, 28, 25, 22, (x, y) => {
        const dx = x - 34, dy = y - 46;
        const ang = Math.atan2(dy, dx), r = Math.sqrt(dx * dx + dy * dy);
        const u = ((ang * 13 / Math.PI) % 1 + 1) % 1;
        const ring = ((r / 7) % 1 + 1) % 1;
        if (u < 0.24) return lit(x, y) ? "#ffe9a8" : lt;
        if (ring < 0.16) return lit(x, y) ? "#ffe9a8" : md;
        if ((Math.round(x) + Math.round(y)) % 4 === 0 || (Math.round(x) - Math.round(y) + 80) % 4 === 0) return lit(x, y) ? "#ffd46a" : md;
        return "#4a2414";
      });
    });
    // 中央の飾り枠
    part(() => {
      ell(34, 30, 13, 15, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny;
        if (d > 0.62) return nx + ny < 0 ? (lit(x, y) ? "#ffe9a8" : hi) : lt;
        const w = (Math.round(x) + Math.round(y * 2)) % 6;
        if ((Math.round(y) % 3) === 0) return lit(x, y) ? "#ffe9a8" : lt;
        return w < 3 ? md : dk;
      });
    });
    // 脚の台座（くびれ）
    part(() => {
      poly([[21, 48], [47, 48], [42, 54], [41, 56], [48, 62], [20, 62], [27, 56], [26, 54]], (x, y) => {
        const c = (Math.round(x + y) % 5 === 0 || Math.round(x - y + 80) % 5 === 0);
        if (x < 30) return c ? md : lit(x, y) ? "#ffe9a8" : lt;
        if (x > 39) return c ? "#4a2414" : dk;
        return c ? dk : lit(x, y) ? hi : md;
      });
      rect(24, 54, 21, 2, lt); rect(24, 54, 9, 1, hi);
      rect(20, 61, 29, 2, md); rect(20, 61, 12, 1, hi);
    });
    // 肘掛け
    part(() => {
      seg(12, 40, 19, 47, 2.4, 2.4, lt); seg(56, 40, 49, 47, 2.4, 2.4, md);
      line(11, 39, 18, 46, hi);
    });
    // 座面とクッション
    part(() => {
      ell(34, 47, 19, 5, [dk, md, lt, hi]);
    });
    part(() => {
      ell(34, 44, 14, 4.2, ["#8f2f38", "#c2484a", "#e2705e", "#f59c7c"]);
      line(25, 43, 31, 42, "#ffc7a8");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return peacock_chair_16bit;
},
function(){
const ad_balloon_16bit = (() => {
  // アドバルーン
  const S = 72;
  const PAD = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const sw = Math.round(3 * Math.sin(p));
    const by = 17 + Math.round(Math.sin(p * 2));
    // 屋上
    part(() => {
      rect(9, 55, 50, 8, (x, y) => x < 14 ? "#d9d6cf" : x > 52 ? "#77737f" : "#aaa6ab");
      rect(7, 52, 54, 3, "#e9e4da"); rect(7, 54, 54, 1, "#b9b2ad");
      for (let x = 15; x < 52; x += 9) { rect(x, 57, 5, 4, "#4b4f72"); rect(x, 57, 5, 1, "#8fb4d8"); }
    });
    for (let x = 9; x <= 59; x += 6) { line(x, 48, x, 51, "#6d6a7c"); }
    line(9, 48, 59, 48, "#b8b6c4");
    part(() => { rect(30, 48, 9, 4, "#8a5a3a"); rect(30, 48, 9, 1, "#c48a55"); });
    // 綱
    line(34 + sw - 12, by + 8, 25, 49, "#5a3b30");
    line(34 + sw + 12, by + 8, 43, 49, "#5a3b30");
    line(34 + sw, by + 14, 34, 49, "#8a6650");
    // 垂れ幕
    part(() => {
      for (let y = 0; y < 17; y++) {
        const yy = by + 17 + y;
        const u = 1 - y / 22;
        const x = Math.round(34 + sw * u + Math.sin(p * 2 - y * 0.45) * (0.6 + y * 0.09));
        const sh = Math.cos(p * 2 - y * 0.45);
        rect(x - 6, yy, 13, 1, sh > 0.4 ? "#ffffff" : sh > -0.4 ? "#f3ecdf" : "#cfc4bd");
        rect(x - 6, yy, 2, 1, "#e0413a"); rect(x + 5, yy, 2, 1, "#a92a32");
        if (y === 0 || y === 16) rect(x - 7, yy, 15, 1, "#8a5a3a");
      }
    });
    // 気球
    part(() => {
      ell(34 + sw, by + 13, 4, 3, ["#8f1f2c", "#c93336", "#ee5a48"]);
      ell(34 + sw, by, 15, 14, (x, y, nx, ny) => {
        const u = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.05, 1 - ny * ny)))));
        const stripe = Math.floor((u / Math.PI + 0.5) * 5) % 2;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return pick(stripe ? ["#a9a3bd", "#d6d1de", "#f4efec", "#ffffff"] : ["#7d1b30", "#b9262f", "#e6423a", "#ff7a5c"], v * 0.95 + 0.05);
      });
      ell(27 + sw, by - 7, 2.5, 3, "#ffffff");
      dot(26 + sw, by - 2, "#ffd9cc");
    });
    // 風の筋
    const wx = (t * 2) % 48;
    if (wx < 24) for (let k = 0; k < 5; k++) fx(3 + wx / 3 + k, 22, "#bfe0f5");
    if (wx >= 20) for (let k = 0; k < 4; k++) fx(48 + (wx - 20) / 3 + k, 37, "#bfe0f5");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ad_balloon_16bit;
},
function(){
const snowy_onsen_town_16bit = (() => {
  // 雪の温泉街の夕べ
  const S = 72;
  const PAD = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    // 夕空
    rect(5, 5, 58, 58, (x, y) => {
      const d = (Math.round(x) + Math.round(y)) % 2 ? 1.2 : -1.2, v = y + d;
      return v < 12 ? "#2b2c62" : v < 17 ? "#44387a" : v < 22 ? "#6d4a8a" : v < 27 ? "#a8628a" : v < 32 ? "#e08a78" : "#f6b078";
    });
    // 雪山
    poly([[5, 33], [16, 20], [24, 27], [36, 14], [49, 28], [55, 23], [62, 31], [62, 38], [5, 38]], "#6b6fa8");
    poly([[16, 20], [21, 26], [17, 25], [14, 27], [11, 26]], "#e6e4fa");
    poly([[36, 14], [43, 22], [39, 21], [36, 25], [33, 21], [28, 23]], "#f4f0ff");
    poly([[36, 14], [43, 22], [39, 21]], "#c9c4ea");
    // 川
    rect(5, 38, 58, 25, (x, y) => {
      const w = Math.sin(y * 1.9 + Math.sin(x * 0.4) * 1.5 + x * 0.12 - p * 2);
      return w > 0.86 ? "#8c9ad0" : y < 46 ? "#384a80" : "#26345f";
    });
    // 灯りの映り込み
    for (let y = 46; y < 61; y += 2) {
      const o = Math.round(Math.sin(p * 2 + y * 0.8));
      rect(25 + o, y, 4, 1, "#f7b24a"); rect(41 - o, y, 3, 1, "#d98a44");
    }
    // 両岸の宿
    const house = (x, y, w, h, flip) => {
      part(() => {
        rect(x, y, w, h, "#6a3b2c");
        rect(flip ? x : x + w - 3, y, 3, h, "#48261f");
        for (let k = x + 2; k < x + w - 2; k += 6) {
          const flick = (t + k) % 24 < 3 ? "#ffd76a" : "#ffeb9a";
          rect(k, y + 3, 4, 4, flick); rect(k + 2, y + 3, 1, 4, "#a5622e"); rect(k, y + 5, 4, 1, "#a5622e");
          if (h > 14) { rect(k, y + 11, 4, 4, "#ffc457"); rect(k + 2, y + 11, 1, 4, "#8a4a26"); }
        }
        rect(x, y + 8, w, 2, "#8e5638");
      });
      part(() => {
        poly([[x - 3, y + 1], [x + 3, y - 6], [x + w - 4, y - 6], [x + w + 2, y + 1]], "#f2f4ff");
        poly([[x - 3, y + 1], [x + w + 2, y + 1], [x + w + 1, y - 1], [x - 2, y - 1]], "#b9c2e8");
        rect(x + 3, y - 6, w - 7, 1, "#ffffff");
        rect(x - 2, y + 2, w + 3, 1, "#4a2a26");
      });
    };
    house(5, 30, 16, 18, false);
    house(48, 28, 15, 20, true);
    house(22, 30, 10, 10, false);
    // 雪の岸
    part(() => {
      poly([[5, 48], [14, 47], [23, 50], [18, 55], [12, 62], [5, 62]], "#dfe4fb");
      poly([[62, 47], [52, 47], [45, 50], [50, 55], [56, 62], [62, 62]], "#c6ceef");
      line(6, 49, 21, 50, "#ffffff"); line(50, 49, 62, 48, "#eef0ff");
    });
    // 赤い橋
    part(() => {
      const top = x => 42 + Math.pow((x - 34) / 17, 2) * 6;
      for (let x = 16; x <= 52; x++) {
        const y = Math.round(top(x));
        rect(x, y, 1, 3, "#d8362f"); dot(x, y, "#ff7450"); dot(x, y + 2, "#8c1f2a");
        dot(x, y - 5, "#ee4a38");
        if (x % 6 === 4) { rect(x, y - 5, 2, 5, "#c22c2c"); rect(x, y - 7, 2, 2, "#ffd25a"); rect(x, y - 8, 2, 1, "#ffffff"); }
      }
      rect(19, 49, 3, 6, "#8c1f2a"); rect(47, 49, 3, 6, "#8c1f2a");
    });
    // 街灯
    part(() => { rect(10, 51, 1, 7, "#3a2430"); rect(9, 48, 3, 4, "#ffdf7a"); rect(8, 47, 5, 1, "#ffffff"); });
    // 湯煙
    [[30, 52, 0], [39, 56, 16], [56, 27, 32], [13, 28, 8]].forEach(s => {
      const k = (t + s[2]) % N;
      const y = s[1] - Math.floor(k * 14 / N), x = s[0] + Math.round(Math.sin(k * Math.PI * 4 / N) * 2);
      const r = 1.4 + k * 2.4 / N;
      if (k < N * 0.8) {
        ell(x, y, r + 0.6, r, k < N * 0.45 ? "#e9e6f8" : "#b7b4d8");
        ell(x + 2, y - 2, r * 0.8, r * 0.7, k < N * 0.45 ? "#ffffff" : "#cbc7e6");
      }
    });
    // 降る雪
    for (let i = 0; i < 30; i++) {
      const x = 6 + (i * 23) % 56, y = 6 + ((i * 37) + t * (i % 3 === 0 ? 2 : 1) * 56 / N | 0) % 56;
      const dx = Math.round(Math.sin(p * 2 + i));
      const xx = Math.max(5, Math.min(62, x + dx));
      dot(xx, y, "#ffffff");
      if (i % 5 === 0 && xx < 62 && y < 62) { dot(xx + 1, y, "#dfe6ff"); dot(xx, y + 1, "#dfe6ff"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return snowy_onsen_town_16bit;
},
function(){
const antlion_pit_16bit = (() => {
  // 蟻地獄のくぼみ
  const S = 68;
  const PAD = 0;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const sand = ["#8a5a2c", "#b07c3c", "#d0a052", "#e8c270", "#f8dc94"];
    // 砂地
    part(() => {
      ell(34, 42, 29, 18, "#9a6a34");
      ell(34, 37, 29, 18, (x, y, nx, ny) => {
        const n = ((Math.round(x) * 7 + Math.round(y) * 13) % 11);
        if (ny > 0.7) return n < 2 ? "#e8c270" : "#c8964c";
        return n === 0 ? "#fbe6ac" : n === 1 ? "#d0a052" : "#e8c270";
      });
    });
    // すり鉢
    ell(34, 36, 23, 14, (x, y, nx, ny) => {
      const d = Math.sqrt(nx * nx + ny * ny);
      const far = ny < 0 ? 1 : 0;
      let v = d * 0.9 + (nx * 0.18 + ny * 0.28);
      if (d > 0.93) return ny > 0 ? "#f8dc94" : "#b07c3c";
      const grain = (Math.round(x) * 5 + Math.round(y) * 3) % 7 === 0 ? 0.1 : 0;
      v += grain - far * 0.06;
      return v < 0.22 ? "#4a2a1c" : v < 0.4 ? "#6e4424" : v < 0.58 ? "#8a5a2c" : v < 0.76 ? "#b07c3c" : v < 0.96 ? "#d0a052" : "#e8c270";
    });
    // 流れる砂
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI * 2 / 16 + (i % 3) * 0.17;
      const k = ((t * 2 + i * 13) % N) / N;
      for (let j = 0; j < 3; j++) {
        const r = 1 - Math.min(0.92, k * 0.8 + j * 0.05);
        dot(34 + Math.cos(a) * 22 * r, 36 + Math.sin(a) * 13 * r + (1 - r) * 3, j === 2 ? "#fff0bc" : "#e8c270");
      }
    }
    // 顎
    const open = 0.5 + 0.5 * Math.sin(p * 2);
    const rise = Math.round(Math.max(0, Math.sin(p)) * 3);
    const jaw = s => {
      part(() => {
        const bx = 34 + s * 4, by = 40 - rise;
        const mx = 34 + s * (8 + open * 4), my = 32 - rise;
        const tx = 34 + s * (1 + open * 8), ty = 22 - rise + Math.round(open * 2);
        seg(bx, by, mx, my, 2.8, 2.2, "#6a2c20");
        seg(mx, my, tx, ty, 2.2, 0.6, "#8c3a24");
        line(bx, by - 2, mx - s, my - 1, "#d87040");
        line(mx - s, my - 1, tx, ty, "#f0a060");
        seg(mx - s * 1, my, mx - s * 5, my - 2, 1, 0.4, "#6a2c20");
      });
    };
    jaw(-1); jaw(1);
    part(() => {
      ell(34, 41 - rise, 8, 4.5, ["#4a2418", "#6a3422", "#8c4a2c", "#b06a3c"]);
      dot(31, 39 - rise, "#000000"); dot(37, 39 - rise, "#000000");
      dot(31, 38 - rise, "#ffffff"); dot(37, 38 - rise, "#ffffff");
    });
    // 手前にかかる砂
    ell(34, 45, 10, 3, (x, y) => y >= 43 + Math.round(Math.sin(x * 0.9)) - (rise > 1 ? 0 : 1) ? ((Math.round(x + y) % 3) ? "#b07c3c" : "#d0a052") : null);
    // こぼれ砂粒と小石
    part(() => { ell(12, 46, 3, 2, ["#6e5a58", "#9a8a80", "#c8bcae"]); ell(55, 30, 2.4, 1.8, ["#6e5a58", "#9a8a80", "#c8bcae"]); });
    part(() => { ell(51, 50, 2, 1.5, sand); });
    const k = (t * 2) % N;
    fx(18 + k / 6, 24 + k / 5, "#f8dc94");
    fx(52 - k / 7, 26 + k / 6, "#e8c270");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return antlion_pit_16bit;
}
]);
