window.pixelBatch("4951-16bit",[
function(){
const wooden_phone_toy_16bit = (() => {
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
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const TEA = ["#0d3140","#135760","#1d7f78","#32a890","#7fdcb4"];
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const PUR = ["#3a1650","#5e2474","#86389a","#b25cbc","#e098e0"];
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];

  function scene(f, ph) {
    const bob = Math.round(Math.max(0, Math.sin(ph * 2)));
    const hop = Math.round(4 * Math.max(0, Math.sin(ph * 2 - 0.6)));
    // 引きひも
    bez(52, 44, 60, 40 + 3 * Math.sin(ph * 2), 59, 54, 0.6, 0.6, "#e8b466");
    part(() => ell(59, 57, 3.4, 3.4, YEL));
    // 本体
    part(() => {
      poly([[17, 28 - bob], [47, 28 - bob], [55, 51 - bob], [9, 51 - bob]], WOOD);
      rect(10, 48 - bob, 45, 4, BRN[3]);
      rect(19, 29 - bob, 24, 1, WOOD[4]);
      for (const y of [33, 46]) rect(16, y - bob, 7, 1, WOOD[1], WOOD);
      rect(43, 39 - bob, 6, 1, WOOD[1], WOOD);
    });
    // 回し盤
    part(() => {
      ell(32, 39 - bob, 12, 10.5, RED);
      ell(32, 39 - bob, 9.5, 8.3, WHT);
      const spin = Math.sin(ph) * 0.9;
      const holes = [BLU[2], YEL[2], GRN[2], ORG[2], PUR[2], RED[2], TEA[3], PNK[2]];
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + spin;
        ell(32 + 6.4 * Math.cos(a), 39 - bob + 5.6 * Math.sin(a), 1.7, 1.6, holes[k]);
      }
      ell(32, 39 - bob, 2.6, 2.4, GLD);
    });
    // 目玉
    for (const [ex, off] of [[23, 0], [41, 2.2]]) {
      part(() => {
        ell(ex, 27 - bob, 5.6, 5.6, WHT);
        ell(ex + 2.2 * Math.cos(ph * 2 + off), 27 - bob + 2.2 * Math.sin(ph * 2 + off), 2.4, 2.4, K);
      });
      dot(ex + 2.2 * Math.cos(ph * 2 + off) - 1, 26 - bob + 2.2 * Math.sin(ph * 2 + off), "#ffffff");
    }
    // 受話器
    const ry = 15 - hop - bob;
    bez(30, ry + 9, 26, ry + 13, 33, 27 - bob, 0.6, 0.6, DRK[2]);
    part(() => {
      bez(16, ry + 4, 32, ry - 6, 48, ry + 4, 3, 3, BLU);
      ell(15, ry + 5, 5.5, 4.2, BLU);
      ell(49, ry + 5, 5.5, 4.2, BLU);
    });
    rect(19, 22 - bob, 3, 1, DRK[3]);
    // 車輪
    for (const wx of [17, 48]) part(() => {
      ell(wx, 53, 8, 8, RED);
      ell(wx, 53, 4.6, 4.6, YEL);
      for (let k = 0; k < 4; k++) {
        const a = k * TAU / 4 + ph * 2;
        seg(wx, 53, wx + 3.6 * Math.cos(a), 53 + 3.6 * Math.sin(a), 0.6, 0.6, BRN[2]);
      }
      ell(wx, 53, 1.5, 1.5, WHT);
    });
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
return wooden_phone_toy_16bit;
},
function(){
const parade_open_car_16bit = (() => {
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
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const SKY = ["#4a7fa8","#6fa9cc","#96cce6","#bee6f6","#e8faff"];
  const PUR = ["#3a1650","#5e2474","#86389a","#b25cbc","#e098e0"];
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const SKIN = ["#9c5040","#c8765a","#eaa078","#fac49a","#ffe4c4"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const NVY = ["#141a3c","#1f2a58","#2d3e78","#415a9c","#6b86c4"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];

  function scene(f, ph) {
    const b = Math.round(Math.sin(ph * 2) * 0.8);
    const wave = Math.sin(ph * 3);
    // 後席の人
    part(() => {
      seg(25, 33 + b, 25, 27 + b, 5.5, 5, PNK);
      rect(24, 26 + b, 3, 3, SKIN[2]);
    });
    part(() => {
      ell(26, 19 + b, 6.5, 6.5, SKIN);
      ell(24, 16 + b, 7, 4.6, BRN);
      ell(20.5, 20 + b, 2.8, 4.5, BRN);
      rect(28, 19 + b, 1, 2, K);
      rect(31, 19 + b, 1, 2, K);
      dot(29, 23 + b, RED[1]); dot(30, 23 + b, RED[1]);
    });
    part(() => {
      const hx = 39 + Math.round(3 * wave), hy = 14 + b;
      seg(28, 30 + b, 36, 25 + b, 2.2, 1.9, PNK);
      seg(36, 25 + b, hx, hy + 3, 1.7, 1.5, SKIN);
      ell(hx, hy, 3, 3.3, SKIN);
    });
    // 前席の運転手と風よけ
    part(() => {
      ell(38, 30 + b, 4.5, 4.5, SKIN);
      ell(38, 27 + b, 5, 2.6, NVY);
      rect(40, 30 + b, 1, 2, K);
    });
    part(() => {
      seg(44, 36 + b, 48, 24 + b, 1.2, 1.2, GLD);
      poly([[43, 36 + b], [47, 25 + b], [49, 26 + b], [48, 36 + b]], SKY);
    });
    // 車体
    part(() => {
      poly([[6, 35 + b], [14, 32 + b], [20, 35 + b], [45, 36 + b], [48, 34 + b], [58, 37 + b], [63, 43 + b], [63, 50 + b], [5, 50 + b]], WHT);
      rect(6, 47 + b, 57, 2, GLD[2], WHT);
      rect(5, 49 + b, 59, 2, GRY[3]);
      ell(61, 42 + b, 2.2, 2.8, YEL);
      rect(6, 40 + b, 2, 4, RED[2]);
      rect(31, 39 + b, 1, 8, WHT[1]);
      rect(34, 40 + b, 4, 1, GRY[1]);
    });
    // 帯の飾り
    for (let k = 0; k < 3; k++) {
      const x = 10 + k * 16;
      bez(x, 37 + b, x + 8, 47 + b, x + 16, 37 + b, 1.3, 1.3, k % 2 ? RED : PNK);
    }
    // 花飾り
    for (const [x, y, r] of [[10, 36, RED], [26, 37, YEL], [42, 38, PUR], [56, 39, PNK]]) part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - 1.57;
        ell(x + 2.6 * Math.cos(a), y + b + 2.6 * Math.sin(a), 2, 2, r);
      }
      ell(x, y + b, 1.4, 1.4, "#fff6a8");
    });
    for (const x of [18, 34, 49]) { part(() => ell(x, 37 + b, 2.2, 1.6, GRN)); }
    // 車輪
    for (const wx of [17, 50]) {
      part(() => {
        ell(wx, 52, 8, 8, DRK);
        ell(wx, 52, 4.6, 4.6, WHT);
        for (let k = 0; k < 3; k++) {
          const a = k * TAU / 3 + ph;
          seg(wx, 52, wx + 3.5 * Math.cos(a), 52 + 3.5 * Math.sin(a), 0.6, 0.6, GRY[1]);
        }
        ell(wx, 52, 1.6, 1.6, GLD);
      });
    }
    // 紙吹雪
    const cols = ["#ff7a64", "#ffe25a", "#4f9eea", "#58bb4c", "#e098e0", "#ff9c32"];
    for (let k = 0; k < 18; k++) {
      const y = 3 + ((k * 23 + f) % 48) * 0.7;
      const x = 4 + (k * 37) % 60 + Math.round(1.6 * Math.sin(ph * 2 + k));
      if (y > 9 && x > 18 && x < 34 && y < 26) continue;
      glint(x, y, cols[k % 6]);
      glint(x + ((f + k) % 8 < 4 ? 1 : 0), y + ((f + k) % 8 < 4 ? 0 : 1), cols[k % 6]);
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
return parade_open_car_16bit;
},
function(){
const barber_shop_bldg_16bit = (() => {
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
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const SKY = ["#4a7fa8","#6fa9cc","#96cce6","#bee6f6","#e8faff"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const NVY = ["#141a3c","#1f2a58","#2d3e78","#415a9c","#6b86c4"];
  const CPR = ["#5e2418","#92411f","#c4662c","#e89048","#ffc488"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];

  function scene(f, ph) {
    // 壁と屋根
    part(() => {
      rect(8, 14, 50, 47, SKY[2]);
      rect(8, 14, 2, 47, SKY[3]);
      rect(55, 14, 3, 47, SKY[1]);
      for (let y = 19; y < 58; y += 5) rect(10, y, 45, 1, SKY[1]);
    });
    part(() => {
      poly([[9, 6], [56, 6], [61, 14], [5, 14]], NVY);
      rect(5, 14, 57, 3, WHT[2]);
      rect(5, 16, 57, 1, WHT[0]);
      for (let x = 12; x < 56; x += 6) seg(x, 8, x - 1, 12, 0.5, 0.5, NVY[1]);
    });
    // 鋏の看板（丸板）
    part(() => {
      ell(31, 14, 8, 8, WHT);
      const open = 1.4 + Math.sin(ph * 2) * 1.1;
      seg(28 - open, 9, 33, 16, 0.6, 0.9, GRY[1]);
      seg(34 + open, 9, 29, 16, 0.6, 0.9, GRY[1]);
      for (const x of [28, 34]) { ell(x, 18, 2.2, 2, RED[2]); dot(x, 18, WHT[4]); }
    });
    if (f % 24 < 8) sparkle(27 + Math.floor((f % 24) / 2), 10 + Math.floor((f % 24) / 4), f % 24 < 3 || f % 24 > 5 ? 1 : 3, "#ffe25a", "#ffffff");
    // 大きなガラス
    part(() => {
      rect(11, 27, 27, 26, BRN[2]);
      rect(13, 29, 23, 22, (x, y) => y > 46 ? (((x >> 2) + (y >> 1)) % 2 ? CRM[1] : CRM[3]) : (x + y) % 22 < 4 ? "#e8faff" : "#bee6f6");
      // 散髪椅子
      seg(29, 34, 30, 41, 2.6, 2.6, RED);
      ell(28.5, 32, 2.4, 2, RED);
      seg(22, 43, 30, 43, 2, 2, RED);
      seg(23, 39, 28, 39, 1, 1, GRY[3]);
      seg(26, 45, 26, 48, 1.4, 1.4, GRY[2]);
      seg(21, 49, 31, 49, 1, 1, GRY[1]);
      seg(22, 44, 19, 47, 0.8, 0.8, GRY[1]);
    });
    part(() => rect(10, 53, 29, 3, WHT[2]));
    // 扉
    part(() => {
      rect(42, 32, 13, 29, WOOD[2]);
      rect(42, 32, 1, 29, WOOD[3]);
      rect(44, 36, 9, 12, "#96cce6");
      seg(46, 45, 50, 39, 0.6, 0.6, "#e8faff");
      rect(44, 51, 9, 7, WOOD[1]);
      dot(44, 49, GLD[4]); dot(45, 49, GLD[3]);
    });
    // ひさし
    part(() => {
      poly([[41, 24], [56, 24], [60, 31], [39, 31]], RED);
      for (let x = 44; x < 58; x += 6) poly([[x, 24], [x + 3, 24], [x + 4, 31], [x + 1, 31]], WHT[3]);
      for (let x = 41; x <= 58; x += 4) ell(x + 0.5, 31, 2, 1.8, ((x - 41) >> 2) % 2 ? WHT[2] : RED[2]);
    });
    // 鈴
    const sw = Math.round(2 * Math.sin(ph * 4));
    seg(53, 33, 53 + sw, 36, 0.5, 0.5, DRK[1]);
    part(() => { ell(53 + sw, 37, 2.6, 2.6, GLD); rect(50 + sw, 38, 7, 1, GLD[2]); });
    dot(53 + sw * 2, 40, DRK[0]);
    if (f % 12 < 6) { glint(58, 35, "#ffe25a"); glint(59, 34, "#ffe25a"); glint(58, 39, "#ffe25a"); glint(59, 40, "#ffe25a"); }
    // 回転灯
    part(() => {
      rect(4, 33, 5, 19, (x, y) => ["#ec3d3c", "#f4f6fb", "#3670cc", "#f4f6fb"][Math.floor(((y + x - f / 3 + 160) % 16) / 4)]);
      ell(6, 32, 3.2, 2.4, GRY);
      ell(6, 53, 3.2, 2.4, GRY);
    });
    // 段と鉢植え
    part(() => rect(6, 59, 55, 4, GRY[3]));
    part(() => { poly([[56, 52], [63, 52], [62, 59], [57, 59]], CPR); ell(59.5, 49, 4, 4, GRN); });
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
return barber_shop_bldg_16bit;
},
function(){
const skunk_cabbage_16bit = (() => {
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
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];

  function scene(f, ph) {
    const s = Math.round(Math.sin(ph));
    // 浅い水面
    part(() => ell(34, 53, 29, 9.5, ["#1c4a78", "#27689a", "#3a8cbc", "#62b4d8", "#96d6ee"]));
    // 映り
    for (let y = 53; y < 61; y++) {
      const off = Math.round(1.6 * Math.sin(ph * 2 + y * 1.1));
      if (y % 2) { rect(22 + off, y, 9 - (y - 53), 1, "#dce2ee"); rect(44 - off, y, 6 - ((y - 53) >> 1), 1, "#bee6f6"); }
      else rect(12 + off, y, 7, 1, "#2f9444", ["#1c4a78", "#27689a", "#3a8cbc", "#62b4d8", "#96d6ee"]);
    }
    // 大きな葉
    function leaf(bx, by, mx, my, tx, ty, w) {
      part(() => {
        const L = [], R = [];
        for (let k = 0; k <= 10; k++) {
          const t = k / 10, u = 1 - t;
          const x = u * u * bx + 2 * u * t * mx + t * t * tx, y = u * u * by + 2 * u * t * my + t * t * ty;
          const dx = 2 * u * (mx - bx) + 2 * t * (tx - mx), dy = 2 * u * (my - by) + 2 * t * (ty - my);
          const len = Math.hypot(dx, dy) || 1, hw = w * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08));
          L.push([x - dy / len * hw, y + dx / len * hw]);
          R.push([x + dy / len * hw, y - dx / len * hw]);
        }
        poly(L.concat(R.reverse()), GRN);
        bez(bx, by, mx, my, tx, ty, 0.7, 0.5, GRN[4]);
        for (const t of [0.35, 0.55, 0.72]) {
          const u = 1 - t;
          const x = u * u * bx + 2 * u * t * mx + t * t * tx, y = u * u * by + 2 * u * t * my + t * t * ty;
          seg(x, y, x + (tx - bx) * 0.12 - w * 0.5, y + (ty - by) * 0.1, 0.5, 0.5, GRN[3], GRN);
          seg(x, y, x + (tx - bx) * 0.12 + w * 0.5, y + (ty - by) * 0.1, 0.5, 0.5, GRN[1], GRN);
        }
      });
    }
    leaf(27, 52, 9, 38, 10 + s, 12, 8);
    leaf(40, 52, 58, 36, 56 + s, 10, 8);
    leaf(34, 52, 36, 28, 27 - s, 8, 6);
    // 仏炎苞と黄色い穂
    function flower(x, y, k, lean) {
      part(() => {
        poly([[x - 2 * k, y + 14 * k], [x - 9 * k, y + 4 * k], [x - 10 * k, y - 8 * k], [x - 5 * k, y - 17 * k], [x + lean, y - 23 * k], [x + 6 * k, y - 16 * k], [x + 10 * k, y - 6 * k], [x + 9 * k, y + 5 * k], [x + 2 * k, y + 14 * k]], WHT);
        ell(x + 1, y - 2 * k, 6 * k, 11 * k, "#b9c0d4");
        seg(x - 6 * k, y - 8 * k, x - 3 * k, y + 8 * k, 0.7, 0.7, "#ffffff");
      });
      part(() => {
        seg(x + 1, y - 7 * k, x + 1, y + 7 * k, 2.6 * k, 3 * k, YEL);
        for (let j = -7; j <= 6; j += 2) for (let i = -1; i <= 2; i += 2) dot(x + i * k + ((j >> 1) & 1), y + j * k, YEL[1]);
      });
      part(() => {
        poly([[x - 9 * k, y + 2 * k], [x - 3 * k, y + 7 * k], [x + 1, y + 8 * k], [x + 9 * k, y + 1], [x + 6 * k, y + 11 * k], [x + 1, y + 16 * k], [x - 6 * k, y + 11 * k]], WHT);
        seg(x + 1, y + 9 * k, x + 1, y + 15 * k, 0.6, 0.6, "#eafa90");
      });
    }
    flower(25 + s, 37, 1, -2);
    flower(46 - s, 42, 0.72, 2);
    // 波紋
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48, rx = 8 + 17 * t, ry = 2 + 5 * t;
      for (let a = 0; a < 40; a++) {
        if ((a % 10) > 6) continue;
        const x = Math.round(34 + rx * Math.cos(a * TAU / 40)), y = Math.round(54 + ry * Math.sin(a * TAU / 40));
        if (["#1c4a78", "#27689a", "#3a8cbc", "#62b4d8", "#96d6ee"].indexOf(at(x, y)) >= 0) dot(x, y, "#e8faff");
      }
    }
    if (f % 24 < 10) sparkle(53, 56, f % 24 < 3 || f % 24 > 6 ? 1 : 2, "#bee6f6", "#ffffff");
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
return skunk_cabbage_16bit;
},
function(){
const ceviche_16bit = (() => {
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
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const LIM = ["#4a6b14","#739a1c","#9cc428","#c4e444","#eafa90"];
  const SKY = ["#4a7fa8","#6fa9cc","#96cce6","#bee6f6","#e8faff"];
  const PUR = ["#3a1650","#5e2474","#86389a","#b25cbc","#e098e0"];

  function scene(f, ph) {
    // 足と台
    part(() => {
      ell(33, 59, 15, 3.6, SKY);
      seg(33, 48, 33, 57, 2.6, 2.6, SKY);
      ell(33, 50, 4, 2.4, SKY);
    });
    // 器
    part(() => {
      poly([[9, 32], [57, 32], [54, 40], [47, 46], [39, 49], [27, 49], [19, 46], [12, 40]], SKY);
      ell(33, 45, 14, 3.4, "#d9e8b0");
      seg(14, 36, 19, 43, 0.9, 0.9, "#ffffff");
      seg(21, 45, 23, 46, 0.7, 0.7, "#ffffff");
    });
    part(() => ell(33, 32, 24, 5, SKY));
    // 白身魚の角切り
    function cube(x, y, s) {
      part(() => {
        poly([[x, y - s], [x + s + 1, y - s / 2], [x, y], [x - s - 1, y - s / 2]], "#fffdf0");
        poly([[x - s - 1, y - s / 2], [x, y], [x, y + s], [x - s - 1, y + s / 2]], "#ecd9b4");
        poly([[x, y], [x + s + 1, y - s / 2], [x + s + 1, y + s / 2], [x, y + s]], "#d6b890");
      });
    }
    function onion(x, y, dx, dy) {
      part(() => { bez(x, y, x + dx, y - dy, x + dx * 2, y + 1, 1.2, 1.2, PUR); });
      bez(x + 1, y, x + dx, y - dy + 2, x + dx * 2 - 1, y + 1, 0.5, 0.5, "#f4e4f8");
    }
    part(() => ell(33, 31, 20, 6, ["#9cc428", "#c4e444", "#e6f0c0"]));
    cube(22, 27, 5); cube(34, 23, 5); cube(45, 27, 5);
    onion(13, 30, 6, 8);
    cube(29, 31, 5); cube(40, 32, 5); cube(17, 33, 4);
    onion(34, 27, 6, 7); onion(43, 34, 5, 6); onion(21, 35, 5, 4);
    for (const [x, y] of [[28, 25], [47, 30], [34, 35]]) part(() => { ell(x, y, 2.8, 2.3, RED); dot(x, y, "#ffe25a"); });
    for (const [x, y] of [[20, 29], [40, 25], [50, 33], [27, 36]]) { dot(x, y, GRN[2]); dot(x + 1, y - 1, GRN[3]); dot(x + 1, y, GRN[1]); }
    // 器の手前の縁
    for (let x = 10; x <= 56; x++) {
      const y = Math.round(32 + 5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 33) / 24, 2))));
      dot(x, y, "#e8faff"); dot(x, y + 1, "#6fa9cc");
    }
    // 柑橘をしぼる
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : f >= 24 && f < 40 ? Math.sin((f - 24) / 16 * Math.PI) : 0;
    const ly = 12 + Math.round(sq * 2);
    part(() => {
      const h = 9 - sq * 2.5;
      ell(45, ly, 11, h, LIM);
      shape(30, ly - 12, 60, ly - 2, () => null);
      poly([[34, ly - 1], [56, ly - 8], [57, ly - 4], [53, ly + 4], [46, ly + h - 1], [39, ly + 5]], GRN);
      poly([[35, ly], [55, ly - 6], [53, ly + 2], [46, ly + h - 2], [39, ly + 4]], "#eafa90");
      for (const [x, y] of [[40, 4], [46, 6], [51, 1]]) seg(45, ly - 1, x, ly + y - 1, 0.5, 0.5, "#c4e444");
    });
    // 滴と跳ね
    for (const st of [6, 30]) {
      const d = (f - st + 48) % 48;
      if (d < 8) {
        const y = ly + 8 + d * 1.5;
        glint(42, y - 1, "#eafa90"); glint(42, y, "#c4e444"); glint(41, y, "#c4e444"); glint(42, y + 1, "#eafa90");
      } else if (d < 16) {
        const k = d - 8;
        glint(42 - k, 24 - k + k * k / 5, "#eafa90"); glint(42 + k, 24 - k + k * k / 5, "#eafa90");
        glint(42 - k / 2, 22 - k + k * k / 6, "#c4e444"); glint(43 + k / 2, 22 - k + k * k / 6, "#c4e444");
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
return ceviche_16bit;
},
function(){
const sunekosuri_16bit = (() => {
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
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];

  function scene(f, ph) {
    const rub = Math.sin(ph * 2);
    const x = 30 + Math.round(5 * rub), lean = Math.round(3 * rub);
    const sq = Math.round(Math.abs(rub) * 1.5);
    const FUR = ["#8a5a38", "#b07c4a", "#d0a064", "#e8c488", "#f8e2b0"];
    // 尾
    const tw = Math.sin(ph * 4);
    part(() => {
      bez(x + 14, 46, x + 29, 46 - 4 * tw, x + 22 - lean, 25 - 3 * tw, 4, 6.5, FUR);
      ell(x + 22 - lean, 24 - 3 * tw, 5.5, 5.5, CRM);
    });
    // 耳
    part(() => {
      poly([[x - 18 + lean, 31 + sq], [x - 17 + lean * 2, 10 + sq], [x - 4 + lean, 22 + sq]], FUR);
      poly([[x - 15 + lean, 27 + sq], [x - 15 + lean * 2, 15 + sq], [x - 7 + lean, 23 + sq]], PNK[2]);
      poly([[x + 4 + lean, 21 + sq], [x + 16 + lean * 2, 11 + sq], [x + 17 + lean, 31 + sq]], FUR);
      poly([[x + 7 + lean, 22 + sq], [x + 14 + lean * 2, 15 + sq], [x + 14 + lean, 27 + sq]], PNK[2]);
    });
    // 丸い体
    part(() => {
      ell(x, 40 + sq, 21 + sq, 20 - sq, FUR);
      for (let k = 0; k < 18; k++) {
        const a = k * TAU / 18;
        const cx = x + (19.5 + sq) * Math.cos(a), cy = 40 + sq + (18.5 - sq) * Math.sin(a);
        seg(cx, cy, cx + 2.5 * Math.cos(a) - rub * 1.5, cy + 2.5 * Math.sin(a), 2, 0.5, FUR);
      }
      ell(x + lean, 50, 13, 9, CRM, FUR);
      for (const [dx, dy] of [[-10, -12], [-4, -14], [3, -13]]) seg(x + dx + lean, 40 + sq + dy, x + dx + lean + 2, 40 + sq + dy + 3, 0.6, 0.6, FUR[1]);
    });
    // 顔
    const fx = x + lean * 2, fy = 37 + sq;
    const blink = f % 24 > 8 && f % 24 < 16;
    for (const s of [-1, 1]) {
      const ex = fx + s * 8;
      if (blink) {
        seg(ex - 3, fy + 1, ex, fy - 2, 0.7, 0.7, K); seg(ex, fy - 2, ex + 3, fy + 1, 0.7, 0.7, K);
      } else {
        ell(ex, fy, 3.2, 4, K); rect(ex - 2, fy - 2, 2, 2, "#ffffff"); dot(ex + 1, fy + 2, "#a9aebf");
      }
      ell(fx + s * 12, fy + 6, 3, 1.8, "#f48ca4");
    }
    part(() => ell(fx, fy + 7, 6, 4.2, CRM));
    rect(fx - 1, fy + 4, 3, 2, K);
    seg(fx, fy + 6, fx - 2, fy + 8, 0.5, 0.5, K); seg(fx, fy + 6, fx + 2, fy + 8, 0.5, 0.5, K);
    dot(fx, fy + 9, "#d86488");
    // 前足
    for (const s of [-1, 1]) part(() => {
      ell(x + s * 9 - lean, 58, 6, 4, CRM);
      dot(x + s * 9 - lean - 2, 60, TAN[1]); dot(x + s * 9 - lean + 2, 60, TAN[1]);
    });
    // すりすりの線
    if (Math.abs(rub) > 0.6) {
      const s = rub > 0 ? -1 : 1, bx = x + s * 25;
      for (const [dy, l] of [[-4, 4], [2, 6], [8, 3]]) for (let k = 0; k < l; k++) glint(bx + s * k, 40 + dy, "#cca06c");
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
return sunekosuri_16bit;
},
function(){
const jikatabi_16bit = (() => {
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
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];

  function scene(f, ph) {
    const up1 = Math.max(0, Math.sin(ph * 2)), up2 = Math.max(0, -Math.sin(ph * 2));
    const CLOTH = ["#1a2350", "#253470", "#344a90", "#4a66ae", "#7894d0"];
    function boot(cx, lift, m) {
      const l = Math.round(lift * 5);
      const P = pts => pts.map(([x, y]) => [cx + x * m, y - l]);
      // 筒と甲
      part(() => {
        poly(P([[-8, 10], [8, 10], [9, 32], [13, 44], [14, 52], [-13, 52], [-12, 42], [-8, 32]]), CLOTH);
        poly(P([[-8, 10], [8, 10], [8, 14], [-8, 14]]), CLOTH[4]);
        seg(cx - 5 * m, 17 - l, cx - 6 * m, 33 - l, 1, 1, CLOTH[3]);
        seg(cx + 3 * m, 15 - l, cx + 3 * m, 35 - l, 0.5, 0.5, CLOTH[0]);
        for (let y = 17; y < 34; y += 3) dot(cx + 1 * m, y - l, CLOTH[4]);
      });
      // 銀の留め具（外側）
      for (let k = 0; k < 4; k++) part(() => {
        rect(cx + (m > 0 ? -9 : 6), 17 + k * 5 - l, 4, 2, "#f4f6fb");
        dot(cx + (m > 0 ? -6 : 6), 18 + k * 5 - l, "#80859a");
      });
      // 黒いゴム底と二股のつま先（内側が親指）
      for (const toe of [
        [[-13, 49], [-8, 46], [-2, 47], [0, 52], [0, 56], [-13, 56]],
        [[3, 51], [6, 46], [11, 47], [14, 52], [14, 56], [3, 56]]
      ]) {
        const xs = toe.map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs);
        part(() => {
          poly(P(toe), CLOTH);
          seg(cx + (lo + 3) * m, 49 - l, cx + (lo + 6) * m, 48 - l, 0.6, 0.6, CLOTH[4]);
        });
        part(() => {
          poly(P([[lo - 1, 54], [hi + 1, 54], [hi + 1, 58], [hi - 1, 61], [lo + 1, 61], [lo - 1, 58]]), DRK[2]);
          rect(cx + (m > 0 ? lo + 1 : -hi - 1), 55 - l, hi - lo, 1, DRK[4]);
          for (let x = lo + 2; x < hi; x += 3) dot(cx + x * m, 59 - l, DRK[0]);
        });
      }
      seg(cx + 1.5 * m, 45 - l, cx + 1.5 * m, 62 - l, 0.7, 1.2, K);
    }
    boot(19, up1, 1);
    boot(48, up2, -1);
    // 土煙
    for (const [st, x] of [[24, 19], [0, 48]]) {
      const d = (f - st + 48) % 48;
      if (d < 11) {
        for (const s of [-1, 1]) {
          const cx = x + s * (12 + d * 0.3), cy = 59 - d * 0.6, r = 1.3 + d * 0.16;
          if (d < 7) part(() => ell(cx, cy, r + 0.6, r, TAN));
          else { glint(cx, cy, "#cca06c"); glint(cx + s, cy - 2, "#e6c592"); glint(cx - 1, cy - 3, "#cca06c"); }
        }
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
return jikatabi_16bit;
},
function(){
const tenrec_16bit = (() => {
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
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];

  function scene(f, ph) {
    const COAT = ["#140f1c", "#221a2c", "#332840", "#4a3c58", "#6e5e80"];
    const nose = Math.round(2.2 * Math.max(0, Math.sin(ph * 2)));
    const vib = f % 24 < 14 ? (f % 2 ? 1 : -1) : 0;
    // 奥の足
    for (const x of [19, 41]) part(() => seg(x + 4, 47, x + 5, 56, 2.6, 2.2, TAN[1]));
    // 背の針毛
    for (let k = 0; k < 13; k++) {
      const a = Math.PI * (1.05 + k * 0.062);
      const x = 27 + 18 * Math.cos(a), y = 41 + 14 * Math.sin(a);
      part(() => seg(x, y, x + 7 * Math.cos(a) - 3, y + 7 * Math.sin(a), 1.6, 0.4, k % 2 ? YEL[2] : COAT[2]));
    }
    // 首の針（震える）
    for (let k = 0; k < 7; k++) {
      const a = -2.25 + k * 0.23;
      const x = 38 + 5 * Math.cos(a), y = 34 + 5 * Math.sin(a), L = 13 + (k % 2) * 3, j = k % 2 ? vib : -vib;
      part(() => {
        seg(x, y, x + L * Math.cos(a) + j, y + L * Math.sin(a), 1.7, 0.5, YEL[3]);
        seg(x, y, x + 5 * Math.cos(a), y + 5 * Math.sin(a), 1.2, 1, COAT[2]);
      });
    }
    // 胴と頭
    part(() => {
      ell(27, 42, 20, 14, COAT);
      poly([[36, 32], [48, 33], [55, 40], [61, 47 + nose], [58, 51 + nose], [48, 51], [37, 50]], COAT);
    });
    // 黄の縞
    const fur = COAT;
    bez(9, 38, 24, 27, 42, 33, 1.8, 1.8, YEL[2], fur);
    bez(9, 46, 25, 39, 43, 43, 1.5, 1.5, YEL[2], fur);
    bez(14, 53, 28, 49, 40, 51, 1.1, 1.1, YEL[1], fur);
    bez(40, 34, 49, 38, 60, 48 + nose, 1.4, 0.7, YEL[3], fur);
    for (let k = 0; k < 60; k++) {
      const x = 9 + (k * 17) % 37, y = 31 + (k * 11) % 23;
      if (at(x, y) && at(x - 1, y + 1)) { dot(x, y, k % 2 ? "#a8690f" : COAT[4]); dot(x - 1, y + 1, k % 2 ? "#d99a1c" : COAT[3]); }
    }
    // 顔
    poly([[46, 45], [54, 45], [59, 50 + nose], [50, 51], [44, 49]], CRM[2]);
    part(() => { ell(41, 36, 3.6, 4.2, TAN); ell(41, 37, 1.6, 2.2, PNK[2]); });
    part(() => ell(49, 42, 2.6, 2.8, K));
    if (f % 48 >= 40 && f % 48 < 43) { rect(47, 40, 5, 4, COAT[2]); rect(47, 42, 5, 1, K); }
    else dot(48, 41, "#ffffff");
    part(() => ell(60, 49 + nose, 2.3, 2.3, PNK));
    seg(54, 46, 59, 42, 0.4, 0.4, "#d5d9e4");
    seg(55, 49, 58, 55, 0.4, 0.4, "#d5d9e4");
    // 手前の足
    for (const x of [16, 36]) part(() => {
      seg(x, 50, x + 1, 57, 3.2, 2.6, TAN);
      seg(x + 1, 58, x + 4, 58, 1.8, 1.6, TAN);
    });
    // 音の線
    if (f % 24 < 14) {
      const r = 4 + (f % 8);
      for (let a = -1.9; a <= -0.7; a += 0.12) {
        if (Math.abs(a + 1.3) < 0.12) continue;
        glint(43 + (14 + r) * Math.cos(a), 33 + (14 + r) * Math.sin(a), "#d99a1c");
      }
    }
    // 鼻先で探る
    if (nose >= 2) { glint(61, 56, "#a87a50"); glint(58, 58, "#cca06c"); glint(62, 53, "#cca06c"); }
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
return tenrec_16bit;
},
function(){
const injera_platter_16bit = (() => {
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
  const GRN = ["#143f2c","#1f6b38","#2f9444","#58bb4c","#a4e270"];
  const LIM = ["#4a6b14","#739a1c","#9cc428","#c4e444","#eafa90"];
  const PUR = ["#3a1650","#5e2474","#86389a","#b25cbc","#e098e0"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];

  function scene(f, ph) {
    const INJ = ["#6a5446", "#8a705c", "#a89078", "#c2ac92", "#dccab0"];
    // 皿
    part(() => { ell(33, 44, 31, 17, BRN); ell(33, 42, 30, 15.5, WOOD); });
    // 薄焼き
    part(() => ell(33, 41, 28, 14, INJ));
    for (let k = 0; k < 110; k++) {
      const x = 6 + (k * 29) % 55, y = 28 + (k * 13) % 27;
      if (at(x, y) === INJ[2] || at(x, y) === INJ[3] || at(x, y) === INJ[4]) dot(x, y, k % 3 ? INJ[1] : INJ[4]);
    }
    // 煮込み
    function stew(x, y, rx, ry, ramp, bits) {
      part(() => {
        ell(x, y, rx, ry, ramp);
        ell(x - 2, y - 2, rx * 0.55, ry * 0.6, ramp);
        for (let k = 0; k < bits.length; k++) {
          const bx = x + Math.round((k % 3 - 1) * rx * 0.45), by = y + ((k * 3) % 5) - 2;
          ell(bx, by, 1.7, 1.3, bits[k]);
          dot(bx - 1, by - 1, "#fff6a8");
        }
      });
    }
    stew(33, 32, 9, 5, RED, [RED[1], ORG[3], RED[3], ORG[2]]);
    stew(17, 38, 8, 5, YEL, [YEL[2], ORG[2], YEL[3]]);
    stew(49, 38, 8, 5, GRN, [GRN[3], LIM[2], GRN[1]]);
    stew(21, 49, 8, 5, ORG, [ORG[1], BRN[3], YEL[2]]);
    stew(33, 41, 7, 4.5, CRM, [CRM[4], GRN[3], RED[3]]);
    stew(45, 49, 8, 5, BRN, [BRN[3], RED[2], WOOD[3]]);
    stew(33, 50, 6, 3.6, PUR, [PUR[3], RED[3]]);
    // ちぎった薄焼きで具を包んで持ち上げる
    const up = Math.round(9 * Math.max(0, Math.sin(ph - 0.3)));
    const x = 49, y = 22 - up;
    part(() => {
      poly([[x - 9, y - 1], [x - 3, y - 5], [x + 3, y - 3], [x + 10, y - 5], [x + 11, y + 3], [x + 5, y + 10], [x - 4, y + 9], [x - 10, y + 5]], INJ);
    });
    part(() => { ell(x, y - 1, 6, 3.6, RED); ell(x - 2, y - 2, 2, 1.6, ORG[3]); ell(x + 3, y, 2, 1.6, GRN[3]); });
    part(() => {
      poly([[x - 10, y + 2], [x - 4, y], [x + 4, y + 3], [x + 8, y + 8], [x + 3, y + 11], [x - 5, y + 10]], INJ);
      for (const [dx, dy] of [[-6, 4], [-2, 6], [2, 7], [0, 3], [-3, 8]]) dot(x + dx, y + dy, INJ[1]);
    });
    // 湯気
    for (const [sx, p] of [[11, 0], [27, 2.2], [39, 4]]) {
      for (let k = 0; k < 9; k++) {
        const yy = 25 - k - ((f + Math.round(p * 7)) % 12);
        if (yy > 6 && k % 4 !== 3) glint(sx + Math.round(2 * Math.sin(yy * 0.45 + ph + p)), yy, "#a9aebf");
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
return injera_platter_16bit;
},
function(){
const welder_16bit = (() => {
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
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const SKIN = ["#9c5040","#c8765a","#eaa078","#fac49a","#ffe4c4"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const NVY = ["#141a3c","#1f2a58","#2d3e78","#415a9c","#6b86c4"];

  function scene(f, ph) {
    const flash = f % 6 < 3;
    const hx = 47, hy = 50;
    // 鋼材
    part(() => {
      rect(34, 52, 30, 5, GRY[3]);
      rect(34, 57, 30, 4, GRY[1]);
      rect(34, 52, 30, 1, GRY[4]);
      rect(47, 52, 2, 9, GRY[0]);
    });
    rect(42, 52, 7, 2, ORG[3]); rect(45, 52, 3, 1, YEL[4]);
    part(() => { rect(37, 61, 4, 4, DRK[2]); rect(58, 61, 4, 4, DRK[2]); });
    // 脚
    part(() => {
      seg(18, 46, 9, 53, 4.5, 3.6, NVY);
      seg(9, 53, 10, 60, 3.4, 3, NVY);
      seg(20, 46, 29, 50, 5, 4, NVY);
      seg(29, 50, 28, 60, 3.8, 3.2, NVY);
    });
    part(() => { ell(12, 62, 6, 3, BRN); ell(31, 62, 6, 3, BRN); });
    // 胴
    part(() => {
      seg(16, 43, 26, 29, 8.5, 9, ["#2b4668", "#385d84", "#4a78a0", "#6696bc", "#8cb8d8"]);
    });
    // 革の前掛け
    part(() => {
      poly([[22, 27], [33, 31], [31, 44], [33, 54], [20, 55], [17, 44]], BRN);
      seg(23, 31, 29, 33, 0.6, 0.6, BRN[4]);
      rect(21, 45, 9, 1, BRN[1]);
      for (let y = 36; y < 53; y += 3) dot(30, y, BRN[4]);
    });
    // 頭と遮光面
    part(() => { ell(29, 19, 8.5, 8.5, SKIN); ell(25, 16, 8, 6, BRN); });
    part(() => {
      poly([[28, 10], [38, 12], [43, 21], [40, 31], [30, 29], [27, 19]], DRK);
      poly([[32, 17], [41, 19], [41, 23], [32, 22]], flash ? "#7fdcb4" : "#1d7f78");
      seg(33, 18, 36, 19, 0.5, 0.5, "#e8faff");
      ell(30, 19, 1.6, 1.6, GRY[3]);
      seg(29, 11, 37, 13, 0.6, 0.6, DRK[4]);
    });
    // 腕と溶接棒
    part(() => {
      seg(26, 32, 30, 42, 3.8, 3.2, ["#2b4668", "#385d84", "#4a78a0", "#6696bc", "#8cb8d8"]);
      seg(30, 42, 38, 42, 3.2, 2.8, ["#2b4668", "#385d84", "#4a78a0", "#6696bc", "#8cb8d8"]);
      ell(40, 43, 3.6, 3.4, WOOD);
    });
    part(() => { seg(40, 43, 44, 47, 1.6, 1.4, GRY[2]); seg(44, 47, hx, hy, 0.7, 0.7, GRY[4]); });
    // 閃光
    const r = [7, 5, 8, 4, 6, 3][f % 6];
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + (f % 2) * 0.4, len = k % 2 ? r * 0.6 : r;
      for (let d = 2; d <= len; d++) glint(hx + d * Math.cos(a), hy + d * Math.sin(a), d < len * 0.6 ? "#e8faff" : "#4f9eea");
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= (flash ? 3 : 2)) glint(hx + dx, hy + dy, Math.abs(dx) + Math.abs(dy) < 2 ? "#ffffff" : "#9ad4ff");
    // 火花
    for (let k = 0; k < 14; k++) {
      const t = (f + k * 7) % 16;
      const a = -2.5 + ((k * 5) % 14) * 0.155, v = 1.2 + (k % 4) * 0.35;
      const x = hx + Math.cos(a) * v * t, y = hy + Math.sin(a) * v * t + 0.11 * t * t;
      if (y > 64 || x > 65 || t < 2) continue;
      glint(x, y, t < 6 ? "#fff6a8" : t < 11 ? "#ff9c32" : "#c2521a");
      glint(x - Math.cos(a), y - Math.sin(a) - 0.1 * t, t < 8 ? "#ee7a22" : "#8a3210");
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
return welder_16bit;
}
]);
