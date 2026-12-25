window.pixelBatch("4971-16bit",[
function(){
const rice_bin_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }


  function scene(f, ph) {
    const KIRI = ["#96683c", "#c09058", "#dcb478", "#efd29a", "#fceac0"];
    // 開いた蓋
    part(() => {
      poly([[7, 14], [42, 7], [44, 29], [9, 34]], KIRI);
      poly([[10, 16], [40, 10], [41, 26], [12, 31]], KIRI[2]);
      for (const k of [0, 6, 12]) seg(13, 19 + k * 0.8, 38, 14 + k * 0.8, 0.4, 0.4, KIRI[1]);
      poly([[21, 11], [29, 9], [30, 12], [22, 14]], KIRI[1]);
    });
    // 箱の内側と米
    part(() => {
      poly([[5, 38], [13, 29], [45, 29], [45, 38]], KIRI[0]);
      poly([[9, 38], [14, 32], [42, 32], [43, 38]], "#ecd9b4");
      ell(24, 37, 16, 6, ["#c8bca8", "#e2d8c4", "#f4eee0", "#fffdf4", "#ffffff"]);
    });
    for (let k = 0; k < 40; k++) { const x = 9 + (k * 17) % 33, y = 32 + (k * 7) % 9; if (at(x, y) === "#f4eee0" || at(x, y) === "#fffdf4") { dot(x, y, "#ffffff"); dot(x + 1, y, "#c8bca8"); } }
    // 箱の前面
    part(() => {
      rect(5, 39, 41, 21, KIRI[3]);
      rect(5, 39, 41, 2, KIRI[4]);
      rect(42, 41, 4, 19, KIRI[1]);
      for (const [x, y, w] of [[10, 45, 22], [16, 49, 24], [8, 54, 18], [30, 56, 10]]) rect(x, y, w, 1, KIRI[2]);
      for (const x of [8, 40]) { rect(x, 43, 2, 2, KIRI[0]); rect(x, 55, 2, 2, KIRI[0]); }
    });
    part(() => { rect(7, 60, 7, 3, KIRI[1]); rect(37, 60, 7, 3, KIRI[1]); });
    // 升
    const s = Math.sin(ph), mx = 48 + Math.round(4 * s), my = 29 - Math.round(3 * Math.cos(ph));
    const pour = f >= 8 && f < 36;
    const tilt = pour ? Math.round(3 * Math.sin((f - 8) / 28 * Math.PI)) : 0;
    part(() => {
      poly([[mx - 9, my - 3 + tilt], [mx - 2, my - 7], [mx + 11, my - 5 - tilt], [mx + 4, my - 1]], "#96683c");
      ell(mx + 1, my - 5, 7, 3.6, ["#c8bca8", "#e2d8c4", "#f4eee0", "#fffdf4", "#ffffff"]);
    });
    part(() => {
      poly([[mx - 9, my - 3 + tilt], [mx + 4, my - 1], [mx + 4, my + 10], [mx - 9, my + 8 + tilt]], KIRI[3]);
      poly([[mx + 4, my - 1], [mx + 11, my - 5 - tilt], [mx + 11, my + 5 - tilt], [mx + 4, my + 10]], KIRI[1]);
      seg(mx - 9, my - 3 + tilt, mx + 3, my - 1, 0.5, 0.5, KIRI[4]);
      seg(mx - 7, my + 1 + tilt, mx - 5, my + 6, 0.5, 0.5, KIRI[0]);
      seg(mx + 2, my + 1, mx, my + 7, 0.5, 0.5, KIRI[0]);
    });
    // こぼれる米
    if (pour) for (let k = 0; k < 22; k++) {
      const t = ((f * 2 + k * 3) % 22) / 22;
      const x = mx - 9 - 5 * t + (k % 3) - 1, y = my - 1 + tilt + t * t * (37 - my);
      glint(x, y, "#ffffff"); glint(x + 1, y, "#e2d8c4"); glint(x, y + 1, "#f4eee0");
    }
    // こぼれた米と米粒
    part(() => ell(56, 61, 8, 3, ["#c8bca8", "#e2d8c4", "#f4eee0", "#fffdf4", "#ffffff"]));
    for (let k = 0; k < 6; k++) { dot(51 + k * 2, 60 + (k % 3), "#c8bca8"); }
    if (f % 24 < 6) sparkle(18, 35, f % 24 < 2 || f % 24 > 3 ? 1 : 2, "#fff6a8", "#ffffff");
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
return rice_bin_16bit;
},
function(){
const durability_break_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const ORG = ["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffc56a"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];

  function scene(f, ph) {
    const on = f % 12 < 6 && f >= 16;
    const grow = clamp(f / 24, 0, 1);
    const shake = f >= 16 && f < 24 ? (f % 2 ? 1 : -1) : 0;
    const ox = 34 + shake;
    // 枠
    part(() => {
      rect(ox - 28, 9, 57, 50, GRY[2]);
      rect(ox - 28, 9, 57, 2, GRY[4]); rect(ox - 28, 9, 2, 50, GRY[3]);
      rect(ox - 28, 57, 57, 2, GRY[0]); rect(ox + 27, 11, 2, 48, GRY[1]);
    });
    part(() => rect(ox - 23, 14, 47, 40, (x, y) => on ? (y < 34 ? "#8a3a1c" : "#6a2414") : (y < 34 ? "#2c3452" : "#222842")));
    for (const [x, y] of [[-26, 11], [25, 11], [-26, 55], [25, 55]]) { rect(ox + x, y, 2, 2, GRY[4]); dot(ox + x + 1, y + 1, GRY[0]); }
    // 剣
    part(() => {
      seg(ox - 16, 47, ox - 9, 40, 1.8, 1.8, WOOD);
      ell(ox - 17, 48, 2.6, 2.6, GLD);
    });
    part(() => {
      poly([[ox - 11, 39], [ox + 14, 14], [ox + 21, 16], [ox + 19, 21], [ox - 6, 45]], WHT[2]);
      poly([[ox - 8, 42], [ox + 19, 16], [ox + 19, 21], [ox - 6, 45]], WHT[0]);
      seg(ox - 8, 41, ox + 17, 17, 0.5, 0.5, "#ffffff");
    });
    part(() => seg(ox - 14, 35, ox - 3, 47, 2, 2, GLD));
    // 盾
    part(() => {
      poly([[ox - 5, 28], [ox + 20, 28], [ox + 20, 39], [ox + 15, 47], [ox + 7.5, 53], [ox, 47], [ox - 5, 39]], GLD);
      poly([[ox - 2, 31], [ox + 17, 31], [ox + 17, 39], [ox + 13, 45], [ox + 7.5, 49], [ox + 2, 45], [ox - 2, 39]], BLU);
      rect(ox + 6, 33, 4, 13, WHT[3]); rect(ox + 1, 37, 14, 4, WHT[3]);
    });
    // ひび
    function crack(pts, amt, w) {
      let total = (pts.length - 1) * amt;
      for (let k = 0; k < pts.length - 1 && total > 0; k++, total--) {
        const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], u = Math.min(1, total);
        const ex = x0 + (x1 - x0) * u, ey = y0 + (y1 - y0) * u;
        seg(ox + x0, y0, ox + ex, ey, w, w, K);
        seg(ox + x0 + 1.4, y0, ox + ex + 1.4, ey, 0.4, 0.4, on ? "#ffc56a" : "#e8faff");
      }
    }
    crack([[2, 10], [-2, 19], [4, 25], [-1, 34], [5, 40], [1, 49], [4, 58]], 0.35 + grow * 0.65, 1.1);
    crack([[-1, 34], [-10, 29], [-14, 32], [-23, 27]], clamp(grow * 1.6 - 0.4, 0, 1), 0.7);
    crack([[4, 25], [12, 22], [15, 26], [25, 23]], clamp(grow * 1.6 - 0.6, 0, 1), 0.7);
    // 警告の橙
    if (on) {
      for (let x = ox - 28; x <= ox + 28; x++) { dot(x, 9, ORG[3]); dot(x, 10, ORG[4]); dot(x, 57, ORG[1]); dot(x, 58, ORG[2]); }
      for (let y = 9; y <= 58; y++) { dot(ox - 28, y, ORG[3]); dot(ox - 27, y, ORG[4]); dot(ox + 27, y, ORG[1]); dot(ox + 28, y, ORG[2]); }
    }
    // 警告印
    part(() => poly([[ox - 16, 11], [ox - 8, 25], [ox - 24, 25]], on ? YEL[3] : ORG[2]));
    rect(ox - 17, 16, 2, 5, K); rect(ox - 17, 22, 2, 2, K);
    // 落ちる欠片
    if (f >= 18) {
      const t = f - 18;
      for (const [x, y, vx, d, c] of [[-20, 50, -0.2, 0, GRY[3]], [-6, 55, -0.1, 5, GRY[2]], [14, 55, 0.2, 2, GRY[3]], [24, 45, 0.25, 8, GRY[1]]]) {
        const u = t - d;
        if (u < 0) continue;
        const py = y + 0.08 * u * u, px = ox + x + vx * u;
        if (py > 61) continue;
        part(() => poly([[px - 2.5, py - 1], [px + 1, py - 3], [px + 3, py + 1], [px - 1, py + 3]], c));
      }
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
return durability_break_16bit;
},
function(){
const feather_star_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const RED = ["#6e0f1e","#a3162a","#d02432","#ec3d3c","#ff7a64"];
  const ORG = ["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffc56a"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];

  function scene(f, ph) {
    const cx = 34, cy = 38;
    // 岩
    part(() => ell(34, 58, 15, 6, DRK));
    part(() => { ell(27, 58, 6, 4, GRY); ell(42, 59, 5, 3.5, GRY); });
    // 巻き足
    for (const s of [-1, 1]) for (const k of [0, 1]) part(() => bez(cx, cy + 5, cx + s * (10 + k * 6), cy + 8 + k * 3, cx + s * (5 + k * 7), 56 - k, 1.6, 0.7, ORG[1]));
    // 羽状の腕
    function arm(a, len, i, ramp, barb) {
      const wave = Math.sin(ph * 2 + (i % 2 ? Math.PI : 0) + i * 0.25) * 0.28;
      const mx = cx + Math.cos(a - wave) * len * 0.6, my = cy + Math.sin(a - wave) * len * 0.6;
      const tx = cx + Math.cos(a + wave) * len, ty = cy + Math.sin(a + wave) * len;
      part(() => {
        for (let k = 2; k <= 9; k++) {
          const t = k / 10, u = 1 - t;
          const x = u * u * cx + 2 * u * t * mx + t * t * tx, y = u * u * cy + 2 * u * t * my + t * t * ty;
          const dx = u * (mx - cx) + t * (tx - mx), dy = u * (my - cy) + t * (ty - my), d = Math.hypot(dx, dy) || 1;
          const nx = -dy / d, ny = dx / d, fx = dx / d, fy = dy / d, L = 6.2 * (1 - t * 0.55);
          for (const s of [-1, 1]) seg(x, y, x + (nx * s + fx * 0.7) * L, y + (ny * s + fy * 0.7) * L, 0.9, 0.45, barb);
        }
        bez(cx, cy, mx, my, tx, ty, 1.8, 0.8, ramp);
      });
    }
    const A = [-3.34, -2.8, -2.25, -1.8, -1.34, -0.89, -0.34, 0.2];
    [1, 3, 4, 6].forEach(i => arm(A[i], i === 3 || i === 4 ? 27 : 26, i, RED, RED[3]));
    [0, 2, 5, 7].forEach(i => arm(A[i], i === 0 || i === 7 ? 25 : 28, i, YEL, YEL[2]));
    // 中心
    part(() => ell(cx, cy + 2, 7, 6, ORG));
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6; dot(cx + 3.6 * Math.cos(a), cy + 2 + 3 * Math.sin(a), YEL[4]); }
    dot(cx, cy + 2, RED[0]); dot(cx + 1, cy + 2, RED[0]);
    // 泡
    for (const [x, p] of [[8, 0], [60, 20], [53, 36]]) {
      const y = 58 - ((f + p) % 48) * 1.1;
      const bx = x + Math.round(Math.sin(ph * 3 + p));
      for (const [dx, dy] of [[0, -2], [1, -1], [2, 0], [1, 1], [0, 2], [-1, 1], [-2, 0], [-1, -1]]) glint(bx + dx, y + dy, "#6fa9cc");
      glint(bx - 1, y, "#e8faff");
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
return feather_star_16bit;
},
function(){
const jormungandr_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const RED = ["#6e0f1e","#a3162a","#d02432","#ec3d3c","#ff7a64"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const TEA = ["#0d3140","#135760","#1d7f78","#32a890","#7fdcb4"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];

  function scene(f, ph) {
    const SEA = ["#0e2430", "#123f46", "#18605c", "#258670", "#54b48c"];
    const WAVE = ["#1c2766", "#27479c", "#3670cc", "#4f9eea", "#9ad4ff"];
    const sway = Math.round(2 * Math.sin(ph));
    // 奥の波
    function swell(y, amp, shift, ramp, foam) {
      part(() => {
        const p = [];
        for (let x = 6; x <= 62; x += 2) p.push([x, y + amp * Math.sin(x * 0.28 + shift)]);
        p.push([62, 57], [58, 61], [10, 61], [6, 57]);
        poly(p, ramp);
        for (let x = 7; x <= 61; x++) {
          const yy = y + amp * Math.sin(x * 0.28 + shift);
          dot(x, yy + 1, foam);
          if (Math.sin(x * 0.28 + shift) < -0.6) { dot(x, yy + 2, foam); dot(x, yy, "#ffffff"); }
        }
      });
    }
    swell(46, 3, -ph * 2, WAVE[1], WAVE[3]);
    // 尾と胴の輪
    const scales = [];
    function body(x0, y0, x1, y1, x2, y2, r0, r1) {
      part(() => {
        bez(x0, y0, x1, y1, x2, y2, r0, r1, SEA);
      });
      for (let k = 1; k < 8; k++) {
        const t = k / 8, u = 1 - t;
        scales.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2, r0 + (r1 - r0) * t]);
      }
    }
    body(55, 52, 63, 30, 55 - sway, 24, 4, 1);
    body(38, 56, 50, 21, 60, 54, 6, 4.5);
    body(14, 55, 24, 34, 40, 55, 7.5, 6.5);
    body(15, 55, 5, 44, 14 + sway, 32, 7.5, 7);
    body(14 + sway, 32, 26 + sway, 24, 27 + sway, 16, 7, 6);
    // 鱗
    scales.forEach(([x, y, r], i) => {
      const lit = (i - Math.floor(f * 35 / 48) + 70) % 12 < 2;
      if (r < 2.5) return;
      const c = lit ? "#d4fff0" : SEA[4];
      dot(x - 1, y - r * 0.35, c); dot(x, y - r * 0.35 + 1, c); dot(x + 1, y - r * 0.35, c);
      if (lit) { dot(x, y - r * 0.35, "#ffffff"); dot(x - 2, y - r * 0.35 - 1, "#7fdcb4"); }
      dot(x + 1, y + r * 0.4, SEA[1]); dot(x + 2, y + r * 0.4 - 1, SEA[1]);
    });
    // 腹
    bez(19 + sway, 34, 30 + sway, 28, 31 + sway, 20, 1.6, 1.4, "#d8d488", SEA);
    for (let k = 0; k < 5; k++) rect(20 + sway + k * 2.6, 34 - k * 3, 4, 1, "#9c9c50", ["#d8d488"]);
    // 頭
    const hx = 30 + sway * 1.5, hy = 15 + Math.round(Math.sin(ph * 2));
    const open = f >= 12 && f < 36 ? 3 : 1;
    // ひれ
    part(() => { poly([[hx - 4, hy - 4], [hx - 19, hy - 9], [hx - 12, hy - 2], [hx - 20, hy + 3], [hx - 5, hy + 5]], TEA[3]); seg(hx - 16, hy - 7, hx - 6, hy, 0.5, 0.5, TEA[4]); });
    part(() => { poly([[hx, hy + 4], [hx + 17, hy + 5 + open], [hx + 15, hy + 8 + open], [hx + 1, hy + 10]], SEA); });
    if (open > 1) { rect(hx + 4, hy + 4, 11, open, RED[1]); }
    part(() => {
      poly([[hx - 8, hy - 2], [hx - 3, hy - 8], [hx + 7, hy - 7], [hx + 19, hy - 1], [hx + 19, hy + 3], [hx + 7, hy + 5], [hx - 4, hy + 6]], SEA);
      seg(hx - 2, hy - 6, hx + 6, hy - 6, 0.6, 0.6, SEA[4]);
    });
    part(() => { seg(hx - 1, hy - 7, hx - 8, hy - 11, 2, 0.5, CRM); });
    part(() => ell(hx + 4, hy - 2, 3.2, 2.6, YEL));
    rect(hx + 4, hy - 3, 1, 3, K);
    seg(hx + 1, hy - 5.5, hx + 8, hy - 3.5, 0.7, 0.7, K);
    dot(hx + 16, hy - 1, K); dot(hx + 17, hy - 1, K);
    for (const x of [8, 14]) { dot(hx + x, hy + 4 + (x > 10 ? 0 : 0), "#ffffff"); dot(hx + x, hy + 5, "#ffffff"); }
    if (open > 1) {
      const t = f % 8 < 4 ? 1 : 0;
      seg(hx + 15, hy + 5, hx + 22, hy + 6 + t, 0.6, 0.6, RED[3]);
      dot(hx + 23, hy + 5 + t, RED[3]); dot(hx + 23, hy + 8 + t, RED[3]);
    }
    // 手前の波
    swell(54, 2.6, ph * 2, WAVE[2], WAVE[4]);
    // 砕けるしぶき
    for (const [x, p] of [[16, 0], [33, 16], [52, 32]]) {
      const t = (f + p) % 24;
      if (t < 14) for (let k = -3; k <= 3; k++) {
        const px = x + k * (0.8 + t * 0.2), py = 53 - t * (1.6 - Math.abs(k) * 0.2) + t * t * 0.09;
        if (py < 62) { glint(px, py, "#ffffff"); if (t < 8) glint(px, py + 1, "#9ad4ff"); }
      }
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
return jormungandr_16bit;
},
function(){
const baby_rompers_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const ORG = ["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffc56a"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];

  function scene(f, ph) {
    const CLOTH = ["#c49a3c", "#e4be58", "#f8dc7c", "#fef0a8", "#fffcd8"];
    const k1 = Math.sin(ph * 4), k2 = -k1;
    // 脚
    function leg(s, k) {
      const x = 34 + s * 11, ex = x + s * (6 + 3 * k), ey = 54 - 4 * Math.max(0, k);
      part(() => {
        seg(x - s * 1, 43, ex, ey, 8, 6, CLOTH);
      });
      part(() => seg(ex - s * 0.5, ey + 1, ex + s * 1.5, ey + 4, 5.8, 5.4, WHT));
      part(() => { ell(ex + s * 2, ey + 6, 5, 3.6, PNK); });
      dot(ex + s * 2 - 1, ey + 5, "#ffffff");
    }
    leg(-1, k1); leg(1, k2);
    // 袖
    for (const s of [-1, 1]) {
      part(() => seg(34 + s * 11, 22, 34 + s * 23, 31 + Math.round(k1 * s), 6.5, 5, CLOTH));
      part(() => seg(34 + s * 21, 30 + Math.round(k1 * s), 34 + s * 24, 33 + Math.round(k1 * s), 5.2, 5, WHT));
    }
    // 胴
    part(() => {
      poly([[22, 14], [46, 14], [50, 25], [48, 40], [51, 46], [42, 51], [34, 47], [26, 51], [17, 46], [20, 40], [18, 25]], CLOTH);
      seg(22, 39, 46, 39, 0.5, 0.5, CLOTH[1]);
      seg(21, 27, 23, 37, 0.8, 0.8, CLOTH[4]);
      seg(29, 48, 34, 44, 0.5, 0.5, CLOTH[1]);
      seg(34, 44, 39, 48, 0.5, 0.5, CLOTH[1]);
    });
    for (const x of [29, 34, 39]) { ell(x, 45, 1.2, 1.2, "#ffffff"); }
    // 丸襟
    ell(34, 13, 7, 4, DRK[2]);
    part(() => { ell(28, 17, 7, 5, WHT); });
    part(() => { ell(40, 17, 7, 5, WHT); });
    for (let k = 0; k < 4; k++) { dot(23 + k * 3, 19 + (k === 1 || k === 2 ? 2 : 0), PNK[2]); dot(36 + k * 3, 19 + (k === 1 || k === 2 ? 2 : 0), PNK[2]); }
    // 星の胸飾り
    const p = [], sc = 7.6 + 0.6 * Math.sin(ph * 4);
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 - Math.PI / 2, r = k % 2 ? sc * 0.5 : sc;
      p.push([34 + r * Math.cos(a), 31 + r * Math.sin(a)]);
    }
    part(() => poly(p, ORG));
    ell(34, 31, 2.2, 2.2, YEL[3]);
    dot(33, 30, "#ffffff");
    if (f % 24 < 12) sparkle(40, 26, [1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 1][f % 24], "#f8c530", "#ffffff");
    if (f % 24 >= 12) { sparkle(9, 13, f % 24 < 16 || f % 24 > 20 ? 1 : 2, "#f8c530", "#fff6a8"); sparkle(59, 11, f % 24 < 18 ? 2 : 1, "#f8c530", "#fff6a8"); }
    // ぱたぱた線
    if (Math.abs(k1) > 0.7) {
      const s = k1 > 0 ? -1 : 1, x = 34 + s * 27;
      for (let k = 0; k < 4; k++) { glint(x + s * (k > 1 ? 1 : 0), 52 + k, "#80859a"); glint(x + s * 3, 55 + k, "#80859a"); }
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
return baby_rompers_16bit;
},
function(){
const meat_pie_16bit = (() => {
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
  const dough = ["#7a3b16", "#a9581c", "#d0822a", "#eaa93f", "#f8cd68", "#ffe9a0"];
  P([[7, 41], [65, 41], [59, 59], [52, 63], [20, 63], [13, 59]], cyl(7, 58, dough.slice(0, 5)));
  for (let x = 14; x < 60; x += 6) L(x, 49, x + (x - 36) * -0.08, 61, "#9a4d1a");
  G(() => E(36, 40, 30, 8, dough.slice(1, 5)));
  G(() => E(36, 34, 25, 14, dough.slice(1)));
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2;
    G(() => E(36 + Math.cos(a) * 27, 40 + Math.sin(a) * 7, 3.2, 2.4, dough.slice(2)), "#8a4415");
  }
  G(() => T([[18, 31], [24, 26], [30, 31], [37, 25], [43, 30], [50, 26], [54, 31]], 1.7, 1.7, ["#8e0f17", "#c61f22", "#ee4130", "#ff8a62"]), "#7a2a10");
  P([[30, 36], [35, 38], [39, 35], [44, 39], [48, 37], [46, 41], [42, 42], [38, 39], [34, 41]], "#4a1a12");
  L(33, 39, 36, 40, "#b8471c"); L(42, 40, 45, 39, "#b8471c");
  const n = (f % 24);
  const len = 3 + Math.min(14, n * 0.8);
  T([[41, 41], [42, 41 + len]], 1.2, 1.6, ["#8a3410", "#d8681a", "#ffa42c", "#ffd66a"]);
  D(41, 41 + len - 1, "#fff0b0");
  T([[33, 40], [33, 44 + Math.round(2 * Math.sin(ph * 2))]], 1, 1.2, ["#a84a12", "#e8801e", "#ffc04a"]);
  E(25, 28, 3, 1.5, "#fff3bc");
  D(30, 23, "#fff3bc"); D(19, 34, "#fff3bc"); D(47, 33, "#a9581c"); D(25, 36, "#a9581c");
  steam(24, 18, f, 13, 3);
  steam(38, 17, f + 11, 13, 3);
  steam(50, 19, f + 5, 12, 3);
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
return meat_pie_16bit;
},
function(){
const piano_bench_16bit = (() => {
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
  function spark(x, y, r, c, c2) {
    X(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const q = k === r ? (c || "#ffcf3f") : (c2 || "#fff6c8");
      X(x - k, y, q); X(x + k, y, q); X(x, y - k, q); X(x, y + k, q);
    }
  }

  function scene(f, ph) {
  const lac = ["#0e0b16", "#1d1a2b", "#332f47", "#55506e", "#8a86a8"];
  const chrome = ["#5a5f7a", "#8c93ad", "#c3cbe0", "#f4f8ff"];
  const h = Math.round(4 * Math.sin(ph));
  for (const x of [18, 50]) {
    R(x, 33 + h, 5, 20 - h, cyl(x, 5, chrome));
    for (let y = 36 + h; y < 46; y += 3) R(x, y, 5, 1, "#5a5f7a");
  }
  P([[14, 48], [20, 48], [18, 65], [12, 65]], cyl(12, 8, lac));
  P([[52, 48], [58, 48], [60, 65], [54, 65]], cyl(52, 8, lac));
  R(19, 58, 34, 3, lac[2]); R(19, 58, 34, 1, lac[3]);
  G(() => {
    R(11, 46, 50, 7, lac[1]);
    R(11, 46, 50, 1, lac[4]);
    R(13, 49, 46, 1, lac[2]);
  });
  for (const cx of [8, 64]) {
    G(() => E(cx, 50, 5, 5, ["#7a4a10", "#b87a18", "#eab02e", "#ffdf68", "#fff5b8"]));
    const a = h * 0.55 + (cx > 36 ? 0.5 : 0);
    for (let k = 0; k < 3; k++) {
      const q = a + k * Math.PI * 2 / 3;
      L(cx, 50, cx + Math.cos(q) * 3.6, 50 + Math.sin(q) * 3.6, "#6a3e0c");
    }
    D(cx, 50, "#fff5b8");
  }
  G(() => {
    P([[14, 19 + h], [58, 19 + h], [65, 29 + h], [7, 29 + h]], (x, y) => y < 21 + h ? "#3c3654" : "#282339");
    R(7, 29 + h, 59, 8, (x, y) => y < 30 + h ? lac[4] : y > 35 + h ? lac[0] : lac[2]);
  });
  for (let k = 0; k < 4; k++) {
    L(18 + k * 10, 21 + h, 12 + k * 12, 28 + h, "#17131f");
    L(24 + k * 10, 21 + h, 24 + k * 12, 28 + h, "#17131f");
  }
  for (const [x, y] of [[22, 23], [36, 23], [50, 23], [17, 27], [29, 27], [43, 27], [55, 27]]) {
    D(x, y + h, "#e9e4ff"); D(x + 1, y + 1 + h, "#0e0b16");
  }
  for (let x = 10; x <= 62; x += 4) {
    D(x, 32 + h, "#ffe46a"); D(x + 1, 32 + h, "#c98a1c"); D(x, 33 + h, "#c98a1c");
  }
  L(16, 20 + h, 27, 20 + h, "#c9c4e6"); L(10, 34 + h, 10, 35 + h, "#c9c4e6");
  const s = (f % 48);
  if (s < 20) { L(14 + s * 2, 30 + h, 12 + s * 2, 31 + h, "#f4f1ff"); }
  if (f % 24 < 6) spark(55, 17 + h, 2, "#b9b0ff");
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
return piano_bench_16bit;
},
function(){
const tire_hopping_16bit = (() => {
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
  const soil = ["#5a3320", "#7d4b2a", "#a66b39", "#c98f52"];
  const sets = [
    [15, ["#6e0f1a", "#a81c28", "#dc3438", "#ff6a5a", "#ffb0a0"]],
    [36, ["#8a5608", "#c58a10", "#f2bb1e", "#ffe04c", "#fff6b0"]],
    [57, ["#0f2f6e", "#1c4ca8", "#2f74dc", "#5aa6ff", "#b6dcff"]]
  ];
  const hop = i => {
    const t = (f - i * 16 + 48) % 48;
    if (t < 10) return -Math.round(7 * Math.sin(t / 10 * Math.PI));
    if (t < 13) return 2;
    return 0;
  };
  sets.forEach(([cx, col], i) => {
    const cy = 47 + hop(i);
    G(() => {
      fill(cx - 12, cy - 16, cx + 12, 54, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r > 11.4 || r < 4.4) return null;
        const light = (-dx * 0.55 - dy * 0.83) / r;
        if (r > 9) {
          const a = Math.atan2(dy, dx);
          if (Math.floor((a + 3.2) * 4.2) % 2 === 0) return col[0];
          return light > 0.35 ? col[2] : col[1];
        }
        if (r > 8) return col[0];
        if (r < 5.6) return light > 0 ? col[0] : col[3];
        return pick(col.slice(1), 0.45 + light * 0.45 + (r > 6.6 ? 0.12 : -0.08));
      });
      L(cx - 6, cy - 3, cx - 3, cy - 6, col[4]);
      D(cx - 7, cy - 1, col[4]);
    });
  });
  G(() => {
    P([[3, 54], [6, 50], [12, 52], [20, 49], [27, 53], [33, 50], [40, 52], [48, 49], [56, 53], [63, 50], [68, 54], [67, 62], [4, 62]], (x, y) => y < 53 ? soil[3] : y < 57 ? soil[2] : y < 60 ? soil[1] : soil[0]);
  });
  for (const [x, y] of [[10, 56], [19, 59], [28, 55], [37, 58], [46, 56], [53, 60], [61, 55], [31, 60], [15, 54]]) {
    D(x, y, soil[3]); D(x + 1, y + 1, soil[0]);
  }
  for (const [x, y] of [[5, 49], [26, 50], [47, 49], [66, 50]]) {
    L(x, y, x, y - 3, "#4f9a3a"); L(x + 1, y, x + 2, y - 2, "#7ac84e");
  }
  sets.forEach(([cx], i) => {
    const t = (f - i * 16 + 48) % 48;
    if (t >= 10 && t < 17) {
      const d = t - 10;
      for (const s of [-1, 1]) puff(cx + s * (8 + d * 0.8), 50 - d * 0.7, Math.max(0.6, 2.4 - d * 0.3), "#c9a170", "#f0d5a8");
    }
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
return tire_hopping_16bit;
},
function(){
const powerline_sunset_16bit = (() => {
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

  function scene(f, ph) {
  const sky = ["#43275f", "#62316f", "#8c3b74", "#b9486c", "#e35f55", "#f7843f", "#ffac3a", "#ffd25a"];
  R(5, 7, 62, 58, (x, y) => {
    const v = (y - 7) / 44 * 7.4;
    let k = Math.floor(v);
    if (v - k > 0.66 && (x + y) % 2 === 0) k++;
    return sky[Math.min(7, k)];
  });
  E(45, 47, 9, 9, (x, y) => y > 45 ? "#ffd86a" : y > 41 ? "#ffe98c" : "#fff6bc");
  const drift = Math.round(2 * Math.sin(ph));
  for (const [x, y, w, c, hi] of [[34, 15, 20, "#7a356f", "#c4566e"], [46, 24, 16, "#a8436a", "#ee7a58"], [7, 33, 14, "#c95560", "#ffa04a"]]) {
    R(x + drift, y, w, 2, c); R(x + 4 + drift, y - 1, w - 9, 1, c); R(x + 2 + drift, y + 2, w - 6, 1, hi);
  }
  const ink = "#24123a";
  for (const s of [-1, 1]) L(19 + s * 3, 14, 19 + s * 10, 58, ink);
  L(19, 9, 16, 14, ink); L(19, 9, 22, 14, ink);
  for (let y = 16; y < 54; y += 8) {
    const a = 3 + (y - 14) * 0.16, b = 3 + (y + 8 - 14) * 0.16;
    L(19 - a, y, 19 + b, y + 8, ink); L(19 + a, y, 19 - b, y + 8, ink); L(19 - a, y, 19 + a, y, ink);
  }
  R(9, 17, 21, 1, ink); R(7, 25, 25, 1, ink);
  for (const x of [9, 29]) R(x, 18, 1, 2, ink);
  for (const x of [7, 31]) R(x, 26, 1, 2, ink);
  const sag = (x0, y0, x1, y1, d) => {
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0);
      D(x, y0 + (y1 - y0) * u + 4 * d * u * (1 - u), ink);
    }
  };
  sag(29, 19, 66, 25, 6); sag(31, 27, 66, 36, 6); sag(5, 22, 9, 19, 1); sag(5, 31, 7, 27, 1);
  R(58, 20, 2, 36, ink); R(54, 24, 10, 1, ink);
  const houses = [[5, 56, 11], [16, 53, 12], [28, 57, 10], [38, 54, 13], [51, 56, 9], [60, 52, 7]];
  houses.forEach(([x, y, w], i) => {
    P([[x, y], [x + w / 2, y - 5], [x + w, y]], i % 2 ? "#3a1c48" : "#2c1540");
    R(x, y, w, 65 - y, i % 2 ? "#2a1440" : "#1f0f33");
    const on = (f + i * 7) % 48 < 36;
    R(x + 2, y + 2, 2, 3, on ? "#ffd866" : "#6a4a6a");
    if (w > 10) R(x + w - 4, y + 3, 2, 2, "#ff9f48");
  });
  const bird = (x, y, fly, flap) => {
    R(x - 1, y - 3, 4, 3, ink); R(x + 2, y - 5, 2, 2, ink); D(x + 4, y - 4, "#ffb03a"); D(x - 2, y - 2, ink); D(x - 3, y - 1, ink);
    if (fly) {
      const d = flap ? -3 : 1;
      L(x, y - 2, x - 3, y - 2 + d, ink); L(x + 1, y - 2, x - 1, y - 2 + d, ink);
    } else { D(x, y, ink); D(x + 2, y, ink); }
  };
  bird(38, 24, false);
  if (f < 18 || f >= 42) bird(48, 26 + (f % 12 < 2 ? -1 : 0), false);
  else {
    const u = (f - 18) / 24;
    bird(Math.round(48 - 6 * Math.sin(u * Math.PI * 2)), Math.round(26 - 14 * Math.sin(u * Math.PI)), true, f % 4 < 2);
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
return powerline_sunset_16bit;
},
function(){
const badland_pillars_16bit = (() => {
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

  function scene(f, ph) {
  const clay = ["#8a4a22", "#b56a2c", "#d98f3a", "#f0b552", "#fbd47e"];
  const rock = ["#4a3040", "#6e4a50", "#96695c", "#bd9074", "#dcb896"];
  G(() => E(36, 61, 31, 6, ["#9a5c28", "#bd7c34", "#d99a48", "#ecb862"]));
  const list = [[20, 24, 3.4, 55], [50, 17, 3.8, 57], [35, 9, 4.2, 59], [11, 40, 3, 61], [61, 37, 3, 61], [43, 43, 2.8, 63], [26, 46, 2.6, 64]];
  const sh = Math.round(6 * Math.sin(ph));
  for (const [x, , w, b] of list) P([[x - w, b], [x + w, b - 1], [Math.min(66, x + w + sh / 2 + 2), b + 2], [x + sh / 2, b + 3]], "#8d5326");
  for (const [x, top, w, b] of list) {
    G(() => {
      for (let y = top + 3; y <= b; y++) {
        const u = (y - top) / (b - top);
        const half = w * (0.6 + 0.65 * u * u) + (Math.sin(y * 0.9 + x) > 0.4 ? 0.9 : 0);
        for (let px = Math.round(x - half); px <= Math.round(x + half); px++) {
          const s = (px - x) / half;
          let v = 0.72 - s * (0.42 + 0.1 * Math.sin(ph)) - Math.max(0, s - 0.3 - sh * 0.06) * 0.7;
          if ((y + (s > 0 ? 1 : 0) + x) % 7 === 0) v -= 0.28;
          D(px, y, pick(clay, v));
        }
      }
      L(x - 1, top + 9, x - 1, top + 13, clay[1]);
    });
    G(() => {
      E(x + 0.5, top + 1, w + 2.6, w * 0.8 + 0.6, rock);
      R(x - w, top + 3, w * 2 + 1, 1, rock[0]);
    });
  }
  for (const [x, y] of [[16, 61], [55, 62], [33, 63]]) G(() => E(x, y, 2.5, 1.8, rock.slice(1)));
  for (let i = 0; i < 9; i++) {
    const x = (i * 23 + f * 62 / 48 * (i % 2 ? 2 : 1)) % 58 + 6;
    const y = 16 + (i * 13) % 45 + Math.round(Math.sin(ph + i));
    X(x, y, "#fff0c0"); X(x + 1, y, "#f4cf86"); X(x + 2, y, "#e0ad62");
    if (i % 3 === 0) X(x - 3, y + 1, "#f4cf86");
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
return badland_pillars_16bit;
}
]);
