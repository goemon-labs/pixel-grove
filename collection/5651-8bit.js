window.pixelBatch("5651-8bit",[
function(){
const muscle_fiber_8bit = (() => {
  // 束になった筋繊維　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", v: "#fff4e4", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", o: "#ffcb3d", U: "#ffb0cc" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
  // 輪郭線を付けない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const s = 0.5 - 0.5 * Math.cos(f * TAU / N), k = s * s * (3 - 2 * s);
    const half = 7 - 2.2 * k, R = 3.3 + 1.9 * k, C = Math.cos(-0.62), Sn = Math.sin(-0.62);
    const local = (x, y) => [(x - 11) * C + (y - 11) * Sn, -(x - 11) * Sn + (y - 11) * C];
    const thick = (u) => R * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - (u / (half + 1)) ** 2)));
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const [u, v] = local(x, y);
        if (u < -half && u > -half - 4.5 && Math.abs(v) <= 0.7 + (u + half + 4.5) * 0.25) put(x, y, v < 0 ? "v" : "U");
        const h = thick(u);
        if (Math.abs(u) <= half && Math.abs(v) <= h) {
          const q = v / h;
          let c = q < -0.55 ? "e" : q < 0.2 ? "d" : q < 0.65 ? "c" : "b";
          if ((Math.round(v) + 30) % 3 === 0) c = q < 0.2 ? "b" : "a";
          put(x, y, c);
        }
      }
    }
    const ex = 11 + half * C, ey = 11 + half * Sn, h = thick(half);
    part(() => ell(ex, ey, h * 0.8, h * 0.9, "c"));
    put(ex - 1, ey - 1, "U"); put(ex + 1, ey, "e"); put(ex - 1, ey + 1, "e"); put(ex + 1, ey - 2, "e");
    if (k > 0.75) for (let i = 0; i < 2; i++) { fx(3 + i, 4 + i, "o"); fx(18 - i, 19 - i, "o"); }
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
return muscle_fiber_8bit;
},
function(){
const pickup_sticks_8bit = (() => {
  // そっと抜く棒崩し　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", v: "#fff4e4", u: "#ffd9b8", t: "#e8b896", d: "#ec3d3c", o: "#ffcb3d", p: "#fff09a", h: "#3a86e0", i: "#6fc0f5", I: "#56b84a", R: "#b070e0", T: "#ee6a9a", Y: "#f07a22" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const pull = f < 36 ? ease((f - 8) / 22) : 1 - ease((f - 36) / 11);
    const off = Math.round(pull * 3);
    const wob = f >= 14 && f < 36 ? Math.round(Math.sin(f * 1.9) * (1 - (f - 14) / 22)) : 0;
    line(2, 14 + wob, 13, 20, "I");
    line(2, 20, 12, 12 - wob, "h");
    line(4 + wob, 11, 19, 19, "o");
    line(9, 20, 19 + wob, 11, "d");
    line(2, 18, 19, 15, "R");
    line(5, 20, 20, 18, "Y");
    const tx = 12 + off, ty = 9 - off;
    part(() => line(tx - 8, ty + 8, tx + 1, ty - 1, "T"));
    part(() => {
      art(tx, ty - 4, [".uuu.", "uvuuu", "u.ttu", ".utu.", ".u..."]);
    });
    part(() => rect(tx + 3, ty - 5, 3, 3, "h"));
    put(tx + 4, ty - 5, "i");
    if (f >= 24 && f < 34) star(4, 6, f < 29 ? 2 : 1, "o", "p");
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
return pickup_sticks_8bit;
},
function(){
const papasan_chair_8bit = (() => {
  // 丸い籐のお椀椅子　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", o: "#ffcb3d", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72", L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda" };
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
    const sink = Math.round(1 - Math.cos(ph * 2));
    const weave = (x, y) => (x + y) % 3 === 0 ? "E" : (x - y + 30) % 3 === 0 ? "B" : "D";
    part(() => {
      rect(5, 19, 13, 2, "C");
      line(7, 15, 13, 19, "D"); line(15, 15, 9, 19, "D");
    });
    part(() => ell(11, 8, 9.4, 6.8, weave));
    part(() => {
      const cy = 7 + sink * 0.6, ry = 5 - sink * 0.2;
      ell(11, cy, 7.4, ry, (x, y, nx, ny) => -nx - ny > 0.55 ? "O" : nx + ny > 0.6 ? "L" : nx + ny > -0.2 ? "M" : "N");
      put(11, cy, "L"); put(10, cy, "L");
      for (let i = 0; i < 6; i++) {
        const a = ph / 3 + i * TAU / 6;
        put(10.6 + Math.cos(a) * 4, cy + Math.sin(a) * 2.8, "L");
      }
    });
    if (sink >= 2) for (let i = 0; i < 2; i++) { fx(1 + i, 3 + i, "o"); fx(20 - i, 3 + i, "o"); }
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
return papasan_chair_8bit;
},
function(){
const sujeonggwa_8bit = (() => {
  // 肉桂と干し柿の水正果　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", v: "#fff4e4", p: "#fff09a", A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", M: "#5fa395", N: "#93ccb8", O: "#c8ecda", X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a" };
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
    const bob = Math.round(Math.sin(ph * 2));
    part(() => rect(7, 18, 9, 2, "M"));
    part(() => {
      ell(11, 9, 9.4, 9, (x, y, nx, ny) => y < 9 ? null : nx < -0.55 ? "O" : nx > 0.5 || ny > 0.75 ? "M" : "N");
    });
    part(() => {
      ell(11, 9, 9.4, 4, "O");
      ell(11, 9.4, 8, 2.8, "B");
      const r = ((f % 24) / 24) * 4;
      ell(11, 9.4, 8, 2.8, (x, y) => {
        const d = Math.hypot((x - 11) / 2, y - 9.4);
        return Math.abs(d - 1 - r * 0.6) < 0.35 ? "C" : null;
      });
    });
    part(() => {
      ell(8.5, 9 + bob, 3, 2.3, (x, y, nx, ny) => ny < -0.3 ? "Z" : ny > 0.4 ? "X" : "Y");
    });
    put(8, 8 + bob, "A"); put(9, 8 + bob, "A"); put(8, 9 + bob, "B"); put(7, 7 + bob, "p");
    for (const n of [[14, 10, 0], [13, 8, 16], [16, 9, 32]]) {
      put(n[0] + Math.round(Math.cos(ph + n[2]) * 0.8), n[1] + Math.round(Math.sin(ph + n[2]) * 0.7), "v");
    }
    part(() => {
      line(13, 8 - bob, 18, 5 - bob, "D");
      line(14, 8 - bob, 18, 6 - bob, "C");
    });
    if (f % 24 < 8) star(4, 8, f % 24 < 4 ? 1 : 0, "v", "W");
    if ((f + 12) % 24 < 8) star(16, 14, 1, "O", "W");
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
return sujeonggwa_8bit;
},
function(){
const toy_camera_8bit = (() => {
  // 子ども用トイカメラ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 4: "#bcc3d4", 5: "#e4e9f2", K: "#251728", W: "#ffffff", v: "#fff4e4", d: "#ec3d3c", e: "#ff7a62", o: "#ffcb3d", p: "#fff09a", f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5" };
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
    const press = f >= 6 && f < 13;
    const out = f < 13 ? 0 : f < 27 ? (f - 13) / 14 : f < 40 ? 1 : 1 - (f - 39) / 9;
    const h = Math.round(out * 7);
    if (h > 0) {
      part(() => {
        const y = 13 + h - 7;
        rect(6, y, 10, 7, "v");
        rect(7, y + 1, 8, 5, "h");
        art(9, y + 1, ["..o..", "ooooo", ".ooo.", ".o.o."]);
      });
    }
    part(() => {
      rect(14, press ? 3 : 2, 4, 3, "d");
      put(15, press ? 3 : 2, "e");
      rect(4, 3, 5, 2, "h");
      put(5, 3, "i");
    });
    part(() => {
      rect(3, 4, 16, 10, "o");
      rect(2, 5, 18, 8, "o");
      rect(3, 5, 16, 1, "p");
      rect(2, 12, 18, 1, "h");
      rect(3, 13, 16, 1, "g");
    });
    part(() => ell(9.5, 9.5, 4.3, 4.3, "h"));
    ell(9.5, 9.5, 2.9, 2.9, "f");
    rect(9, 9, 2, 2, "g");
    put(8, 8, "W");
    const lit = f >= 9 && f < 16;
    rect(15, 7, 3, 3, lit ? "W" : "4");
    if (!lit) put(15, 7, "5");
    put(4, 7, "d");
    if (lit) {
      star(16, 8, f < 11 ? 2 : f < 14 ? 4 : 2, "p", "W");
      fx(14, 6, "W"); fx(18, 6, "W"); fx(14, 10, "W"); fx(18, 10, "W");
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
return toy_camera_8bit;
},
function(){
const motocross_jump_8bit = (() => {
  // モトクロスの大跳躍　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 1: "#3b3a52", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2", K: "#251728", v: "#fff4e4", d: "#ec3d3c", e: "#ff7a62", o: "#ffcb3d", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", B: "#7a3d22", C: "#a8622f", D: "#d08f4a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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

  function scene(f) {
    const ph = f * TAU / N;
    const lift = Math.round(Math.sin(ph) * 1.2);
    const nose = Math.round(Math.sin(ph) * 0.6);
    part(() => {
      for (let x = 7; x <= 20; x++) {
        const top = Math.round(21 - 3.4 * Math.exp(-(((x - 14) / 4.5) ** 2)));
        for (let y = top; y <= 20; y++) put(x, y, y === top ? "D" : (x * 3 + y) % 7 === 0 ? "B" : "C");
      }
    });
    for (let i = 0; i < 5; i++) {
      const t = ((f * 2 + i * 13) % N) / N;
      fx(4 - t * 2 + (i % 2), 15 + lift - Math.sin(t * Math.PI) * (2 + i % 3) + t * 5, i % 3 ? "C" : "B");
    }
    const wheel = (cx, cy) => {
      part(() => art(cx - 2, cy - 2, [".111.", "11111", "11511", "11111", ".111."]));
      const q = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(f / 2) % 4];
      put(cx + q[0], cy + q[1], "4"); put(cx - q[0], cy - q[1], "4");
    };
    const rear = 13 + lift, front = 12 + lift - nose;
    wheel(5, rear);
    wheel(17, front);
    part(() => {
      line(5, rear, 8, 11 + lift, "4");
      line(17, front, 15, 8 + lift - nose, "4");
    });
    part(() => {
      poly([[2.5, 8 + lift], [8, 8.5 + lift], [14.5, 8 + lift - nose], [13.5, 11 + lift], [10, 12.5 + lift], [8, 10 + lift]], "d");
      line(3, 8 + lift, 8, 9 + lift, "e");
      line(15, 8 + lift - nose, 19, 8 + lift - nose, "d");
      put(10, 11 + lift, "3"); put(11, 11 + lift, "4");
    });
    part(() => {
      line(9, 9 + lift, 12, 9 + lift, "g");
      line(12, 9 + lift, 12, 12 + lift, "g");
    });
    part(() => {
      rect(9, 5 + lift, 3, 4, "h");
      put(9, 6 + lift, "v"); put(9, 7 + lift, "v");
      line(11, 6 + lift, 14, 7 + lift - nose, "i");
    });
    part(() => {
      art(9, 1 + lift, [".ooo..", "ooddd.", "dd1i1.", ".dooo."]);
    });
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
return motocross_jump_8bit;
},
function(){
const lomo_saltado_8bit = (() => {
  // ペルーの牛肉炒め　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", K: "#251728", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", o: "#ffcb3d", p: "#fff09a", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", R: "#b070e0", Y: "#f07a22", Z: "#ffaa4a" };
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

  function scene(f) {
    const ph = f * TAU / N;
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 3.3, t = f * TAU / 16 + i * 2.3;
      const top = Math.round(17 - Math.sin(t) - (i % 2));
      part(() => {
        line(x, 20, x + Math.round(Math.sin(t) * 0.6), top - 1, "c");
        rect(x - 1, 18, 3, 3, "c");
        line(x, 20, x, top, "Y");
        put(x, 20, "o"); put(x, 19, "o");
      });
    }
    part(() => {
      line(17, 13, 20, 11, "C");
      line(17, 14, 20, 12, "B");
    });
    part(() => {
      ell(10, 12.5, 8.4, 5, (x, y, nx, ny) => y < 13 ? null : nx < -0.4 ? "3" : nx > 0.5 || ny > 0.7 ? "1" : "2");
      ell(10, 13, 8.4, 2, "3");
      ell(10, 13.2, 7, 1.2, "1");
    });
    const up = (k) => Math.abs(Math.sin(ph + k));
    const beef = (x, y) => part(() => { rect(x, y, 3, 2, "B"); put(x, y, "D"); put(x + 1, y, "C"); });
    const onion = (x, y, k) => part(() => {
      if (Math.sin(ph * 2 + k) > 0) art(x, y, [".RR.", "R..R"]);
      else art(x, y, ["R..R", ".RR."]);
    });
    const tomato = (x, y) => part(() => art(x, y, ["ded", ".d."]));
    const fry = (x, y, k) => part(() => {
      const a = ph + k;
      line(x - Math.cos(a) * 1.5, y - Math.sin(a) * 1.5, x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, "o");
    });
    beef(4, Math.round(11 - up(0) * 6));
    onion(8, Math.round(11 - up(0.5) * 8), 0);
    tomato(13, Math.round(11 - up(1) * 6));
    fry(5, 12 - up(1.4) * 4, 1);
    fry(12, 12 - up(2) * 8, 0.3);
    beef(14, Math.round(12 - up(2.3) * 3));
    tomato(8, Math.round(12 - up(2.6) * 2));
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      fx(3 + i * 7, 9 - t * 7, t < 0.5 ? "p" : "Z");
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
return lomo_saltado_8bit;
},
function(){
const roadrunner_8bit = (() => {
  // 疾走するミチバシリ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", K: "#251728", v: "#fff4e4", u: "#ffd9b8", t: "#e8b896", o: "#ffcb3d", i: "#6fc0f5", A: "#4a2418", B: "#7a3d22", E: "#eeba72" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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

  function scene(f) {
    const stop = f >= 32 && f < 45;
    const sk = stop ? Math.min(1, (f - 32) / 3, (45 - f) / 3) : 0;
    const run = f * TAU / 8;
    const bob = stop ? 0 : Math.round(Math.abs(Math.sin(run)) * 0.8);
    const leg = (hx, a, c) => part(() => {
      const fx0 = (hx + Math.cos(a) * 3) * (1 - sk) + (hx + 2) * sk;
      const fy = (19 + Math.min(0, Math.sin(a)) * 2) * (1 - sk) + 19 * sk;
      const kx = (hx + fx0) / 2 - 1, ky = (14 + fy) / 2;
      line(hx, 14, kx, ky, c);
      line(kx, ky, fx0, fy, c);
      line(fx0, fy, fx0 + 1, fy, c);
    });
    leg(8, run + Math.PI, "2");
    part(() => {
      const tx = 2, ty = 9 - sk * 6 + bob;
      line(7, 12 + bob, tx, ty, "A");
      line(7, 13 + bob, tx + 1, ty + 2, "B");
      put(tx, ty, "v"); put(tx + 2, ty + 1, "u");
    });
    leg(11, run, "3");
    part(() => {
      poly([[9.5, 11 + bob], [13, 6.5 + bob], [16.5, 7.5 + bob], [13.5, 13 + bob]], "u");
      line(13, 11 + bob, 16, 8 + bob, "v");
    });
    part(() => {
      ell(9.5, 12 + bob, 4.6, 3, (x, y, nx, ny) => ny > 0.35 ? "u" : (x * 3 + y * 5) % 7 < 2 ? "E" : "B");
      line(7, 12 + bob, 11, 12 + bob, "A");
      put(8, 13 + bob, "v");
    });
    part(() => {
      line(14, 5 + bob, 11, 2 + bob, "B");
      line(14, 5 + bob, 10, 4 + bob - Math.round(sk), "A");
      line(15, 4 + bob, 13, 2 + bob, "A");
    });
    part(() => {
      art(13, 4 + bob, [".BBB.", "BBoKB", "uuiiu", ".uuu."]);
    });
    part(() => {
      line(18, 6 + bob, 20, 7 + bob, "3");
      line(18, 7 + bob, 19, 7 + bob, "2");
    });
    if (!stop) {
      for (let i = 0; i < 3; i++) {
        const t = ((f + i * 3) % 8) / 8;
        for (let k = 0; k < 2; k++) fx(5 - t * 4 + k, 15 + i * 2, "4");
      }
    } else {
      const t = (f - 32) / 13;
      for (let i = 0; i < 3; i++) fx(14 + i * 2 + t * 2, 19 - t * (1 + (i % 2) * 3), t < 0.5 ? "t" : "u");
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
return roadrunner_8bit;
},
function(){
const tearoff_calendar_8bit = (() => {
  // 日めくりの暦　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2", K: "#251728", W: "#ffffff", v: "#fff4e4", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", o: "#ffcb3d", p: "#fff09a", h: "#3a86e0" };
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
    part(() => {
      rect(4, 3, 14, 18, "c");
      rect(4, 3, 1, 18, "d");
      rect(17, 3, 1, 18, "b");
    });
    part(() => art(9, 1, [".oo.", "o..o"]));
    const moon = (ox, oy) => {
      ell(11 + ox, 13 + oy, 3, 3, "h");
      ell(12 + ox, 12 + oy, 2.4, 2.4, "v");
    };
    const sun = (ox, oy, w) => {
      ell(10.5 + ox, 13 + oy, 2.8 * w, 2.8, "d");
      put(10 + ox, 12 + oy, "e");
    };
    part(() => {
      rect(5, 8, 12, 12, "v");
      moon(0, 0);
      for (let i = 0; i < 4; i++) put(7 + i * 2 + 1, 18, i === 3 ? "d" : "3");
    });
    if (f < 40) {
      part(() => {
        let ox = 0, oy = 0, a = 0, w = 1;
        if (f >= 12) {
          const u = (f - 12) / 28;
          ox = Math.sin(u * 9) * 2.5 + u; oy = u * 4; a = Math.sin(u * 9 + 1) * 0.3 * Math.min(1, u * 4);
          w = 1 - 0.18 * Math.abs(Math.sin(u * 7));
        } else if (f >= 4) {
          a = (f - 4) * 0.025; oy = (f - 4) * 0.12;
        }
        const cx = 10.5 + ox, cy = 13.5 + oy, C = Math.cos(a), Sn = Math.sin(a);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const lx = (x - cx) * C + (y - cy) * Sn, ly = -(x - cx) * Sn + (y - cy) * C;
            const jag = f >= 7 && (x % 3 === 0) ? 1 : 0;
            if (Math.abs(lx) <= 5.8 * w && ly >= -5.6 + jag && ly <= 6) put(x, y, lx > 4.6 * w || ly > 5 ? "5" : "W");
          }
        }
        sun(Math.round(ox), Math.round(oy), w);
      });
    } else {
      part(() => {
        const h = Math.round((f - 39) / 8 * 12);
        rect(5, 8, 12, h, "W");
        if (h > 0) rect(5, 7 + h, 12, 1, "5");
        if (h > 9) sun(0, 0, 1);
      });
    }
    part(() => {
      rect(4, 5, 14, 3, "4");
      rect(4, 5, 14, 1, "5");
      for (let x = 6; x <= 15; x += 3) put(x, 6, "2");
    });
    if (f >= 7 && f < 15) {
      star(2, 9, f < 11 ? 1 : 0, "o", "p");
      star(19, 8, f < 11 ? 0 : 1, "o", "p");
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
return tearoff_calendar_8bit;
},
function(){
const hypno_spiral_8bit = (() => {
  // 催眠のうずまき　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", v: "#fff4e4", o: "#ffcb3d", p: "#fff09a", P: "#4b2170", Q: "#7b3fb0", R: "#b070e0", S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc" };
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

  function scene(f) {
    const ph = f / N;
    ell(10.5, 10.5, 9, 9, (x, y) => {
      const dx = x - 10.5, dy = y - 10.5, r = Math.hypot(dx, dy);
      let v = Math.atan2(dy, dx) / Math.PI + Math.sqrt(r) * 1.05 + ph * 4;
      v = ((v % 2) + 2) % 2;
      const arm = v < 1 ? 0 : 1, u = v - arm;
      const k = u < 0.2 ? 0 : u < 0.6 ? 2 : u < 0.85 ? 1 : 0;
      return arm ? ["S", "T", "U"][k] : ["P", "Q", "R"][k];
    });
    rect(10, 10, 2, 2, "v");
    for (let i = 0; i < 4; i++) {
      const a = ph * TAU + i * TAU / 4 + 0.3;
      const x = Math.round(10.5 + Math.cos(a) * 8.6), y = Math.round(10.5 + Math.sin(a) * 8.6);
      part(() => art(x - 1, y - 1, [".o.", "opo", ".o."]));
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 24) / 24;
      const a = i * TAU / 4 + ph * TAU * 2 + t * 2, r = 7.5 - t * 6;
      if (t < 0.85) fx(10.5 + Math.cos(a) * r, 10.5 + Math.sin(a) * r, t < 0.4 ? "W" : "p");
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
return hypno_spiral_8bit;
}
]);
