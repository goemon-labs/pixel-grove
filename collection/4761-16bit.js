window.pixelBatch("4761-16bit",[
function(){
const cartesian_diver_16bit = (() => {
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
    const u = (t + 0.05) % 1;  
    const sq = ease(u, 0.1, 0.25) - ease(u, 0.58, 0.72);  
    const sink = ease(u, 0.2, 0.52) - ease(u, 0.66, 0.96);  
    const w = y => y > 24 && y < 58 ? rnd(sq * 3.5 * sin((y - 24) / 34 * Math.PI)) : 0;  
    const L0 = 20, R0 = 48;  
    const body = (x, y, inset) => {  
      const d = w(y);  
      if (y < 14) return false;  
      const neck = y < 22 ? 7 - (y - 14) * 0.875 : 0;  
      const round = y > 58 ? (y - 58) : 0;  
      return x >= L0 + d + rnd(neck) + round + inset && x <= R0 - d - rnd(neck) - round - inset;  
    };  
    // ボトル  
    part(() => {  
      for (let y = 14; y <= 62; y++) for (let x = L0; x <= R0; x++) {  
        if (!body(x, y, 0)) continue;  
        const d = w(y);  
        let c;  
        if (!body(x, y, 1)) c = "P";  
        else if (y < 19) c = "5";  
        else if (y === 19) c = "W";  
        else {  
          const v = (x - L0 - d) / (R0 - L0 - 2 * d);  
          c = v < 0.14 ? "P" : v < 0.3 ? "O" : v < 0.72 ? (y > 46 ? "N" : "O") : v < 0.88 ? "N" : "M";  
        }  
        put(x, y, c);  
      }  
      for (let y = 26; y < 55; y++) if (body(23 + w(y), y, 1)) { put(23 + w(y), y, "W"); if (y < 40) put(24 + w(y), y, "5"); }  
      rect(25, 59, 19, 1, "P");  
    });  
    part(() => { rect(27, 6, 15, 8, cyl(27, 41, "abcde")); for (let x = 29; x < 41; x += 3) rect(x, 8, 1, 5, "a"); rect(27, 6, 15, 1, "e"); });  
    part(() => rect(26, 13, 17, 3, cyl(26, 42, "345W")));  
    // 浮沈子  
    const y = rnd(27 + sink * 24 + sin(t * TAU * 3) * (1 - sq) * 1);  
    const x = 34 + rnd(sin(t * TAU * 2));  
    part(() => {  
      ell(x, y - 2, 6, 6, "abcde");  
      seg(x - 3, y + 4, x - 5, y + 9, 1.8, 1.8, "abcd");  
      seg(x + 3, y + 4, x + 5, y + 9, 1.8, 1.8, "abcd");  
      rect(x - 4, y + 2, 9, 5, cyl(x - 4, x + 4, "abcde"));  
      seg(x - 4, y + 3, x - 8, y + 1 - sink * 2, 1.4, 1.4, "d");  
      seg(x + 4, y + 3, x + 8, y + 1 - sink * 2, 1.4, 1.4, "c");  
    });  
    part(() => { ell(x, y - 2, 3.8, 3.3, "OPPW"); });  
    dot(x - 1, y - 2, "K"); dot(x + 2, y - 2, "K");  
    // 泡  
    for (let i = 0; i < 6; i++) {  
      const q = (t * 2 + i / 6) % 1;  
      const bx = 27 + (i * 7) % 16 + sin(q * 9 + i), by = 57 - q * 36;  
      dot(bx, by, "W"); if (i % 2 === 0) { dot(bx + 1, by, "5"); dot(bx, by + 1, "P"); dot(bx + 1, by + 1, "P"); }  
    }  
    // 押す指  
    for (const d of [-1, 1]) {  
      const tip = 34 + d * (20 - sq * 7);  
      part(() => {  
        seg(tip, 41, tip + d * 5, 43, 3.6, 4, "VXYYZ");  
        seg(tip + d * 3, 48, tip + d * 5, 49, 3, 3.2, "VXYZ");  
      });  
      part(() => ell(tip - d * 0.5, 40.5, 2, 1.8, "Z"), "X");  
    }  
    if (sq > 0.3 && sq < 0.99) for (const d of [-1, 1]) { line(34 + d * 22, 31, 34 + d * 26, 27, "o"); line(34 + d * 23, 52, 34 + d * 27, 56, "o"); }  
    sparkle(25, 29, rnd(Math.max(0, sin(t * TAU) * 3)), "P");  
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
return cartesian_diver_16bit;
},
function(){
const neck_collar_16bit = (() => {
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
    const u = (t + 0.6) % 1;  
    const close = ease(u, 0.12, 0.45) - ease(u, 0.86, 0.99);  
    const ok = u > 0.47 && u < 0.86;  
    const bob = rnd(sin(t * TAU) * 1);  
    const foam = lin(20, 52, "XXYYZZ");  
    // 後ろ側の内面  
    part(() => {  
      // 中央は首を通す穴として抜く  
      const hole = (x, y) => ((x - 34) / 17) ** 2 + ((y - 27 - bob) / 6.5) ** 2 <= 1;  
      ell(34, 26 + bob, 25, 11, (x, y) => hole(x, y) ? null : hole(x, y - 3) ? "V" : hole(x, y - 4) || hole(x, y + 2) ? "Z" : x < 30 ? "Y" : x < 46 ? "X" : "V");  
    });  
    // 前面  
    part(() => {  
      const top = x => 26 + bob + 11 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 25) ** 2)) - 1 + (Math.abs(x - 34) < 9 ? -5 * cos((x - 34) / 9 * Math.PI / 2) : 0);  
      for (let x = 9; x <= 59; x++) {  
        const y0 = rnd(top(x)), y1 = rnd(y0 + 16 + (Math.abs(x - 34) < 9 ? 5 * cos((x - 34) / 9 * Math.PI / 2) : 0));  
        for (let y = y0; y <= y1; y++) {  
          const v = (x - 9) / 50;  
          const c = y - y0 < 2 ? "Z" : y1 - y < 3 ? "V" : v < 0.12 ? "Y" : v < 0.35 ? "Z" : v < 0.72 ? "Y" : v < 0.9 ? "X" : "V";  
          put(x, y, c);  
        }  
      }  
      for (let x = 12; x < 58; x += 3) { dot(x, top(x) + 4, "X"); dot(x, top(x) + 13, "X"); }  
    });  
    // 通気穴  
    for (const x of [17, 23]) part(() => ell(x, 43 + bob, 2, 2.8, "VVt"), "X");  
    // 面ファスナー土台  
    part(() => {  
      rect(37, 38 + bob, 14, 10, "3");  
      for (let y = 39; y < 48; y += 2) for (let x = 38 + (y % 4 ? 1 : 0); x < 51; x += 2) dot(x, y + bob, "2");  
    });  
    // 帯  
    const ex = 62 - close * 24, lift = (1 - close) * 9;  
    part(() => {  
      poly([[58, 35 + bob], [ex, 39 + bob - lift], [ex, 49 + bob - lift], [58, 46 + bob]], lin(36 + bob - lift, 48 + bob, "1234"));  
      line(ex + 3, 41 + bob - lift, 56, 38 + bob, "4");  
      line(ex + 3, 47 + bob - lift, 56, 44 + bob, "1");  
    });  
    part(() => { rect(ex - 2, 39 + bob - lift, 6, 11, "2"); rect(ex - 2, 39 + bob - lift, 6, 1, "4"); for (let y = 41; y < 49; y += 2) dot(ex, y + bob - lift, "4"); });  
    // 確認の光  
    if (ok) {  
      const s = ease(u, 0.47, 0.56);  
      part(() => ell(34, 11, 8 * s, 8 * s, "BCCDE"));  
      if (s > 0.8) for (const d of [0, 1]) { line(30, 11 + d, 33, 14 + d, "W"); line(33, 14 + d, 39, 8 + d, "W"); }  
      const r = 10 + ((u * 6) % 1) * 3;  
      for (let a = 0; a < 8; a++) glint(34 + cos(a / 8 * TAU) * r * 1.2, 11 + sin(a / 8 * TAU) * r * 0.8, "E");  
      sparkle(ex + 2, 37, u < 0.6 ? 3 : 0);  
    } else {  
      part(() => ell(34, 11, 4, 4, "12344"));  
    }  
    sparkle(15, 40, rnd(Math.max(0, sin(t * TAU * 2) * 2)));  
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
return neck_collar_16bit;
},
function(){
const bronchial_tree_16bit = (() => {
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
    const tips = [], paths = [];
    const breathe = sin(t * TAU) * 0.6;
    const br = [];
    const grow = (x, y, a, len, w, depth, trail) => {
      const x1 = x + sin(a) * len, y1 = y + cos(a) * len;
      br.push([x, y, x1, y1, w]);
      const tr = trail.concat([[x1, y1]]);
      if (depth === 0) { tips.push([x1, y1]); paths.push(tr); return; }
      const s = depth === 3 ? 0.66 : depth === 2 ? 0.52 : 0.44;
      grow(x1, y1, a * 0.55 - s + breathe * 0.04, len * 0.86, w * 0.68, depth - 1, tr);
      grow(x1, y1, a * 0.55 + s - breathe * 0.04, len * 0.86, w * 0.68, depth - 1, tr);
    };
    for (const d of [-1, 1]) grow(34, 24, d * 0.85, 9.4 + breathe * 0.3, 4, 3, [[34, 6], [34, 24]]);
    // 枝
    part(() => {
      for (const [x0, y0, x1, y1, w] of br) seg(x0, y0, x1, y1, w, Math.max(1.1, w * 0.75), "bdeUl");
    });
    // 気管
    part(() => {
      rect(29, 5, 11, 19, cyl(29, 39, "cdeUl"));
      poly([[29, 23], [40, 23], [37, 29], [34, 27], [31, 29]], "U");
      for (let y = 7; y < 23; y += 4) { rect(29, y, 11, 2, cyl(29, 39, "345W")); }
    });
    // 枝先の肺胞
    for (const [x, y] of tips) {
      part(() => { ell(x, y, 2.6 + breathe * 0.4, 2.6 + breathe * 0.4, "cdeUl"); }, "a");
      dot(x - 1, y - 1, "W");
    }
    // 空気の粒
    for (let i = 0; i < paths.length; i++) {
      if (i % 2 && i % 3) continue;
      const p = paths[i];
      for (let k = 0; k < 1; k++) {
        const q = ((t * 2 + i * 0.137 + k / 2) % 1) * (p.length - 1);
        const s = Math.floor(q), f = q - s;
        const x = rnd(p[s][0] + (p[s + 1][0] - p[s][0]) * f), y = rnd(p[s][1] + (p[s + 1][1] - p[s][1]) * f);
        for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) glint(x + dx, y + dy, "N");
        glint(x, y, "P");
      }
    }
    for (let i = 0; i < 3; i++) {
      const q = (t * 3 + i / 3) % 1;
      glint(34 + (i - 1) * 3, 1 + q * 6, "N"); glint(34 + (i - 1) * 3, 2 + q * 6, "O");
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
return bronchial_tree_16bit;
},
function(){
const mud_dumpling_16bit = (() => {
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
    const bob = rnd(sin(t * TAU) * 1);
    // 葉
    part(() => {
      poly([[5, 52], [12, 45], [24, 42], [42, 43], [54, 46], [63, 43], [59, 52], [50, 59], [34, 62], [18, 60]], lin(43, 62, "BBCCDD"));
      line(8, 52, 34, 55, "E"); line(34, 55, 60, 46, "E");
      for (const [x, y, x2, y2] of [[18, 53, 12, 58], [18, 53, 14, 47], [28, 54, 24, 61], [42, 53, 46, 59], [50, 50, 56, 52], [42, 53, 46, 45]]) line(x, y, x2, y2, "D");
    }, "A");
    part(() => ell(34, 52, 18, 4, "A"), "B");
    // 泥団子
    part(() => {
      const cx = 34, cy = 31 + bob;
      ell(cx, cy, 22, 22, (x, y) => {
        const nx = (x - cx) / 22, ny = (y - cy) / 22;
        const d = nx * nx + ny * ny;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
        if (d > 0.82 && ny > 0.4) return "t";
        const k = clamp(Math.floor((v + 0.12) * 7) - 1, 0, 6);
        return ((x * 7 + y * 13) % 29 === 0) ? "t" : "xrrsstu"[k];
      });
      // 回る照り返し
      const a = -2.3 + sin(t * TAU) * 0.55;
      const hx = cx + cos(a) * 12, hy = cy + sin(a) * 12;
      ell(hx, hy, 6, 5, "v");
      ell(hx - 1, hy - 1, 3.5, 3, "w");
      ell(hx - 2, hy - 1.5, 2, 1.6, "W");
      dot(hx + 6, hy - 1, "w"); dot(hx + 5, hy + 4, "v");
      for (let k = -9; k <= 9; k++) {
        const b = 0.9 + k * 0.06 + sin(t * TAU) * 0.15;
        dot(cx + cos(b) * 18, cy + sin(b) * 18, Math.abs(k) < 4 ? "v" : "u");
      }
    });
    sparkle(14, 17, rnd(Math.max(0, sin(t * TAU * 2) * 4)));
    sparkle(54, 22 + bob, rnd(Math.max(0, sin(t * TAU * 2 + 2.5) * 3)));
    sparkle(51, 9, rnd(Math.max(0, sin(t * TAU * 2 + 4.5) * 2)));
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
return mud_dumpling_16bit;
},
function(){
const steam_cleaner_16bit = (() => {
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
    const push = rnd(sin(t * TAU) * 2);
    // ホース
    part(() => {
      const pts = [[20, 27], [21, 16], [29, 9], [39, 11], [44, 19], [48 + push, 31]];
      for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.4, 2.4, "12344");
      for (let i = 1; i < pts.length - 1; i++) { dot(pts[i][0], pts[i][1], "1"); dot(pts[i][0] + 1, pts[i][1] + 1, "1"); }
    });
    // 丸い水槽の本体
    part(() => {
      ell(20, 40, 15, 15, "LMNOOP");
      for (let x = 6; x <= 34; x++) { const y = 44 + rnd(3 * Math.sqrt(Math.max(0, 1 - ((x - 20) / 15) ** 2))); put(x, y, "5"); put(x, y + 1, "4"); put(x, y + 2, "M"); }
      ell(14, 33, 3, 4, "P"); dot(13, 31, "W"); dot(13, 32, "W");
    });
    part(() => { rect(14, 23, 12, 5, cyl(14, 25, "1234")); rect(16, 21, 8, 3, "h"); rect(16, 21, 8, 1, "j"); });
    part(() => ell(23, 38, 4.5, 4.5, "345W"));
    line(23, 38, 23 + cos(t * TAU) * 2.6, 38 + sin(t * TAU) * 2.6, "c"); dot(23, 38, "K");
    for (const x of [11, 30]) part(() => { ell(x, 55, 5.5, 5.5, "xxyz"); ell(x, 55, 2, 2, "345"); });
    // 柄と噴射ブラシ
    part(() => { seg(47 + push, 30, 50 + push, 45, 3, 3, "cdei"); rect(46 + push, 34, 3, 4, "y"); });
    part(() => {
      poly([[46 + push, 43], [54 + push, 43], [59 + push, 51], [42 + push, 51]], lin(43, 51, "2345"));
      rect(42 + push, 51, 18, 3, "M"); rect(42 + push, 51, 18, 1, "O");
    });
    for (let x = 43; x <= 58; x += 3) part(() => { rect(x + push, 54, 2, 4, "j"); rect(x + push, 57, 2, 1, "o"); });
    // 蒸気
    for (let i = 0; i < 6; i++) {
      const q = (t * 3 + i / 6) % 1, d = i % 2 ? 1 : -1;
      const x = 51 + push + d * (5 + q * 9) * (i % 2 ? 0.55 : 1.2), y = 57 - q * (6 + (i % 3) * 7);
      part(() => ell(clamp(x, 6, 58), Math.min(y, 57), 2 + q * 2.6, 2 + q * 2.2, "4455WW"), "3");
    }
    // 浮く汚れ
    for (let i = 0; i < 5; i++) {
      const q = (t * 2 + i / 5) % 1;
      const x = 38 + i * 5 + sin(q * 7 + i) * 2, y = 58 - q * 24;
      if (q < 0.8 && i !== 2) { glint(x, y, "t"); glint(x + 1, y, "s"); glint(x, y + 1, "s"); }
    }
    sparkle(56, 24, rnd(Math.max(0, sin(t * TAU * 2) * 3)), "O");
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
return steam_cleaner_16bit;
},
function(){
const akashiso_juice_16bit = (() => {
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
    const roll = sin(t * TAU);
    // ガラス
    part(() => {
      for (let y = 15; y <= 59; y++) {
        const half = rnd(17 - (y - 15) * 0.1);
        for (let x = 32 - half; x <= 32 + half; x++) {
          const v = (x - (32 - half)) / (half * 2);
          let c;
          if (y < 22) c = v < 0.1 || v > 0.9 ? "P" : v < 0.3 ? "W" : "5";
          else if (y > 55) c = v < 0.15 ? "P" : v > 0.8 ? "4" : "5";
          else if (x === 32 - half || x === 32 + half) c = "P";
          else c = v < 0.1 ? "T" : v < 0.28 ? "S" : v < 0.68 ? (y > 44 ? "R" : "S") : v < 0.9 ? "R" : "Q";
          put(x, y, c);
        }
      }
      for (let x = 17; x <= 47; x++) {
        const y = 22 + rnd(sin(x * 0.4 + t * TAU) * 0.8);
        put(x, y, "U"); put(x, y + 1, "T");
      }
      line(17, 16, 47, 16, "W");
    });
    // 氷
    const ice = (cx, cy, r, a) => {
      const p = [0, 1, 2, 3].map(k => [cx + cos(a + k * TAU / 4) * r, cy + sin(a + k * TAU / 4) * r]);
      part(() => {
        poly(p, "U");
        poly([p[0], p[1], [cx, cy]], "T"); poly([p[2], p[3], [cx, cy]], "l");
        line(p[2][0], p[2][1], p[3][0], p[3][1], "W");
        dot(cx - 2, cy - 2, "W"); dot(cx - 1, cy - 2, "W");
      }, "T");
    };
    ice(25, 29 + roll, 8, 0.5 + roll * 0.35);
    ice(40, 33 - roll, 8, 1.1 + roll * 0.3);
    ice(30, 43 + rnd(cos(t * TAU)), 7, 0.2 - roll * 0.3);
    // つやと泡
    for (let y = 26; y < 53; y++) { put(19 + (y > 40 ? 1 : 0), y, "l"); if (y < 36) put(20, y, "U"); }
    for (let i = 0; i < 5; i++) {
      const q = (t * 2 + i / 5) % 1;
      dot(22 + (i * 9) % 22 + sin(q * 8), 53 - q * 27, "l");
    }
    // ストロー
    part(() => { seg(36, 24, 27, 6, 1.6, 1.6, "455W"); for (let k = 2; k < 17; k += 4) dot(36 - k * 0.5, 24 - k, "c"); });
    // 縁のしそ葉
    const sw = rnd(sin(t * TAU) * 1);
    part(() => {
      const pts = [[43, 18], [42, 13], [45, 13], [45, 9], [49, 10], [52, 6], [54, 9], [60, 7 + sw], [59, 11], [63, 13 + sw], [59, 15], [61, 19], [56, 18], [55, 22], [51, 20], [48, 22], [47, 19]];
      poly(pts, lin(6, 22, "QRRSS"));
      line(44, 18, 58, 10 + sw, "T");
      line(48, 16, 48, 11, "T"); line(52, 14, 53, 10, "T"); line(50, 16, 55, 18, "T"); line(54, 13, 59, 14, "T");
    });
    // 水滴
    for (let i = 0; i < 4; i++) {
      const q = (t * (i % 2 + 1) + i * 0.27) % 1;
      const x = [19, 43, 23, 39][i], y = 27 + i * 3 + q * q * 20;
      glint(x, y, "W"); glint(x, y + 1, "P"); glint(x - 1, y + 1, "P"); glint(x, y + 2, "O");
    }
    sparkle(43, 27, rnd(Math.max(0, sin(t * TAU * 2) * 3)), "l");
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
return akashiso_juice_16bit;
},
function(){
const heraldic_banner_16bit = (() => {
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
    const wave = y => rnd(sin(y * 0.16 - t * TAU) * 2.2 * clamp((y - 14) / 30, 0, 1));  
    const fold = y => sin(y * 0.16 - t * TAU + 1.2);  
    // 吊り紐  
    part(() => { line(17, 11, 34, 4, "o"); line(34, 4, 51, 11, "o"); line(17, 12, 34, 5, "n"); line(34, 5, 51, 12, "n"); });  
    part(() => ell(34, 4.5, 2.5, 2.5, "nopq"));  
    // 布  
    const lionRows = [  
      "..........ooo.........",  
      "........ooppoo........",  
      "...oo..oppppKpo.......",  
      "...ooo.oppppppppo.....",  
      "....oo.oopppppooo.....",  
      "......oopppppo........",  
      "..oo..opppppppooooo...",  
      ".ooo...oppppppppppoo..",  
      ".oo....opppppoooooop..",  
      ".oo.....oppppo........",  
      ".oo....opppppppo......",  
      ".oo...ppppppppppo.....",  
      "..oo.opppppooooppoo...",  
      "...ooopppppo....ooop..",  
      ".....opppppo..........",  
      ".....oppoppoo.........",  
      "....oppo..oppo........",  
      "....opo....oppo.......",  
      "...oppoo....oppoo.....",  
      "...popop.....popop...."  
    ];  
    part(() => {  
      for (let y = 13; y <= 59; y++) {  
        const dx = wave(y);  
        const notch = y > 48 ? (y - 48) * 1.35 : -1;  
        for (let x = 15; x <= 53; x++) {  
          if (Math.abs(x - 34) < notch) continue;  
          const edge = x <= 17 || x >= 51 || (y > 48 && Math.abs(x - 34) < notch + 3) || y >= 58;  
          const trim = x === 19 || x === 49;  
          const s = fold(y);  
          let c;  
          if (edge) c = x <= 17 ? (x === 16 ? "p" : "o") : x >= 51 ? (x === 52 ? "m" : "n") : "o";  
          else if (trim) c = "n";  
          else c = s > 0.6 ? "d" : s > -0.4 ? (x < 25 ? "d" : x > 43 ? "b" : "c") : "b";  
          put(x + dx, y, c);  
        }  
      }  
      for (let y = 16; y < 50; y += 4) { dot(17 + wave(y), y, "q"); dot(51 + wave(y), y, "o"); }  
    });  
    // 金獅子  
    const shine = -10 + ((t + 0.4) % 1) * 90;  
    part(() => {  
      lionRows.forEach((row, j) => {  
        const y = 22 + j;  
        for (let i = 0; i < row.length; i++) {  
          let c = row[i];  
          if (c === ".") continue;  
          const v = i + j - shine + 14;  
          if (c !== "K" && v >= 0 && v < 5) c = c === "o" ? "q" : "W";  
          put(23 + i + wave(y), y, c);  
        }  
      });  
    }, "a");  
    // 飾り棒  
    part(() => { rect(12, 10, 45, 4, lin(10, 13, "mnopq")); });  
    for (const x of [11, 57]) part(() => { ell(x, 11.5, 3.5, 3.5, "mnopq"); });  
    sparkle(10, 10, rnd(Math.max(0, sin(t * TAU * 2) * 3)));  
    sparkle(45, 24, rnd(Math.max(0, -sin(t * TAU * 2) * 3)));  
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
return heraldic_banner_16bit;
},
function(){
const book_cover_leather_16bit = (() => {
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
    const u = (t + 0.02) % 1;  
    const open = ease(u, 0.2, 0.4) - ease(u, 0.78, 0.97);  
    const leather = "AABBC";  
    // 裏表紙と頁の束  
    part(() => { poly([[17, 9], [55, 9], [58, 12], [58, 61], [17, 61]], "A"); });  
    part(() => {  
      rect(19, 12, 36, 46, "0");  
      for (let y = 14; y < 56; y += 3) { rect(23, y, 27, 1, "8"); }  
      rect(52, 12, 3, 46, "9"); for (let y = 13; y < 58; y += 2) rect(52, y, 3, 1, "8");  
      rect(19, 56, 36, 2, "9");  
      rect(19, 12, 3, 46, "8");  
    });  
    // ぱらぱらめくれる頁  
    if (open > 0.7) {  
      for (let k = 0; k < 3; k++) {  
        const q = (u * 6 + k / 3) % 1;  
        if (u < 0.4 || u > 0.76) continue;  
        const a = q * Math.PI;  
        const ex = 20 + cos(a) * (cos(a) > 0 ? 33 : 15), lift = sin(a) * 8;  
        if (ex > 10) part(() => {  
          poly([[20, 12], [ex, 12 - lift], [ex, 58 - lift], [20, 58]], q < 0.5 ? "W" : "5");  
          for (let y = 17; y < 52; y += 5) line(22, y, 20 + (ex - 20) * 0.8, y - lift * 0.8, "4");  
        }, "7");  
      }  
    }  
    // しおり紐  
    const sw = rnd(sin(t * TAU) * 1.6);  
    part(() => {  
      seg(43, 12, 44, 56, 1.5, 1.5, "stuv");  
      seg(44, 56, 44 + sw, 60, 1.5, 1.5, "stuv");  
    });  
    // 表紙  
    const c = cos(open * Math.PI * 0.82);  
    const ex = 19 + c * (c > 0 ? 37 : 15);  
    const sk = sin(open * Math.PI * 0.82) * 5;  
    const x = v => 19 + (ex - 19) * v;  
    const y = (v, yy) => yy - sk * v;  
    part(() => {  
      if (c > 0.05) {  
        poly([[16, 8], [ex, 8 - sk], [ex + 1, 60 - sk], [16, 60]], (px) => px > ex - 4 ? "A" : px < 24 ? "C" : "B");  
        for (let v = 0.16; v <= 0.92; v += 0.04) { dot(x(v), y(v, 11), "C"); dot(x(v), y(v, 57), "A"); }  
        // 型押しの葉  
        const P = (v, yy) => [x(v), y(v, yy)];  
        poly([P(0.52, 18), P(0.72, 24), P(0.8, 33), P(0.7, 42), P(0.52, 47), P(0.34, 42), P(0.24, 33), P(0.32, 24)], "C");  
        poly([P(0.52, 21), P(0.52, 45), P(0.36, 40), P(0.28, 33), P(0.35, 26)], "D");  
        const L = (a, b, d, e, col) => line(x(a), y(a, b), x(d), y(d, e), col);  
        L(0.52, 19, 0.52, 52, "A"); L(0.55, 20, 0.55, 45, "E");  
        for (const yy of [26, 32, 38]) { L(0.52, yy + 4, 0.34, yy - 1, "A"); L(0.52, yy + 4, 0.71, yy - 1, "A"); }  
      } else {  
        poly([[19, 8], [ex, 8 - sk], [ex, 60 - sk], [19, 60]], "v");  
        poly([[18, 11], [ex + 2, 11 - sk], [ex + 2, 57 - sk], [18, 57]], "w");  
      }  
    });  
    part(() => { rect(13, 8, 6, 53, cyl(13, 18, leather)); rect(13, 16, 6, 2, "n"); rect(13, 50, 6, 2, "n"); rect(13, 16, 3, 1, "p"); });  
    if (open < 0.05) sparkle(48, 14, rnd(Math.max(0, sin(u * TAU * 3) * 3)), "E");  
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
return book_cover_leather_16bit;
},
function(){
const equestrian_jump_16bit = (() => {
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
    // 跳躍の弧  
    const k = ease(u, 0.04, 0.96);  
    const air = Math.sin(clamp((u - 0.12) / 0.76, 0, 1) * Math.PI);  
    const hx = rnd(29 + k * 8), hy = rnd(34 - air * 9);  
    const tilt = clamp((0.5 - u) * 1.2, -0.3, 0.3) * (air > 0.05 ? 1 : 0);  
    const c = cos(tilt), s = -sin(tilt);  
    const P = (dx, dy) => [hx + (dx * c - dy * s) * 0.9, hy + (dx * s + dy * c) * 0.9];  
    const S2 = (a, b, r0, r1, col) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); seg(p[0], p[1], q[0], q[1], r0, r1, col); };  
    // 支柱と横木  
    for (const x of [10, 54]) {  
      part(() => { rect(x, 37, 4, 22, cyl(x, x + 3, "345W")); rect(x - 2, 59, 8, 3, "3"); });  
      part(() => ell(x + 2, 36, 3, 3, "bcde"));  
    }  
    for (const y of [45, 53]) part(() => {  
      for (let x = 14; x < 54; x++) for (let j = 0; j < 3; j++) put(x, y + j, Math.floor((x - 13) / 6) % 2 ? (j === 2 ? "4" : "W") : (j === 0 ? "d" : j === 1 ? "c" : "b"));  
    });  
    for (const x of [12, 56]) part(() => {  
      for (const [dx, dy, col] of [[-3, 0, "TUl"], [2, 1, "opq"], [0, -3, "abe"]]) { ell(x + dx, 58 + dy, 2.6, 2.6, col); dot(x + dx, 58 + dy, "p"); }  
    }, "A");  
    // 脚の折りたたみ具合  
    const fold = air;  
    const legs = (col, off, hoof) => part(() => {  
      const front = [9 + off, 4], fk = [13 + off + fold * 3, 11 - fold * 4], ff = [13 + off - fold * 3, 19 - fold * 9];  
      S2(front, fk, 2.8, 1.8, col); S2(fk, ff, 1.7, 1.3, col); S2(ff, [ff[0] + 1, ff[1] + 2], 1.8, 2, hoof);  
      const back = [-10 + off, 3], bk = [-15 + off - fold * 2, 10 - fold * 3], bf = [-13 + off - fold * 8, 19 - fold * 8];  
      S2(back, bk, 3.4, 2, col); S2(bk, bf, 1.8, 1.3, col); S2(bf, [bf[0] + 1, bf[1] + 2], 1.8, 2, hoof);  
    });  
    legs("rsst", 3, "x");  
    // 尾  
    const flow = sin(t * TAU * 3) * 2;  
    part(() => { S2([-13, -3], [-20, -3 + flow * 0.5], 2.5, 3.5, "xrrs"); S2([-20, -3 + flow * 0.5], [-23, 4 + flow], 3.5, 1, "xrrs"); });  
    // 胴・首・頭  
    part(() => {  
      const b = P(-2, 1);  
      ell(b[0], b[1], 14, 7.5, "stuuv");  
      S2([7, -1], [13, -10], 5.5, 3.5, "stuuv");  
      const rump = P(-10, 0); ell(rump[0], rump[1], 7, 7, "stuuv");  
    });  
    part(() => {  
      S2([13, -12], [20, -6], 4, 2.6, "stuuv");  
      S2([19, -7], [21, -5], 2.5, 2.2, "rsst");  
      const e1 = P(12, -15), e2 = P(11, -19), e3 = P(15, -15);  
      poly([e1, e2, e3], "t");  
    });  
    const eye = P(15, -11); dot(eye[0], eye[1], "K"); dot(eye[0], eye[1] - 1, "W");  
    const bl = P(17, -10); line(bl[0], bl[1], bl[0] + 3, bl[1] - 1, "W");  
    part(() => { S2([5, -5], [11, -14], 2.6, 2, "xrrs"); S2([6, -4], [1, -6 + flow], 2.2, 0.8, "xrrs"); });  
    // 鞍  
    part(() => {  
      poly([P(-6, -7), P(4, -7), P(3, 1), P(-5, 1)], "M");  
      poly([P(-5, -9), P(3, -9), P(2, -5), P(-4, -5)], "r");  
      const a = P(-5, -1), b = P(2, -1); line(a[0], a[1], b[0], b[1], "o");  
    });  
    legs("stuv", -1, "y");  
    if (u > 0.88) for (let i = 0; i < 4; i++) part(() => ell(44 + i * 3, 59 - (i % 2) * 2, 2, 1.8, "789"), "6");  
    sparkle(12, 30, rnd(Math.max(0, sin(t * TAU * 2) * 2)));  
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
return equestrian_jump_16bit;
},
function(){
const urushi_barrel_16bit = (() => {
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
    const wood = "stuvw";  
    // 木の桶  
    const tub = (cx, top, rx, h, lac) => {  
      part(() => {  
        for (let x = cx - rx; x <= cx + rx; x++) {  
          const nx = (x - cx) / rx, b = top + h + rnd(4 * Math.sqrt(Math.max(0, 1 - nx * nx)));  
          const col = cyl(cx - rx, cx + rx, wood)(x);  
          for (let y = top; y <= b; y++) put(x, y, (x - cx + rx) % 7 === 0 ? "s" : col);  
        }  
        for (const dy of [5, h - 4]) for (let x = cx - rx; x <= cx + rx; x++) {  
          const y = top + dy + rnd(4 * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)));  
          put(x, y, x < cx - 4 ? "o" : x < cx + 6 ? "n" : "m"); put(x, y + 1, "m");  
        }  
      });  
      part(() => {  
        ell(cx, top, rx + 1, 6, "vw");  
        ell(cx, top, rx - 2, 4.3, lac[0]);  
        ell(cx - rx * 0.35, top - 1, rx * 0.3, 1.5, lac[1]);  
        const q = (t * 2 + (cx > 30 ? 0.5 : 0)) % 1;  
        for (let a = 0; a < 24; a++) dot(cx + cos(a / 24 * TAU) * q * (rx - 3), top + sin(a / 24 * TAU) * q * 3.5, a % 3 ? lac[1] : lac[0]);  
        dot(cx - rx * 0.45, top - 1, "W");  
      });  
    };  
    // 和紙の蓋  
    part(() => {  
      ell(47, 23, 13, 10, "9900W");  
      for (const [x, y] of [[41, 21], [49, 17], [53, 24], [45, 28], [51, 29], [39, 26]]) { dot(x, y, "8"); dot(x + 1, y, "8"); }  
      line(37, 23, 58, 23, "n"); line(47, 14, 47, 32, "n");  
    }, "6");  
    tub(44, 39, 16, 17, ["a", "d"]);  
    tub(22, 33, 16, 20, ["x", "k"]);  
    // 刷毛  
    const lift = rnd(sin(t * TAU) * 2.5);  
    part(() => {  
      seg(28, 16 + lift, 37, 8 + lift, 2.4, 2.4, "tuvw");  
    });  
    part(() => {  
      poly([[20, 16 + lift], [27, 10 + lift], [33, 17 + lift], [26, 23 + lift]], "v");  
      line(22, 16 + lift, 27, 22 + lift, "w"); line(25, 13 + lift, 31, 19 + lift, "n");  
    });  
    part(() => {  
      poly([[20, 17 + lift], [26, 23 + lift], [21, 28 + lift], [15, 22 + lift]], "x");  
      line(20, 19 + lift, 17, 23 + lift, "z"); line(23, 22 + lift, 20, 25 + lift, "k");  
    });  
    // 糸を引く漆  
    const q = (t * 2) % 1;  
    const len = 4 + ease(q, 0, 0.7) * 6;  
    part(() => {  
      seg(18, 26 + lift, 17, 26 + lift + len * 0.6, 1.2, 0.6, "x");  
      seg(17, 26 + lift + len * 0.6, 17, 33, 0.6, 1, "x");  
      ell(17, Math.min(31, 26 + lift + len), 1.8, 2.2, "x");  
      dot(16, Math.min(30, 25 + lift + len), "k");  
    });  
    // 縁から垂れる朱  
    const d = rnd(sin(t * TAU) * 2);  
    part(() => { seg(52, 43, 52, 51 + d, 1.8, 1.2, "bcd"); ell(52, 52 + d, 2.2, 2.6, "bcde"); dot(51, 50 + d, "W"); });  
    sparkle(11, 34, rnd(Math.max(0, sin(t * TAU * 2) * 3)), "4");  
    sparkle(48, 39, rnd(Math.max(0, -sin(t * TAU * 2) * 2)), "e");  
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
return urushi_barrel_16bit;
}
]);
