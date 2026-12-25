window.pixelBatch("4561-16bit",[
function(){
const mariachi_16bit = (() => {
  const PAL = { a: "#17131f", b: "#2c2638", c: "#474058", d: "#6a6282", y: "#ffcf3a", z: "#fff09a", o: "#b8791a",
    s: "#b96a42", t: "#e0996a", u: "#f8c393", w: "#ffffff", r: "#d8283a", q: "#ff6b5e", j: "#5a2c12", k: "#8c4a1c", l: "#c4762e", m: "#eba652", n: "#5ec8ff", p: "#ff7fb0", h: "#3a1f14" };
  function scene(f, ph) {
    const sw = Math.round(2 * Math.sin(ph * 2)), bob = f % 12 < 6 ? 0 : 1;
    const x = 33 + sw;
    // 脚と靴
    for (const s of [-1, 1]) {
      layer(() => {
        seg(x + s * 5, 48, 33 + s * 7, 60, 4.5, 3.5, "abbc");
        for (let y = 50; y < 60; y += 3) px(33 + s * 10 + (x - 33) * (60 - y) / 14 - s * (60 - y) / 6, y, "y");
        ell(33 + s * 9, 62, 5, 2.8, "abcd");
      });
    }
    // 胴
    layer(() => {
      poly([[x - 11, 32 + bob], [x + 11, 32 + bob], [x + 10, 50], [x - 10, 50]], lin("cbbaa", x - 11, 0, x + 11, 0));
      poly([[x - 4, 32 + bob], [x + 4, 32 + bob], [x, 43]], "w");
      line(x - 5, 32 + bob, x - 1, 43, "y"); line(x + 5, 32 + bob, x + 1, 43, "o");
      stamp(x - 3, 33 + bob, ["rr.rr", "rrqrr", "r...r"]);
      rect(x - 10, 48, 21, 2, "y"); rect(x - 2, 47, 4, 4, "z");
      for (const s of [-1, 1]) { px(x + s * 8, 36, "y"); px(x + s * 8, 40, "y"); px(x + s * 7, 38, "z"); px(x + s * 8, 44, "y"); }
    });
    // 顔
    layer(() => {
      ell(x, 24 + bob, 9, 9, "stuu");
      ell(x, 19 + bob, 9, 4, "h");
      for (const s of [-1, 1]) { rect(x + s * 4 - 1, 22 + bob, 2, 3, "K"); px(x + s * 4 - 1, 22 + bob, "w"); px(x + s * 6, 26 + bob, "q"); }
      stamp(x - 5, 26 + bob, ["..hhhhhhh..", ".hhhh.hhhh.", "hh.......hh"]);
      if (f % 24 < 12) { rect(x - 2, 29 + bob, 5, 3, "r"); rect(x - 1, 29 + bob, 3, 1, "w"); } else line(x - 2, 30 + bob, x + 2, 30 + bob, "r");
    });
    // つば広帽
    layer(() => {
      ell(x, 14 + bob, 23, 5, "abbcd");
      for (let k = -20; k <= 20; k += 4) px(x + k, 14 + bob + Math.round(4 * Math.sqrt(1 - (k / 23) ** 2)), "y");
      line(x - 21, 12 + bob, x - 23, 14 + bob, "z");
    });
    layer(() => {
      poly([[x - 9, 13 + bob], [x - 6, 4 + bob], [x - 2, 2 + bob], [x + 3, 2 + bob], [x + 7, 4 + bob], [x + 10, 13 + bob]], lin("dcbba", x - 8, 4, x + 9, 16));
      rect(x - 8, 10 + bob, 17, 3, "y"); for (let k = -7; k < 9; k += 3) px(x + k, 11 + bob, "r");
      line(x - 3, 4 + bob, x - 5, 8 + bob, "d");
    });
    // 左腕（弦を押さえる）
    layer(() => seg(x + 10, 35 + bob, x + 17, 40, 3.8, 3, "abcd"));
    // 楽器
    layer(() => {
      seg(x + 2, 43, x + 19, 35, 1.8, 1.8, "hjk");
      seg(x + 19, 35, x + 23, 33, 2.6, 2.6, "jkl");
      px(x + 22, 31, "z"); px(x + 24, 34, "z");
    });
    layer(() => {
      ell(x - 6, 47, 9, 8, "jklmm");
      ell(x + 1, 43, 6.5, 6, "jklmm");
      ell(x - 4, 46, 3, 3, "h");
      line(x - 10, 50, x + 18, 36, "z");
      seg(x - 11, 51, x - 8, 49, 1.2, 1.2, "h");
    });
    layer(() => { ell(x + 17, 40, 2.8, 2.8, "stu"); });
    // 右手（かき鳴らす）
    const st = [-3, 0, 3, 0][Math.floor(f / 3) % 4];
    layer(() => seg(x - 11, 35 + bob, x - 15, 45, 3.8, 3, "abcd"));
    layer(() => { seg(x - 15, 45, x - 5, 45 + st, 3.2, 2.4, "abcd"); px(x - 8, 44 + st, "y"); ell(x - 3, 45 + st, 2.8, 2.8, "stu"); });
    // 音符
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const nx = [5, 55, 7][k] + Math.round(2 * Math.sin(t * TAU)), ny = [34, 30, 14][k] - Math.round(t * 9);
      layer(() => stamp(nx, ny, ["..xx.", "..x.x", "..x..", "xxx..", "xxx.."], ["n", "p", "y"][k]));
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
return mariachi_16bit;
},
function(){
const flame_test_16bit = (() => {
  const PAL = { a: "#3a3f55", b: "#636b86", c: "#98a2be", d: "#ced6ea", w: "#ffffff", j: "#5a2e16", k: "#8e4c22", l: "#c47a34",
    "1": "#e05a10", "2": "#ff9a1a", "3": "#ffd23a", "4": "#fff6b0",
    "5": "#8a1f9a", "6": "#d0389e", "7": "#ff78c4", "8": "#ffd4f0",
    "9": "#0d7a80", "0": "#14b89c", p: "#54ecb8", q: "#d2ffe8", x: "#2a62d8", y: "#66b4ff" };
  const HUES = ["1234", "5678", "90pq"];
  function scene(f, ph) {
    const phase = Math.floor(f / 16), k = f % 16;
    const hue = HUES[phase], next = HUES[(phase + 1) % 3];
    const flicker = [0, 2, 1, 3][f % 4];
    const flame = (ramp, sx, sy, idx) => {
      const top = 4 + 36 - 36 * sy + flicker * (idx === 0 ? 1 : 0.5);
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20, w = 13 * sx * Math.sin(Math.PI * Math.pow(u, 0.62)) * (0.35 + 0.65 * u);
        const off = 3.5 * (1 - u) * Math.sin(ph * 4 + u * 5);
        pts.push([24 + off - w * 1.1, top + (40 - top) * u]);
      }
      for (let i = 20; i >= 0; i--) {
        const u = i / 20, w = 13 * sx * Math.sin(Math.PI * Math.pow(u, 0.62)) * (0.35 + 0.65 * u);
        const off = 3.5 * (1 - u) * Math.sin(ph * 4 + u * 5);
        pts.push([24 + off + w * 1.1, top + (40 - top) * u]);
      }
      poly(pts, ramp[idx]);
    };
    const col = k >= 13 ? next : hue;
    layer(() => {
      flame(col, 1.05, 1, 0);
      flame(k >= 13 ? next : hue, 0.8, 0.82, 1);
      flame(hue, 0.56, 0.62, 2);
      flame(hue, 0.3, 0.38, 3);
    }, col[0]);
    ell(24, 39, 5, 4, "x"); ell(24, 39.5, 3, 3, "y");
    // バーナー
    layer(() => {
      rect(19, 41, 11, 17, lin("cdwcbaa", 19, 0, 30, 0));
      rect(18, 41, 13, 3, lin("cdcba", 18, 0, 31, 0));
      ell(24, 51, 2.2, 2.2, "K");
      rect(30, 53, 9, 4, lin("dcb", 30, 53, 30, 57));
      seg(38, 55, 46, 60, 2.4, 2.4, "jkl");
    });
    layer(() => {
      ell(24, 61, 15, 4, "abbcd");
      rect(17, 57, 15, 3, lin("cdcba", 17, 0, 32, 0));
    });
    // 白金線の棒
    const wob = Math.round(Math.sin(ph * 6) * 0.6);
    layer(() => {
      line(30, 28 + wob, 46, 22 + wob, "d"); line(30, 29 + wob, 46, 23 + wob, "c");
      shape(22, 23, 33, 34, (x, y) => { const d = Math.hypot(x - 27.5, y - 29 - wob); return d < 4.6 && d > 2.7 ? (y < 29 + wob ? "w" : "d") : null; });
    });
    layer(() => {
      seg(45, 23 + wob, 52, 20 + wob, 2.2, 2.2, "bcdw");
      seg(52, 20 + wob, 63, 15 + wob, 3, 3, "jkkl");
      line(53, 18 + wob, 62, 14 + wob, "l");
    });
    // 火の粉
    for (let i = 0; i < 12; i++) {
      const t = ((f * 3 + i * 17) % 48) / 48, a = -Math.PI / 2 + ((i * 37) % 23 - 11) * 0.12;
      const r = 6 + t * 24;
      const x = 26 + Math.cos(a) * r, y = 28 + Math.sin(a) * r + t * t * 5;
      if (t < 0.85 && y > 2) { glint(x, y, t < 0.4 ? hue[3] : hue[2]); if (t < 0.3) glint(x, y + 1, hue[1]); }
    }
    if (k < 5) sparkle(36, 30, k < 2 ? 3 : 2, hue[2], "w");
    // 色の順を示す小瓶
    for (let i = 0; i < 3; i++) {
      const x = 46 + i * 7;
      layer(() => {
        rect(x, 51, 5, 12, lin("wdc", x, 0, x + 5, 0)); rect(x, 55, 5, 7, HUES[i][2]); rect(x, 55, 1, 7, HUES[i][3]); rect(x + 4, 55, 1, 7, HUES[i][1]);
        rect(x, 48, 5, 3, i === phase ? "3" : "k");
      });
      if (i === phase) sparkle(x + 2, 44, 2, "3", "w");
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
return flame_test_16bit;
},
function(){
const nurse_call_button_16bit = (() => {
  const PAL = { a: "#6a6f8c", b: "#9ba3c0", c: "#c9cfe4", d: "#e8ecf8", w: "#ffffff", o: "#b8480c", p: "#f07818",
    q: "#ffa436", r: "#ffd488", e: "#8a0c1c", h: "#e8202e", i: "#ff8a80", y: "#ffe14a", g: "#46506e", k: "#687494" };
  function scene(f, ph) {
    const cyc = f % 48, press = cyc >= 4 && cyc < 10, call = cyc >= 6 && cyc < 44;
    const py = press ? 3 : 0;
    // くねるコード
    const base = u => [31 + 29 * u, 57 + 6 * Math.sin(u * Math.PI) - 24 * u * u];
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90, p = base(u), a = u * TAU * 5 - ph * 2, r = 3.6 * Math.min(1, u * 5, (1 - u) * 5);
      pts.push([p[0] + Math.cos(a) * r * 0.8 - r * 0.4, p[1] + Math.sin(a) * r]);
    }
    layer(() => path(pts, 0.9, "abcd"));
    layer(() => seg(60, 33, 63, 26, 2.6, 2.6, "gkbc"));
    // ボタン
    layer(() => {
      ell(30, 15, 9, 3.5, "bcdw");
    });
    layer(() => {
      rect(23, 9 + py, 15, 7 - py, lin("qqppo", 23, 0, 38, 0));
      ell(30, 9 + py, 7.5, 4, "ppqqr");
      px(27, 7 + py, "w"); px(28, 7 + py, "w");
    });
    // 握り本体
    layer(() => {
      ell(30, 20, 13, 5, "cdw");
      poly([[17, 20], [43, 20], [40, 34], [38, 46], [39, 52], [35, 57], [25, 57], [21, 52], [22, 46], [20, 34]], lin("dwwdccb", 17, 0, 43, 0));
      ell(30, 18, 12, 3, "cddw");
      line(19, 22, 22, 33, "w"); line(23, 46, 23, 51, "w");
      line(22, 45, 38, 45, "c"); line(23, 48, 37, 48, "c"); line(23, 51, 37, 51, "c");
      rect(27, 56, 7, 3, "b");
    });
    // 赤ランプ
    const lit = call && Math.floor(cyc / 4) % 2 === 1;
    layer(() => {
      ell(30, 27, 5, 5, "b");
      ell(30, 27, 4, 4, lit ? "hhiw" : "eehh");
      px(28, 25, lit ? "w" : "i");
    }, "a");
    if (lit) for (let i = 0; i < 8; i++) { const a = i * TAU / 8; glint(30 + 7 * Math.cos(a), 27 + 7 * Math.sin(a), "i"); glint(30 + 8 * Math.cos(a), 27 + 8 * Math.sin(a), "h"); }
    // 呼び出しマーク
    stamp(26, 34, ["...ppp...", "..pwwwp..", ".pwwpwwp.", ".pwpppwp.", ".pwwpwwp.", "..pwwwp..", "...ppp..."]);
    // 波
    if (call) {
      for (let w = 0; w < 3; w++) {
        const r = 14 + ((cyc - 6 + w * 4) % 12);
        for (let a = -0.6; a <= 0.6; a += 0.04) {
          for (const s of [-1, 1]) {
            const x = 30 + s * r * Math.cos(a), y = 19 + r * Math.sin(a);
            const c = r < 19 ? "o" : r < 23 ? "p" : "q";
            glint(x, y, c); glint(x + s, y, c);
          }
        }
      }
    }
    if (press) { sparkle(18, 6, 2, "y", "w"); sparkle(43, 6, 2, "y", "w"); }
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
return nurse_call_button_16bit;
},
function(){
const twin_tails_16bit = (() => {
  const PAL = { a: "#5a2410", b: "#8a3d16", c: "#b85c22", d: "#dd8332", e: "#f6ac50", h: "#ffd88c", p: "#8c0d28", q: "#d01c3a", r: "#f4455a", s: "#ff98a0", w: "#ffffff" };
  function scene(f, ph) {
    const step = Math.abs(Math.sin(ph * 2)), dy = Math.round(-2 * step) + 1;
    const lag = Math.sin(ph * 4 - 1.2), swing = Math.sin(ph * 2 - 0.9);
    const tails = () => {
      for (const s of [-1, 1]) {
        const tx = 34 + s * 15, ty = 19 + dy;
        const sw = swing * 2.7, lift = Math.round(lag * 2);
        const P = [[tx, ty], [34 + s * 23 + sw * 0.4, 21 + dy], [34 + s * 25 + sw * 0.8, 36 + dy + lift * 0.5], [34 + s * 22 + sw, 49 + lift], [34 + s * 25 + sw, 59 + lift]];
        const R = [2.5, 5.5, 6.5, 4.5, 0.7];
        layer(() => {
          for (let i = 1; i < 5; i++) seg(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], R[i - 1], R[i], "abccdde");
          for (let i = 1; i < 4; i++) {
            line(P[i - 1][0] - 2, P[i - 1][1] + 2, P[i][0] - 2, P[i][1] + 1, "e");
            line(P[i - 1][0] + 2, P[i - 1][1] + 3, P[i][0] + 2, P[i][1] + 3, "b");
          }
          line(P[1][0] - 3, P[1][1] + 1, P[2][0] - 3, P[2][1] - 4, "h");
        });
      }
    };
    // 後ろ頭
    layer(() => {
      ell(34, 25 + dy, 16, 16, "abccdde");
      poly([[23, 36 + dy], [28, 44 + dy], [31, 39 + dy], [34, 45 + dy], [37, 39 + dy], [40, 44 + dy], [45, 36 + dy]], lin("cbb", 34, 36 + dy, 34, 46 + dy));
      // 分け目と毛流れ
      line(34, 10 + dy, 34, 42 + dy, "a");
      for (const s of [-1, 1]) {
        for (const [x0, y0] of [[2, 14], [2, 22], [3, 31], [5, 36]]) {
          path([[34 + s * x0, y0 + dy], [34 + s * (x0 + 5), y0 - 2 + dy], [34 + s * 14, 20 + dy]], 0.4, "b");
        }
      }
      for (let k = -13; k <= 13; k++) if (Math.abs(k) > 2) { const y = 17 + dy + Math.round(k * k / 34); px(34 + k, y, k % 3 ? "e" : "h"); if (k % 2) px(34 + k, y + 1, "e"); }
    });
    tails();
    // リボン
    for (const s of [-1, 1]) {
      const x = 34 + s * 15, y = 18 + dy, fl = Math.round(lag * 1.6);
      layer(() => {
        seg(x, y, x + s * 3, y + 10 + fl, 1.8, 2.2, "pqr");
        seg(x, y, x - s * 3, y + 9 - fl * 0.5, 1.8, 2, "pqr");
      });
      layer(() => {
        poly([[x, y], [x - 9, y - 8 - fl], [x - 10, y + 2 - fl]], lin("srqp", x - 9, y - 8, x, y + 2));
        poly([[x, y], [x + 9, y - 8 - fl], [x + 10, y + 2 - fl]], lin("rqqp", x, y - 8, x + 9, y + 2));
        line(x - 7, y - 4 - fl, x - 3, y - 1, "p"); line(x + 7, y - 4 - fl, x + 3, y - 1, "p");
      });
      layer(() => { ell(x, y, 3.2, 3.2, "pqrs"); });
    }
    if (f % 24 < 10) sparkle(27, 14 + dy, f % 24 < 3 || f % 24 > 6 ? 1 : 2, "h", "w");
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
return twin_tails_16bit;
},
function(){
const pinata_16bit = (() => {
  const PAL = { a: "#c0185a", b: "#ff4f8a", c: "#e8860c", d: "#ffc21c", e: "#fff07a", g: "#14925a", h: "#46d46a", p: "#2458c8",
    q: "#35b4f0", r: "#7a2cb4", s: "#b86cf0", w: "#ffffff", j: "#6a3a18", k: "#a8662c", l: "#dca05a", t: "#f03a3a" };
  const COLS = [["a", "b"], ["c", "d"], ["g", "h"], ["p", "q"], ["r", "s"]];
  function scene(f, ph) {
    const hit = f % 24;
    const kick = hit >= 6 ? Math.exp(-(hit - 6) / 8) * Math.sin((hit - 6) * 0.7) : Math.exp(-(hit + 18) / 8) * Math.sin((hit + 18) * 0.7);
    const ang = -0.28 * kick;
    const cx = 30 + Math.round(-Math.sin(ang) * 24), cy = 30;
    line(30, 2, cx, cy - 14, "j"); line(31, 2, cx + 1, cy - 14, "k");
    // 棘（円錐）
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5 + ang;
      const tip = [cx + 23 * Math.cos(a), cy + 23 * Math.sin(a)];
      layer(() => {
        seg(cx + 7 * Math.cos(a), cy + 7 * Math.sin(a), tip[0], tip[1], 7, 0.8, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          const band = Math.floor((d + ((x + y) & 1)) / 3.2);
          return COLS[(band + i) % 5][(x * 1 + y * 2) % 4 === 0 ? 0 : 1];
        });
      });
      const sw = Math.round(Math.sin(ph * 4 + i * 2) + kick * 2);
      layer(() => { for (let k = -1; k <= 1; k++) line(tip[0], tip[1], tip[0] + Math.cos(a) * 3 + k * 2 + sw, tip[1] + Math.sin(a) * 3 + 2, COLS[(i + 2) % 5][k ? 1 : 0]); });
    }
    layer(() => {
      ell(cx, cy, 12, 12, (x, y) => {
        const v = y - cy + Math.round(Math.sin((x - cx) * 1.3));
        const band = Math.floor((v + 12) / 4), low = ((v + 12) % 4 + 4) % 4 === 3;
        const c = COLS[[0, 1, 3, 2, 4, 0, 1][Math.max(0, Math.min(6, band))]];
        return low || x - cx > 8 ? c[0] : c[1];
      });
      ell(cx, cy, 4, 4, "cdew");
    });
    // 叩き棒
    const sa = hit < 4 ? -0.3 - hit * 0.12 : hit < 7 ? -0.66 + (hit - 4) * 0.42 : hit < 12 ? 0.3 : 0.3 - (hit - 12) * 0.05;
    const hx = 64, hy = 58;
    const len = 25;
    const ex = hx - len * Math.cos(sa + 0.55), ey = hy - len * Math.sin(sa + 0.55);
    layer(() => {
      seg(hx, hy, ex, ey, 2.4, 2.4, (x, y) => (Math.floor((x + y * 1.4) / 4) % 2 ? ((x + y) % 3 ? "t" : "a") : "w"));
      ell(hx - 1, hy - 1, 3.2, 3.2, "jkl");
    });
    if (hit >= 6 && hit < 10) sparkle(Math.round(ex), Math.round(ey), hit < 8 ? 4 : 3, "d", "w");
    // こぼれる飴
    for (let i = 0; i < 8; i++) {
      const t = ((f + 48 - 7 - i * 3) % 24);
      const x = cx + ((i * 7) % 17 - 8) * (1 + t * 0.08), y = cy + 12 + t * 1.3 + t * t * 0.06 - (i % 3) * 2;
      if (y < 63 && t < 19) {
        const c = COLS[i % 5];
        layer(() => { rect(x - 1, y - 1, 3, 3, c[1]); px(x + 1, y + 1, c[0]); px(x - 1, y - 1, "w"); px(x - 2, y, c[1]); px(x + 2, y, c[0]); });
      }
    }
    // 積もった飴
    [[9, 62, 0], [15, 63, 3], [21, 61, 1], [40, 63, 2], [47, 62, 4]].forEach(([x, y, i]) => {
      layer(() => { ell(x, y, 2.6, 1.8, COLS[i][0] + COLS[i][1] + COLS[i][1]); px(x - 1, y - 1, "w"); });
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
return pinata_16bit;
},
function(){
const noodle_maker_16bit = (() => {
  const PAL = { a: "#7a7f9a", b: "#a9b0c8", c: "#d2d7e8", d: "#ecf0fa", w: "#ffffff", g: "#8fc4e0", h: "#c4e8f8",
    o: "#b87c14", y: "#f0b428", z: "#ffd95a", n: "#fff0a4", s: "#d9a860", t: "#f4d898", u: "#fff0c8", r: "#e8404a", m: "#474c66", e: "#56d07a", j: "#8c2a30", k: "#c44448" };
  function scene(f, ph) {
    // 本体
    layer(() => {
      poly([[11, 17], [17, 13], [58, 13], [52, 17]], "w");
      poly([[52, 17], [58, 13], [58, 46], [52, 52]], lin("ba", 52, 0, 59, 0));
      rect(11, 17, 41, 35, lin("wwddcc", 11, 17, 40, 56));
    });
    // ふた
    layer(() => { rect(19, 8, 30, 6, lin("dcb", 19, 8, 19, 14)); rect(29, 5, 10, 3, "m"); rect(30, 5, 8, 1, "b"); });
    // 透明槽
    layer(() => {
      rect(15, 20, 33, 18, lin("hhg", 15, 20, 40, 40));
      ell(31, 30, 10 + Math.sin(ph * 4) * 2, 7 - Math.sin(ph * 4), "sttu", Math.sin(ph * 2) * 0.35);
      const a = ph * 3;
      seg(31 - 12 * Math.cos(a), 29 - 6 * Math.sin(a), 31 + 12 * Math.cos(a), 29 + 6 * Math.sin(a), 1.3, 1.3, "abd");
      ell(31, 29, 2.6, 2.6, "abdw");
      for (let i = 0; i < 5; i++) { const q = ph * 2 + i * 1.3; px(31 + 14 * Math.cos(q), 29 + 7 * Math.sin(q), "u"); }
      line(17, 22, 17, 31, "w"); line(18, 22, 18, 26, "w"); line(21, 22, 23, 22, "w");
    }, "a");
    // 操作部
    rect(14, 41, 9, 6, "m"); rect(15, 42, 7, 3, f % 16 < 8 ? "e" : "g");
    ell(44, 44, 3, 3, "jkr"); px(43, 43, "w"); ell(37, 44, 2, 2, "abd");
    // 出口
    layer(() => { rect(22, 46, 22, 5, lin("dbam", 22, 46, 22, 51)); for (let x = 25; x < 43; x += 3) rect(x, 49, 1, 2, "K"); });
    // 足
    rect(13, 52, 6, 3, "m"); rect(45, 52, 6, 3, "m");
    // 受け皿
    layer(() => { ell(33, 61, 23, 4, "jkkr"); ell(33, 60, 19, 2.4, "dw"); });
    // 麺
    const L = 6 + Math.min(8, f % 24 * 0.5);
    layer(() => {
      for (let i = 0; i < 6; i++) {
        const x = 25 + i * 3;
        const l = 9 + ((i * 3 + Math.floor(f / 4)) % 4);
        for (let y = 51; y <= 51 + Math.min(l, 10); y++) {
          const xx = x + Math.round(Math.sin(y * 0.55 - ph * 4 + i) * 0.9);
          px(xx, y, (y + i + Math.floor(f / 2)) % 4 === 0 ? "n" : "z"); px(xx + 1, y, "y");
        }
      }
    }, "o");
    layer(() => {
      ell(33, 60, 13, 3.5, "oyzz");
      for (let k = 0; k < 4; k++) for (let x = 23 + k; x < 44 - k; x++) if ((x + k * 3) % 5 < 3) px(x, 58 + k + Math.round(Math.sin(x * 0.7)), k % 2 ? "o" : "n");
    }, "o");
    if (f % 16 < 6) sparkle(55, 8, f % 16 < 3 ? 2 : 1, "z", "w");
    for (let k = 0; k < 3; k++) { const t = ((f + k * 16) % 48) / 48; glint(8 - Math.round(Math.sin(t * TAU)), 40 - t * 20, "c"); glint(62, 34 - t * 18, "u"); }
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
return noodle_maker_16bit;
},
function(){
const samovar_tea_16bit = (() => {
  const PAL = { a: "#6e3c0a", b: "#a5650f", c: "#d49420", d: "#f4c23c", e: "#ffe684", w: "#ffffff", p: "#1c3a82", q: "#3468c0",
    r: "#f4f6ff", s: "#c4cce6", h: "#d8ecf8", g: "#9ebcd8", t: "#8a2c08", u: "#d0580e", v: "#f69222", j: "#4a2414", k: "#7a4226" };
  function scene(f, ph) {
    const metal = (x0, x1) => lin("bdedccbba", x0, 0, x1, 0);
    // 受け台
    layer(() => { ell(28, 62, 20, 3.5, "abccd"); });
    // 脚と台座
    layer(() => {
      poly([[18, 52], [38, 52], [42, 60], [14, 60]], metal(14, 43));
      rect(14, 59, 29, 2, "b");
    });
    // 胴
    layer(() => {
      ell(28, 39, 18, 15, "abccddee");
      rect(16, 26, 25, 4, metal(16, 41));
      line(12, 34, 44, 34, "b"); line(12, 35, 44, 35, "e"); line(13, 47, 43, 47, "b"); line(14, 46, 42, 46, "d");
      line(16, 36, 16, 42, "w"); line(17, 31, 19, 30, "w"); px(17, 36, "w");
      for (let x = 18; x < 40; x += 5) px(x, 50, "e");
      ell(28, 41, 4, 4, "abde"); px(28, 41, "a");
    });
    // 取っ手
    for (const s of [-1, 1]) {
      layer(() => {
        path([[28 + s * 16, 31], [28 + s * 22, 30], [28 + s * 22, 38], [28 + s * 17, 41]], 1.5, "bcde");
        ell(28 + s * 22, 33, 2.2, 3.5, "jk");
      });
    }
    // 上の首と急須
    layer(() => { rect(20, 21, 17, 6, metal(20, 37)); rect(18, 26, 21, 2, "d"); });
    layer(() => {
      ell(28, 16, 10, 7, "pqqsrrw");
      path([[36, 16], [42, 13], [44, 9]], 1.7, "qsr");
      path([[19, 13], [14, 13], [14, 19], [20, 19]], 1.2, "qsr");
      line(20, 17, 36, 17, "q"); for (let x = 22; x < 36; x += 4) { px(x, 15, "q"); px(x, 19, "p"); }
      rect(23, 9, 11, 2, "c"); ell(28, 8, 2.4, 2, "bde");
    });
    // 蛇口
    layer(() => {
      seg(42, 45, 53, 45, 2.4, 2.4, "bcde");
      seg(52, 45, 52, 49, 1.8, 1.8, "bde");
      seg(48, 45, 48, 40, 1, 1, "cd");
      rect(45, 38, 7, 3, "d"); px(46, 38, "e");
    });
    // ガラス杯
    const lvl = f < 36 ? Math.floor(f / 36 * 8) + 3 : 11 - Math.floor((f - 36) / 12 * 8);
    layer(() => {
      poly([[46, 50], [60, 50], [58, 63], [48, 63]], lin("rhhg", 46, 0, 60, 0));
      const top = 62 - lvl;
      poly([[47, top], [59, top], [58, 62], [48, 62]], lin("vvuuut", 47, 0, 59, 0));
      line(47, top, 58, top, "d");
      line(48, 52, 49, 61, "w"); rect(46, 50, 15, 1, "w");
    }, "g");
    layer(() => {
      rect(47, 57, 13, 3, lin("dcb", 47, 0, 60, 0));
      path([[59, 54], [63, 54], [63, 59], [59, 59]], 0.8, "cd");
    });
    if (f < 36) {
      for (let y = 50; y < 62 - lvl; y++) { px(52, y, (y - f) % 4 === 0 ? "e" : "v"); px(53, y, "u"); }
      glint(50 + (f % 3), 61 - lvl, "e"); glint(55 - (f % 2), 61 - lvl, "e");
    }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48, yy = 9 - t * 6;
      for (let j = 0; j < 4; j++) {
        const x = 44 + k * 3 + Math.round(1.8 * Math.sin(j * 1.1 + ph * 3 + k * 2)) + t * 5;
        if (yy + j - 1 > 1) { glint(x, yy + j - 1, "w"); if (t < 0.6) glint(x + 1, yy + j - 1, "s"); }
      }
    }
    if (f % 24 < 8) sparkle(18, 33, f % 24 < 4 ? 2 : 1, "e", "w");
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
return samovar_tea_16bit;
},
function(){
const stained_glass_window_16bit = (() => {
  const PAL = { "1": "#8c1030", "2": "#d6243c", "3": "#ff6a6a", "4": "#1a2e8c", "5": "#2c68d8", "6": "#70c0ff",
    "7": "#0e6a44", "8": "#1eaa5a", "9": "#80ec8c", m: "#b87410", n: "#f0b41e", o: "#ffee78", w: "#ffffff",
    a: "#4c4a5e", b: "#7c7a90", c: "#aaa8bc", d: "#d6d4e2", L: "#161020" };
  const RAMP = { r: "123", b: "456", g: "789", y: "mno" };
  function scene(f, ph) {
    const cx = 33.5, cy = 33.5;
    const light = f / 48 * TAU - Math.PI * 0.75;
    shape(3, 3, 64, 64, (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      if (r > 30.5) return null;
      const a = Math.atan2(dy, dx), deg = (a + TAU) % TAU;
      if (r > 26) {
        const seam = ((deg + 0.13) % (TAU / 12)) * r < 1.1;
        if (seam) return "a";
        const l = -(dx + dy) / r;
        return r > 29.2 ? (l > 0 ? "d" : "b") : r < 27.2 ? (l > 0 ? "b" : "d") : "c";
      }
      const pet = TAU / 8;
      const k = Math.floor((deg + pet / 2) % TAU / pet);
      const local = ((deg + pet / 2) % pet) - pet / 2;
      const edge = 9 + 12 * Math.sqrt(Math.max(0, Math.cos(local * Math.PI / pet)));
      let key, id;
      if (r < 6.5) { key = "y"; id = 0; }
      else if (r < 8) return "L";
      else if (r < edge) { key = k % 2 ? "b" : "r"; id = k; }
      else if (r < edge + 1.4) return "L";
      else { const j = Math.floor(((deg) % TAU) / pet); key = j % 2 ? "y" : "g"; id = j + 0.5; }
      if (r >= 8 && r < edge && Math.abs(local) * r > (pet / 2) * r - 0.8) return "L";
      if (r >= edge && Math.abs(((deg % pet) - 0) * r) < 0.9) return "L";
      if (r > 24.8) return "L";
      if (r >= 8 && r < edge && Math.abs(r - 15) < 0.6) return "L";
      let diff = Math.atan2(Math.sin(a - light), Math.cos(a - light));
      let v = Math.abs(diff) < 0.55 ? 2 : Math.abs(diff) < 1.7 ? 1 : 0;
      if (r < 6.5) v = 1 + (f % 12 < 6 ? 1 : 0);
      if (r >= 8 && r < 15 && v < 2) v = Math.min(2, v + 1);
      if (((x - y) % 11 + 11) % 11 === 0 && v > 0) v = Math.min(2, v + 1);
      return RAMP[key][v];
    });
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      line(cx + 2 * Math.cos(a), cy + 2 * Math.sin(a), cx + 6 * Math.cos(a), cy + 6 * Math.sin(a), "m");
    }
    px(31, 31, "w"); px(32, 31, "w"); px(31, 32, "w");
    const sx = Math.round(cx + 18 * Math.cos(light)), sy = Math.round(cy + 18 * Math.sin(light));
    sparkle(sx, sy, f % 8 < 4 ? 3 : 2, "o", "w");
    const sx2 = Math.round(cx + 11 * Math.cos(light + 0.4)), sy2 = Math.round(cy + 11 * Math.sin(light + 0.4));
    sparkle(sx2, sy2, 1, "o", "w");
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
return stained_glass_window_16bit;
},
function(){
const chokoku_to_16bit = (() => {
  const PAL = { a: "#1c2c58", b: "#2e4886", c: "#4468ac", d: "#6c94d0", j: "#5e3212", k: "#90541e", l: "#c28434", m: "#e8b05e",
    n: "#ffdc9a", s: "#5c647c", t: "#98a2bc", u: "#d0d8ec", w: "#ffffff", y: "#f0c030", r: "#d0364a" };
  function knife(x, y0, kind) {
    layer(() => {
      rect(x - 1, y0, 3, 8, lin("uts", x - 1, 0, x + 2, 0));
      if (kind === 0) poly([[x - 2, y0 + 1], [x + 2, y0 - 4], [x + 2, y0 + 1]], "u");
      if (kind === 1) { rect(x - 2, y0 - 3, 5, 4, "u"); px(x, y0 - 3, "s"); px(x, y0 - 2, "s"); }
      if (kind === 2) poly([[x - 2, y0 + 1], [x, y0 - 5], [x + 3, y0 + 1]], "u");
      if (kind === 3) { ell(x, y0 - 1, 2.6, 3, "tuw"); px(x, y0 - 3, "s"); }
      px(x - 1, y0 - 1, "w");
    });
    layer(() => {
      seg(x, y0 + 8, x, y0 + 22, 2.6, 2.8, "klmnmkj");
      rect(x - 2, y0 + 8, 5, 2, "y"); rect(x + 1, y0 + 8, 2, 2, "k");
      line(x - 1, y0 + 12, x - 1, y0 + 19, "n");
    });
  }
  function scene(f, ph) {
    // 布巻きケース
    layer(() => {
      poly([[5, 10], [50, 8], [52, 38], [4, 40]], lin("cbbba", 4, 8, 52, 42));
    });
    knife(12, 10, 0); knife(22, 9, 1); knife(32, 9, 2); knife(42, 9, 3);
    layer(() => {
      poly([[4, 25], [52, 23], [52, 40], [4, 41]], lin("dccbba", 4, 23, 30, 48));
      for (let x = 7; x < 50; x += 3) { px(x, 27 - Math.round(x / 24), "u"); px(x, 38, "d"); }
      for (const x of [17, 27, 37]) line(x, 27, x, 39, "a");
    });
    layer(() => { path([[52, 31], [56, 29], [59, 31], [58, 37]], 0.6, "r"); rect(57, 37, 3, 4, "r"); rect(57, 37, 3, 1, "y"); });
    // 木の板
    layer(() => {
      poly([[4, 49], [62, 47], [64, 56], [3, 58]], lin("nmm", 4, 47, 30, 62));
      poly([[3, 58], [64, 56], [64, 61], [3, 63]], lin("lkk", 3, 56, 40, 66));
      line(8, 52, 26, 52, "l"); line(34, 55, 60, 53, "l"); line(12, 55, 30, 55, "l"); line(46, 50, 58, 50, "l");
    });
    // 彫り跡
    const t = f < 36 ? f / 36 : 1 - (f - 36) / 12;
    const tip = Math.round(34 - 18 * t);
    if (tip < 33) { line(tip + 1, 53, 35, 52, "k"); line(tip + 2, 54, 34, 53, "n"); }
    // 削る刀
    const ky = 53;
    layer(() => {
      seg(tip, ky, tip + 10, ky - 4, 0.8, 1.8, "stuw");
      seg(tip + 10, ky - 4, tip + 27, ky - 11, 2.8, 3.2, "jklmnm");
      seg(tip + 10, ky - 4, tip + 12, ky - 5, 2.9, 2.9, "kyw");
    });
    // くるりと巻く削りくず
    const grow = f < 36 ? Math.min(1, f / 24 + 0.25) : 1 - (f - 36) / 12;
    if (grow > 0.15) {
      const fall = 0;
      layer(() => {
        const R = 2 + 5 * grow, ox = tip - R * 0.6, oy = ky - R + 1 + fall;
        let p = [tip, ky];
        for (let i = 1; i <= 26; i++) {
          const u = i / 26, a = 0.9 + u * TAU * 1.45, r = R * (1 - u * 0.62);
          const q = [ox + r * Math.cos(a), oy + r * Math.sin(a)];
          seg(p[0], p[1], q[0], q[1], 1.2, 1.2, "lmn");
          p = q;
        }
      }, "k");
    }
    for (const [x, y] of [[48, 59], [53, 60], [9, 60], [57, 58]]) { px(x, y, "n"); px(x + 1, y, "m"); px(x + 1, y - 1, "n"); }
    if (f % 24 < 8) sparkle(42, 4 + 1, f % 24 < 4 ? 2 : 1, "u", "w");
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
return chokoku_to_16bit;
},
function(){
const beach_flags_16bit = (() => {
  const PAL = { a: "#b8905c", b: "#dab87e", c: "#f0d8a0", d: "#fff0c8", w: "#ffffff", p: "#8a0c1c", q: "#d01c2c", r: "#f8463c",
    s: "#ff8c70", j: "#6a3a18", k: "#9c5c28", l: "#d29048", m: "#b8663c", n: "#e0925e", o: "#f8bc86", u: "#1c60c0", v: "#48a0f0", y: "#ffe05a" };
  function scene(f, ph) {
    // 白砂
    layer(() => {
      ell(34, 57, 31, 8, "abcccdd");
      for (const [x, y] of [[12, 57], [20, 61], [28, 55], [44, 62], [52, 56], [58, 59], [36, 61], [48, 53]]) { px(x, y, "a"); px(x + 1, y - 1, "w"); }
    });
    // 旗の位置と手の動き
    let lift = 0, tilt = 0, hx = 4, hy = 46, grab = false;
    if (f < 12) { const t = f / 12; hx = 6 + t * t * 24; hy = 47 + Math.sin(t * Math.PI) * -4 + t * 3; }
    else if (f < 26) { const t = Math.min(1, (f - 12) / 9); grab = true; lift = Math.round(t * 16); tilt = -t * 0.45; hx = 40 - 6 - lift * 0.9; hy = 50 - lift; }
    else if (f < 36) { const t = (f - 26) / 10; lift = Math.round(16 * (1 - t * t)); tilt = -0.45 * (1 - t); grab = f < 33; hx = 34 - lift * 0.9; hy = 50 - lift; if (!grab) { hx -= (f - 32) * 5; } }
    else { const t = (f - 36) / 12; hx = 19 - t * 13; hy = 50 - t * 4; }
    if (f >= 12 && f < 26) hx = 34 - lift * 0.9;
    const bx = 40 - lift * 0.8, by = 56 - lift;
    const len = 40 - 6;
    const tx = bx + Math.sin(tilt) * len, ty = by - Math.cos(tilt) * len;
    if (lift < 2) ell(40, 57, 5, 2, "a");
    layer(() => {
      seg(bx, by, tx, ty, 1.7, 1.7, "jklm");
      ell(tx, ty - 1, 2.6, 2.6, "kyyw");
    });
    layer(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 10; i++) {
        const u = i / 10, wav = Math.sin(u * 5 - ph * 4) * 2.4 * u;
        top.push([tx + 1 + u * 19, ty + 2 + wav + u * 2]);
        bot.unshift([tx + 1 - Math.sin(tilt) * 13 + u * 19, ty + 16 + wav - u * 3]);
      }
      poly(top.concat(bot), (x, y) => {
        const s = Math.cos((x - tx - 1) / 19 * 5 - ph * 4);
        return s > 0.5 ? "s" : s > -0.3 ? "r" : s > -0.75 ? "q" : "p";
      });
      for (let i = 2; i <= 8; i++) { const u = i / 10, wav = Math.sin(u * 5 - ph * 4) * 2.4 * u; px(tx + 1 + u * 19, ty + 9 + wav, "w"); px(tx + 1 + u * 19, ty + 10 + wav, "w"); }
    }, "p");
    // 手と腕
    if (f < 46) {
      layer(() => {
        seg(Math.max(4, hx - 17), Math.min(58, hy + 7), hx - 4, hy + 1, 4, 3, "mnnoo");
        seg(Math.max(4, hx - 17), Math.min(58, hy + 7), Math.max(5, hx - 11), Math.min(56, hy + 4), 4.6, 4.4, "uuvv");
        ell(hx, hy, 4.8, 4.2, "mnoo");
        for (let k = 0; k < 3; k++) seg(hx + 1, hy - 3 + k * 3, hx + (grab ? 5 : 8), hy - 4 + k * 3 + (grab ? 1 : 0), 1.3, 1.1, "mno");
        seg(hx - 1, hy + 3, hx + 4, hy + (grab ? 4 : 6), 1.4, 1.2, "mno");
      });
    }
    // 砂煙
    const puff = (x, y, t) => {
      if (t < 0 || t >= 1) return;
      for (let i = 0; i < 18; i++) {
        const a = -Math.PI + (i + 0.5) / 18 * Math.PI, r = 3 + t * (9 + (i * 7) % 8);
        const gx = Math.max(4, x + Math.cos(a) * r), gy = Math.min(62, y - 2 + Math.sin(a) * r * 1.5 + t * t * 10);
        const c = i % 3 === 0 ? "a" : i % 3 === 1 ? "m" : "b";
        glint(gx, gy, c);
        if (t < 0.6 && i % 2) { glint(gx + 1, gy, c); glint(gx, gy + 1, "a"); glint(gx + 1, gy + 1, "a"); }
      }
    };
    puff(14, 58, f / 14);
    puff(40, 56, (f - 12) / 12);
    puff(40, 56, (f - 35) / 11);
    if (f >= 46 || f < 1) puff(12, 59, 0.2);
    if (f >= 35 && f < 41) sparkle(48, 12, f < 38 ? 3 : 2, "y", "w");
    sparkle(8, 12, f % 24 < 12 ? 2 : 1, "y", "w");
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
return beach_flags_16bit;
}
]);
