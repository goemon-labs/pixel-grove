window.pixelBatch("4881-16bit",[
function(){
const toy_cash_register_16bit = (() => {
  const S = 68, OX = 0, OY = -2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const open = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.8, 0.5, 0.2][f % 32] || (f >= 32 ? (f - 32 < 8 ? 0 : (f - 40) / 8) : 0);
    const o = R((f < 16 ? open : f < 40 ? 0 : (f - 39) / 9) * 8);
    const press = f >= 34 && f < 40;
    part(() => {
      rect(32, 7, 24, 14, (x, y) => (y < 9 ? "E" : x > 52 ? "B" : "D"));
      rect(35, 10, 18, 8, "A");
      rect(36, 11, 16, 6, "F");
      for (let k = 0; k < 3; k++) {
        const x = 39 + k * 4;
        if (o > 0) { rect(x, 12, 3, 4, "J"); px(x + 1, 13, "F"); px(x + 1, 14, "F"); }
        else rect(x, 14, 3, 1, "I");
      }
    });
    part(() => { rect(39, 20, 10, 5, "C"); rect(39, 20, 3, 5, "D"); });
    part(() => {
      poly([[14, 23], [55, 23], [61, 45], [8, 45]], (x, y) => (y < 25 ? "U" : x + (y - 23) * 0.3 > 56 ? "R" : y > 42 ? "S" : "T"));
      poly([[16, 27], [52, 27], [56, 40], [12, 40]], "S");
      line(17, 26, 51, 26, "R");
    });
    const cols = ["abde", "mnop", "GHIJ", "ABCD"];
    for (let row = 0; row < 2; row++) {
      for (let k = 0; k < 4; k++) {
        const x = 19 + k * 9 - row * 2 + (row ? k : 0), y = 30 + row * 7;
        const down = press && row === 1 && k === 2 ? 1 : 0;
        part(() => { ell(x, y + 1, 3.6, 2.6, cols[(k + row) % 4][0]); });
        ell(x, y + down - 0.5, 3.6, 2.6, cols[(k + row) % 4]);
        px(x - 1, y - 1 + down, "W");
      }
    }
    part(() => { ell(14, 17, 4, 4, "mnopq"); rect(13, 20, 3, 4, "n"); });
    if (o > 0) {
      rect(10, 45, 49, o, "K");
      part(() => {
        poly([[10, 45], [59, 45], [61, 45 + o], [8, 45 + o]], "R");
        for (let k = 0; k < 6; k++) {
          const x = 14 + k * 8;
          rect(x - 1, 46, 1, o - 1, "Q");
          if (o > 3) { ell(x + 3, 45 + o - 3, 3, 2.4, k % 3 === 2 ? "3455W" : "mnopq"); }
        }
      });
    }
    part(() => {
      rect(8, 45 + o, 53, 11, (x, y) => (y === 45 + o ? "U" : y > 53 + o ? "R" : x > 55 ? "R" : "S"));
      rect(12, 48 + o, 45, 5, (x, y) => (y === 48 + o ? "Q" : "T"));
      rect(29, 49 + o, 11, 3, "C");
      rect(30, 49 + o, 9, 1, "E");
    });
    ell(12, 16, 1.2, 1.2, "q");
    if (f < 14 && o > 3) {
      sparkle(22, 45 + o - 4, f % 6 < 3 ? 3 : 2);
      if (f > 3) sparkle(46, 45 + o - 4, f % 6 < 3 ? 2 : 3);
    }
    if (f < 12) {
      const k = f % 4 < 2 ? 0 : 1;
      line(7 - k, 12 - k, 9, 14, "o");
      line(14, 9 - k, 14, 11, "o");
      line(21 + k, 12 - k, 19, 14, "o");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return toy_cash_register_16bit;
},
function(){
const pedal_car_16bit = (() => {
  const S = 70, OX = 0, OY = -3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const bob = f % 12 < 6 ? 0 : 1;
    const spin = ph * 2;
    const crank = [34 + cos(ph * 4) * 3, 49 + sin(ph * 4) * 3];
    part(() => { seg(34, 49, crank[0], crank[1], 1, "3"); });
    part(() => { rect(crank[0] - 2, crank[1] - 1, 6, 3, "1"); rect(crank[0] - 2, crank[1] - 1, 6, 1, "4"); });
    part(() => { seg(27, 26 + bob, 24, 17 + bob, 3, (x) => (x < 25 ? "j" : "h")); });
    part(() => { seg(40, 33 + bob, 36, 23 + bob, 1.2, "3"); });
    part(() => {
      ell(35, 21 + bob, 3.5, 7, "1");
      ell(35, 21 + bob, 1.6, 4.8, "K");
    });
    part(() => {
      poly([[5, 45], [5, 33], [9, 28], [20, 26], [24, 33], [36, 33], [40, 27], [52, 28], [60, 32], [63, 39], [62, 45], [55, 47], [12, 47]].map(q => [q[0], q[1] + bob]), (x, y) => {
        const yy = y - bob;
        return yy < 30 ? "e" : yy < 34 ? "d" : yy > 43 ? "b" : "c";
      });
      line(9, 30 + bob, 19, 28 + bob, "T");
      line(42, 29 + bob, 52, 30 + bob, "T");
      line(24, 34 + bob, 36, 34 + bob, "a");
      line(8, 40 + bob, 60, 40 + bob, "v");
      line(8, 41 + bob, 60, 41 + bob, "s");
      for (let k = 0; k < 3; k++) line(48 + k * 3, 33 + bob, 48 + k * 3, 37 + bob, "a");
    });
    part(() => ell(61, 36 + bob, 2.5, 3, "nopqW"));
    part(() => ell(29, 36 + bob, 4.5, 3.6, "uvW"));
    part(() => ell(29, 36 + bob, 1.8, 1.6, "cde"));
    for (const wx of [17, 50]) {
      part(() => ell(wx, 50, 10, 10, "K112"));
      part(() => ell(wx, 50, 7, 7, "tuvvW"));
      part(() => ell(wx, 50, 4.6, 4.6, "cdde"), "s");
      for (let k = 0; k < 4; k++) {
        const a = spin + k * TAU / 4;
        line(wx, 50, wx + cos(a) * 4, 50 + sin(a) * 4, "v");
      }
      part(() => ell(wx, 50, 1.8, 1.8, "345W"), "1");
    }
    for (let k = 0; k < 3; k++) {
      const u = (f + k * 8) % 24;
      if (u < 14) {
        const x = 8 - u * 0.25, y = 55 - k * 3 - u * 0.2;
        glint(x, y, "4");
        glint(x - 1, y, "3");
        glint(x, y + 1, "3");
      }
    }
    if (f % 24 < 8) sparkle(13, 31 + bob, f % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return pedal_car_16bit;
},
function(){
const gas_station_bldg_16bit = (() => {
  const S = 71, OX = 1, OY = 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    part(() => {
      rect(4, 56, 60, 6, (x, y) => (y < 58 ? "4" : y < 60 ? "3" : "2"));
    });
    for (let x = 8; x < 36; x += 8) rect(x, 58, 4, 1, "o");
    part(() => {
      rect(40, 32, 21, 24, (x, y) => (y < 35 ? "t" : x > 57 ? "u" : "v"));
      rect(43, 37, 9, 9, "B");
      rect(44, 38, 7, 7, (x, y) => (x + y < 87 ? "E" : "D"));
      rect(47, 38, 1, 7, "B");
      rect(53, 40, 6, 16, "c");
      rect(54, 42, 4, 6, "E");
      px(54, 50, "p");
      rect(40, 52, 13, 4, "d");
    });
    part(() => { rect(39, 29, 23, 4, "d"); rect(39, 29, 23, 1, "e"); });
    part(() => { rect(9, 20, 4, 36, (x) => (x < 11 ? "5" : "3")); });
    part(() => { rect(36, 20, 4, 36, (x) => (x < 38 ? "5" : "3")); });
    part(() => {
      rect(4, 7, 60, 14, (x, y) => (y < 9 ? "e" : y < 13 ? "d" : y < 17 ? "v" : "c"));
      rect(61, 7, 3, 14, (x, y) => (y < 13 ? "b" : y < 17 ? "t" : "a"));
      rect(4, 16, 57, 1, "u");
      rect(4, 20, 60, 1, "a");
    });
    ell(34, 14, 6.5, 6.5, "K");
    ell(34, 14, 5.5, 5.5, "nopp");
    poly([[34, 9], [38, 16], [36, 18], [32, 18], [30, 16]], "7");
    poly([[34, 12], [36, 16], [34, 18], [32, 16]], "p");
    const lit = Math.floor(f / 6) % 8;
    [8, 16, 24, 46, 54].forEach((x, k) => {
      const on = lit > k;
      part(() => ell(x + 1, 22, 2.4, 1.8, on ? "opqW" : "223"));
      if (on) { glint(x + 1, 25, "p"); if (lit === k + 1) sparkle(x + 1, 22, 2); }
    });
    part(() => {
      rect(17, 36, 14, 20, (x, y) => (x < 19 ? "e" : x > 28 ? "b" : "c"));
      rect(19, 39, 10, 7, "K");
      rect(20, 40, 8, 5, "F");
      rect(21, 41, 2, 3, "J");
      rect(24, 41, 2, 3, "J");
      rect(19, 49, 10, 2, "v");
    });
    part(() => { rect(16, 33, 16, 4, "v"); rect(16, 36, 16, 1, "s"); });
    part(() => { rect(15, 54, 18, 3, "2"); rect(15, 54, 18, 1, "4"); });
    const d = R(5 - 5 * cos(f / 48 * TAU));
    const ny = 30 + d;
    line(31, 21, 33, ny, "K");
    line(32, 21, 34, ny, "1");
    line(33, 21, 35, ny, "K");
    part(() => {
      rect(32, ny, 5, 6, "3");
      rect(32, ny, 2, 6, "5");
      rect(30, ny + 4, 3, 3, "o");
      rect(34, ny + 6, 2, 3, "1");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return gas_station_bldg_16bit;
},
function(){
const gentian_rindo_16bit = (() => {
  const S = 69, OX = 0, OY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sw = R(sin(ph));
    const sw2 = R(sin(ph + 1.2));
    const leaf = (x0, y0, x1, y1, w) => part(() => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
      const nx = -dy / l * w, ny = dx / l * w;
      poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx, my]], "H");
      poly([[x0, y0], [mx, my], [x1, y1], [mx - nx, my - ny]], "G");
      line(x0, y0, x0 + dx * 0.8, y0 + dy * 0.8, "I");
    });
    seg(34, 61, 33 + sw, 40, 1.6, "G");
    seg(33 + sw, 40, 33 + sw, 22, 1.4, "H");
    seg(33, 52, 18 + sw2, 35, 1.2, "G");
    seg(34, 47, 49 + sw, 33, 1.2, "G");
    leaf(34, 59, 7, 50, 5);
    leaf(34, 58, 61, 49, 5);
    leaf(33, 49, 10, 40 + sw2, 4);
    leaf(34, 43, 57, 39 + sw, 4);
    leaf(33, 36, 22, 29, 3);
    leaf(34, 33, 47, 22, 3);
    const flower = (x, y, hw, h, open) => {
      part(() => {
        const tw = 2.5 + (hw - 2.5) * open;
        const top = y - h;
        poly([[x - 2, y], [x - hw * 0.75, y - h * 0.45], [x - tw, top], [x + tw, top], [x + hw * 0.75, y - h * 0.45], [x + 3, y]], (px0) => shade((px0 - x + hw) / (hw * 2), "LLMNNO"));
        if (open > 0.15) {
          const lift = 2 + 3 * open;
          poly([[x - tw - 2 * open, top - lift + 2], [x - tw * 0.3, top], [x - tw, top + 2]], "N");
          poly([[x + tw + 2 * open, top - lift + 2], [x + tw * 0.3, top], [x + tw + 1, top + 2]], "M");
          poly([[x, top - lift - 1], [x - 3, top + 1], [x + 3, top + 1]], "O");
          ell(x, top + 1, tw * 0.8, 2 * open + 0.3, "L");
          px(x - 1, top + 1, "P");
          px(x + 1, top, "p");
        } else {
          poly([[x, top - 5], [x - 3, top + 1], [x + 3, top + 1]], "M");
          line(x - 2, y - 3, x + 1, top - 3, "O");
          line(x + 1, y - 3, x + 3, top, "L");
        }
      });
      line(x - hw * 0.45, y - h * 0.3, x - tw0(hw, open) * 0.55, y - h + 3, "O");
      line(x, y - h * 0.55, x, y - h + 4, "P");
      part(() => {
        poly([[x - 4, y - 5], [x - 1, y + 1], [x, y - 3]], "H");
        poly([[x + 4, y - 5], [x + 1, y + 1], [x, y - 3]], "G");
        ell(x, y, 3, 2.2, "GHI");
      });
    };
    function tw0(hw, open) { return 2.5 + (hw - 2.5) * open; }
    const bloom = f < 8 ? 0 : f < 22 ? (f - 8) / 14 : f < 40 ? 1 : (47 - f) / 8;
    flower(18 + sw2, 36, 7, 14, 1);
    flower(49 + sw, 34, 6.5, 13, bloom);
    flower(33 + sw, 25, 8, 15, 1);
    const dy = f % 24;
    part(() => ell(13, 41 + sw2 + (dy > 16 ? (dy - 16) : 0), 1.7, 1.9, "DEW"));
    if (dy < 10) sparkle(13, 40 + sw2, dy < 3 || dy > 6 ? 2 : 3, "D");
    if (bloom === 1) sparkle(55 + sw, 24, f % 8 < 4 ? 3 : 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return gentian_rindo_16bit;
},
function(){
const tern_bird_16bit = (() => {
  const S = 76, OX = 2, OY = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const u = f < 24 ? 0 : (f - 24) / 24;
    const dive = sin(u * Math.PI);
    const x = R(dive * 3), y = R(dive * 8 + sin(ph * 2) * 1.5);
    const flap = dive > 0.4 ? 0.5 : [1, 1, 0.8, 0.6, 0.4, -0.5, -0.7, -0.5, 0.4, 0.6, 0.8, 1][f % 12];
    const P = q => [q[0] + x, q[1] + y];
    const lift = v => v > 0 ? v : v * 0.45;
    const w = lift(flap);
    part(() => {
      poly([[33, 33], [37, 33 - 14 * w], [34, 33 - 25 * w], [44, 33 - 14 * w], [46, 34]].map(P), (a, b) => (Math.abs(b - y - 33) > 17 ? "1" : "3"));
    });
    part(() => {
      poly([[22, 36], [3, 29], [13, 38], [4, 49], [24, 43]].map(P), "v");
      line(5 + x, 30 + y, 20 + x, 38 + y, "<");
      line(6 + x, 48 + y, 21 + x, 42 + y, "3");
    });
    part(() => {
      ell(31 + x, 39 + y, 14, 7.5, "<<>vW");
      ell(44 + x, 34 + y, 8.5, 8, "<>vWW");
      poly([[36, 33], [46, 29], [49, 41], [38, 45]].map(P), (a, b) => (b - y > 42 ? "<" : b - y > 39 ? ">" : "v"));
    });
    part(() => {
      poly([[36, 32], [38, 27], [44, 25], [50, 27], [53, 31], [52, 33], [47, 31], [41, 33]].map(P), "k");
      line(41 + x, 27 + y, 47 + x, 26 + y, "1");
    });
    part(() => ell(48 + x, 33 + y, 2, 2, "K"));
    px(47 + x, 32 + y, "W");
    part(() => {
      poly([[52, 32], [65, 38], [63, 41], [51, 37]].map(P), (a, b) => ((b - y) - (a - x) * 0.5 < 8 ? "e" : "b"));
    });
    const wig = f % 8 < 4 ? 1 : -1;
    part(() => {
      ell(59 + x, 43 + y, 2.8, 6, "1345W");
      poly([[59, 48], [56 + wig, 55], [63 + wig, 53]].map(P), "3");
      px(58 + x, 40 + y, "K");
      line(60 + x, 41 + y, 60 + x, 46 + y, "D");
    });
    line(56 + x, 36 + y, 62 + x, 39 + y, "d");
    part(() => {
      line(30 + x, 46 + y, 29 + x, 49 + y, "c");
      line(35 + x, 46 + y, 35 + x, 49 + y, "c");
      rect(27 + x, 49 + y, 3, 1, "e");
      rect(33 + x, 49 + y, 3, 1, "e");
    });
    const tx = 10, ty = 36 - 31 * w;
    part(() => {
      poly([[41, 39], [33, 39 - 20 * w], [tx, ty], [20, 39 - 15 * w], [21, 39 - 7 * w], [26, 41]].map(P), (a, b) => {
        const d = Math.hypot(a - x - 36, b - y - 38);
        return d > 25 ? "1" : d > 18 ? "3" : d > 10 ? "4" : "5";
      });
      line(40 + x, 37 + y, 32 + x, R(39 - 19 * w) + y, "v");
      line(32 + x, R(39 - 19 * w) + y, tx + 2 + x, R(ty) + 1 + y, "v");
      line(30 + x, 39 + y, 21 + x, R(39 - 12 * w) + y, "2");
    });
    if (dive > 0.6) {
      line(3, 16 + y, 9, 18 + y, "D");
      line(8, 9 + y, 14, 12 + y, "D");
    }
    if (f % 16 < 6) {
      glint(62 + x, 58, "D");
      glint(58 + x, 60, "D");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return tern_bird_16bit;
},
function(){
const goulash_bowl_16bit = (() => {
  const S = 69, OX = 0, OY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    part(() => {
      seg(16, 59, 52, 53, 3, (x, y) => (y < 55 ? "i" : "g"));
      seg(16, 53, 52, 59, 3, (x, y) => (y < 55 ? "h" : "f"));
    });
    ell(16, 59, 2, 2, "ij");
    ell(52, 59, 2, 2, "ij");
    const flame = (x, k, h) => {
      const hh = h + sin(ph * 4 + k * 2) * 2.5;
      const lean = sin(ph * 3 + k) * 2;
      part(() => {
        poly([[x - 5, 56], [x - 4, 50], [x + lean, 56 - hh], [x + 4, 50], [x + 5, 56], [x, 59]], "7");
        poly([[x - 3, 56], [x - 2, 52], [x + lean * 0.6, 59 - hh], [x + 3, 53], [x + 2, 57]], "8");
        ell(x, 55, 2, 3, "op");
      }, "6");
    };
    flame(20, 0, 14);
    flame(48, 2, 14);
    flame(34, 4, 16);
    for (let k = 0; k <= 40; k++) {
      const a = Math.PI + k / 40 * Math.PI;
      seg(34 + cos(a) * 24, 27 + sin(a) * 20, 34 + cos(a) * 24, 27 + sin(a) * 20, 1.5, k > 26 ? "1" : "3");
    }
    part(() => { rect(28, 5, 12, 5, (x, y) => (y === 6 ? "j" : y > 8 ? "g" : "h")); });
    part(() => {
      poly([[10, 27], [58, 27], [56, 41], [50, 47], [40, 50], [28, 50], [18, 47], [12, 41]], (x) => shade((x - 10) / 48, "Kk1123"));
      line(16, 32, 17, 41, "3");
      line(18, 40, 20, 44, "4");
      px(16, 31, "5");
      line(14, 43, 54, 43, "K");
    });
    part(() => ell(11, 28, 3, 3, "1234"));
    part(() => ell(57, 28, 3, 3, "1123"));
    part(() => {
      ell(34, 27, 24, 9, "1134");
      ell(34, 27, 21.5, 7.2, "K");
      ell(34, 28, 21, 6.2, (x, y, nx, ny) => (ny < -0.5 ? "a" : nx + ny < -0.3 ? "c" : (x * 5 + y * 7) % 17 < 3 ? "d" : "b"));
    });
    const chunk = (x, y, ramp, k) => {
      const b = R(sin(ph * 3 + k) * 0.8);
      part(() => {
        poly([[x - 4, y - 2 + b], [x, y - 4 + b], [x + 4, y - 2 + b], [x + 4, y + 1 + b], [x, y + 3 + b], [x - 4, y + 1 + b]], ramp[1]);
        poly([[x - 4, y - 2 + b], [x, y - 4 + b], [x + 4, y - 2 + b], [x, y + b]], ramp[2]);
        poly([[x, y + b], [x + 4, y - 2 + b], [x + 4, y + 1 + b], [x, y + 3 + b]], ramp[0]);
      }, "a");
    };
    chunk(24, 26, "fgh", 0);
    chunk(43, 25, "nop", 2);
    chunk(34, 30, "fhi", 4);
    chunk(48, 30, "fgh", 1);
    chunk(20, 30, "nop", 5);
    px(31, 24, "J"); px(32, 25, "H"); px(38, 27, "J"); px(28, 31, "H"); px(41, 31, "J");
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 10) % 16;
      const bx = [30, 39, 15, 52, 27][k], by = [28, 24, 28, 27, 31][k];
      if (t < 10) {
        part(() => ell(bx, by - (t > 5 ? 1 : 0), 1 + t * 0.18, 1 + t * 0.15, "cde"), "a");
        px(bx - 1, by - 1 - (t > 5 ? 1 : 0), "U");
      } else if (t < 13) {
        glint(bx - 3, by - 2, "e"); glint(bx + 3, by - 2, "e"); glint(bx, by - 4, "e");
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const x = 22 + k * 12 + sin(t * 8 + k) * 2.5, y = 21 - t * 10;
      for (let j = 0; j < (t > 0.6 ? 2 : 4); j++) {
        glint(x + sin(j + t * 6), y - j, "<");
        glint(x + 1 + sin(j + t * 6), y - j, "4");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return goulash_bowl_16bit;
},
function(){
const sakan_plasterer_16bit = (() => {
  const S = 71, OX = 2, OY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const a = -cos(ph * 2);
    const tx = 47 + R(sin(ph * 2) * 4), ty = 29 + R(a * 13);
    part(() => {
      rect(40, 5, 23, 57, (x, y) => ((x * 7 + y * 11) % 19 < 3 ? "g" : (x * 3 + y * 5) % 23 < 2 ? "j" : "h"));
      poly([[40, 16], [50, 12], [57, 17], [63, 15], [63, 52], [55, 57], [46, 53], [40, 55]], (x, y) => (x > 59 ? "t" : (x * 3 + y) % 13 === 0 ? "u" : "v"));
      const sx = tx - 3;
      for (let y = 16; y < 52; y++) {
        if (Math.abs(y - ty) < 10) { px(sx - 1, y, "W"); px(sx + 2, y, "W"); px(sx + 7, y - 3, "W"); px(sx, y, "u"); }
      }
    });
    part(() => { rect(38, 4, 3, 59, "g"); rect(38, 4, 1, 59, "i"); });
    part(() => {
      poly([[11, 46], [20, 46], [18, 58], [11, 58]], "B");
      poly([[21, 46], [30, 46], [33, 58], [26, 58]], "A");
      line(12, 48, 12, 56, "C");
    });
    part(() => { rect(8, 57, 11, 5, "k"); rect(8, 57, 11, 1, "2"); });
    part(() => { rect(26, 57, 11, 5, "k"); rect(26, 57, 11, 1, "2"); });
    part(() => {
      poly([[10, 31], [15, 28], [27, 28], [31, 33], [30, 48], [10, 48]], (x) => shade((x - 10) / 22, "ABCD"));
      line(16, 29, 22, 40, "v");
      line(26, 29, 21, 40, "v");
      rect(10, 42, 21, 3, "k");
      rect(10, 42, 21, 1, "1");
    });
    part(() => ell(20, 20, 9.5, 9.5, "xyzzZ"));
    part(() => {
      poly([[9, 18], [10, 11], [16, 8], [25, 8], [30, 12], [31, 17], [20, 15]], (x, y) => (y < 10 ? "v" : "u"));
      for (let k = 12; k < 30; k += 5) { px(k, 11, "C"); px(k + 1, 12, "C"); px(k + 2, 11, "C"); }
      line(10, 16, 30, 15, "C");
    });
    part(() => { poly([[10, 15], [3, 12], [6, 17], [3, 22], [11, 19]], "u"); px(6, 14, "C"); px(6, 19, "C"); });
    rect(22, 19, 2, 3, "K");
    rect(28, 19, 1, 3, "K");
    px(22, 19, "W");
    line(21, 17, 24, 17, "g");
    px(27, 23, "x"); px(26, 23, "x");
    rect(20, 23, 3, 2, "T");
    line(24, 26, 26, 26, "a");
    part(() => { seg(14, 33, 17, 42, 3.4, "C"); seg(17, 42, 27, 41, 2.6, "z"); });
    part(() => {
      rect(22, 37, 15, 4, "i");
      rect(22, 37, 15, 1, "j");
      ell(29, 36, 5.5, 3, "tuvvW");
    });
    part(() => { rect(27, 41, 3, 6, "g"); });
    part(() => ell(28, 43, 2.8, 2.4, "yzZ"));
    part(() => { seg(27, 32, 34, (35 + ty) / 2 + 1, 3.4, "D", 2.8); });
    part(() => { seg(34, (35 + ty) / 2 + 1, tx - 7, ty + 3, 2.4, "z"); });
    part(() => { seg(tx - 7, ty + 3, tx - 2, ty, 1.5, "h"); });
    part(() => ell(tx - 6, ty + 3, 2.8, 2.8, "xyzZ"));
    part(() => {
      poly([[tx - 2, ty - 8], [tx + 2, ty - 7], [tx + 2, ty + 7], [tx - 2, ty + 8]], (x) => (x < tx ? "5" : "3"));
      line(tx - 1, ty - 6, tx - 1, ty + 5, "W");
    });
    if (f % 12 < 6) sparkle(tx + 8, ty - 5, f % 12 < 3 ? 2 : 3, "D");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return sakan_plasterer_16bit;
},
function(){
const barometer_aneroid_16bit = (() => {
  const S = 74, OX = 3, OY = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sunUp = R(sin(ph) * 4), rainUp = R(-sin(ph) * 4);
    const sx = 14, sy = 17 - sunUp;
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + ph / 8;
      part(() => seg(sx + cos(a) * 10, sy + sin(a) * 10, sx + cos(a) * 11.5, sy + sin(a) * 11.5, 1, "o"));
    }
    part(() => ell(sx, sy, 8, 8, "789op"));
    px(sx - 3, sy - 1, "f"); px(sx + 2, sy - 1, "f");
    const cx = 52, cy = 16 - rainUp;
    part(() => {
      ell(cx - 6, cy + 2, 6, 5, "2344");
      ell(cx + 6, cy + 2, 6, 5, "2344");
      ell(cx, cy - 2, 8, 7, "23455");
      rect(cx - 8, cy + 2, 17, 5, "3");
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      const x = cx - 1 + k * 4, y = cy + 9 + R(t * 0.6);
      glint(x, y, "C"); glint(x, y + 1, "D");
    }
    part(() => ell(34, 39, 24, 24, "mnnoopq"));
    part(() => ell(34, 39, 20, 20, "mmnop"), "m");
    part(() => ell(34, 39, 17.5, 17.5, (x, y, nx, ny) => (nx + ny > 0.65 ? "t" : nx + ny > -0.5 ? "u" : "v")), "m");
    for (let k = 0; k <= 18; k++) {
      const a = Math.PI * 0.75 + k / 18 * Math.PI * 1.5;
      const len = k % 3 === 0 ? 4 : 2;
      line(34 + cos(a) * 15.5, 39 + sin(a) * 15.5, 34 + cos(a) * (15.5 - len), 39 + sin(a) * (15.5 - len), k < 6 ? "C" : k > 12 ? "d" : "k");
    }
    part(() => ell(28, 47, 2.4, 2.4, "789o"), "u");
    part(() => { ell(39, 47, 2, 1.8, "3"); ell(42, 48, 2, 1.5, "3"); }, "u");
    const n1 = -Math.PI / 2 + sin(ph) * 0.7 + sin(ph * 6) * 0.08;
    const n2 = -Math.PI / 2 - 0.9 + sin(ph * 2) * 0.12;
    seg(34, 39, 34 + cos(n2) * 9, 39 + sin(n2) * 9, 0.8, "n");
    part(() => {
      seg(34, 39, 34 + cos(n1) * 13.5, 39 + sin(n1) * 13.5, 1.4, "b", 0.5);
      seg(34, 39, 34 - cos(n1) * 5, 39 - sin(n1) * 5, 1.2, "k");
    }, "u");
    part(() => ell(34, 39, 3, 3, "mnopq"));
    line(22, 33, 26, 27, "W");
    line(23, 36, 24, 34, "W");
    if (f % 24 < 8) sparkle(18, 28, f % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return barometer_aneroid_16bit;
},
function(){
const finger_splint_16bit = (() => {
  const S = 70, OX = 1, OY = 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    part(() => { rect(17, 55, 32, 8, (x, y) => (y < 58 ? "D" : x > 40 ? "B" : "C")); });
    part(() => {
      poly([[17, 36], [25, 33], [47, 36], [50, 45], [46, 56], [20, 56], [15, 46]], (x, y) => (x > 44 || y > 52 ? "y" : "z"));
      line(20, 40, 20, 46, "Z");
    });
    const curl = (x, y, h) => part(() => {
      seg(x, y, x + 1, y + h, 4.4, (a, b) => (a - x > 2 ? "y" : b < y - 1 ? "Z" : "z"));
      line(x - 2, y + 4, x + 3, y + 4, "x");
    });
    curl(35, 36, 9);
    curl(42, 39, 8);
    curl(48, 43, 6);
    part(() => { seg(17, 50, 29, 45, 4.5, "z", 3.6); seg(29, 45, 36, 46, 3.6, "z", 3); });
    ell(36, 45.5, 2.2, 1.8, "UZ");
    line(21, 46, 27, 43, "Z");
    part(() => {
      seg(16, 10, 18, 41, 4.6, (a, b) => (a - b * 0.065 < 13 ? "E" : a - b * 0.065 > 17 ? "B" : "D"));
      for (let k = 14; k < 40; k += 5) line(17, k, 19, k, "C");
    });
    part(() => {
      seg(13.5, 7, 16, 43, 2.2, (a, b) => (a - b * 0.065 < 13 ? "W" : a - b * 0.065 > 14.6 ? "3" : "5"));
    });
    part(() => {
      seg(27, 40, 24.5, 13, 6.4, (a, b) => (a - b * 0.08 < 20 ? "Z" : a - b * 0.08 > 27 ? "y" : "z"), 5.4);
    });
    part(() => { ell(24, 12.5, 2.6, 3.4, "TUU"); }, "x");
    px(23, 11, "W");
    line(21, 30, 27, 30, "x");
    line(22, 31, 25, 31, "y");
    const tape = (y, len) => part(() => {
      const x0 = 13 + (y - 10) * 0.075;
      poly([[x0 - 1, y + 2], [x0 - 1 + len, y - 1], [x0 - 1 + len, y + 4], [x0 - 1, y + 7]], (a, b) => (a > x0 + 14 ? "t" : b - y + (a - x0) * 0.25 < 3 ? "W" : "u"));
      for (let k = 2; k < len - 1; k += 3) px(x0 - 1 + k, y + 3 - k * 0.2, "t");
    });
    const w = f < 8 ? 0 : f < 24 ? (f - 8) / 16 : 1;
    const len = f >= 42 ? 0 : R(w * 19);
    tape(18, 19);
    tape(33, 20);
    if (len > 1) tape(25, len);
    const rx = f >= 42 ? 48 + (48 - f) : f < 8 ? 48 : f < 24 ? 13 + len + 7 : f < 30 ? 39 + (f - 24) * 1.5 : 48;
    const ry = f >= 8 && f < 24 ? 25 : f >= 24 && f < 30 ? 25 - (f - 24) : 19;
    if (f < 8 || f >= 30) part(() => poly([[rx - 6, ry + 1], [rx - 2, ry + 5], [rx - 9, ry + 12], [rx - 12, ry + 9]], "u"));
    part(() => ell(rx, ry, 7, 7, "tuvvW"));
    part(() => ell(rx, ry, 3.4, 3.4, "ghij"));
    ell(rx, ry, 1.4, 1.4, "K");
    const glow = f % 24;
    if (f >= 24) {
      const r = 9 + (glow % 12) * 0.7;
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * TAU + ph;
        if (glow % 12 < 9) glint(21 + cos(a) * r, 26 + sin(a) * r * 1.6, k % 2 ? "o" : "p");
      }
    }
    sparkle(38, 11, [1, 1, 2, 2, 3, 3, 4, 4, 3, 2, 2, 1][f % 12]);
    sparkle(8, 34, [3, 3, 2, 2, 1, 1, 1, 1, 2, 2, 3, 3][f % 12]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return finger_splint_16bit;
},
function(){
const drill_curls_16bit = (() => {
  const S = 73, OX = 2, OY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", k: "#453049", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468",
    s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2",
    1: "#4a4a62", 2: "#6c6e86", 3: "#9396aa", 4: "#bcc0ce", 5: "#e0e4ec",
    6: "#a8461a", 7: "#dc6c1e", 8: "#ff9a2e", 9: "#ffc860",
    A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff",
    F: "#14442e", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468",
    L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa",
    Q: "#8c2a5c", R: "#c4487c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc",
    V: "#1e6878", X: "#35a8b4", Y: "#8ce0e0",
    x: "#b86a52", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4",
    "<": "#c9d4e6", ">": "#eef4fc", "=": "#7f89a8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [];
  const post = [];
  let g = new Array(S * S).fill("");
  let depth = 0;
  const R = Math.round, sin = Math.sin, cos = Math.cos;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = typeof ramp === "string" ? ramp.length : 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (!n) { px(x, y, ramp(x, y, nx, ny)); continue; }
        if (n === 1) { px(x, y, ramp); continue; }
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function shade(t, ramp) {
    const n = ramp.length;
    const k = Math.floor((1 - Math.abs(t - 0.32) / 0.7) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, shade((i + 0.5) / w, ramp));
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, typeof c === "function" ? c(x, y, t) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn, edge = "K") {
    const base = g;
    const layer = pool[depth] || (pool[depth] = new Array(S * S));
    layer.fill("");
    depth++;
    g = layer;
    fn();
    g = base;
    depth--;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = edge;
      }
    }
  }
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function sparkle(x, y, r, c = "o") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "p";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (x < x0 + OX || x > x1 + OX || y < y0 + OY || y > y1 + OY) g[y * S + x] = "";
      }
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c) {
          const around = (x > 0 ? g[i - 1] : "") + (x < S - 1 ? g[i + 1] : "") + (y > 0 ? g[i - S] : "") + (y < S - 1 ? g[i + S] : "");
          if (around) c = /[^<>]/.test(around) ? "K" : "=";
        }
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const st = sin(ph * 2);
    const step = 7.2 + st * 0.9;
    const hop = f % 24 < 12 ? 0 : 1;
    part(() => ell(34, 23 + hop, 18, 18, "mnnoop"));
    part(() => { rect(28, 39 + hop, 12, 9, "y"); });
    part(() => {
      poly([[23, 55], [26, 48], [34, 45], [42, 48], [45, 55]].map(q => [q[0], q[1] + hop]), "C");
      poly([[29, 47], [34, 53], [39, 47]].map(q => [q[0], q[1] + hop]), "v");
    });
    part(() => ell(34, 29 + hop, 12.5, 13, "yzzZZ"));
    for (const ex of [28, 39]) {
      if (f % 48 >= 30 && f % 48 < 33) {
        line(ex - 1, 31 + hop, ex + 2, 31 + hop, "K");
      } else {
        rect(ex - 1, 28 + hop, 4, 6, "K");
        rect(ex, 31 + hop, 2, 2, "C");
        rect(ex - 1, 29 + hop, 2, 2, "W");
      }
    }
    rect(24, 35 + hop, 3, 2, "T");
    rect(42, 35 + hop, 3, 2, "T");
    line(32, 37 + hop, 36, 37 + hop, "a");
    line(33, 38 + hop, 35, 38 + hop, "d");
    part(() => {
      poly([[18, 27], [19, 14], [26, 8], [34, 6], [43, 8], [49, 14], [50, 27], [46, 23], [43, 16], [40, 24], [36, 18], [33, 25], [29, 18], [25, 24], [22, 20]].map(q => [q[0], q[1] + hop]), (x, y) => (y < 11 ? "p" : x > 43 ? "n" : "o"));
      line(24, 14 + hop, 29, 10 + hop, "q");
      line(30, 10 + hop, 36, 9 + hop, "q");
      line(34, 9 + hop, 33, 20 + hop, "n");
      line(27, 13 + hop, 25, 20 + hop, "n");
      line(41, 12 + hop, 44, 18 + hop, "n");
    });
    const drill = (x, d) => {
      for (let k = 4; k >= 0; k--) {
        const y = 25 + hop + k * step;
        const w = 9.5 - k * 1.25;
        const sway = R(sin(ph * 2 - k * 0.7) * k * 0.35);
        part(() => {
          ell(x + sway, y, w, 4.8 - k * 0.25, (a, b) => {
            const s = (b - y) - (a - x - sway) * 0.4 * d;
            const t = (a - x - sway + w) / (w * 2);
            if (s > 2) return "m";
            if (s > 0.5) return "n";
            if (s < -1.5 && t > 0.15 && t < 0.6) return "q";
            return t > 0.75 ? "n" : s < -0.5 ? "p" : "o";
          });
        }, "m");
      }
      const sway = R(sin(ph * 2 - 3.5) * 1.6);
      const ty = 25 + hop + 4 * step + 3;
      part(() => poly([[x - 4 + sway, ty], [x + 4 + sway, ty], [x + sway + 3 * d, ty + 6], [x + sway, ty + 3]], "n"), "m");
    };
    drill(13, -1);
    drill(55, 1);
    for (const q of [[15, 19, -1], [53, 19, 1]]) {
      const x = q[0], y = q[1] + hop, d = q[2];
      part(() => {
        poly([[x, y], [x - 8, y - 6], [x - 9, y + 2], [x - 6, y + 5]], (a) => (a < x - 5 ? "D" : "C"));
        poly([[x, y], [x + 8, y - 6], [x + 9, y + 2], [x + 6, y + 5]], (a) => (a > x + 5 ? "B" : "C"));
        poly([[x - 1, y + 1], [x - 4, y + 9], [x, y + 7]], "B");
        poly([[x + 1, y + 1], [x + 4, y + 9], [x, y + 7]], "B");
        line(x - 7, y - 3, x - 3, y - 1, "E");
      });
      part(() => ell(x, y + 1, 2.8, 2.8, "BCDE"));
    }
    if (f % 24 < 8) sparkle(27, 11 + hop, f % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return drill_curls_16bit;
}
]);
