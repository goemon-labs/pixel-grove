window.pixelBatch("5671-8bit",[
function(){
const submarine_porthole_8bit = (() => {
  // 潜水艦の丸窓　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2", K: "#251728", W: "#ffffff", v: "#fff4e4", a: "#6e0f1e", c: "#d02432", d: "#ec3d3c", m: "#8a5412", o: "#ffcb3d", p: "#fff09a", f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", j: "#c4ecff", G: "#1f5a3a", H: "#2f8a45", J: "#a6e068", Y: "#f07a22", Z: "#ffaa4a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 重なる部品の境目にも輪郭線を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
      }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    rect(2, 2, 18, 18, "2");
    rect(2, 2, 18, 1, "4"); rect(2, 2, 1, 18, "4");
    rect(19, 2, 1, 18, "1"); rect(2, 19, 18, 1, "1");
    for (const q of [[3, 3], [18, 3], [3, 15], [18, 15]]) put(q[0], q[1], "5");
    ell(10.5, 9, 7.6, 7.2, (x, y, nx, ny) => nx + ny < -0.5 ? "5" : nx + ny > 0.6 ? "3" : "4");
    ell(10.5, 9, 5.9, 5.6, (x, y) => {
      if (y >= 13 + Math.round(Math.sin(x * 0.9))) return "H";
      return y < 6 ? "h" : y < 10 ? "g" : "f";
    });
    const inWater = (x, y) => ((x - 10.5) / 5.9) ** 2 + ((y - 9) / 5.6) ** 2 <= 1;
    const wet = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (inWater(x, y)) put(x, y, c); };
    const fish = (off, y0, c, tail, k) => {
      const x = Math.round(((f + off) % 48) / 48 * 17 + 2);
      const y = Math.round(y0 + Math.sin(ph * 2 + k) * 0.6);
      const tw = Math.sin(ph * 4 + k) > 0 ? 1 : 0;
      wet(x - 2, y - tw, tail); wet(x - 2, y + 1 - tw, tail);
      wet(x - 1, y, c); wet(x, y, c); wet(x + 1, y, c); wet(x, y - 1, c); wet(x, y + 1, tail);
      wet(x + 1, y, "K");
    };
    fish(14, 6, "Z", "Y", 0);
    fish(34, 9, "p", "o", 1);
    fish(1, 11, "Z", "Y", 4);
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 24) / 24;
      wet(7 + i * 2.6 + Math.sin(t * 6 + i), 14 - t * 11, "j");
    }
    wet(7, 6, "W"); wet(8, 5, "W");
    for (let i = 0; i < 2; i++) {
      const cx = 5 + i * 4;
      part(() => rect(cx - 1, 16, 3, 3, "v"));
      put(cx, 17, "1");
      const a = -1.57 + Math.sin(ph * (i + 1) + i * 2) * 1.1;
      put(cx + Math.round(Math.cos(a)), 17 + Math.round(Math.sin(a)), "c");
    }
    part(() => rect(12, 16, 7, 3, "1"));
    const on = Math.floor(f / 6) % 4;
    const lights = [["d", "a"], ["o", "m"], ["J", "G"]];
    for (let i = 0; i < 3; i++) put(13 + i * 2, 17, lights[i][i === on || i === (on + 2) % 4 ? 0 : 1]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return submarine_porthole_8bit;
},
function(){
const yardang_field_8bit = (() => {
  // 風が削るヤルダン群　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", v: "#fff4e4", u: "#ffd9b8", p: "#fff09a", A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品の境目にも輪郭線を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const rock = (x, y, w, h) => {
      part(() => {
        poly([[x - 0.5, y + 0.5], [x - 0.5, y - h * 0.6], [x + 1, y - h - 0.5], [x + w * 0.35, y - h * 0.6], [x + w * 0.5, y - h * 0.8], [x + w * 0.75, y - h * 0.45], [x + w + 0.5, y + 0.5]],
          (px, py) => px < x + 1.5 ? (py % 2 ? "B" : "A") : py > y - 1 ? "C" : py % 2 ? "D" : "E");
        put(x + 1, y - h, "p");
      });
    };
    rock(2, 7, 7, 4);
    rock(12, 8, 8, 4);
    rock(5, 14, 11, 6);
    rock(2, 20, 7, 4);
    rock(11, 20, 9, 5);
    for (let i = 0; i < 6; i++) {
      const u = ((f * 2 + i * 32) % 96) / 96;
      const base = 3 + (i * 7) % 17;
      const x = 1 + u * 17;
      for (let k = 0; k < 3 + (i % 2); k++) {
        const xx = Math.round(x + k);
        fx(xx, base + Math.sin(xx * 0.5 + i) * 0.7, k > 1 ? "v" : i % 2 ? "p" : "u");
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yardang_field_8bit;
},
function(){
const mani_wheel_8bit = (() => {
  // 手回しの経筒マニ車　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", v: "#fff4e4", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", h: "#3a86e0", B: "#7a3d22", C: "#a8622f", D: "#d08f4a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const a = ph * 2;
    const bx = 10 + Math.cos(a) * 8.4, by = 11 + Math.sin(a) * 2.6;
    const weight = () => {
      for (let i = 1; i <= 4; i++) {
        const u = i / 5, lag = a - (1 - u) * 0.35;
        fx(10 + Math.cos(lag) * (6 + 2.4 * u), 8 + u * 3 + Math.sin(lag) * (1.5 + u), i % 2 ? "o" : "n");
      }
      part(() => { rect(bx - 0.5, by, 2, 2, "n"); put(bx - 0.5, by, "p"); });
    };
    if (Math.sin(a) < 0) weight();
    part(() => {
      rect(9, 15, 3, 5, "C");
      rect(9, 15, 1, 5, "D");
      rect(11, 15, 1, 5, "B");
      rect(8, 16, 5, 1, "o");
      rect(8, 20, 5, 1, "n");
    });
    const shade = ["m", "n", "n", "o", "p", "o", "o", "n", "n", "m", "m"];
    part(() => {
      for (let x = 5; x <= 15; x++) rect(x, 7, 1, x === 5 || x === 15 ? 7 : 8, shade[x - 5]);
    });
    for (let i = 0; i < 10; i++) {
      const t = i * TAU / 10 + f * TAU / 24;
      if (Math.cos(t) < 0.15) continue;
      const x = 10 + Math.sin(t) * 5;
      put(x, 8, "c"); put(x, 13, "h");
      put(x, 10, "m"); put(x, 11, "v");
    }
    part(() => { rect(4, 6, 13, 1, "o"); rect(5, 5, 11, 1, "p"); rect(7, 4, 7, 1, "o"); });
    part(() => { rect(9, 2, 3, 2, "d"); put(9, 2, "e"); put(10, 1, "o"); });
    if (Math.sin(a) >= 0) weight();
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const ang = i * 2.4 + 0.4;
      const x = 10 + Math.cos(ang) * (7.5 + t * 3), y = 9 + Math.sin(ang) * (7 + t * 3);
      star(Math.round(x), Math.round(y), t > 0.35 && t < 0.65 ? 1 : 0, "o", "p");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mani_wheel_8bit;
},
function(){
const bullroarer_8bit = (() => {
  // 回して鳴らすうなり板　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", v: "#fff4e4", u: "#ffd9b8", t: "#e8b896", d: "#ec3d3c", o: "#ffcb3d", h: "#3a86e0", i: "#6fc0f5", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72", R: "#b070e0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品の境目にも輪郭線を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / N;
    const a = ph * 2;
    const px = 11 + Math.cos(a) * 5.5, py = 6.5 + Math.sin(a) * 2.8;
    const depth = Math.sin(a);
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 12) % 24) / 24;
      const rx = 4 + t * 6, ry = 2.5 + t * 3;
      for (let k = 0; k < 36; k++) {
        const q = k * TAU / 36;
        if (Math.sin((q + t * 3 + i) * 2) < -0.3) continue;
        fx(11 + Math.cos(q) * rx, 7 + Math.sin(q) * ry, t < 0.35 ? "R" : t < 0.7 ? "h" : "i");
      }
    }
    const hx = 11 + Math.round(Math.cos(a) * 1.2), hy = 15;
    const board = () => {
      const dir = Math.atan2(py - hy, px - hx);
      const c = Math.cos(dir), s = Math.sin(dir);
      line(hx, hy - 1, px - c * 3, py - s * 3, "v");
      const w = 1 + 1.9 * Math.abs(Math.cos(ph * 6));
      const flip = Math.cos(ph * 6) < 0;
      const L = 4.6 + depth * 0.7;
      part(() => {
        const pt = (d, o) => [px + c * d - s * o, py + s * d + c * o];
        poly([pt(-L, 0), pt(-L * 0.5, -w), pt(L * 0.3, -w), pt(L, 0), pt(L * 0.3, w), pt(-L * 0.5, w)], (x, y) => {
          const o = -(x - px) * s + (y - py) * c;
          if (flip) return o < 0 ? "C" : "B";
          return o < -w * 0.3 ? "E" : o < w * 0.4 ? "D" : "C";
        });
        line(px - c * 2, py - s * 2, px + c * 2, py + s * 2, flip ? "o" : "B");
      });
    };
    if (depth < 0) board();
    part(() => { rect(9, 19, 4, 2, "t"); rect(8, 19, 6, 1, "d"); });
    part(() => {
      ell(hx, 17, 2.8, 2.2, "u");
      put(hx - 2, 15, "u"); put(hx - 2, 16, "u");
      put(hx + 1, 16, "t"); put(hx + 2, 16, "t"); put(hx + 1, 18, "t"); put(hx + 2, 18, "t");
    });
    put(hx, hy, "v"); put(hx, hy - 1, "v");
    if (depth >= 0) board();
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bullroarer_8bit;
},
function(){
const compass_strip_8bit = (() => {
  // 画面上の方位帯　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 4: "#bcc3d4", K: "#251728", W: "#ffffff", v: "#fff4e4", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#1c3a7a", g: "#2558b8", j: "#c4ecff", I: "#56b84a", J: "#a6e068", R: "#b070e0", U: "#ffb0cc" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目にも輪郭線を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const scroll = f * 2;
    const at = (base) => ((base - scroll) % 96 + 96) % 96 - 14;
    const goal = at(48);
    const hit = Math.abs(goal - 34) < 9;
    const sx = (v) => Math.round(v * 0.31 + 0.5);
    part(() => { rect(2, 9, 18, 7, "n"); rect(2, 9, 18, 1, "o"); rect(2, 15, 18, 1, "m"); });
    rect(3, 10, 16, 5, "f");
    rect(5, 11, 12, 3, "g");
    for (let i = 0; i < 16; i++) {
      const x = sx(at(i * 6));
      if (x < 4 || x > 17 || i % 2) continue;
      const big = i % 4 === 0;
      rect(x, big ? 11 : 13, 1, big ? 3 : 1, big ? "W" : "j");
    }
    for (const m of [[2, "d", "e"], [30, "R", "U"], [66, "I", "J"]]) {
      const x = sx(at(m[0]));
      if (x < 5 || x > 16) continue;
      part(() => { art(x - 1, 11, ["." + m[1] + ".", m[1] + m[2] + m[1], "." + m[1] + "."]); });
    }
    for (const x of [1, 19]) part(() => { rect(x, 8, 2, 9, "o"); rect(x, 8, 1, 9, "p"); put(x, 12, "c"); put(x + 1, 12, "c"); });
    part(() => {
      art(8, 15, ["...o...", "..onn..", ".ooonn.", "ooooonn"]);
      if (hit) { put(11, 17, "p"); put(10, 18, "p"); put(11, 18, "W"); }
    });
    const gx = sx(goal);
    if (gx >= 4 && gx <= 15) {
      const lift = hit ? 1 : 0;
      part(() => {
        rect(gx, 3 - lift, 1, 8 + lift, "4");
        put(gx, 2 - lift, "o");
        const w = Math.round(Math.sin(f * TAU / 8) * 0.7);
        rect(gx + 1, 3 - lift, 2, 3, "d");
        rect(gx + 3, 3 - lift + w, 2, 3, "d");
        put(gx + 1, 3 - lift, "e"); put(gx + 2, 4 - lift, "p");
      });
    }
    if (hit) {
      const r = f % 4 < 2 ? 1 : 0;
      star(4, 4, 1 + r, "o", "p");
      star(17, 3, 2 - r, "o", "p");
      star(4, 19, 1, "p", "W");
      star(17, 19, 1, "o", "p");
    } else {
      rect(10, 7, 3, 1, "v"); put(11, 8, "v");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return compass_strip_8bit;
},
function(){
const crested_helm_8bit = (() => {
  // 赤い飾り毛の古代兜　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","R":"#c81e32","r":"#7c0f26","e":"#f4584a","B":"#c8862a","H":"#ffd766","D":"#80481c","k":"#3a1c24","w":"#fff6d0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    const ph = f * TAU / N;
    map([
      ".....eReReR.......",
      "...eReReReReRe....",
      "..eRRRRRRRRRRRR...",
      "..RRrrrrrrrrRRRR..",
      "..Rr.KKKKKK..rRR..",
      "....KHHHHHBK..rR..",
      "...KHHwHHBBBK.....",
      "..KHHHHHBBBBBK....",
      "..DDDDDDDDDBBK....",
      "..HKkkkHBBBBBDK...",
      "..HKkkkHHHHBBDK...",
      "..HKkkHHHHBBBDDK..",
      "...KkkHHHBBBKDDK..",
      "....kkHHBBBK......",
      "......HBBBK.......",
      ".......DDD........"
    ], 2, 3);
    // 後ろへなびく馬毛
    for (let j = 0; j < 9; j++) {
      const s = Math.round(Math.sin(ph * 2 - j * 0.6) * Math.min(1, j / 4));
      const x = 16 + Math.min(1, j >> 1) + s;
      put(x, 6 + j, j % 3 === 0 ? "e" : "R");
      put(x + 1, 6 + j, j < 6 ? "R" : "r");
      if (j > 1 && j < 7) put(x - 1, 6 + j, "r");
    }
    const t = f % 24;
    if (t < 11) for (let k = 0; k < 3; k++) {
      const x = 4 + t - k, y = 9 + k;
      if (g[y * S + x] === "B" || g[y * S + x] === "H") put(x, y, "w");
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return crested_helm_8bit;
},
function(){
const frilled_shark_8bit = (() => {
  // 深海の古代鮫ラブカ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","B":"#6e4a3c","b":"#4a2e2c","H":"#9a705a","p":"#c89a88","R":"#d8283c","r":"#8c1430","m":"#3c0c1c","w":"#ffffff","E":"#48d8b0","c":"#9fdcf0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const wav = (x) => Math.round(Math.sin(ph * 2 - x * 0.45) * (0.6 + Math.max(0, x - 9) * 0.12));
    const open = Math.round(1 + Math.sin(ph));
    for (let x = 9; x <= 17; x++) {
      const y = 11 + wav(x), h = x < 13 ? 2 : 1;
      rect(x, y - h, 1, h * 2 + 1, "B");
      put(x, y - h, "H"); put(x, y + h, "b");
    }
    const ty = 11 + wav(18);
    map(["..b", ".bB", "BBB", ".bB", "..b"], 17, ty - 2);
    put(13, 13 + wav(13), "b"); put(13, 14 + wav(13), "b"); put(12, 8 + wav(12), "b");
    const by = wav(6);
    map([
      "..HHHHH.",
      ".HHHHHHH",
      "BBBBBBBB",
      "BBBBBBBB"
    ], 2, 5 + by);
    rect(2, 9 + by, 7, 2 + open, "m");
    for (const x of [2, 4, 6]) { put(x, 9 + by, "w"); put(x + 1, 10 + by + open, "w"); }
    map([".ppppppB", "..pppBBB"], 2, 11 + by + open);
    rect(8, 9 + by, 1, 2 + open, "B");
    put(5, 6 + by, "E"); put(6, 6 + by, "K");
    // ひだ状のえら
    for (const x of [9, 11]) {
      const y = 11 + wav(x);
      for (let j = -3; j <= 3; j++) put(x + (((j + Math.floor(f / 4)) & 1) && x === 9 ? 1 : 0), y + j, j & 1 ? "r" : "R");
    }
    const b = f % 24;
    fx(3, 6 - Math.floor(b / 6), "c");
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return frilled_shark_8bit;
},
function(){
const bone_marrow_8bit = (() => {
  // 骨の断面と骨髄　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","B":"#f4dcb0","b":"#c89c70","W":"#fff4d8","S":"#e8a070","R":"#c8202c","r":"#8a1024","e":"#ff7060","w":"#ffffff","v":"#8a70d0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    map([
      ".WW............WW.",
      "WBBB..........BBBB",
      "BSrSBWWWWWWWWBSrSB",
      "BrSrrRRRRRRRRrrSrB",
      "BSrSrRRRRRRRRrSrSB",
      "BBSBBbbbbbbbbBBSBB",
      "bBBB..........BBBb",
      ".bb............bb."
    ], 2, 12);
    for (let i = 0; i < 4; i++) put(7 + i * 2 + (Math.floor(f / 6) & 1), 15 + (i & 1), "e");
    const cells = [[10, 0, 1], [6, 8, 0], [14, 16, 0], [9, 24, 1], [5, 32, 0], [15, 40, 0]];
    for (const [tx, d, white] of cells) {
      const t = ((f + d) % 48) / 48;
      const x = Math.round(10 + (tx - 10) * Math.min(1, t * 1.6));
      const y = Math.round(13 - t * 11);
      if (t < 0.12 || t > 0.9) { put(x, y, white ? "w" : "R"); put(x + 1, y, white ? "v" : "r"); }
      else if (white) map(["ww", "wv"], x, y);
      else map(["eR", "Rr"], x, y);
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return bone_marrow_8bit;
},
function(){
const red_light_game_8bit = (() => {
  // だるまさんがころんだ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","T":"#8c5428","t":"#5c3420","G":"#48a838","g":"#2c7030","L":"#80d048","H":"#6c3820","S":"#f8c090","R":"#d83038","B":"#3060c0","Y":"#f8c830","y":"#c88820","s":"#c89c68","c":"#68c8ff","w":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const turned = f >= 26 && f < 44;
    rect(2, 19, 18, 1, "s");
    map([".LLGG..", "LLGGGGG", "LGGGGGg", "GGGggg.", ".gg...."], 2, 2);
    rect(2, 6, 3, 13, "T"); rect(4, 6, 1, 13, "t");
    // 鬼の子
    if (!turned) map([".HHH.", "HHHHH", "HHHHH", ".HHHS"], 5, 8);
    else map([".HHH.", "HHHHH", "HSKSK", ".SSSS"], 5, 8);
    map(["RRR", "RRR", "RRR", "RRR"], 6, 12);
    if (!turned) { put(5, 12, "S"); put(5, 11, "S"); }
    else put(9, 14, "S");
    rect(6, 16, 1, 3, "B"); rect(8, 16, 1, 3, "B");
    // 忍び足の子
    const x = Math.round(f < 26 ? 15 - f * 0.08 : f < 44 ? 13 : 13 + (f - 43) * 0.45);
    const step = f < 26 ? (Math.floor(f / 4) & 1) : 0;
    const y = f < 26 && step ? 8 : 9;
    map([".HHH.", "HHHHH", "KSKSH", "SSSSH"], x - 1, y);
    rect(x, y + 4, 3, 3, "Y"); rect(x + 2, y + 4, 1, 3, "y");
    if (turned) {
      put(x - 1, y + 4, "Y"); put(x - 2, y + 3, "S"); put(x + 3, y + 4, "Y"); put(x + 4, y + 3, "S");
      rect(x, 16, 1, 2, "H"); put(x, 18, "R"); put(x + 2, 16, "H"); put(x + 3, 16, "H"); put(x + 3, 17, "R");
      fx(x + 4, y, "c"); fx(x + 4, y + 1, "c");
      const b = f < 29 ? 1 : 0;
      fx(11, 3 - b, "Y"); fx(11, 4 - b, "Y"); fx(11, 5 - b, "Y"); fx(11, 7 - b, "Y");
    } else {
      put(x - 1, y + 4, "Y"); put(x - 2, y + 4, "S");
      const top = y + 7;
      if (step) { line(x, top, x - 1, 17, "H"); put(x - 2, 17, "R"); line(x + 2, top, x + 2, 18, "H"); put(x + 1, 18, "R"); }
      else { line(x, top, x, 18, "H"); put(x - 1, 18, "R"); line(x + 2, top, x + 3, 17, "H"); put(x + 3, 18, "R"); }
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return red_light_game_8bit;
},
function(){
const kneeling_chair_8bit = (() => {
  // ひざ掛けバランスチェア　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = {"K":"#251728","W":"#c87c34","w":"#8a4c24","H":"#eca858","P":"#38a0a0","p":"#1c6470","L":"#78d0c4","c":"#8c9cc0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const a = Math.sin(f * TAU / N);
    const rows = [
      "...........LLLLLL.",
      "...........PPPPPP.",
      "...........pppppp.",
      ".............WW...",
      "............HWw...",
      "...........HWw....",
      "..........HWw.....",
      "LLLLLL...HWw......",
      "PPPPPP..HWw.......",
      "pppppp.HWwHW......",
      "..WWWWHWw..HW.....",
      "...ww.Ww....HW....",
      ".....HW......HW...",
      "HH..HW.......HW.HH",
      ".HHHHHHHHHHHHHHHH.",
      "...wwwwwwwwwwww..."
    ];
    for (let i = 0; i < 18; i++) {
      const dy = Math.round(a * (i - 8.5) / 6);
      rows.forEach((r, j) => { if (r[i] !== ".") put(2 + i, 3 + j + dy, r[i]); });
    }
    if (Math.abs(a) > 0.7) {
      const x = a > 0 ? 19 : 2;
      fx(x, 13, "c"); fx(x, 14, "c");
    }
  }

  function dot(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    // 本体と、端を除く外周の輪郭
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
    return canvas;
  };
})();
return kneeling_chair_8bit;
}
]);
