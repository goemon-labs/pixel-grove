window.pixelBatch("4751-16bit",[
function(){
const mechanical_coin_bank_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {  
    const u = (t + 0.5) % 1;  
    const open = ease(u, 0.12, 0.28) - ease(u, 0.68, 0.78);  
    const reach = ease(u, 0.28, 0.42) - ease(u, 0.48, 0.66);  
    const taken = u >= 0.47;  
    // 箱の上面と正面  
    part(() => {  
      poly([[13, 30], [55, 30], [60, 38], [8, 38]], lin(30, 38, "zk"));  
      line(14, 31, 54, 31, "3");  
    });  
    part(() => {  
      rect(8, 38, 53, 23, cyl(8, 60, "xyzk"));  
      rect(8, 38, 53, 2, "o"); rect(8, 40, 53, 1, "m");  
      rect(8, 58, 53, 2, "o"); rect(8, 60, 53, 1, "m");  
      for (const x of [10, 56]) for (const y of [43, 54]) { rect(x, y, 3, 2, "p"); rect(x, y + 2, 3, 1, "m"); }  
    });  
    // 正面の猫の紋章  
    part(() => {  
      poly([[27, 49], [27, 41], [32, 45]], "o");  
      poly([[42, 49], [42, 41], [37, 45]], "o");  
      ell(34.5, 50, 8, 7, "mnopq");  
    });  
    const blink = u > 0.8 && u < 0.85;  
    for (const x of [31, 37]) { rect(x, blink ? 49 : 47, 2, blink ? 1 : 3, "K"); if (!blink) dot(x, 47, "W"); }  
    rect(34, 51, 2, 1, "c"); line(32, 53, 34, 52, "s"); line(35, 52, 37, 53, "s");  
    // 開いた口  
    if (open > 0.05) rect(34, 32, 20, 4, "x");  
    const px = 44 - reach * 24, py = 33 - reach * 2;  
    const coin = (x, y) => part(() => {  
      ell(x, y, 6, 4.5, "mnopq");  
      ell(x, y, 3, 2, "n"); line(x - 1, y - 1, x + 1, y - 1, "q");  
    });  
    if (!taken) coin(20, 29);  
    if (open > 0.3) {  
      part(() => {  
        seg(48, 34, px + 3, py - 3, 4.5, 4, "ghij");  
        for (let k = 0; k < 3; k++) line(px + 8 + k * 4, py - 6 + k, px + 7 + k * 4, py - 2 + k, "g");  
        ell(px, py - 2, 7, 5.5, "hijj0");  
      });  
      for (const k of [-3, 0, 3]) line(px + k - 1, py + 1, px + k - 1, py + 3, "g");  
      ell(px + 1, py - 3, 2, 1.5, "U"); dot(px - 3, py - 4, "U"); dot(px - 1, py - 6, "U"); dot(px + 2, py - 6, "U");  
    }  
    if (!taken && open > 0.3 && u > 0.36) coin(20, 31);  
    if (taken && u < 0.66) coin(px - 4, py + 2);  
    // 蓋  
    const lift = open * 17;  
    part(() => {  
      const hx = 56, hy = 34, ex = 35 + open * 6, ey = 34 - lift;  
      poly([[ex, ey - 5], [hx, hy - 6], [hx + 2, hy + 1], [ex, ey + 3]], lin(ey - 5, hy + 1, "yzzk"));  
      line(ex, ey - 4, hx, hy - 5, "3");  
      line(ex, ey + 1, hx, hy - 1, "o"); line(ex, ey + 2, hx, hy, "m");  
    });  
    if (u >= 0.82) {  
      const d = ease(u, 0.82, 0.94);  
      const hop = u > 0.94 ? sin(ease(u, 0.94, 1) * Math.PI) * 3 : 0;  
      coin(20, 12 + d * 17 - hop);  
    }  
    if (u > 0.93 || u < 0.08) sparkle(15, 22, u > 0.96 ? 3 : 2);  
    if (u > 0.44 && u < 0.56) sparkle(px - 8, py - 7, 2);  
    sparkle(55, 44, t < 0.15 ? 2 : 0);  
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return mechanical_coin_bank_16bit;
},
function(){
const bookmobile_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {
    const u = (t + 0.5) % 1;
    const open = ease(u, 0.1, 0.32) - ease(u, 0.82, 0.96);
    const bob = sin(t * TAU * 2) > 0.6 ? 1 : 0;
    const by = bob;
    // 車体
    part(() => {
      poly([[9, 20 + by], [51, 20 + by], [56, 24 + by], [59, 34 + by], [62, 37 + by], [62, 52 + by], [6, 52 + by], [6, 23 + by]], lin(20, 52, "MNNOOOP"));
      rect(9, 21 + by, 42, 2, "P");
      rect(6, 45 + by, 57, 3, "5"); rect(6, 48 + by, 57, 1, "4");
      rect(6, 49 + by, 57, 3, "M");
    });
    // 運転席の窓と灯り
    part(() => {
      poly([[49, 25 + by], [54, 25 + by], [58, 35 + by], [49, 35 + by]], lin(25, 35, "MNOP"));
      line(50, 33 + by, 53, 27 + by, "W");
    });
    rect(59, 42 + by, 3, 3, "p"); dot(60, 42 + by, "W");
    rect(6, 40 + by, 2, 4, "d");
    // 本棚
    part(() => {
      rect(12, 25 + by, 33, 20, "s");
      rect(13, 26 + by, 31, 18, "r");
      const cols = "cpCNhTdOD5Sg";
      for (let row = 0; row < 2; row++) {
        let x = 13, k = row * 5;
        while (x < 43) {
          const w = 2 + (k % 3 === 0 ? 1 : 0), h = 7 - (k * 3) % 3;
          const y = 34 + row * 10 - h + by;
          const c = cols[k % cols.length];
          rect(x, y, Math.min(w, 44 - x), h, c);
          rect(x, y + 1, Math.min(w, 44 - x), 1, "q");
          line(x, y + 2, x, y + h - 1, "W");
          x += w + (k % 4 === 3 ? 2 : 0); k++;
        }
        rect(13, 34 + row * 10 + by, 31, 1, "v");
        rect(13, 35 + row * 10 + by, 31, 1, "t");
      }
    });
    // 跳ね上がる扉
    part(() => {
      const top = 25 + by, len = 20;
      const ex = top + (1 - open) * len - open * 11;
      if (open < 0.5) {
        const h = Math.max(3, rnd(len * (1 - open * 1.8)));
        rect(12, top, 33, h, lin(top, top + h, "NOOP"));
        rect(15, top + h - 3, 27, 1, "M"); rect(26, top + h - 2, 5, 1, "4");
      } else {
        const k = (open - 0.5) * 2;
        const y = top - 3 - k * 8;
        poly([[12, top], [45, top], [48, y], [9, y]], lin(y, top, "NOPP"));
        line(11, y + 1, 46, y + 1, "W");
        line(12, top, 45, top, "M");
      }
    });
    if (open > 0.8) {
      line(13, 25 + by, 11, 16, "3"); line(44, 25 + by, 46, 16, "3");
    }
    // 飛び出す本
    const j = clamp((u - 0.38) / 0.42, 0, 1);
    if (j > 0 && j < 1) {
      const x = 30 - sin(j * Math.PI) * 4 - j * 6, y = 36 - sin(j * Math.PI) * 22;
      const a = sin(j * Math.PI * 2) * 0.5;
      const c = cos(a), s = sin(a);
      const P = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c];
      part(() => {
        poly([P(-5, -7), P(5, -7), P(5, 6), P(-5, 6)], "c");
        poly([P(-3, -5), P(4, -5), P(4, 4), P(-3, 4)], "d");
        poly([P(-2, -3), P(3, -3), P(3, -1), P(-2, -1)], "p");
        poly([P(-4, 4), P(5, 4), P(5, 6), P(-4, 6)], "0");
      });
      sparkle(x + 9, y - 6, j > 0.3 && j < 0.7 ? 2 : 0);
    }
    // 車輪
    for (const x of [17, 50]) {
      part(() => {
        ell(x, 53, 7, 7, "xxyz");
        ell(x, 53, 3.5, 3.5, "2345W");
        const a = t * TAU * 2;
        dot(x + cos(a) * 2, 53 + sin(a) * 2, "1"); dot(x - cos(a) * 2, 53 - sin(a) * 2, "1");
      });
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return bookmobile_16bit;
},
function(){
const great_wall_tower_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {
    // 尾根
    part(() => {
      poly([[5, 61], [5, 55], [14, 50], [22, 52], [30, 47], [42, 46], [50, 40], [57, 34], [62, 33], [62, 45], [56, 55], [50, 61]], lin(36, 61, "ABBCCD"));
      for (const [x, y] of [[9, 57], [18, 55], [26, 58], [44, 56], [52, 50], [57, 44], [35, 59]]) {
        ell(x, y, 3.5, 2.5, "ABCDE");
      }
    });
    const stone = (x, y) => {
      const row = Math.floor(y / 4), col = (x + (row % 2) * 3) % 7;
      if (y % 4 === 0 || col === 0) return "2";
      return y % 4 === 1 ? "4" : "3";
    };
    const wall = pts => {
      part(() => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const [x0, y0, h0] = pts[i], [x1, y1, h1] = pts[i + 1];
          poly([[x0, y0], [x1 + 0.6, y1], [x1 + 0.6, y1 + h1], [x0, y0 + h0]], stone);
          line(x0, y0, x1, y1, "5"); line(x0, y0 + 2, x1, y1 + 2, "1");
          const n = Math.floor(Math.abs(x1 - x0) / 5);
          for (let k = 0; k <= n; k++) {
            const x = rnd(x0 + k * 5), y = rnd(y0 + (y1 - y0) * (k * 5) / (x1 - x0));
            rect(x, y - 3, 3, 3, "4"); rect(x, y - 3, 3, 1, "5"); dot(x + 2, y - 2, "2");
          }
        }
      });
    };
    wall([[41, 39, 9], [48, 40, 9], [60, 28, 7]]);
    wall([[5, 47, 7], [13, 43, 9], [19, 46, 10], [27, 40, 10]]);
    // 望楼
    part(() => {
      rect(22, 25, 23, 25, (x, y) => x > 37 ? (stone(x, y) === "2" ? "1" : "2") : stone(x, y));
      line(38, 25, 38, 49, "1");
    });
    for (const x of [26, 33]) part(() => { rect(x, 31, 4, 6, "x"); rect(x + 1, 30, 2, 1, "x"); rect(x, 37, 4, 1, "5"); });
    rect(41, 31, 2, 6, "x");
    part(() => { rect(29, 41, 5, 9, "r"); rect(30, 40, 3, 1, "r"); rect(30, 42, 1, 8, "t"); });
    part(() => {
      rect(20, 21, 27, 4, cyl(20, 46, "2345"));
      rect(20, 24, 27, 1, "1");
      for (let x = 20; x <= 43; x += 6) { rect(x, 16, 4, 5, x > 36 ? "3" : "4"); rect(x, 16, 4, 1, "5"); rect(x + 3, 17, 1, 4, "2"); }
    });
    // 烽火と煙
    for (let k = 3; k >= 0; k--) {
      const q = (t * 2 + k / 4) % 1;
      const x = 33 + sin(q * 4 + k) * 2 + q * 11, y = 15 - q * 7;
      part(() => ell(x, y, 2.5 + q * 2.5, 2 + q * 2, "34455W"), "2");
    }
    const fl = sin(t * TAU * 6) > 0 ? 1 : 0;
    part(() => {
      poly([[29, 18], [30, 12 - fl], [32, 15], [34, 10 + fl], [36, 15], [38, 13 - fl], [38, 18]], lin(11, 18, "cdhip"));
      ell(33.5, 17, 2, 1.5, "q");
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return great_wall_tower_16bit;
},
function(){
const dahlia_bloom_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {
    const cx = 34, cy = 33;
    for (const d of [-1, 1]) {
      part(() => {
        poly([[cx + d * 8, 50], [cx + d * 18, 45], [cx + d * 29, 56], [cx + d * 17, 62], [cx + d * 9, 58]], d < 0 ? "C" : "B");
        line(cx + d * 10, 52, cx + d * 27, 56, "E");
      });
    }
    const rings = [
      [18, 27, 4.6, "abcgh", 0], [15, 22, 4.4, "bcdhi", 0.5], [13, 17, 3.9, "abcde", 0],
      [10, 12.5, 3.4, "abcdh", 0.5], [7, 8, 2.8, "aabcd", 0]
    ];
    rings.forEach(([n, len, w, ramp, off], r) => {
      const wave = Math.max(0, sin(t * TAU - (4 - r) * 0.2 * Math.PI + Math.PI * 0.7));
      const L = len + wave * 2;
      for (let k = 0; k < n; k++) {
        const a = (k + off) / n * TAU + r * 0.1;
        const ux = cos(a), uy = sin(a), nx = -uy, ny = ux;
        const lit = -ux * 0.5 - uy * 0.7;
        const idx = clamp(rnd(2 + lit * 1.6), 1, 3);
        const P = (l, s) => [cx + ux * l + nx * s, cy + uy * l + ny * s];
        part(() => {
          poly([P(L * 0.25, -w * 0.5), P(L * 0.72, -w), P(L, 0), P(L * 0.72, w), P(L * 0.25, w * 0.5)], ramp[idx]);
          const p0 = P(L * 0.4, 0), p1 = P(L * 0.82, 0);
          line(p0[0], p0[1], p1[0], p1[1], ramp[idx + 1]);
          const q0 = P(L * 0.55, w * 0.5), q1 = P(L * 0.85, w * 0.25);
          line(q0[0], q0[1], q1[0], q1[1], ramp[idx - 1]);
        }, "a");
      }
    });
    part(() => ell(cx, cy, 4, 4, "bcehj"), "a");
    for (const [x, y] of [[33, 33], [36, 32], [34, 36], [32, 31]]) dot(x, y, "p");
    // 艶が斜めに走る
    const s = -20 + ((t + 0.35) % 1) * 120;
    for (let y = 8; y < 60; y++) for (let x = 8; x < 60; x++) {
      const v = x + y - s;
      if (v >= 0 && v < 3 && (x - cx) * (x - cx) + (y - cy) * (y - cy) < 600) {
        const c = g[y * S + x];
        const up = { a: "c", b: "d", c: "e", d: "i", e: "j", g: "i", h: "j", i: "q" };
        if (up[c]) g[y * S + x] = up[c];
      }
    }
    sparkle(20, 19, rnd(Math.max(0, sin(t * TAU) * 3)));
    sparkle(49, 45, rnd(Math.max(0, -sin(t * TAU) * 3)));
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return dahlia_bloom_16bit;
},
function(){
const fondant_chocolat_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {
    const u = (t + 0.55) % 1;
    const dip = ease(u, 0.02, 0.3) - ease(u, 0.62, 0.9);
    const flow = ease(u, 0.2, 0.55) - ease(u, 0.86, 0.99);
    // 皿
    part(() => {
      ell(33, 52, 28, 9, "34455W");
      ell(33, 51, 22, 6, "4455");
    });
    // 焼き菓子
    part(() => {
      poly([[18, 29], [46, 29], [50, 50], [45, 53], [32, 55], [19, 53], [14, 50]], cyl(14, 50, "rsstu"));
      for (let x = 19; x <= 45; x += 6) line(x, 33, x - 1 + (x > 32 ? 2 : 0), 50, "s");
    });
    part(() => {
      ell(32, 29, 15, 6.5, "sttuv");
      for (const [x, y] of [[22, 29], [27, 26], [36, 25], [41, 30], [30, 33], [24, 32], [38, 33], [33, 27], [44, 28], [20, 27]]) dot(x, y, "W");
    });
    // 切り口とあふれるチョコ
    part(() => {
      poly([[35, 35], [42, 32], [49, 36], [47, 47], [40, 49]], "r");
      poly([[37, 37], [43, 35], [47, 38], [45, 45], [40, 46]], "s");
    });
    part(() => {
      const w = 3 + flow * 3;
      seg(42, 40, 43 + flow, 49 + flow * 3, 2.5, 2 + flow * 1.5, "rsstu");
      ell(44 + flow * 3, 52 + flow * 1.5, w + 2 + flow * 4, 2.5 + flow * 1.5, "rsstu");
      line(41, 42, 42 + flow, 49 + flow * 2, "v");
      dot(41 + flow * 2, 51 + flow, "w"); dot(42 + flow * 2, 51 + flow, "v");
    });
    const q = (u * 3) % 1;
    if (flow > 0.3) { dot(44, 40 + q * 8, "w"); }
    // 赤い実と葉
    part(() => { poly([[28, 23], [20, 19], [21, 25]], "C"); line(22, 21, 27, 23, "E"); });
    part(() => {
      ell(30, 22, 5, 5, "abcde");
      ell(35, 24, 3.5, 3.5, "abcde");
      dot(28, 20, "W"); dot(29, 19, "l"); dot(34, 23, "l"); dot(31, 24, "a"); dot(29, 24, "e");
    });
    // さじ
    const sx = 52 - dip * 7, sy = 29 + dip * 7;
    part(() => {
      seg(sx + 2, sy - 2, sx + 9, sy - 17, 1.3, 2.2, "23455W");
      ell(sx, sy + 1, 4.5, 5.5, "23455W");
      ell(sx - 0.5, sy + 1.5, 2.5, 3.5, "34");
    });
    if (flow > 0.6) { part(() => ell(sx - 1, sy + 3, 2.5, 2, "rstu"), "r"); }
    // 湯気と輝き
    for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k / 2) % 1;
      const x = 39 + k * 6, y = 25 - p * 13;
      for (let j = 0; j < 5; j++) if (flow > 0.2) glint(x + rnd(sin(j + p * 6) * 1.4), y - j, p > 0.6 ? "4" : "5");
    }
    sparkle(20, 34, rnd(Math.max(0, sin(t * TAU * 2) * 2)), "W");
    sparkle(27, 17, rnd(Math.max(0, -sin(t * TAU) * 3)));
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return fondant_chocolat_16bit;
},
function(){
const naga_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {
    const sway = sin(t * TAU) * 2.2;
    const skin = "FGHIJ";
    // とぐろ
    part(() => { seg(48, 55, 60, 50, 4, 2, skin); seg(60, 50, 59, 43, 2, 0.8, skin); });
    const coil = (cx, cy, rx, ry) => part(() => {
      ell(cx, cy, rx, ry, skin);
      for (let x = cx - rx + 4; x < cx + rx - 3; x += 5) {
        line(x, cy + 1, x + 2, cy + ry - 1, "n"); line(x + 1, cy + 1, x + 3, cy + ry - 2, "p");
      }
      for (let x = cx - rx + 4; x < cx + rx - 4; x += 4) { dot(x, cy - 2, "G"); dot(x + 1, cy - 3, "J"); }
    });
    coil(33, 55, 25, 7);
    coil(34, 47, 19, 6);
    part(() => {
      seg(34, 46, 34 + sway, 30, 6, 6, skin);
    });
    const hx = 34 + sway, hy = 25;
    // 扇形の頭巾
    part(() => {
      poly([[hx - 7, hy + 17], [hx - 25, hy + 3], [hx - 25, hy - 6], [hx - 18, hy - 14], [hx - 8, hy - 18], [hx + 8, hy - 18], [hx + 18, hy - 14], [hx + 25, hy - 6], [hx + 25, hy + 3], [hx + 7, hy + 17]], lin(hy - 18, hy + 17, "FGGHH"));
      for (const [dx, dy] of [[-22, -3], [-17, -11], [-9, -15], [9, -15], [17, -11], [22, -3]]) line(hx, hy + 10, hx + dx, hy + dy, "G");
    });
    // 左右六つの小さな頭
    const heads = [[-22, 0], [22, 0], [-17, -10], [17, -10], [-8, -15], [8, -15]];
    heads.forEach(([dx, dy], i) => {
      const bob = rnd(sin(t * TAU + i * 1.3));
      const x = hx + dx, y = hy + dy + bob;
      part(() => {
        ell(x, y, 4.6, 5, skin);
        ell(x, y + 3, 2.6, 2.4, "HIJ");
      });
      dot(x - 2, y - 1, "p"); dot(x + 2, y - 1, "p"); dot(x - 2, y, "K"); dot(x + 2, y, "K");
      dot(x, y - 3, "c");
      if ((t * 2 + i / 6) % 1 < 0.15) { dot(x, y + 6, "d"); dot(x - 1, y + 7, "d"); dot(x + 1, y + 7, "d"); }
    });
    // 腹の板
    part(() => {
      for (let k = 0; k < 6; k++) {
        const y = hy + 8 + k * 3.4, x = hx - sway * k / 6;
        ell(x, y, 5 - k * 0.25, 2, "mnopq");
      }
    });
    // 中央の頭
    part(() => {
      ell(hx, hy, 9, 9, skin);
      ell(hx, hy + 5, 6.5, 4.5, "HIIJJ");
    });
    const blink = t > 0.7 && t < 0.75;
    for (const d of [-1, 1]) {
      const ex = hx + d * 4;
      if (blink) line(ex - 1, hy, ex + 1, hy, "K");
      else {
        rect(ex - 1, hy - 1, 3, 3, "p"); rect(ex, hy - 1, 1, 3, "K"); dot(ex - 1, hy - 1, "W");
      }
      line(ex - 2, hy - 3, ex + 2, hy - 3 - d, "F"); line(ex - 2, hy - 3, ex + 2, hy - 3 + d, "F");
      dot(hx + d * 2, hy + 4, "F");
    }
    line(hx - 3, hy + 7, hx + 3, hy + 7, "F");
    dot(hx - 2, hy + 8, "W"); dot(hx + 2, hy + 8, "W");
    if (t % 0.5 < 0.2) { line(hx, hy + 8, hx, hy + 11, "c"); dot(hx - 1, hy + 12, "c"); dot(hx + 1, hy + 12, "c"); }
    // 冠と宝石
    part(() => {
      poly([[hx - 7, hy - 6], [hx - 6, hy - 12], [hx - 3, hy - 9], [hx, hy - 15], [hx + 3, hy - 9], [hx + 6, hy - 12], [hx + 7, hy - 6]], lin(hy - 15, hy - 6, "noopq"));
      ell(hx, hy - 8, 2, 2.3, "abde");
    });
    dot(hx - 1, hy - 9, "W");
    sparkle(hx + 1, hy - 14, rnd(Math.max(0, sin(t * TAU * 2) * 3)));
    sparkle(14, 46, rnd(Math.max(0, sin(t * TAU + 3) * 2)), "J");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return naga_16bit;
},
function(){
const bathrobe_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {  
    const sw = rnd(sin(t * TAU) * 1.6);  
    const towel = (x, y) => (x * 3 + y * 5) % 11 === 0 ? "4" : (x + y * 3) % 13 === 0 ? "W" : null;  
    const cloth = (x0, x1) => { const c = cyl(x0, x1, "3455W"); return (x, y) => towel(x, y) || c(x, y); };  
    // 袖  
    for (const d of [-1, 1]) {  
      const x = v => 34 + d * v * 0.9;  
      part(() => {  
        poly([[x(10), 17], [x(18), 21], [x(26) + sw * 0.5, 41], [x(27) + sw * 0.5, 46], [x(18) + sw * 0.5, 49], [x(12), 32]], cloth(d < 0 ? 7 : 46, d < 0 ? 22 : 61));  
      });  
      part(() => poly([[x(17) + sw * 0.5, 43], [x(27) + sw * 0.5, 40], [x(28) + sw * 0.5, 46], [x(18) + sw * 0.5, 50]], cloth(d < 0 ? 6 : 50, d < 0 ? 18 : 62)));  
    }  
    // 身頃と裾  
    part(() => {  
      poly([[23, 15], [45, 15], [49, 20], [47, 37], [51 + sw, 57], [43 + sw, 59], [34 + sw, 57], [25 + sw, 59], [17 + sw, 57], [21, 37], [19, 20]], cloth(16, 52));  
      line(30, 44, 27 + sw, 56, "3"); line(40, 44, 44 + sw, 55, "3"); line(36, 42, 36 + sw, 57, "3");  
    });  
    // 胸元  
    part(() => poly([[27, 14], [41, 14], [34, 33]], lin(14, 33, "XYZ")));  
    // 襟  
    part(() => {  
      poly([[22, 16], [28, 12], [31, 22], [39, 33], [36, 38], [27, 28]], cloth(22, 38));  
      line(27, 15, 34, 29, "3");  
    });  
    part(() => {  
      poly([[46, 16], [40, 12], [37, 22], [27, 35], [31, 39], [42, 28]], cloth(27, 47));  
      line(41, 15, 34, 29, "3");  
    });  
    // ポケット  
    part(() => { rect(39, 47, 8, 7, "5"); rect(39, 47, 8, 2, "W"); rect(46, 49, 1, 5, "4"); });  
    // 腰紐  
    part(() => { rect(21, 36, 27, 6, lin(36, 42, "MNOP")); rect(21, 39, 27, 1, "N"); });  
    const k = sin(t * TAU - 1) * 2.5;  
    part(() => { seg(27, 40, 24 + k, 55, 2.2, 2.6, "MNOP"); line(23 + k, 56, 23 + k, 58, "O"); line(25 + k, 56, 25 + k, 58, "O"); });  
    part(() => { seg(29, 40, 31 + k * 0.7, 51, 2.2, 2.4, "MNOP"); });  
    part(() => { ell(23, 37, 4.5, 3, "MNOPP"); });  
    part(() => { ell(33, 37, 4.5, 3, "MNOPP"); });  
    part(() => { ell(28, 39, 3, 3.5, "MNOP"); });  
    // 湯気  
    for (let i = 0; i < 3; i++) {  
      const q = (t * 2 + i / 3) % 1;  
      const x = [13, 55, 50][i] + sin(q * 6 + i) * 2, y = [22, 23, 14][i] - q * 9;  
      if (q < 0.85) part(() => { ell(x, y, 2.6 - q, 2.2 - q * 0.8, "45WW"); ell(x + 1.5, y - 2.5, 1.5 - q, 1.5 - q, "5W"); }, "2");  
    }  
    sparkle(45, 24, rnd(Math.max(0, sin(t * TAU) * 2)));  
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return bathrobe_16bit;
},
function(){
const horned_lizard_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {
    const u = (t + 0.1) % 1;
    const bury = ease(u, 0.3, 0.55) - ease(u, 0.8, 0.97);
    const wig = bury > 0.02 && u < 0.62 ? rnd(sin(t * TAU * 8) * 1.4) : 0;
    const oy = rnd(bury * 6), ox = wig;
    const skin = "6678899";
    const P = (x, y) => [x + ox, y + oy];
    const shape = (pts, c) => poly(pts.map(p => P(p[0], p[1])), c);
    // 尾
    part(() => shape([[5, 45], [16, 35], [22, 42], [14, 45]], "7"));
    // 奥の脚
    for (const x of [21, 41]) part(() => { seg(x + ox, 43 + oy, x - 5 + ox, 50 + oy, 3, 2, "667"); });
    // 棘
    for (const [x, y] of [[14, 32], [20, 27], [27, 24], [34, 24], [40, 27]]) {
      part(() => { shape([[x - 3, y + 6], [x - 1, y - 3], [x + 4, y + 4]], "8"); line(x - 1 + ox, y - 2 + oy, x + ox, y + 3 + oy, "0"); });
    }
    // 胴
    part(() => {
      ell(28 + ox, 38 + oy, 18, 12, skin);
      for (const [x, y] of [[19, 34], [28, 32], [36, 34], [23, 39], [32, 39], [17, 41]]) {
        ell(x + ox, y + oy, 2.5, 1.8, "s"); dot(x - 1 + ox, y - 2 + oy, "9"); dot(x + ox, y - 2 + oy, "0");
      }
      for (let x = 13; x <= 43; x += 4) shape([[x - 2, 45], [x + 2, 45], [x, 49]], "9");
    });
    // 頭の角
    const horn = (a, b, c) => part(() => {
      shape([a, b, c], "w");
      line(b[0] + ox, b[1] + oy, (a[0] + c[0]) / 2 + ox, (a[1] + c[1]) / 2 + oy, "0");
    });
    horn([41, 29], [33, 17], [47, 27]);
    horn([47, 27], [44, 13], [53, 28]);
    horn([53, 28], [57, 17], [56, 31]);
    // 頭
    part(() => {
      shape([[39, 30], [46, 26], [55, 29], [63, 38], [61, 42], [53, 46], [42, 45], [37, 38]], lin(26 + oy, 46 + oy, "67889"));
      line(49 + ox, 42 + oy, 61 + ox, 40 + oy, "s");
      dot(60 + ox, 37 + oy, "r");
    });
    horn([40, 43], [34, 49], [46, 45]);
    const blink = (u > 0.62 && u < 0.68) || (u > 0.72 && u < 0.76);
    part(() => {
      ell(50 + ox, 34 + oy, 4, 4, blink ? "7889" : "nopq");
    }, "r");
    if (blink) line(47 + ox, 35 + oy, 53 + ox, 35 + oy, "K");
    else { ell(51 + ox, 34 + oy, 1.8, 2.6, "K"); dot(50 + ox, 33 + oy, "W"); }
    // 手前の脚
    for (const x of [23, 45]) {
      part(() => {
        seg(x + ox, 44 + oy, x + 4 + ox, 52 + oy, 3.5, 2.5, "78899");
        for (const d of [-1, 2, 5]) line(x + 4 + ox, 52 + oy, x + 3 + d + ox, 55 + oy, "8");
      });
    }
    // 砂
    const h = 53 - bury * 8;
    part(() => {
      poly([[5, 60], [7, 56], [14, h + 1], [22, h + 3], [30, h - 1], [40, h + 2], [48, h], [56, 54 - bury * 3], [62, 58], [61, 61], [6, 61]], lin(h, 61, "78899"));
      for (let i = 0; i < 26; i++) dot(9 + (i * 17) % 50, 55 + (i * 7) % 6, i % 3 ? "7" : "0");
    }, "6");
    if (wig !== 0) for (let i = 0; i < 6; i++) {
      const q = (t * 8 + i / 6) % 1;
      part(() => rect(10 + i * 9 + rnd(sin(i) * 3), h - 2 - sin(q * Math.PI) * 6, 2, 2, "8"), "6");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return horned_lizard_16bit;
},
function(){
const turkish_delight_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {
    // 銀の小皿
    part(() => {
      ell(34, 50, 29, 11, "22344");
      ell(34, 48, 27, 9.5, "34455W");
      ell(34, 48, 21, 6.5, "2344");
    });
    for (let a = 0; a < 16; a++) dot(34 + cos(a / 16 * TAU) * 24, 48 + sin(a / 16 * TAU) * 8, a % 2 ? "W" : "2");
    const pink = ["T", "U", "l", "c"], green = ["C", "D", "E", "B"], gold = ["o", "p", "q", "n"];
    const cubes = [[13, 34, pink, 0], [41, 34, gold, 1], [27, 37, green, 2], [20, 23, gold, 3], [35, 23, pink, 4], [28, 12, green, 5]];
    const order = [0, 1, 2, 3, 4, 5];
    for (const i of order) {
      const [x, y0, c, k] = cubes[i];
      const q = (t * 2 - k / 6 + 2) % 1;
      const hop = q < 0.25 ? rnd(sin(q * 4 * Math.PI) * 2.5) : 0;
      const y = y0 - hop;
      part(() => {
        poly([[x, y + 5], [x + 5, y], [x + 16, y], [x + 11, y + 5]], c[2]);
        poly([[x, y + 5], [x + 11, y + 5], [x + 11, y + 15], [x, y + 15]], c[1]);
        poly([[x + 11, y + 5], [x + 16, y], [x + 16, y + 10], [x + 11, y + 15]], c[0]);
        rect(x + 1, y + 13, 10, 2, c[0]);
        // 透ける光
        rect(x + 2, y + 8, 5, 4, q < 0.5 ? c[2] : c[1]);
        line(x + 1, y + 6, x + 1, y + 12, c[2]);
        line(x + 1, y + 5, x + 10, y + 5, "W");
        for (const [dx, dy] of [[5, 2], [8, 3], [12, 1], [9, 1], [3, 4], [8, 9], [4, 13], [13, 7], [14, 4], [2, 7], [9, 12]]) dot(x + (dx + k * 3) % 15, y + (dy + k) % 14, "W");
        dot(x + 12, y + 7, c[3]);
      }, c[3]);
      if (q > 0.05 && q < 0.3) sparkle(x + 3, y + 8, q > 0.12 && q < 0.22 ? 3 : 2, "0");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return turkish_delight_16bit;
},
function(){
const tobi_worker_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    1: "#4a4a66", 2: "#6f7393", 3: "#9aa0bc", 4: "#c6cce0", 5: "#eef1fa",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c",
    f: "#9c3c12", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", q: "#fff6b8",
    r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a", v: "#d99a5c", w: "#f0c58c",
    A: "#123f33", B: "#1f6b45", C: "#329a52", D: "#62c45a", E: "#a8e66e",
    F: "#0f4a50", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4",
    L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff",
    Q: "#3c1450", R: "#6a2074", S: "#9c2f8c", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0",
    V: "#b0664a", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80",
    6: "#8a6a3e", 7: "#b89458", 8: "#dcbc7c", 9: "#f4dfa8", 0: "#fff3d4"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  const base = new Array(S * S), layers = [new Array(S * S), new Array(S * S)];
  let g = base, depth = 0;
  const post = [];

  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { put(rnd(x), rnd(y), c); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
  }
  const paintOf = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    const fn = paintOf(c);
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, fn(x + i, y + j));
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    });
  }
  function poly(p, c) {
    const fn = paintOf(c);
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
      return inside ? fn(x, y) : null;
    });
  }
  // 太さのある線。ramp が複数文字なら筒状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ddx + (y - y0) * ddy) / L2, 0, 1);
      const px = x - x0 - t * ddx, py = y - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      const v = 0.5 - (px * 0.6 + py * 0.8) / (r || 1) * 0.6;
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(rnd(x1) - rnd(x0)), Math.abs(rnd(y1) - rnd(y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 左に光が当たる円柱の陰影
  function cyl(x0, x1, ramp) {
    const tone = [0.5, 0.75, 1, 0.85, 0.65, 0.55, 0.45, 0.3, 0.15, 0];
    return x => ramp[rnd(tone[clamp(Math.floor((x - x0) / (x1 - x0 + 1) * 10), 0, 9)] * (ramp.length - 1))];
  }
  // 上が明るい縦の階調
  function lin(y0, y1, ramp) {
    return (x, y) => ramp[rnd((1 - clamp((y - y0) / (y1 - y0 || 1), 0, 1)) * (ramp.length - 1))];
  }
  // 部品を別レイヤーに描き、輪郭線を付けて重ねる
  function part(fn, edge = "K") {
    const under = g, layer = layers[depth++];
    layer.fill("");
    g = layer;
    fn();
    g = under;
    depth--;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (layer[i]) under[i] = layer[i];
      else if (under[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) under[i] = edge;
    }
  }
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function sparkle(x, y, r, c = "p") {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 文字列の図案を貼る
  function stamp(x, y, rows, map) {
    x = rnd(x); y = rnd(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map ? map[row[i]] || row[i] : row[i]);
    });
  }

  function scene(t) {
    const step = sin(t * TAU * 2);
    const bob = rnd(Math.abs(cos(t * TAU * 2)) * -1.4);
    const tilt = sin(t * TAU) * 4;
    // 鋼の梁
    part(() => {
      rect(5, 55, 58, 3, "3"); rect(5, 55, 58, 1, "4");
      rect(7, 58, 54, 3, "1");
      rect(5, 61, 58, 2, "2"); rect(5, 61, 58, 1, "3");
      for (let x = 10; x < 60; x += 8) { rect(x, 59, 2, 1, "4"); dot(x, 56, "1"); }
    });
    // 脚
    const leg = (hipx, footx, lift, shade) => {
      part(() => {
        const ky = 45 - lift;
        seg(hipx, 37 + bob, (hipx + footx) / 2 + (footx - 34) * 0.35, ky, 4.5, 6.5, shade);
        seg((hipx + footx) / 2 + (footx - 34) * 0.35, ky, footx, 50 - lift, 6, 2.5, shade);
      });
      part(() => { rect(footx - 3, 49 - lift, 6, 5, shade[1]); rect(footx - 3, 49 - lift, 6, 1, "o"); rect(footx - 3, 52 - lift, 9, 3, "y"); rect(footx - 2, 52 - lift, 5, 1, "z"); });
    };
    leg(31, 25 + step * 3, Math.max(0, step) * 4, "LLMM");
    leg(38, 43 - step * 3, Math.max(0, -step) * 4, "LMMN");
    // 胴
    part(() => {
      poly([[27, 24 + bob], [41, 24 + bob], [42, 37 + bob], [27, 37 + bob]], cyl(27, 42, "1234"));
      poly([[31, 24 + bob], [37, 24 + bob], [34, 30 + bob]], "5");
      line(34, 30 + bob, 34, 36 + bob, "1");
    });
    // 腕
    for (const d of [-1, 1]) {
      const hy = 29 + d * tilt + bob;
      part(() => {
        seg(34 + d * 6, 27 + bob, 34 + d * 16, 29 + bob + d * tilt * 0.5, 3.8, 3.2, "1234");
        seg(34 + d * 16, 29 + bob + d * tilt * 0.5, 34 + d * 23, hy - 2, 3, 2.5, "VXYZ");
      });
      part(() => ell(34 + d * 25, hy - 3, 3.3, 3.3, "VXYYZ"));
    }
    // 腰道具
    part(() => { rect(26, 35 + bob, 17, 4, "s"); rect(26, 35 + bob, 17, 1, "u"); rect(32, 35 + bob, 4, 4, "o"); dot(33, 36 + bob, "q"); });
    const sw = sin(t * TAU * 2 - 1) * 2;
    part(() => { poly([[25, 38 + bob], [31, 38 + bob], [30 + sw, 46 + bob], [24 + sw, 45 + bob]], "t"); line(25, 40 + bob, 30, 40 + bob, "v"); });
    part(() => { seg(27, 38 + bob, 26 + sw, 35 + bob, 1, 1, "4"); });
    part(() => { seg(41, 39 + bob, 43 + sw, 46 + bob, 1.6, 1.6, "2345"); rect(41 + sw, 45 + bob, 5, 3, "3"); });
    // 頭
    part(() => ell(34, 16 + bob, 10, 9.5, "VXYYZ"));
    part(() => {
      poly([[24, 14 + bob], [25, 8 + bob], [31, 5 + bob], [39, 6 + bob], [44, 11 + bob], [44, 14 + bob]], lin(5 + bob, 14 + bob, "rst"));
      rect(24, 13 + bob, 3, 6, "s"); rect(42, 13 + bob, 3, 5, "s");
    });
    part(() => { rect(23, 11 + bob, 23, 4, cyl(23, 45, "345W")); });
    const tail = sin(t * TAU * 3) * 2;
    part(() => { poly([[45, 12 + bob], [54, 9 + bob + tail], [55, 13 + bob + tail], [46, 15 + bob]], "5"); poly([[45, 14 + bob], [52, 16 + bob + tail], [50, 19 + bob + tail], [45, 16 + bob]], "4"); });
    const blink = t > 0.6 && t < 0.65;
    for (const x of [29, 37]) {
      rect(x, (blink ? 19 : 17) + bob, 2, blink ? 1 : 4, "K"); if (!blink) dot(x, 17 + bob, "W");
      line(x - 1, 16 + bob, x + 2, 16 + bob, "r");
    }
    dot(27, 21 + bob, "e"); dot(28, 21 + bob, "e"); dot(40, 21 + bob, "e"); dot(41, 21 + bob, "e");
    line(32, 23 + bob, 36, 23 + bob, "a");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, o = i * 4;
      let c = base[i];
      if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
      if (c) {
        const p = RGB[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base; depth = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f / N, f);
    flush();
    return canvas;
  };
})();
return tobi_worker_16bit;
}
]);
