window.pixelBatch("4771-16bit",[
function(){
const ear_pick_16bit = (() => {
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
    const a = t * TAU;
    const puff = sin(a * 2) * 1.3;
    const sway = sin(a) * 1.5;
    // 竹の柄
    part(() => {
      seg(16, 54, 42, 27, 2.8, 2.8, "mnoij");
      seg(16, 54, 12, 56, 3, 2.4, "mnoij");
    });
    part(() => { ell(10, 55, 5, 5.5, "mnoij"); ell(9, 54, 2.5, 3, "gn"); });
    dot(7, 52, "q");
    for (const k of [0.3, 0.55]) {
      const x = 16 + 26 * k, y = 54 - 27 * k;
      part(() => seg(x - 2, y - 2, x + 2, y + 2, 1.2, 1.2, "tu"), "s");
    }
    // 結び紐と飾り
    part(() => { seg(30, 40, 36, 34, 3.2, 3.2, "bcde"); });
    part(() => { line(33, 40, 36 + sway, 48, "c"); line(34, 40, 37 + sway, 48, "b"); });
    part(() => { ell(37 + sway, 51, 4, 4, "mnopq"); line(34 + sway, 51, 40 + sway, 51, "n"); dot(37 + sway, 54, "r"); });
    part(() => { for (const d of [-2, 0, 2]) line(37 + sway + d * 0.5, 55, 37 + sway * 1.5 + d, 61, d ? "c" : "d"); });
    // 梵天
    const cx = 45, cy = 22;
    part(() => {
      for (let i = 0; i < 14; i++) {
        const b = i / 14 * TAU + a / 14 * 3;
        const r = 10.5 + (i % 2) * 1.5 + puff;
        ell(cx + cos(b) * r, cy + sin(b) * r, 3.6, 3.6, "34455WW");
      }
      ell(cx, cy, 12 + puff, 12 + puff, "34455WW");
    }, "2");
    // くるくる回る毛の流れ
    for (let i = 0; i < 7; i++) {
      const b = a + i / 7 * TAU;
      for (let k = 0; k < 6; k++) {
        const r = 3 + k * 1.5 + (i % 2), th = b + k * 0.22;
        dot(cx + cos(th) * r, cy + sin(th) * r, k < 3 ? "4" : i % 2 ? "3" : "W");
      }
    }
    ell(cx - 4, cy - 5, 3.5, 3, "W");
    sparkle(16, 16, rnd(Math.max(0, sin(a * 2) * 3)));
    sparkle(54, 44, rnd(Math.max(0, -sin(a * 2) * 3)));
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
return ear_pick_16bit;
},
function(){
const trajectory_aim_16bit = (() => {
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
    const pulse = sin(t * TAU * 2);  
    // 着地点の輪  
    const rx = 13 + pulse * 1.6, ry = 6 + pulse * 0.8;  
    part(() => {  
      const cx = 46, cy = 52;  
      area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {  
        const d = Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);  
        if (d <= 1.02 && d > 0.7) return y < cy - 1 ? "e" : y > cy + 2 ? "b" : "d";  
        if (d <= 0.36) return y < cy ? "d" : "c";  
        return null;  
      });  
    });  
    for (const [dx, dy, ax, ay] of [[-1, 0, 1, 0], [1, 0, -1, 0]]) {  
      const x = 46 + dx * (rx + 1), y = 52 + dy * ry;  
      part(() => poly([[x, y - 3], [x + ax * 4, y + 0.5], [x, y + 4]], "p"));  
    }  
    // 点線の弧  
    const curve = q => [21 + 26 * q, (1 - q) * (1 - q) * 25 + 2 * q * (1 - q) * -10 + q * q * 52];  
    for (let i = 0; i < 8; i++) {  
      const q = (i + (t * 4) % 1) / 8.6 + 0.05;  
      if (q > 0.93) continue;  
      const [x, y] = curve(q);  
      part(() => ell(x, y, 2.3, 2.3, "45WW"));  
    }  
    // 手元の玉と手  
    part(() => { seg(9, 57, 15, 47, 4.5, 4, "LMMN"); line(9, 50, 17, 55, "o"); line(9, 51, 17, 56, "n"); });  
    part(() => ell(19, 33, 8, 8, "fghij"));  
    line(13, 36, 23, 28, "f"); line(14, 37, 24, 29, "j");  
    dot(16, 29, "0"); dot(15, 29, "0"); dot(15, 30, "0");  
    // 玉を下から包む手のひらと指  
    part(() => { ell(18, 43, 8, 5, "VXYYZ"); });  
    part(() => { seg(12, 43, 9, 37, 2.6, 1.9, "VXYZ"); });  
    for (const [x, y] of [[29, 34], [29, 38], [27, 42]]) part(() => { seg(22, y + 4, x - 1, y + 1, 2.2, 1.9, "VXYZ"); seg(x - 1, y + 1, x - 2, y - 2, 1.8, 1.5, "XYZ"); });  
    sparkle(54, 30, rnd(Math.max(0, sin(t * TAU * 2 + 1) * 3)));  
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
return trajectory_aim_16bit;
},
function(){
const spoonbill_16bit = (() => {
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
    const sw = sin(t * TAU);
    const bob = rnd(Math.abs(sw) * 1.4);
    // 浅瀬
    part(() => {
      ell(34, 56, 27, 6.5, "NOOP");
      ell(33, 57, 20, 3.5, "N");
    }, "M");
    // 水の輪
    const bx = 48 + sw * 5;
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k / 2) % 1;
      for (let a = 0; a < 40; a++) {
        const x = bx + 3 + cos(a / 40 * TAU) * (3 + q * 11), y = 56 + sin(a / 40 * TAU) * (1.5 + q * 3.5);
        if (x > 6 && x < 61) dot(x, y, q < 0.6 ? "W" : "P");
      }
    }
    // 脚
    for (const [x, c] of [[20, "x"], [28, "y"]]) part(() => {
      seg(x + 1, 38, x - 2, 47, 1.3, 1.1, c); seg(x - 2, 47, x + 1, 55, 1.1, 1.1, c);
      line(x - 2, 56, x + 5, 56, c);
    });
    // 尾と胴
    part(() => { poly([[7, 40], [15, 28], [22, 36], [10, 42]], lin(28, 42, "45W")); });
    part(() => ell(24, 32 + bob * 0.5, 16, 11, "3455WW"));
    part(() => {
      poly([[14, 27 + bob], [27, 26 + bob], [34, 32 + bob], [25, 38 + bob], [10, 38 + bob], [16, 34 + bob]], lin(26, 39, "45W"));
      line(16, 32 + bob, 30, 31 + bob, "3"); line(17, 35 + bob, 27, 34 + bob, "3");
    }, "2");
    // 首
    const hx = 43 + rnd(sw * 1.5), hy = 20 + bob * 2;
    part(() => {
      seg(34, 30, 40, 19 + bob, 5, 3.5, "455W");
      seg(40, 19 + bob, hx, hy, 3.5, 4.5, "455W");
    });
    // 冠羽
    part(() => { seg(hx - 3, hy - 3, hx - 12, hy - 8 + rnd(sw), 2, 0.6, "45W"); seg(hx - 4, hy - 1, hx - 12, hy - 2, 1.5, 0.6, "45W"); }, "2");
    part(() => ell(hx, hy, 6.5, 6, "3455WW"));
    // へら状のくちばし
    const tx = bx + 4, ty = 46 + bob;
    part(() => {
      seg(hx + 5, hy + 1, hx + (tx - hx) * 0.55 + 5, hy + (ty - hy) * 0.4, 2.8, 1.8, "xyzk");
      seg(hx + (tx - hx) * 0.55 + 5, hy + (ty - hy) * 0.4, tx, ty, 1.8, 1.6, "xyzk");
      ell(tx, ty + 3, 4.4, 5, "xyzk");
      dot(tx - 1, ty + 1, "3"); dot(tx - 2, ty + 2, "k");
    });
    dot(tx, ty + 6, "o"); dot(tx + 1, ty + 5, "o");
    rect(hx - 2, hy - 2, 3, 3, "K"); dot(hx - 2, hy - 2, "W"); line(hx + 1, hy, hx + 3, hy, "x");
    dot(hx - 2, hy + 2, "U"); dot(hx - 3, hy + 2, "U");
    for (const d of [-1, 1]) { glint(bx + d * 6, 53 - Math.abs(sw) * 2, "P"); glint(bx + d * 8, 51, "W"); }
    sparkle(10, 53, rnd(Math.max(0, sin(t * TAU * 2) * 2)));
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
return spoonbill_16bit;
},
function(){
const sleipnir_16bit = (() => {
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
    const ph = t * TAU * 2;
    const bob = rnd(sin(ph) * 1.5);
    const hair = "23455W";
    // 足元の風
    const wind = (cx, cy, r, a0, c) => {
      for (let k = 0; k < 18; k++) {
        const a = a0 + k * 0.2, rr = r * (1 - k / 30);
        glint(cx + cos(a) * rr, cy + sin(a) * rr * 0.5, k < 6 ? "J" : c);
      }
    };
    // 八本の脚
    const leg = (rootx, i, col, hoof, dir) => part(() => {
      const p = ph - i * 0.8;
      const swing = sin(p) * 2.5, lift = Math.max(0, cos(p)) * 5;
      const kx = rootx + dir * 2 + swing * 0.5, ky = 45 + bob - lift * 0.4;
      const fx = rootx + dir * 2.5 + swing - (dir > 0 ? lift * 0.4 : 0), fy = 55 - lift;
      seg(rootx, 36 + bob, kx, ky, 2.6, 1.4, col);
      seg(kx, ky, fx, fy, 1.2, 1, col);
      rect(fx - 1, fy + 1, 4, 3, hoof);
    });
    // 奥の四本
    [17, 26, 36, 45].forEach((x, i) => leg(x, i * 2 + 1, "1", "x", i % 2 ? 1 : -1));
    // 尾
    const fl = sin(ph) * 2;
    part(() => {
      seg(15, 30 + bob, 8, 31 + bob + fl, 4, 4.5, hair);
      seg(8, 31 + bob + fl, 7, 42 - fl, 4.5, 1, hair);
      line(13, 30 + bob, 7, 35 + bob + fl, "W");
    });
    // 胴と首
    part(() => {
      ell(28, 31 + bob, 15, 7.5, "23344");
      ell(18, 30 + bob, 8, 7.5, "23344");
      ell(38, 30 + bob, 8, 8, "23344");
      seg(40, 27 + bob, 47, 17 + bob, 6, 4.2, "23344");
    });
    // 手前の四本
    [12, 21, 31, 40].forEach((x, i) => leg(x, i * 2, "3455", "y", i % 2 ? 1 : -1));
    // 頭
    part(() => {
      seg(47, 16 + bob, 56, 25 + bob, 5, 3, "22344");
      seg(55, 24 + bob, 57, 26 + bob, 3, 2.6, "1223");
      poly([[45, 13 + bob], [45, 5 + bob], [50, 12 + bob]], "3");
      line(46, 8 + bob, 47, 12 + bob, "U");
    });
    rect(50, 17 + bob, 2, 3, "L"); dot(50, 17 + bob, "P"); dot(56, 26 + bob, "x");
    line(48, 15 + bob, 53, 17 + bob, "1");
    // たてがみ
    part(() => {
      for (let i = 0; i < 5; i++) {
        const x = 44 - i * 3, y = 11 + bob + i * 3.6;
        const w = sin(ph - i * 1.1) * 2;
        seg(x + 1, y + 1, x - 5, y - 1 + w, 2.4, 1.6, hair);
        seg(x - 5, y - 1 + w, x - 11, y + 1 + w, 1.6, 0.5, hair);
      }
      seg(47, 11 + bob, 53, 15 + bob, 2, 0.7, hair);
    });
    wind(16, 57, 10, ph, "O");
    wind(43, 58, 12, ph + 2.5, "O");
    wind(31, 59, 7, -ph, "P");
    for (let i = 0; i < 3; i++) {
      const q = (t * 3 + i / 3) % 1;
      const x = 20 - q * 12, y = 13 + i * 6;
      for (let k = 0; k < 6; k++) glint(x + k, y, k > 3 ? "P" : "O");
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
return sleipnir_16bit;
},
function(){
const riders_jacket_16bit = (() => {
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
    const flap = rnd(Math.max(0, sin(t * TAU)) * 2.5);  
    const leather = "xyyzk";  
    // 袖  
    for (const d of [-1, 1]) {  
      const x = v => 34 + d * v * 0.93;  
      part(() => {  
        poly([[x(11), 14], [x(20), 17], [x(26), 31], [x(29), 52], [x(21), 55], [x(17), 38], [x(14), 30]], (px, py) => d < 0 ? (px < x(23) ? "z" : "y") : (px > x(23) ? "x" : "y"));  
        line(x(19), 20, x(24), 33, d < 0 ? "k" : "z"); line(x(24), 34, x(26), 48, d < 0 ? "k" : "z");  
        line(x(19), 36, x(24), 34, "x");  
      });  
      part(() => { poly([[x(21), 50], [x(29), 47], [x(30), 53], [x(22), 56]], "y"); });  
      for (let k = 0; k < 3; k++) dot(x(23 + k * 2), 53 - k, "4");  
    }  
    // 身頃  
    part(() => {  
      poly([[22, 13], [46, 13], [50, 20], [46, 36], [48, 57], [20, 57], [22, 36], [18, 20]], (x, y) => x < 24 ? "z" : x > 43 ? "x" : "y");  
      line(23, 20, 25, 34, "k"); line(24, 40, 23, 52, "z"); line(44, 40, 45, 52, "z");  
      line(30, 28, 27, 44, "z");  
    });  
    // 裾の帯  
    part(() => { rect(19, 53, 31, 7, cyl(19, 49, "xyzk")); rect(19, 55, 31, 1, "x"); });  
    part(() => { rect(29, 54, 7, 5, "3"); rect(29, 54, 7, 1, "5"); rect(31, 56, 3, 2, "x"); });  
    // 中の服  
    part(() => poly([[29, 12], [40, 12], [36, 27]], lin(12, 27, "cde")));  
    // 襟と折り返し  
    part(() => {  
      poly([[28, 11], [22, 13 - flap * 0.3], [16 - flap, 20 - flap], [23, 23], [20, 27], [34, 34], [31, 22]], lin(11, 34, "yzk"));  
      line(27, 14, 18 - flap, 20 - flap, "k");  
    }, "x");  
    part(() => {  
      poly([[40, 11], [46, 13 - flap * 0.3], [52 + flap, 20 - flap], [45, 23], [48, 27], [34, 34], [37, 22]], lin(11, 34, "yyz"));  
      line(41, 14, 50 + flap, 20 - flap, "k");  
    }, "x");  
    // 斜めの銀ファスナー  
    part(() => {  
      seg(39, 30, 29, 52, 1.6, 1.6, "2");  
      for (let k = 0; k <= 10; k++) dot(39 - k, 30 + k * 2.2, k % 2 ? "5" : "3");  
    });  
    part(() => { rect(37, 29, 4, 3, "5"); seg(40, 32, 42, 37, 1.2, 1.5, "345W"); });  
    part(() => { seg(23, 43, 29, 40, 1.2, 1.2, "3"); dot(24, 43, "W"); dot(26, 42, "1"); dot(28, 41, "W"); });  
    part(() => { seg(39, 47, 45, 46, 1.2, 1.2, "3"); dot(40, 47, "W"); dot(42, 47, "1"); dot(44, 46, "W"); });  
    // 鋲  
    const studs = [[19 - flap, 20 - flap], [23, 26], [21, 16], [47, 16], [49 + flap, 20 - flap], [45, 26], [15, 22], [53, 22]];  
    for (const [x, y] of studs.slice(0, 6)) part(() => { rect(x, y, 2, 2, "4"); dot(x, y, "W"); dot(x + 1, y + 1, "2"); }, "x");  
    for (const [x, y] of [[17, 18], [22, 15], [46, 15], [51, 18]]) { dot(x, y, "4"); dot(x + 1, y, "2"); }  
    // 金具が順に光る  
    const spots = [[19 - flap, 20 - flap], [47, 16], [39, 30], [45, 26], [33, 43], [32, 55], [23, 26]];  
    const q = (t * spots.length) % 1, i = Math.floor(t * spots.length);  
    sparkle(spots[i][0], spots[i][1], q < 0.2 ? 2 : q < 0.65 ? 4 : 2, "P");  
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
return riders_jacket_16bit;
},
function(){
const kakinoha_sushi_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const wood = ["#7a4a26", "#a9693a", "#cf925a", "#e8b77c", "#f6d49c"];
  const green = ["#153d2c", "#20583a", "#2f7a47", "#4a9b52", "#7cbc62"];
  const red = ["#6b1f22", "#9b2f25", "#c64a28", "#e2702f", "#f4a043"];
  // 箱の奥と内側
  poly([[11, 15], [59, 15], [64, 45], [6, 45]], wood[2]);
  poly([[14, 19], [56, 19], [60, 45], [10, 45]], "#6a3d24");
  line(12, 16, 58, 16, wood[4]);
  function parcel(x, y, w, h, r) {
    part(() => {
      rr(x, y, w, h, 2, r);
      line(x + 2, y + h - 3, x + w - 3, y + 2, r[4]);
      for (let k = 4; k < w - 3; k += 4) {
        const yy = y + h - 3 - k * (h - 5) / (w - 5);
        line(x + 2 + k, yy, x + 2 + k, yy - 2, r[3]);
        line(x + 2 + k, yy, x + 4 + k, yy + 1, r[1]);
      }
    });
  }
  parcel(14, 20, 13, 13, green);
  parcel(29, 20, 13, 13, red);
  parcel(44, 20, 12, 13, green);
  parcel(11, 34, 14, 14, red);
  parcel(45, 34, 14, 14, red);
  // 開く包み：中の鯖寿司
  const open = ease(6, 16, f) - ease(34, 44, f);
  part(() => {
    rr(27, 34, 16, 14, 2, green);
  });
  if (open > 0.05) {
    part(() => {
      rr(29, 36, 12, 10, 3, ["#c9bfb0", "#e9e2d4", "#fffaf0"]);
    }, "#153d2c");
    part(() => {
      poly([[28, 40], [32, 36], [42, 36], [41, 41], [35, 43], [29, 44]], ["#b9596a", "#d98a90", "#f2b9ae"]);
      poly([[30, 39], [33, 36], [42, 36], [41, 38], [35, 39]], ["#3f5575", "#6d88a8", "#b8cbdc"]);
      line(33, 37, 34, 38, "#2b3a58"); line(37, 36, 38, 38, "#2b3a58"); line(40, 36, 41, 37, "#2b3a58");
      line(32, 41, 40, 39, "#fbe0d4");
    }, "#6b3540");
  }
  // ふた葉が奥の辺を支点にめくれる
  const tip = 47 - open * 26;
  const flap = [[27, 34], [43, 34], [43 + open * 3, tip - open * 2], [35, tip + 1], [27 - open * 3, tip - open * 2]];
  const inner = open > 0.55;
  part(() => {
    if (Math.abs(tip - 34) < 2) rect(27, 34, 16, 2, green[3]);
    else poly(flap, inner ? ["#4a8a4a", "#69a856", "#93c66c"] : green);
    line(35, 34, 35, tip, inner ? "#cfe59a" : green[4]);
    for (let k = 1; k < 4; k++) {
      const yy = 34 + (tip - 34) * k / 4, d = tip > 34 ? 3 : -3;
      line(35, yy, 31, yy + d, inner ? "#b5d684" : green[3]);
      line(35, yy, 39, yy + d, inner ? "#b5d684" : green[3]);
    }
  });
  // 箱の手前板
  part(() => {
    poly([[6, 48], [64, 48], [61, 61], [9, 61]], wood);
    rect(6, 47, 59, 3, wood[4]);
    line(7, 49, 63, 49, wood[1]);
    for (const x of [15, 27, 41, 53]) line(x, 54, x + 7, 54, wood[1]);
    line(20, 57, 34, 57, wood[1]); line(44, 58, 52, 58, wood[1]);
    for (const x of [11, 59]) { rect(x, 52, 2, 2, "#5a3320"); rect(x, 56, 2, 2, "#5a3320"); }
  });
  if (open > 0.95) spark(44, 37, f % 8 < 4 ? 2 : 1, "#ffe98a");
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kakinoha_sushi_16bit;
},
function(){
const butterfly_chair_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const iron = ["#1b1a24", "#34354a", "#585b76", "#8b90ad"];
  const cloth = ["#a56312", "#d28d18", "#f2b624", "#ffd643", "#ffee8a"];
  const t = f % 24;
  const sag = Math.round(Math.sin(t * Math.PI / 6) * 4 * Math.exp(-t / 9));
  const tip = Math.round(sag * 0.4);
  // 奥の脚
  path([[14, 15 + tip], [46, 62]], 1.4, 1.4, iron);
  path([[56, 15 + tip], [24, 62]], 1.4, 1.4, iron);
  // 布
  part(() => {
    poly([[10, 10 + tip], [17, 9 + tip], [27, 20 + sag], [35, 23 + sag], [43, 20 + sag], [53, 9 + tip], [60, 10 + tip],
      [59, 24], [61, 40 + tip], [57, 46 + tip], [46, 50 + sag], [35, 52 + sag], [24, 50 + sag], [13, 46 + tip], [9, 40 + tip], [11, 24]], cloth);
  });
  // 座面のくぼみと背もたれの影
  ell(35, 38 + sag, 17, 9, ["#b97412", "#cf8c18", "#e5a31e", "#f2b624", "#ffd643"]);
  ell(35, 37 + sag, 12, 5, ["#c07a14", "#d28d18", "#e5a31e"]);
  path([[15, 13 + tip], [21, 25], [24, 36 + sag]], 0.7, 0.7, "#c27c14");
  path([[55, 13 + tip], [49, 25], [46, 36 + sag]], 0.7, 0.7, "#c27c14");
  path([[11, 40 + tip], [22, 46 + sag], [35, 48 + sag], [48, 46 + sag], [59, 40 + tip]], 0.6, 0.6, "#fff0a0");
  for (let x = 17; x < 55; x += 4) on(x, 44 + sag + Math.round(3 * Math.sin((x - 13) / 44 * Math.PI)), "#9a5a10");
  // 革の先端ポケット
  for (const p of [[13, 11 + tip], [57, 11 + tip], [12, 42 + tip], [58, 42 + tip]]) {
    part(() => ell(p[0], p[1], 3.5, 3, ["#5a2f14", "#80461c", "#a9672c"]));
  }
  // 手前の脚
  part(() => {
    path([[12, 45 + tip], [50, 63]], 1.7, 1.7, iron);
  });
  part(() => {
    path([[58, 45 + tip], [20, 63]], 1.7, 1.7, iron);
  });
  for (const x of [20, 50]) part(() => ell(x, 63, 2.6, 1.8, iron));
  part(() => ell(35, 55, 2.4, 2.4, ["#585b76", "#8b90ad", "#e3e8ff"]));
  if (t > 3 && t < 9) { fx(5, 34, "#8b90ad"); fx(5, 35, "#8b90ad"); fx(5, 36, "#8b90ad"); fx(65, 34, "#8b90ad"); fx(65, 35, "#8b90ad"); fx(65, 36, "#8b90ad"); }
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return butterfly_chair_16bit;
},
function(){
const platform_door_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const white = ["#8d9ab8", "#b9c5da", "#dbe4f0", "#f3f7fc", "#ffffff"];
  const blue = ["#17336e", "#1f4ea0", "#2f74cc", "#55a2ea", "#9ed0ff"];
  const open = ease(6, 18, f) - ease(32, 44, f);
  const moving = (f >= 4 && f < 46);
  // ホームの床
  poly([[7, 48], [63, 48], [64, 62], [6, 62]], ["#5d6278", "#7c8298", "#9aa0b4", "#b4bacb"]);
  rect(7, 54, 57, 5, "#f4c21f");
  line(7, 54, 63, 54, "#ffe66a"); line(7, 58, 63, 58, "#b98a10");
  for (let x = 7; x < 62; x += 4) { rect(x + 1, 56, 2, 1, "#c99a12"); }
  line(6, 62, 64, 62, "#4a4e62");
  // 開口の奥の線路
  rect(19, 30, 33, 18, "#2e2c44");
  for (let x = 20; x < 52; x += 6) rect(x, 41, 3, 6, "#5a4034");
  line(19, 41, 51, 41, "#b9bfd2"); line(19, 45, 51, 45, "#8c92a8");
  // 引き戸
  const d = Math.round(open * 14);
  function door(x, w, inner) {
    if (w < 1) return;
    part(() => {
      rect(x, 27, w, 23, white);
      rect(x, 27, w, 4, blue[2]); line(x, 27, x + w - 1, 27, blue[4]);
      if (w > 5) {
        rect(x + 2, 33, w - 4, 9, "#9fd4f4");
        line(x + 2, 33, x + w - 3, 33, "#5b8fc0");
        line(x + 3, 40, x + Math.min(w - 4, 8), 35, "#ffffff");
      }
      rect(x, 45, w, 3, blue[1]);
      rect(inner, 27, 2, 23, "#3b4a72");
    });
  }
  door(19, 16 - d, 19 + 14 - d);
  door(35 + d, 17 - d, 35 + d);
  // 戸袋
  for (const x of [7, 49]) {
    part(() => {
      rr(x, 23, 15, 29, 2, white);
      rect(x, 23, 15, 6, blue[2]);
      line(x + 1, 23, x + 13, 23, blue[4]); line(x, 28, x + 14, 28, blue[0]);
      rect(x + 2, 33, 11, 10, "#c7d3e8");
      line(x + 2, 33, x + 12, 33, "#8d9ab8");
      for (let k = 36; k < 43; k += 3) line(x + 4, k, x + 10, k, "#8d9ab8");
      rect(x, 47, 15, 3, blue[1]);
    });
    const lit = moving && Math.floor(f / 3) % 2 === 0;
    const hue = open > 0.98 ? ["#1c9a5a", "#4ee08a", "#d8ffe6"] : lit ? ["#d06a10", "#ffb020", "#fff3b0"] : ["#6a3a30", "#8a5040", "#c08a70"];
    part(() => { rr(x + 4, 17, 7, 6, 2, hue[1]); rect(x + 5, 18, 2, 2, hue[2]); rect(x + 4, 21, 7, 2, hue[0]); });
    if (lit || open > 0.98) {
      const c = hue[1];
      fx(x + 7, 13, c); fx(x + 7, 14, c); fx(x + 2, 16, c); fx(x + 1, 15, c); fx(x + 12, 16, c); fx(x + 13, 15, c);
    }
  }
  if (open > 0.3) {
    const a = f % 8 < 4 ? 1 : 0;
    for (const s of [[28 - a, -1], [42 + a, 1]]) {
      line(s[0], 17, s[0] + s[1] * 3, 20, "#2f74cc");
      line(s[0] + s[1] * 3, 20, s[0], 23, "#2f74cc");
    }
  }
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return platform_door_16bit;
},
function(){
const underwater_city_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const sea = ["#0b0f33", "#101a4a", "#162660", "#1c3575", "#254889", "#2f5d9c"];
  rr(6, 6, 58, 58, 6, (x, y) => {
    const v = (62 - y) / 58 * 0.95 + ((x + y) % 2 ? 0.04 : -0.04);
    return pick(sea, v);
  });
  // 光の筋
  for (const b of [[18, 4], [40, 6], [54, 3]]) {
    for (let y = 8; y < 34; y++) {
      const x = b[0] - (y - 8) * 0.35 + Math.sin(ph + b[0]) * 1.5;
      for (let k = 0; k < b[1]; k++) if ((x + k + y) % 2 < 1) on(x + k, y, "#3a6fae");
    }
  }
  // 遠くの塔
  for (const t of [[11, 30, 3], [34, 17, 4], [58, 27, 3]]) {
    rect(t[0] - 2, t[1], t[2] + 1, 52 - t[1], "#1a2a5e");
    ell(t[0], t[1], 3, 3, "#1a2a5e");
    for (let y = t[1] + 2; y < 44; y += 4) on(t[0], y, (y + Math.floor(f / 12)) % 3 ? "#7fc8d8" : "#ffd978");
  }
  // 海底
  poly([[6, 52], [14, 49], [24, 53], [38, 50], [52, 54], [63, 50], [63, 63], [6, 63]], ["#1b1640", "#2a2352", "#3b3264", "#4c4278"]);
  // 連絡管
  path([[18, 46], [34, 42]], 2.2, 2.2, ["#2c5c80", "#4b8fa8", "#8fd0d8"]);
  path([[40, 43], [53, 48]], 2.2, 2.2, ["#2c5c80", "#4b8fa8", "#8fd0d8"]);
  for (let x = 21; x < 32; x += 3) on(x, 46 - (x - 18) / 4, "#ffe890");
  for (let x = 43; x < 52; x += 3) on(x, 43 + (x - 40) * 5 / 13, "#ffe890");
  function dome(cx, cy, r, seed) {
    part(() => {
      shape_dome(cx, cy, r);
    }, "#0b0f33");
    for (let i = 0; i < r * 1.5; i++) {
      const hx = cx - r + 3 + (i * 7 + seed) % (2 * r - 5);
      const hy = cy - 2 - (i * 5 + seed * 3) % (r - 3);
      if ((hx - cx) * (hx - cx) + (hy - cy) * (hy - cy) > (r - 2) * (r - 2)) continue;
      const lit = (i + Math.floor(f / 8) + seed) % 7 !== 0;
      rect(hx, hy, 2, 2, lit ? (i % 3 ? "#ffd45e" : "#fff3b8") : "#365a80");
    }
    for (let k = 0; k < r * 0.9; k++) {
      const a = Math.PI * (1.08 + k / r * 0.33);
      put(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), "#d8fbff");
    }
    part(() => {
      rr(cx - r - 1, cy, 2 * r + 3, 4, 1, ["#3b4472", "#5a689a", "#8496c4"]);
      for (let x = cx - r + 1; x < cx + r; x += 3) put(x, cy + 2, "#ffd45e");
    }, "#0b0f33");
  }
  function shape_dome(cx, cy, r) {
    for (let y = cy - r; y <= cy; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const d = Math.hypot(x - cx, y - cy) / r;
        if (d > 1.02) continue;
        put(x, y, d > 0.88 ? "#8fe4e8" : d > 0.74 ? "#3e86a4" : ((x - cx) % 6 === 0 ? "#3a7d9c" : "#1f4f78"));
      }
    }
  }
  dome(17, 49, 9, 2);
  dome(52, 51, 10, 5);
  dome(36, 48, 14, 1);
  // 海藻
  for (const w of [[9, 12, 0], [26, 8, 2], [61, 10, 4]]) {
    for (let k = 0; k < w[1]; k++) {
      const x = w[0] + Math.sin(k * 0.6 - ph * 2 + w[2]) * 1.4;
      put(x, 61 - k, "#2f8a6a"); put(x + 1, 61 - k, "#1d5e54");
    }
  }
  // 魚影
  function fish(x, y, dir, c) {
    for (const p of [[0, 0], [1, 0], [2, 0], [3, 0], [1, -1], [2, -1], [1, 1], [2, 1], [-1, 0], [-2, -1], [-2, 0], [-2, 1]]) {
      const px = x + p[0] * dir;
      if (px > 6 && px < 63) on(px, y + p[1], c);
    }
    if (x + 2 * dir > 6 && x + 2 * dir < 63) on(x + 2 * dir, y, "#dff8ff");
  }
  fish(Math.round(f * 1.5) - 2, 18 + Math.round(Math.sin(ph * 2)), 1, "#7ab0d8");
  fish(Math.round(f * 1.5) - 9, 23 + Math.round(Math.sin(ph * 2 + 1)), 1, "#5d8fc0");
  fish(72 - Math.round(((f + 20) % 48) * 1.5), 11, -1, "#6aa0cc");
  // 泡
  for (const b of [[13, 0, 2], [29, 17, 1], [44, 30, 1], [57, 9, 2], [23, 36, 1]]) {
    const t = (f + b[1]) % 48;
    const y = 52 - t, x = b[0] + Math.round(Math.sin(t * 0.4));
    if (y < 8) continue;
    put(x, y - 1, "#bfefff");
    if (b[2] > 1) { put(x - 1, y, "#bfefff"); put(x + 1, y, "#8fc8ee"); put(x, y + 1, "#8fc8ee"); put(x, y, "#3e86a4"); }
  }
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return underwater_city_16bit;
},
function(){
const stalagmite_field_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const lime = ["#8c7566", "#b7a08c", "#dcc9b0", "#f2e6cf", "#fffaec"];
  const rock = ["#2f2636", "#463a4a", "#615260", "#7f6c73", "#9c8888"];
  // 天井の岩と鍾乳石
  part(() => {
    poly([[22, 5], [50, 5], [46, 9], [42, 8], [39, 11], [32, 10], [28, 9]], rock);
    path([[36, 9], [36, 13], [36, 16]], 2.6, 0.5, lime);
    path([[27, 8], [27, 11]], 1.6, 0.4, lime);
    path([[45, 8], [45, 10]], 1.4, 0.4, lime);
  });
  // 床
  ell(35, 56, 29, 8, rock);
  ell(33, 54, 23, 5, ["#463a4a", "#615260", "#7f6c73"]);
  function column(x, base, top, w) {
    part(() => {
      const h = base - top;
      for (let y = top; y <= base; y++) {
        const t = (y - top) / h;
        const bump = ((y - top) % 6 === 4) ? 0.9 : ((y - top) % 6 === 5 ? 0.5 : 0);
        const half = 1.2 + (w - 1.2) * Math.pow(t, 1.3) + bump;
        for (let xx = Math.floor(x - half); xx <= Math.ceil(x + half); xx++) {
          const u = (xx - x) / (half + 0.5);
          if (Math.abs(u) > 1) continue;
          let v = 0.85 - Math.abs(u + 0.4) * 0.65 - t * 0.12;
          if ((y - top) % 6 === 0 && t > 0.15) v -= 0.2;
          put(xx, y, pick(lime, v));
        }
      }
      ell(x, top + 1, 1.8, 1.8, lime);
      ell(x, base, w + 2, 2.6, lime);
    }, "#4a3440");
  }
  column(17, 52, 30, 5);
  column(53, 52, 26, 5);
  column(36, 54, 29, 7);
  column(26, 57, 45, 3.5);
  column(48, 58, 43, 4);
  column(10, 57, 49, 2.5);
  column(61, 56, 47, 2.5);
  for (const p of [[18, 61], [38, 60], [57, 60], [31, 62]]) part(() => ell(p[0], p[1], 2.8, 1.7, rock));
  // 滴と波紋
  const t = f % 24;
  if (t < 7) {
    ell(36, 17 + t * 0.2, 0.6 + t * 0.15, 0.6 + t * 0.18, "#8fd8ff");
  } else if (t < 13) {
    const y = 18 + (t - 6) * (t - 6) * 0.25 + (t - 6) * 0.3;
    fx(36, y - 2, "#bfe8ff"); fx(36, y - 1, "#8fd8ff"); fx(36, y, "#4fb0ee"); fx(35, y, "#4fb0ee"); fx(37, y, "#4fb0ee"); fx(36, y + 1, "#2f88d0");
  } else {
    const r = (t - 12) * 0.9;
    for (let a = 0; a < 24; a++) {
      const x = 36 + Math.cos(a / 24 * 6.283) * r, y = 29 + Math.sin(a / 24 * 6.283) * r * 0.4;
      if (t < 21 || a % 2) fx(x, y, t < 18 ? "#4fb0ee" : "#9fd4f4");
    }
    if (t < 17) { fx(36 - r * 0.6, 29 - (t - 12), "#8fd8ff"); fx(36 + r * 0.6, 29 - (t - 12), "#8fd8ff"); fx(36, 27 - (t - 12), "#ffffff"); }
  }
  if (f % 16 < 8) spark(52, 29, 1, "#fff6b0"); else spark(15, 34, 1, "#fff6b0");
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return stalagmite_field_16bit;
}
]);
