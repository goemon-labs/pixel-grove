window.pixelBatch("4891-16bit",[
function(){
const snowball_pile_16bit = (() => {
  const S = 72, OX = 2, OY = 2, N = 48, TAU = Math.PI * 2;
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
    part(() => { rect(52, 6, 3, 44, "h"); rect(52, 6, 1, 44, "j"); });
    part(() => ell(53, 6, 2.5, 2.5, "nopq"));
    const wave = x => R(sin(ph * 4 - x * 0.45) * (52 - x) * 0.14);
    part(() => {
      for (let x = 32; x < 52; x++) {
        const w = wave(x);
        const half = 8 * (x - 30) / 22;
        const slope = cos(ph * 4 - x * 0.45);
        rect(x, 17 - half + w, 1, R(half * 2), slope > 0.4 ? "e" : slope < -0.4 ? "b" : "c");
      }
    });
    const sack = (x, y, w) => part(() => {
      const bw = w - 2;
      for (let j = -6; j <= 6; j++) {
        for (let k = -bw; k <= bw; k++) {
          const nx = k / (bw + 0.5), ny = j / 6.3;
          if (nx * nx * nx * nx + ny * ny > 1) continue;
          const v = ny + nx * 0.3;
          px(x - 1 + k, y + j, v < -0.6 ? "W" : v < 0.05 ? "v" : v < 0.55 ? "<" : "3");
        }
      }
      poly([[x + bw - 2, y], [x + w + 1, y - 4], [x + w, y], [x + w + 1, y + 3]], "<");
      line(x + bw - 2, y - 2, x + bw - 2, y + 2, "h");
      line(x + bw - 3, y - 2, x + bw - 3, y + 2, "j");
      line(x - bw + 3, y - 1, x - bw + 6, y + 2, "<");
      for (let k = -bw + 5; k < bw - 5; k += 4) px(x + k, y + 2, "s");
    });
    const ball = (x, y, r) => part(() => {
      ell(x, y, r, r, "3<<>vWW");
      px(x + 2, y + 1, "<"); px(x - 1, y + 3, "<");
    });
    const t = f < 8 ? -1 : (f - 8) / 40;
    ball(19, 41, 7);
    ball(31, 41, 7);
    ball(43, 41, 7);
    ball(25, 31, 7);
    ball(37, 31, 7);
    if (t < 0 || t > 0.75) {
      const r = t < 0 ? 7 : Math.min(7, (t - 0.75) * 34);
      if (r > 1.5) ball(31, 21, r);
    }
    sack(18, 49, 13);
    sack(44, 49, 13);
    sack(31, 57, 14);
    sack(10, 57, 7);
    sack(55, 57, 8);
    if (t >= 0 && t <= 0.35) {
      const u = t / 0.35;
      const x = 31 - u * 19, y = 21 - sin(u * Math.PI * 0.6) * 11;
      ball(x, y, 6);
      line(x + 8, y + 1, x + 12, y + 2, "D");
      line(x + 7, y + 4, x + 10, y + 6, "D");
    } else if (t > 0.35 && t < 0.62) {
      const u = (t - 0.35) / 0.27;
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + 0.3;
        const x = 13 + cos(a) * (2 + u * 8), y = 11 + sin(a) * (2 + u * 7) + u * u * 4;
        part(() => ell(x, y, 3 - u * 1.8, 3 - u * 1.8, "<>vW"));
      }
      if (u < 0.3) part(() => ell(13, 11, 5, 5, ">vW"));
    }
    for (let k = 0; k < 6; k++) {
      const x = 5 + (k * 21) % 58, y = 4 + ((k * 17 + f) % 48);
      if (y < 24 && (x < 46 || x > 57)) { glint(x, y, "D"); glint(x + 1, y, "E"); }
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
return snowball_pile_16bit;
},
function(){
const auto_plant_waterer_16bit = (() => {
  const S = 70, OX = 1, OY = 2, N = 48, TAU = Math.PI * 2;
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
    const t = f % 16;
    const perk = f < 8 ? 0 : f < 28 ? (f - 8) / 20 : f < 40 ? 1 : (48 - f) / 8;
    const level = 36 + R(perk * 3);
    part(() => { rect(5, 31, 24, 30, (x, y) => (x < 8 ? ">" : x > 26 ? "<" : "5")); });
    rect(7, level, 20, 59 - level, (x, y) => (y === level ? "E" : x < 10 ? "D" : x > 23 ? "B" : "C"));
    for (let k = 0; k < 3; k++) {
      const y = 56 - ((f + k * 16) % 48) * 0.35;
      if (y > level + 2) px(11 + k * 5, y, "E");
    }
    line(8, 34, 8, 52, "W");
    line(10, 34, 10, 40, "W");
    part(() => { rect(4, 29, 26, 4, "3"); rect(4, 29, 26, 1, "5"); });
    part(() => {
      rect(8, 18, 19, 11, (x, y) => (y < 20 ? "v" : x > 23 ? "t" : "u"));
      rect(8, 26, 19, 3, "4");
    });
    part(() => ell(14, 23, 3, 3, t < 8 ? "HIJ" : "GH"));
    px(21, 22, "1"); px(23, 22, "1"); px(21, 24, "1"); px(23, 24, "1");
    if (t < 8) sparkle(14, 23, 2, "J");
    const tube = (c, o) => {
      for (let k = 0; k <= 60; k++) {
        const u = k / 60, v = 1 - u;
        const x = v * v * v * 18 + 3 * v * v * u * 18 + 3 * v * u * u * 45 + u * u * u * 45;
        const y = v * v * v * 18 + 3 * v * v * u * 2 + 3 * v * u * u * 2 + u * u * u * 22;
        if (o) seg(x, y, x, y, 1.6, c);
        else if ((k + 60 - f % 12) % 12 < 4) px(x, y, "E");
      }
    };
    part(() => tube("X", true));
    tube("E", false);
    part(() => { rect(43, 20, 5, 4, "2"); rect(43, 20, 2, 4, "4"); });
    const leaf = (x0, y0, dx, droop, up) => {
      const x1 = x0 + dx, y1 = y0 + droop;
      const mx = x0 + dx * 0.5, my = y0 + droop * 0.5 - up;
      part(() => {
        poly([[x0, y0], [mx - 1, my - 4], [x1, y1], [mx + 1, my + 4]], (x, y) => (y < my + (x - mx) * droop / dx ? "I" : "H"));
        line(x0, y0, mx, my, "J");
        line(mx, my, x1 - dx * 0.15, y1 - droop * 0.15, "J");
      });
    };
    const p = perk;
    seg(48, 46, 49, 31, 1.2, "G");
    leaf(48, 39, -15, 9 - p * 14, 3);
    leaf(49, 38, 13, 10 - p * 15, 3);
    leaf(48, 33, -12, 4 - p * 13, 3);
    leaf(49, 32, 13, 5 - p * 13, 3);
    leaf(49, 32, 4 - p * 3, -4 - p * 6, 2);
    part(() => { poly([[37, 47], [61, 47], [57, 61], [41, 61]], (x) => shade((x - 37) / 24, "6789")); });
    part(() => { rect(35, 44, 28, 5, (x) => shade((x - 35) / 28, "6789")); });
    rect(37, 44, 24, 2, "f");
    rect(39, 44, 8, 1, "g");
    const dy = 25 + t * 1.3;
    if (t < 13) {
      part(() => { ell(45, dy + 1, 1.8, 2, "CDE"); px(45, dy - 2, "C"); });
      px(44, dy, "W");
    } else {
      glint(42, 42, "D"); glint(48, 42, "D"); glint(45, 40, "E");
    }
    if (p > 0.9) { sparkle(58, 18, f % 8 < 4 ? 3 : 2); sparkle(34, 24, f % 8 < 4 ? 2 : 3); }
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
return auto_plant_waterer_16bit;
},
function(){
const lactic_mini_bottle_16bit = (() => {
  const S = 70, OX = 0, OY = 2, N = 48, TAU = Math.PI * 2;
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
    const hw = y => y < 27 ? 8 : y < 33 ? 8 + (y - 27) * 1.15 : y < 39 ? 15 : y < 45 ? 15 - sin((y - 39) / 12 * Math.PI) * 4 : y < 51 ? 15 - sin((y - 39) / 12 * Math.PI) * 4 : y < 59 ? 15 : 13;
    const level = f < 10 ? 30 : f < 38 ? 30 + (f - 10) : f < 40 ? 58 : 58 - (f - 39) * 3.1;
    const lv = R(level);
    const down = f < 4 ? 0 : f < 8 ? (f - 4) / 4 : f < 40 ? 1 : f < 44 ? 1 - (f - 40) / 4 : 0;
    part(() => {
      for (let y = 26; y <= 61; y++) {
        const w = R(hw(y));
        for (let x = 34 - w; x <= 34 + w; x++) {
          const t = (x - 34 + w) / (w * 2);
          const liq = y >= lv;
          let c = liq ? shade(t, "6789pp") : shade(t, "j9ppqq");
          if (y === lv) c = "q";
          px(x, y, c);
        }
      }
      for (let y = 29; y <= 57; y++) {
        const w = R(hw(y));
        px(34 - w + 3, y, "q");
        if (y % 3) px(34 - w + 4, y, y >= lv ? "p" : "W");
        px(34 + w - 2, y, y >= lv ? "7" : "9");
      }
      line(23, 58, 45, 58, "7");
    });
    part(() => {
      rect(24, 20, 21, 7, (x) => shade((x - 24) / 21, "23455W"));
      ell(34, 20, 10, 2.6, "345W");
      for (let x = 26; x < 44; x += 3) line(x, 24, x, 26, "3");
      line(24, 23, 44, 23, "4");
    });
    const tipY = 17 + down * 37;
    const topX = 46, topY = 4 + down * 6;
    const sx = y => topX - (y - topY) * (12 / (tipY - topY + 6));
    part(() => {
      seg(topX, topY, sx(Math.min(tipY, 20)), Math.min(tipY, 20), 1.7, (x, y) => ((y + (x >> 1)) % 6 < 3 ? "d" : "v"));
    });
    if (tipY > 22) {
      for (let y = 27; y <= tipY; y++) {
        const x = sx(20) - (y - 20) * 0.12;
        px(x - 1, y, "8");
        px(x, y, y >= lv ? "e" : "d");
        px(x + 1, y, y >= lv ? "7" : "n");
      }
      part(() => ell(sx(20), 20, 3, 1.4, "2"));
      seg(topX, topY, sx(20), 19, 1.5, (x, y) => ((y + (x >> 1)) % 6 < 3 ? "d" : "v"));
    }
    if (f >= 7 && f < 12) {
      glint(27, 15, "o"); glint(28, 16, "o"); glint(40, 16, "o"); glint(41, 15, "o"); glint(34, 13, "o"); glint(34, 14, "o");
    }
    if (f >= 12 && f < 38) {
      for (let k = 0; k < 3; k++) {
        const t = (f + k * 4) % 12;
        const y = 50 - t * 1.6;
        if (y > lv + 2) { px(29 + k * 5, y, "q"); px(30 + k * 5, y, "p"); }
      }
    }
    if (f % 24 < 10) sparkle(26, 34, f % 24 < 5 ? 2 : 3);
    sparkle(55, 30, [1, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 1][f % 12]);
    sparkle(13, 46, [3, 2, 2, 1, 1, 1, 1, 1, 2, 2, 3, 3][f % 12]);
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
return lactic_mini_bottle_16bit;
},
function(){
const sand_art_bottle_16bit = (() => {
  const S = 68, OX = -2, OY = 0, N = 48, TAU = Math.PI * 2;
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
    const off = f * 24 / 48;
    const hw = y => y < 19 ? 8 : y < 27 ? 8 + (y - 19) * 1.6 : y > 57 ? 21 - (y - 57) * 1.2 : 21;
    part(() => {
      for (let y = 15; y <= 61; y++) {
        const w = R(hw(y));
        for (let x = 34 - w; x <= 34 + w; x++) px(x, y, x < 34 - w + 3 ? ">" : x > 34 + w - 3 ? "<" : "5");
      }
    });
    const cols = [["B", "C", "D"], ["7", "8", "9"], ["t", "v", "W"], ["V", "X", "Y"], ["b", "d", "e"], ["n", "o", "p"]];
    for (let y = 27; y <= 58; y++) {
      const w = R(hw(y)) - 2;
      for (let x = 34 - w; x <= 34 + w; x++) {
        const surface = 30 + R(Math.abs(x - 34) * 0.18);
        if (y < surface) continue;
        const wv = sin(x * 0.27) * 2.6 + sin(x * 0.11 + 2) * 1.5;
        const d = ((y - off + wv) % 24 + 24) % 24;
        const k = Math.floor(d / 4);
        const t = (x - 34 + w) / (w * 2);
        let c = cols[k][t > 0.82 ? 0 : t < 0.2 ? 2 : 1];
        if (d % 4 < 1) c = cols[k][2];
        else if ((x * 7 + Math.floor(y - off + 48) * 5) % 13 === 0) c = cols[k][0];
        px(x, y, c);
      }
    }
    for (let k = 0; k < 9; k++) {
      const y = 19 + ((k * 5 + f) % 12);
      const x = 34 + ((k * 3) % 3) - 1;
      px(x, y, k % 3 === 0 ? "o" : k % 3 === 1 ? "8" : "n");
      if (k % 2) px(x, y - 1, "o");
    }
    glint(31, 29 + (f % 4 < 2 ? 0 : 1), "o");
    glint(37, 29 + (f % 4 < 2 ? 1 : 0), "o");
    part(() => { rect(23, 14, 23, 5, (x, y) => (y === 14 ? ">" : x < 27 ? "5" : x > 41 ? "3" : "4")); });
    part(() => {
      poly([[26, 6], [43, 6], [41, 16], [28, 16]], (x, y) => ((x * 5 + y * 7) % 11 < 2 ? "h" : x < 31 ? "j" : x > 38 ? "h" : "i"));
      line(28, 7, 40, 7, "j");
    });
    line(17, 31, 17, 51, "W");
    line(18, 30, 18, 36, "W");
    line(50, 34, 50, 40, "W");
    part(() => { line(27, 20, 41, 20, "i"); line(27, 21, 41, 21, "g"); });
    part(() => { seg(40, 21, 46, 28, 1, "i"); poly([[43, 27], [52, 29], [49, 39], [42, 34]], "j"); px(46, 30, "g"); });
    if (f % 24 < 10) sparkle(21, 26, f % 24 < 5 ? 2 : 3);
    sparkle(55, 16, [1, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 1][f % 12]);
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
return sand_art_bottle_16bit;
},
function(){
const field_hockey_stick_16bit = (() => {
  const S = 73, OX = -1, OY = 1, N = 48, TAU = Math.PI * 2;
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
    const ang = f < 14 ? -0.42 * (f / 14) : f < 18 ? -0.42 + (f - 14) / 4 * 0.54 : f < 30 ? 0.12 : f < 42 ? 0.12 * (1 - (f - 30) / 12) : 0;
    const a = -ang;
    const ox = 14, oy = 10;
    const T = q => [ox + (q[0] - ox) * cos(a) - (q[1] - oy) * sin(a), oy + (q[0] - ox) * sin(a) + (q[1] - oy) * cos(a)];
    const path = [[14, 10], [20, 18], [27, 29], [32, 39], [35, 47], [39, 52], [45, 53], [49, 49], [50, 44]].map(T);
    part(() => {
      for (let k = 0; k < path.length - 1; k++) {
        const p = path[k], q = path[k + 1];
        seg(p[0], p[1], q[0], q[1], k < 3 ? 2.6 : 3.6, k < 2 ? "k" : k < 3 ? "B" : "C", k < 2 ? 2.6 : 3.8);
      }
      for (let k = 3; k < path.length - 1; k++) line(path[k][0] - 1, path[k][1] - 1, path[k + 1][0] - 1, path[k + 1][1] - 1, "D");
      for (let k = 2; k < 5; k++) line(path[k][0] + 2, path[k][1], path[k + 1][0] + 2, path[k + 1][1], "B");
      line(path[3][0] - 2, path[3][1] + 1, path[3][0] + 2, path[3][1] - 1, "v");
      line(path[4][0] - 3, path[4][1] + 1, path[4][0] + 2, path[4][1] - 1, "o");
    });
    for (let k = 0; k < 7; k++) {
      const p = T([14 + k * 1.7, 10 + k * 2.3]);
      line(p[0] - 2, p[1] + 1, p[0] + 2, p[1] - 1, "2");
    }
    part(() => ell(path[0][0], path[0][1], 3, 3, "k12"));
    part(() => {
      poly([[5, 59], [12, 56], [58, 56], [63, 59], [60, 62], [8, 62]], (x, y) => (y < 58 ? "I" : y < 61 ? "H" : "G"));
      for (let x = 9; x < 60; x += 4) { px(x, 55, "I"); px(x, 54, "J"); px(x + 1, 55, "H"); }
    });
    let bx = 56, by = 50, br = true;
    if (f >= 17 && f < 30) {
      const u = (f - 17) / 13;
      bx = 56 + u * 3; by = 50 - sin(u * Math.PI * 0.62) * 40;
    } else if (f >= 30 && f < 36) {
      br = false;
    } else if (f >= 36 && f < 42) {
      bx = 56 + (41 - f) * 1.2;
    }
    if (br) {
      part(() => ell(bx, by, 5.2, 5.2, "34uvWW"));
      px(bx + 1, by + 1, "4"); px(bx - 1, by + 3, "4"); px(bx + 3, by - 1, "4");
    }
    if (f >= 17 && f < 20) sparkle(52, 50, 6);
    if (f >= 17 && f < 24) {
      line(bx - 3, by + 7, bx - 5, by + 12, "D");
      line(bx + 1, by + 8, bx, by + 13, "D");
    }
    if (f >= 17 && f < 31) {
      const u = (f - 17) / 14;
      [[-12, -14], [-5, -20], [3, -12], [7, -18], [-16, -6], [6, -5]].forEach((v, k) => {
        const x = 52 + v[0] * u, y = 55 + v[1] * u + u * u * 14;
        part(() => line(x, y, x + (k % 2 ? 2 : -2), y - 2, k % 2 ? "I" : "J"));
      });
    }
    if (f < 14) sparkle(56, 40, [1, 2, 3, 2, 1, 1, 1][f % 7]);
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
return field_hockey_stick_16bit;
},
function(){
const almiraj_16bit = (() => {
  const S = 76, OX = 3, OY = 8, N = 48, TAU = Math.PI * 2;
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
    const t = f % 24;
    const up = [0, 0, 0, -1, 2, 4, 6, 7, 7, 6, 4, 2, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const y = -up;
    const sq = up < 0 ? 1 : 0;
    const air = up > 2;
    part(() => ell(34, 60, 18 - Math.max(0, up), 2.2, "12"));
    part(() => ell(54, 46 + y, 7, 7, "noppqq"));
    const ear = (bx, tx, ty) => {
      part(() => seg(bx, 26 + y + sq, tx, ty + y, 4.6, (a, b) => (a < (bx + tx) / 2 - 2 ? "p" : "o"), 3));
      seg(bx + (tx - bx) * 0.2, 23 + y, tx - (tx - bx) * 0.12, ty + y + 3, 1.8, "T", 0.8);
    };
    ear(24, 12 - (air ? 1 : 0), 10 + sq * 2);
    ear(44, 56 + (air ? 1 : 0), 10 + sq * 2 + (f % 48 >= 40 && f % 48 < 44 ? 3 : 0));
    part(() => ell(36, 47 + y + sq, 18, 12 - sq, "mnooopp"));
    part(() => ell(50, 51 + y, 8, 7.5, "mnoopp"));
    part(() => ell(53, 57 + y + (air ? -1 : 0), 6, 2.8, "nopq"));
    part(() => ell(31, 47 + y, 9, 8, "opppqq"), "n");
    for (const x of [24, 38]) {
      part(() => {
        seg(x, 48 + y, x - (air ? 2 : 0), 56 + y - (air ? 3 : 0), 3.4, "o");
        ell(x - (air ? 2 : 0), 57 + y - (air ? 3 : 0), 4.2, 2.8, "opqq");
      });
      px(x - 1 - (air ? 2 : 0), 58 + y - (air ? 3 : 0), "n");
      px(x + 1 - (air ? 2 : 0), 58 + y - (air ? 3 : 0), "n");
    }
    part(() => {
      ell(33, 34 + y + sq, 15, 12.5, "nooopppq");
      poly([[19, 34], [15, 40], [22, 40], [20, 45], [27, 43]].map(q => [q[0], q[1] + y + sq]), "o");
      poly([[47, 34], [51, 40], [44, 40], [46, 45], [39, 43]].map(q => [q[0], q[1] + y + sq]), "n");
    });
    part(() => ell(33, 40 + y + sq, 7, 4.5, "uvqq"), "n");
    for (const ex of [25, 40]) {
      if (f % 48 >= 33 && f % 48 < 36) {
        line(ex - 2, 34 + y + sq, ex + 2, 34 + y + sq, "K");
      } else {
        part(() => ell(ex, 33.5 + y + sq, 2.8, 3.8, "K"), "n");
        rect(ex - 1, 35 + y + sq, 3, 2, "b");
        rect(ex - 2, 31 + y + sq, 2, 2, "W");
      }
    }
    rect(32, 38 + y + sq, 3, 2, "R");
    px(33, 40 + y + sq, "g"); px(31, 41 + y + sq, "g"); px(32, 41 + y + sq, "g"); px(34, 41 + y + sq, "g"); px(35, 41 + y + sq, "g");
    rect(19, 38 + y + sq, 3, 2, "T");
    rect(45, 38 + y + sq, 3, 2, "T");
    part(() => {
      poly([[29, 25], [33, 4.5], [34, 4.5], [38, 25]].map(q => [q[0], q[1] + y + sq]), (a, b) => {
        const s = (((b - y - sq) + (a - 33) * 0.8) % 5 + 5) % 5;
        return s < 1.2 ? "O" : s < 2.4 ? "1" : "k";
      });
    });
    ell(33.5, 25 + y + sq, 5, 1.8, "op");
    const g1 = f % 24;
    if (g1 >= 3 && g1 < 15) sparkle(34, 7 + y, g1 < 6 || g1 > 11 ? 2 : 4);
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
return almiraj_16bit;
},
function(){
const loose_socks_16bit = (() => {
  const S = 72, OX = 2, OY = 5, N = 48, TAU = Math.PI * 2;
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
    const t = f % 48;
    const slip = t < 8 ? 0 : t < 28 ? (t - 8) / 20 : t < 34 ? 1 : t < 40 ? 1 - (t - 34) / 6 : 0;
    const d = slip * 4;
    const leg = (x, dir, phase) => {
      part(() => {
        seg(x, 6, x, 30, 6.4, (a) => (a < x - 3 ? "Z" : a > x + 2 ? "y" : "z"), 5.4);
      });
      const top = 20 + d * phase;
      part(() => {
        poly([[x - 9, 48], [x - 8, top + 3], [x + 8, top + 3], [x + 9, 48], [x + 6, 53], [x - 6, 53]], (a) => (a > x + 4 ? "t" : a < x - 4 ? "W" : "v"));
      });
      part(() => {
        ell(x, top + 2, 8.2, 3, (a, b) => (a > x + 3 ? "t" : "v"));
        for (let a = x - 7; a <= x + 7; a += 2) line(a, top + 1, a, top + 3, a > x + 2 ? "s" : "t");
      }, "s");
      for (let k = 0; k < 4; k++) {
        const gap = (48 - top - 5) / 4;
        const y = top + 8 + k * gap + slip * (k < 2 ? 1 : 0);
        const w = 9.5 + k * 0.5 + slip * 1;
        const tilt = (k % 2 ? 1 : -1) * dir;
        part(() => {
          ell(x + tilt, y, w, 3.6, (a, b) => {
            const v = (b - y) - (a - x) * 0.14 * tilt;
            if (v > 1.6) return "s";
            if (v > 0.4) return "t";
            if (v < -1.4) return a > x + 3 ? "u" : "W";
            return a > x + 5 ? "u" : "v";
          });
        }, "s");
        line(x - 4 + k, y + 1, x + 1 + k, y, "t");
      }
      part(() => {
        const fx = dir * 3;
        poly([[x - 7, 50], [x + 7, 50], [x + 9 + fx, 55], [x + 9 + fx, 59], [x - 9 + fx, 59], [x - 9 + fx, 55]], (a, b) => (b > 57 ? "f" : b < 53 ? "h" : a > x + 4 + fx ? "g" : "h"));
        ell(x + fx, 56, 9.5, 4.5, "fghhij");
      });
      part(() => { rect(x - 6 + dir, 50, 12, 3, "g"); rect(x - 6 + dir, 50, 12, 1, "i"); });
      rect(x - 1 + dir, 51, 3, 1, "o");
      px(x - 5 + dir * 3, 54, "Z");
      px(x - 4 + dir * 3, 54, "j");
      line(x - 9 + dir * 3, 60, x + 8 + dir * 3, 60, "f");
    };
    leg(20, -1, 1);
    leg(47, 1, 0.8);
    part(() => {
      poly([[14, 3], [53, 3], [61, 15], [6, 15]], (x, y) => {
        const k = Math.floor((x - 33) / (3 + (y - 3) * 0.12) + 20) % 3;
        return y > 12 && y < 14 ? "v" : k === 0 ? "A" : k === 1 ? "B" : "C";
      });
    });
    if (t >= 40 && t < 47) {
      line(5, 26, 8, 28, "D");
      line(5, 34, 8, 34, "D");
      line(62, 26, 59, 28, "D");
      line(62, 34, 59, 34, "D");
    }
    if (t % 24 < 10) sparkle(33, 22, t % 24 < 5 ? 2 : 3);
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
return loose_socks_16bit;
},
function(){
const takin_16bit = (() => {
  const S = 75, OX = 4, OY = 3, N = 48, TAU = Math.PI * 2;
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
    const graze = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : 0;
    const chew = f >= 14 && f < 30 && f % 6 < 3 ? 1 : 0;
    const hy = R(graze * 11);
    const fur = (x, y) => ((x * 5 + y * 3) % 17 < 2 ? 1 : 0);
    const leg = (x, far) => {
      part(() => {
        seg(x, 40, x, 54, 3.8, far ? "m" : "n", 3);
        if (!far) line(x - 2, 43, x - 2, 52, "o");
      });
      part(() => { rect(x - 3, 55, 7, 4, far ? "f" : "g"); px(x, 57, "K"); px(x, 58, "K"); });
    };
    leg(33, true);
    leg(57, true);
    part(() => seg(60, 29, 63, 38 + R(sin(ph * 3)), 2, "n", 1.4));
    part(() => {
      ell(45, 34, 18, 14, "mnnoopp");
      ell(34, 29, 14, 14, "mnooppq");
      for (let y = 18; y < 48; y++) {
        for (let x = 24; x < 62; x++) {
          const a = (x - 45) / 17, b = (y - 34) / 13;
          if (a * a + b * b < 0.85 && fur(x, y)) { px(x, y, "n"); px(x + 1, y + 1, "n"); }
        }
      }
      line(30, 17, 56, 23, "p");
      for (let x = 28; x < 58; x += 4) { px(x, 48, "m"); px(x, 47, "m"); px(x + 1, 47, "n"); }
    });
    leg(26, false);
    leg(50, false);
    part(() => {
      seg(32, 28, 21, 30 + hy, 10, (x, y) => ((x * 5 + y * 3) % 17 < 2 ? "n" : y < 22 + hy * 0.6 ? "p" : "o"), 8);
      poly([[24, 34 + hy * 0.6], [33, 40], [28, 41], [30, 46], [22, 41 + hy * 0.6], [20, 39 + hy]], "n");
    });
    part(() => {
      poly([[23, 20], [29, 22], [27, 26], [22, 25]].map(q => [q[0], q[1] + hy]), "n");
      px(25, 23 + hy, "g");
    });
    part(() => {
      ell(18, 29 + hy, 10, 10, "mnnoop");
      poly([[9, 27], [18, 24], [21, 34], [17, 42], [9, 42], [6, 36]].map(q => [q[0], q[1] + hy]), (x, y) => (x < 12 ? "h" : "g"));
    });
    part(() => {
      ell(11, 38 + hy, 6.5, 5.5, "Kk11");
    }, "f");
    px(8, 36 + hy, "3"); px(9, 36 + hy, "3");
    rect(7, 38 + hy, 2, 2, "K"); rect(12, 37 + hy, 2, 2, "K");
    line(9, 42 + hy + chew, 14, 42 + hy + chew, "K");
    part(() => ell(17, 29 + hy, 2, 2, "K"));
    px(16, 28 + hy, "W");
    line(14, 26 + hy, 19, 26 + hy, "m");
    const horn = (pts, ramp) => part(() => {
      for (let k = 0; k < pts.length - 1; k++) {
        seg(pts[k][0], pts[k][1] + hy, pts[k + 1][0], pts[k + 1][1] + hy, 3.1 - k * 0.65, ramp[k % 2], 3.1 - (k + 1) * 0.65);
      }
    });
    horn([[14, 21], [8, 19], [5, 14], [7, 9]], ["1", "2"]);
    horn([[20, 21], [21, 14], [28, 12], [35, 8]], ["2", "3"]);
    line(19, 18 + hy, 23, 13 + hy, "4");
    line(23, 13 + hy, 30, 11 + hy, "4");
    part(() => ell(17, 21 + hy, 6, 3.5, "1234"));
    part(() => {
      for (const x of [3, 7, 11, 16, 20, 40, 44, 61]) {
        const s = R(sin(ph * 2 + x));
        poly([[x - 2, 61], [x + s, 52 + (x % 3)], [x + 2, 61]], x % 2 ? "I" : "H");
      }
      rect(3, 59, 60, 3, (x, y) => (y === 59 ? "H" : "G"));
    });
    if (graze > 0.8) {
      part(() => { line(6, 52 + chew, 9, 55, "J"); line(13, 53 + chew, 11, 55, "J"); });
    }
    if (graze < 0.3) {
      const t = f >= 36 ? f - 36 : f + 12;
      if (t < 18) {
        const r = 1.5 + t * 0.14, x = 7 - Math.min(3, t * 0.25), y = 47 + t * 0.15;
        if (t < 14) part(() => { ell(x, y, r, r * 0.8, "<>vW"); ell(x + 3, y + 1, r * 0.6, r * 0.5, "<>v"); }, "=");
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
return takin_16bit;
},
function(){
const lamington_16bit = (() => {
  const S = 70, OX = 1, OY = -3, N = 48, TAU = Math.PI * 2;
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
    const gap = R(6 + 6 * cos(ph));
    const hop = gap > 10 && f % 6 < 3 ? 1 : 0;
    part(() => ell(33, 55, 29, 7, "3<>vW"));
    ell(33, 54, 23, 5, ">");
    const flake = (x, y, n) => {
      const k = (x * 7 + y * 11 + n) % 13;
      return k === 0 || k === 5;
    };
    const choc = (base, dark, hi, x, y, n) => (flake(x, y, n) ? ((x + y) % 3 ? "v" : "u") : (x * 3 + y * 5) % 11 === 0 ? dark : (x * 5 + y * 3) % 19 === 0 ? hi : base);
    const half = (x0, width, dy, cut) => {
      const x1 = x0 + width, d = 11;
      part(() => {
        if (cut) {
          poly([[x1, 29 + dy], [x1 + d, 18 + dy], [x1 + d, 42 + dy], [x1, 53 + dy]], "g");
          poly([[x1 + 1.5, 31 + dy], [x1 + d - 1.5, 21 + dy], [x1 + d - 1.5, 40 + dy], [x1 + 1.5, 50 + dy]], (x, y) => {
            const s = y - dy + (x - x1);
            if (s > 39.5 && s < 45) return s < 41 ? "e" : s > 43.5 ? "a" : "c";
            return (x * 5 + y * 7) % 13 === 0 ? "9" : (x * 3 + y * 2) % 11 === 0 ? "q" : "p";
          });
        } else {
          poly([[x1, 29 + dy], [x1 + d, 18 + dy], [x1 + d, 42 + dy], [x1, 53 + dy]], (x, y) => choc("f", "K", "g", x, y - dy, 3));
        }
        rect(x0, 29 + dy, width, 24, (x, y) => choc("g", "f", "h", x - x0, y - dy, 1));
        poly([[x0, 29 + dy], [x0 + d, 18 + dy], [x1 + d, 18 + dy], [x1, 29 + dy]], (x, y) => choc("h", "g", "i", x - x0, y - dy, 7));
        line(x0 + 1, 29 + dy, x1 - 1, 29 + dy, "i");
        for (let k = 2; k < width; k += 4) { px(x0 + k, 29 + dy, "v"); px(x0 + k + 2, 52 + dy, "u"); }
        for (let k = 2; k < width; k += 5) { px(x0 + 8 + k, 19 + dy, "v"); px(x0 + 4 + k, 24 + dy, "W"); }
      });
    };
    const gl = Math.floor(gap / 2), gr = gap - gl;
    half(33 + gr - 6, 16, 0, false);
    half(17 - gl - 6, 16, -hop, true);
    [[8, 56], [22, 58], [45, 57], [56, 54], [35, 59]].forEach(q => { px(q[0], q[1], "s"); px(q[0] + 1, q[1], "3"); });
    if (gap > 8) {
      sparkle(17 - gl - 6 + 22, 24, f % 8 < 4 ? 3 : 2);
    }
    if (gap >= 11) sparkle(55, 13, 2);
    sparkle(9, 17, [1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 1][f % 12]);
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
return lamington_16bit;
},
function(){
const pelmeni_16bit = (() => {
  const S = 72, OX = 1, OY = 0, N = 48, TAU = Math.PI * 2;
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
    part(() => ell(31, 56, 17, 5, "3<>v"));
    part(() => {
      poly([[5, 37], [57, 37], [54, 47], [46, 55], [38, 58], [24, 58], [16, 55], [8, 47]], (x) => shade((x - 5) / 52, "<<>vvW"));
      for (let x = 6; x <= 56; x++) {
        const c = R(sin((x - 6) * 0.55) * 2.4);
        const b = R((x - 31) * (x - 31) * -0.008);
        px(x, 47 + b + c, "C");
        px(x, 48 + b + c, "B");
        px(x, 52 + b, "B");
        if ((x - 6) % 6 === 0) { rect(x, 43 + b, 2, 2, "B"); px(x, 43 + b, "D"); }
      }
    });
    part(() => {
      ell(31, 37, 27, 9, "<>vW");
      ell(31, 37, 23.5, 6.8, "B");
      ell(31, 37.5, 22, 5.8, "<<>");
    });
    const dumpling = (x, y, flip) => {
      part(() => {
        poly([[x - 8.5, y + 2], [x - 6, y - 3], [x - 2, y - 6], [x + 3, y - 6], [x + 7, y - 2], [x + 8.5, y + 2], [x + 3, y + 5], [x - 3, y + 5]], "Z");
        ell(x, y - 2, 5.5, 4.5, "jZZvv");
        ell(x, y + 2.5, 8, 3.2, "jZuv");
        line(x - 5, y + 1, x - 2, y + 2, "j");
        line(x - 2, y + 2, x + 2, y + 2, "j");
        line(x + 2, y + 2, x + 5, y + 1, "j");
        px(x - 5 * flip, y + 4, "j");
        px(x + flip, y - 4, "W");
      }, "g");
    };
    dumpling(31, 26, 1);
    dumpling(18, 33, -1);
    dumpling(44, 33, 1);
    dumpling(31, 36, -1);
    dumpling(20, 41, 1);
    dumpling(42, 41, -1);
    part(() => {
      ell(31, 23, 8, 3.8, "<>vWW");
      ell(32, 19.5, 5, 3.2, "<>vWW");
      ell(32.5, 16.5, 2.4, 2.4, ">vW");
      px(34, 14, "W");
      line(28, 21, 33, 22, "<");
    }, "s");
    const herb = (x, y) => { part(() => { px(x, y, "I"); px(x + 1, y, "H"); px(x, y - 1, "J"); px(x - 1, y + 1, "H"); px(x + 1, y + 1, "G"); }, "F"); };
    herb(28, 22); herb(36, 24); herb(33, 18); herb(19, 30); herb(45, 30); herb(25, 38); herb(38, 38);
    part(() => {
      seg(50, 33, 62, 15, 1.6, (x, y) => (x + y < 80 ? "5" : "3"), 2.2);
    });
    part(() => ell(47, 37, 5, 3.8, "2345W"));
    ell(47, 37, 2.8, 1.8, "34");
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const x = [12, 20, 48][k], y = 27 - t * 17;
      const n = t > 0.7 ? 3 : 6;
      for (let j = 0; j < n; j++) {
        const sx = x + sin(j * 0.9 + t * 9) * 1.8;
        glint(sx, y - j, "<");
        glint(sx + 1, y - j, "4");
      }
    }
    const s = f % 24;
    if (s < 12) sparkle(59, 17, s < 3 || s > 8 ? 2 : 4);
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
return pelmeni_16bit;
}
]);
