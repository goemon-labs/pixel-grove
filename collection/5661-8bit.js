window.pixelBatch("5661-8bit",[
function(){
const passion_flower_8bit = (() => {
  // 時計のようなトケイソウ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", v: "#fff4e4", o: "#ffcb3d", H: "#2f8a45", I: "#56b84a", J: "#a6e068", P: "#4b2170", Q: "#7b3fb0", R: "#b070e0", O: "#c8ecda" };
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
    for (const q of [[4, 4], [18, 17], [4, 18]]) {
      part(() => {
        ell(q[0], q[1], 2.8, 2.8, "I");
        line(q[0], q[1], 11, 11, "J");
      });
    }
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i + 0.5) * TAU / 5;
      part(() => ell(11 + Math.cos(a) * 6, 11 + Math.sin(a) * 6, 2.8, 2.8, "O"));
    }
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5;
      part(() => {
        for (let d = 3; d <= 7; d += 0.5) ell(11 + Math.cos(a) * d, 11 + Math.sin(a) * d, d > 6 ? 1.2 : 2, d > 6 ? 1.2 : 2, d > 5.5 ? "W" : "v");
      });
    }
    ell(11, 11, 5.6, 5.6, (x, y) => {
      const r = Math.hypot(x - 11, y - 11);
      if (r < 2.6) return null;
      const a = Math.atan2(y - 11, x - 11) + Math.sin(ph + r) * 0.14;
      if (Math.cos(a * 12) < -0.15) return null;
      return r > 4.4 ? "R" : r > 3.5 ? "W" : "P";
    });
    part(() => ell(11, 11, 2.5, 2.5, "H"));
    for (let i = 0; i < 3; i++) {
      const a = -ph + i * TAU / 3;
      put(11 + Math.cos(a) * 2, 11 + Math.sin(a) * 2, "Q");
    }
    put(11, 11, "J");
    for (let i = 0; i < 5; i++) {
      const a = ph + i * TAU / 5;
      fx(11 + Math.cos(a) * 3.3, 11 + Math.sin(a) * 3.3, "o");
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
return passion_flower_8bit;
},
function(){
const led_ceiling_light_8bit = (() => {
  // 調色シーリングライト　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2", K: "#251728", W: "#ffffff", v: "#fff4e4", o: "#ffcb3d", p: "#fff09a", i: "#6fc0f5", j: "#c4ecff", Y: "#f07a22", Z: "#ffaa4a" };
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
  // 輪郭線を付けない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const w = 0.5 - 0.5 * Math.cos(ph);
    const tone = w < 0.3 ? 0 : w < 0.72 ? 1 : 2;
    const hi = ["p", "W", "W"][tone], mid = ["o", "v", "W"][tone], lo = ["Z", "p", "j"][tone];
    const ray = ["Z", "p", "i"][tone], edge = ["Y", "o", "i"][tone];
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 12) % 24) / 24;
      const rx = 4 + t * 5.5, ry = 2 + t * 3, cy = 11 + t * 5;
      for (let x = Math.ceil(11 - rx); x <= 11 + rx; x++) {
        fx(x, cy + Math.sqrt(Math.max(0, 1 - ((x - 11) / rx) ** 2)) * ry, t < 0.5 ? edge : ray);
      }
    }
    part(() => {
      rect(7, 2, 9, 3, "4");
      rect(7, 2, 2, 3, "5");
      rect(14, 2, 2, 3, "3");
    });
    part(() => ell(11, 8.5, 9.4, 4.6, (x, y, nx, ny) => ny > 0.45 ? "3" : ny < -0.3 ? "5" : "4"));
    part(() => {
      ell(11, 8.8, 7.6, 3.2, edge);
      ell(11, 8.6, 6.4, 2.4, lo);
      ell(10.4, 8.3, 4.8, 1.8, mid);
      ell(9, 7.8, 2, 1, hi);
    });
    star(2, 3, f % 24 < 12 ? 1 : 0, ray, mid);
    star(19, 3, f % 24 < 12 ? 0 : 1, ray, mid);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      fx(6 + i * 5, 14 + t * 6, mid === "W" ? lo : mid);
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
return led_ceiling_light_8bit;
},
function(){
const airbrush_8bit = (() => {
  // 細吹きのエアブラシ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2", K: "#251728", W: "#ffffff", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", i: "#6fc0f5", J: "#a6e068", R: "#b070e0", S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc", Y: "#f07a22" };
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
    const pull = f < 6 ? 0 : f < 10 ? (f - 5) / 4 : f < 40 ? 1 : f < 44 ? (44 - f) / 4 : 0;
    const spraying = f >= 8 && f < 42;
    const cols = ["T", "o", "i", "R", "J", "Y"];
    part(() => {
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        put(14 + Math.sin(t * 3.4) * 4 + t, 13 + t * 7, "2");
        put(15 + Math.sin(t * 3.4) * 4 + t, 13 + t * 7, "1");
      }
    });
    part(() => { rect(12, 12, 3, 4, "3"); rect(12, 12, 1, 4, "4"); });
    part(() => {
      const tx = 10 + Math.round(pull);
      line(tx, 12, tx, 14, "n");
      put(tx - 1, 14, "o");
    });
    part(() => {
      rect(8, 9, 10, 3, "4");
      rect(8, 9, 10, 1, "5");
      rect(8, 11, 10, 1, "3");
    });
    part(() => { rect(6, 10, 2, 2, "3"); put(7, 10, "5"); });
    part(() => { rect(17, 9, 3, 3, "o"); rect(17, 9, 3, 1, "p"); rect(17, 11, 3, 1, "n"); });
    part(() => rect(10, 7, 4, 2, "3"));
    part(() => {
      poly([[7.5, 2.5], [15.5, 2.5], [14, 7.2], [9.5, 7.2]], "4");
      line(9, 4, 10, 6, "W");
      rect(8, 2, 8, 2, "5");
      rect(9, 2, 6, 1, "S");
      put(11 + Math.round(Math.sin(f * TAU / 16) * 2), 2, "U");
    });
    if (spraying) {
      const grow = Math.min(1, (f - 7) / 7), fade = f > 36 ? (f - 36) / 6 : 0;
      for (let i = 0; i < 26; i++) {
        const t = (i * 0.137 + f / 12) % 1;
        if (t > grow || t < fade) continue;
        const a = (i * 0.618) % 1 - 0.5;
        fx(5 - t * 4, 10.5 + a * (2 + t * 11), cols[i % cols.length]);
      }
      fx(5, 10, "W"); fx(5, 11, "U");
    }
    for (let i = 0; i < 4; i++) part(() => rect(2 + i * 3, 18 + (i % 2), 2, 1, cols[i]));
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
return airbrush_8bit;
},
function(){
const rail_buffer_stop_8bit = (() => {
  // 線路終端の緩衝車止め　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", o: "#ffcb3d", p: "#fff09a", B: "#7a3d22" };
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
    const hit = f < 14 ? 0 : f < 19 ? (f - 13) / 5 : f < 24 ? 1 : f < 34 ? 1 - (f - 23) / 10 : f < 40 ? -0.2 * Math.sin((f - 34) / 6 * Math.PI) : 0;
    const push = Math.round(hit * 2);
    const lamp = f % 16 < 8;
    part(() => { for (let x = 3; x <= 18; x += 4) rect(x, 17, 2, 4, "B"); });
    part(() => { rect(1, 18, 20, 1, "5"); rect(1, 19, 20, 1, "2"); });
    part(() => { line(16, 7, 20, 17, "b"); line(15, 7, 19, 17, "c"); });
    part(() => {
      rect(13, 6, 4, 12, "c");
      rect(13, 6, 1, 12, "e");
      rect(16, 6, 1, 12, "b");
      put(14, 9, "p"); put(14, 15, "p");
    });
    const buffer = (bx, by) => {
      part(() => {
        const x0 = bx + push;
        rect(x0 + 2, by, 13 - x0 - 2, 2, "2");
        for (let x = x0 + 3; x < 13; x += 2) { put(x, by - 1, "5"); put(x, by, "4"); put(x, by + 1, "4"); put(x, by + 2, "3"); }
      });
      part(() => {
        rect(bx + push, by - 1, 2, 4, "4");
        rect(bx + push, by - 2, 2, 1, "3");
        rect(bx + push, by + 3, 2, 1, "3");
        put(bx + push, by - 1, "W"); put(bx + push, by, "5");
      });
    };
    buffer(5, 6);
    buffer(3, 13);
    part(() => {
      rect(14, 5, 2, 2, "2");
      ell(14.5, 3, 2.3, 2, lamp ? "d" : "a");
      put(14, 2, lamp ? "W" : "b");
    });
    if (lamp) { fx(10, 3, "e"); fx(11, 3, "e"); fx(19, 3, "e"); fx(20, 3, "e"); fx(18, 1, "e"); fx(11, 1, "e"); }
    if (f >= 18 && f < 26) {
      star(2, 6, f < 22 ? 1 : 0, "o", "p");
      star(2, 16, f < 22 ? 0 : 1, "o", "p");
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
return rail_buffer_stop_8bit;
},
function(){
const sunakake_baba_8bit = (() => {
  // 砂かけばばあ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 3: "#8b91a8", 4: "#bcc3d4", K: "#251728", W: "#ffffff", v: "#fff4e4", u: "#ffd9b8", s: "#b98a72", a: "#6e0f1e", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", P: "#4b2170", Q: "#7b3fb0", R: "#b070e0", T: "#ee6a9a" };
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
    const swing = f < 10 ? -(f / 10) : f < 16 ? -1 + (f - 10) / 6 * 2 : f < 34 ? 1 : 1 - (f - 34) / 14;
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * (0.8 + i * 0.19);
        const wig = Math.sin(ph * 2 + i * 1.7) * 0.7;
        const ex = 8 + Math.cos(a) * 6 + wig, ey = 7 + Math.sin(a) * 5.5 + wig + bob;
        line(8, 8 + bob, ex, ey, i % 2 ? "v" : "4");
        line(8, 9 + bob, ex, ey + 1, "v");
      }
      line(4, 9 + bob, 2 + Math.round(Math.sin(ph)), 14, "4");
      line(5, 9 + bob, 3, 13, "v");
    });
    part(() => {
      poly([[5.5, 12 + bob], [12, 12 + bob], [15, 20.5], [2.5, 20.5]], (x, y) => (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? "Q" : "P");
      rect(5, 16, 9, 1, "o");
      put(5, 19, "T"); put(10, 18, "T"); put(12, 20, "T");
    });
    part(() => {
      ell(9, 9 + bob, 3.9, 3.9, "u");
      put(8, 12 + bob, "v");
    });
    part(() => {
      rect(6, 4 + bob, 7, 2, "v");
      rect(7, 3 + bob, 4, 1, "v");
      ell(7, 2.5 + bob, 2, 1.6, "v");
      put(8, 3 + bob, "n");
      put(12, 6 + bob, "4");
    });
    put(8, 9 + bob, "K"); put(11, 9 + bob, "K");
    put(7, 8 + bob, "3"); put(8, 8 + bob, "3"); put(11, 8 + bob, "3"); put(12, 8 + bob, "3");
    put(10, 10 + bob, "s");
    put(9, 11 + bob, "a"); put(10, 11 + bob, "a"); put(11, 11 + bob, "a"); put(9, 11 + bob, "W");
    part(() => {
      ell(4, 16, 2.8, 3, (x, y, nx) => nx < -0.3 ? "D" : nx > 0.4 ? "B" : "C");
      rect(3, 12, 3, 2, "D");
      put(4, 12, "o");
    });
    part(() => { line(7, 14 + bob, 6, 17, "Q"); put(6, 17, "u"); });
    const a = -0.15 - swing * 0.7;
    const hx = 13 + Math.cos(a) * 3.5, hy = 14 + bob + Math.sin(a) * 3.5;
    part(() => { line(11, 13 + bob, hx, hy, "R"); line(11, 14 + bob, hx, hy + 1, "Q"); });
    part(() => { rect(hx, hy - 1, 2, 2, "u"); });
    if (f >= 13 && f < 45) {
      const u = (f - 13) / 32;
      for (let i = 0; i < 34; i++) {
        const q = (i * 0.618) % 1, s = (i * 0.377) % 1;
        const ang = -1.3 + q * 1.6;
        const d = Math.min(1, u * 2.4) * (1.5 + s * 5.5);
        if (u > 0.55 && (i % 5) / 5 < (u - 0.55) * 2.2) continue;
        fx(16 + Math.cos(ang) * d, 11 + Math.sin(ang) * d * 1.2 + u * u * 8 * s, i % 4 === 0 ? "p" : i % 4 === 3 ? "n" : "o");
      }
    } else {
      put(hx, hy - 2, "o"); put(hx + 1, hy - 2, "p");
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
return sunakake_baba_8bit;
},
function(){
const fishmonger_8bit = (() => {
  // 威勢のいい魚屋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 1: "#3b3a52", 4: "#bcc3d4", 5: "#e4e9f2", K: "#251728", W: "#ffffff", v: "#fff4e4", u: "#ffd9b8", t: "#e8b896", a: "#6e0f1e", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", A: "#4a2418", U: "#ffb0cc", L: "#3d7a70", M: "#5fa395" };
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
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const sway = Math.sin(ph * 2 - 0.8) * 1 + Math.sin(ph * 6) * 0.3;
    part(() => {
      rect(4, 17, 2, 2, "g"); rect(8, 17, 2, 2, "g");
      rect(2, 19, 4, 2, "1"); rect(8, 19, 4, 2, "1");
    });
    part(() => rect(4, 12 + bob, 7, 5 - bob, "i"));
    part(() => {
      poly([[4.5, 14 + bob], [10.5, 14 + bob], [11.5, 18], [3.5, 18]], "L");
      rect(5, 15, 4, 2, "M");
    });
    part(() => ell(7, 8 + bob, 3.9, 4.1, "u"));
    part(() => {
      rect(5, 3 + bob, 5, 2, "A");
      rect(4, 4 + bob, 7, 1, "A");
      for (let x = 3; x <= 11; x++) put(x, 5 + bob, x % 3 === 0 ? "v" : "h");
      put(2, 4 + bob, "i"); put(1, 3 + bob, "i"); put(2, 6 + bob, "h");
    });
    put(5, 8 + bob, "K"); put(9, 8 + bob, "K");
    put(4, 9 + bob, "U"); put(10, 9 + bob, "U");
    rect(6, 10 + bob, 3, f % 12 < 8 ? 2 : 1, "a");
    put(7, 10 + bob, "W");
    part(() => {
      line(4, 13 + bob, 2, 13, "v");
      line(2, 13, 2, 10 + bob, "u");
      rect(1, 9 + bob, 2, 2, "u");
    });
    const sx = (y) => Math.round(sway * (y - 4) / 15);
    part(() => {
      art(14 + sx(5), 4, ["g...g", "gg.gg", ".ggg."]);
      const hw = [1, 1, 2, 2, 2, 2, 2, 2, 2, 1, 1];
      for (let j = 0; j < 11; j++) {
        const y = 7 + j;
        for (let d = -hw[j]; d <= hw[j]; d++) put(16 + sx(y) + d, y, d < 0 ? (d === -2 || hw[j] < 2 ? "g" : "h") : d === 2 ? "4" : "5");
      }
      put(19 + sx(11), 11, "g"); put(19 + sx(12), 12, "g");
      put(16 + sx(15), 15, "W"); put(17 + sx(15), 15, "K");
      put(16 + sx(18), 18, "a");
    });
    part(() => { line(11, 12 + bob, 12, 6, "v"); line(12, 6, 14, 3, "u"); rect(15, 2, 3, 2, "u"); put(16, 3, "t"); });
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const dir = i % 2 ? 1 : -1;
      const x = 16 + dir * (3 + t * 2), y = 8 + (i % 4) * 3 - Math.sin(t * Math.PI) * 2 + t * 3;
      fx(x, y, t < 0.5 ? "i" : "h");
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
return fishmonger_8bit;
},
function(){
const microneedle_patch_8bit = (() => {
  // 極細針の貼る注射シート　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 3: "#8b91a8", 4: "#bcc3d4", K: "#251728", W: "#ffffff", u: "#ffd9b8", t: "#e8b896", d: "#ec3d3c", e: "#ff7a62", o: "#ffcb3d", p: "#fff09a", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff", S: "#b8336a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
  function star(x, y, r, c, c2) {
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const down = f < 36 ? ease((f - 3) / 11) : 1 - ease((f - 36) / 10);
    const y = Math.round(3 + down * 7);
    part(() => {
      poly([[2, 13], [5, 10.5], [20.5, 10.5], [17.5, 13]], "u");
      rect(2, 13, 16, 2, "t");
      for (let j = 15; j <= 20; j++) for (let x = 2; x <= 17; x++) {
        put(x, j, j >= 19 ? ((Math.floor(x / 2) + j) % 2 ? "o" : "p") : (x * 3 + j * 7) % 11 < 2 ? "d" : "e");
      }
      poly([[18, 13], [20.5, 11], [20.5, 18], [18, 20.5]], "S");
    });
    for (let i = 0; i < 4; i++) {
      const x = 5 + i * 4, t = (f - 15 - i * 4) / 12;
      if (t >= 0 && t < 1) {
        const dy = Math.round(13 + t * 5);
        part(() => {
          if (t < 0.7) art(x - 1, dy - 2, [".i.", "iWi", "hih"]);
          else art(x, dy, ["i", "h"]);
        });
      }
    }
    for (let x = 4; x <= 16; x += 3) {
      if (y + 4 < 13) { put(x, y + 3, "4"); put(x, y + 4, "3"); }
      else if (y + 3 < 12) put(x, y + 3, "3");
    }
    part(() => {
      poly([[1.5, y + 0.5], [5, y - 2.5], [20.5, y - 2.5], [17.5, y + 0.5]], (x, yy) => (x + yy * 2) % 9 < 2 ? "W" : "j");
      rect(2, y + 1, 16, 2, "i");
      rect(18, y - 1, 2, 2, "h");
      for (let x = 6; x <= 15; x += 3) put(x, y - 1, "3");
    });
    if (f >= 14 && f < 20) for (let i = 0; i < 2; i++) { fx(1 + i, 9 + i, "o"); fx(20 - i, 8 + i, "o"); }
    if (f >= 18 && f < 36) {
      star(3, 4 - (f % 6 < 3 ? 1 : 0), 1, "i", "W");
      star(18, 3, f % 8 < 4 ? 0 : 1, "i", "W");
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
return microneedle_patch_8bit;
},
function(){
const desiccator_8bit = (() => {
  // 乾燥保存のデシケーター　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 3: "#8b91a8", K: "#251728", W: "#ffffff", v: "#fff4e4", o: "#ffcb3d", p: "#fff09a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff", Q: "#7b3fb0", R: "#b070e0", S: "#b8336a", T: "#ee6a9a" };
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
  function star(x, y, r, c, c2) {
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const t = 0.5 - 0.5 * Math.cos(f * TAU / N);
    part(() => rect(5, 19, 12, 2, "i"));
    part(() => {
      ell(11, 13.5, 8.6, 6.2, (x, y, nx) => nx > 0.65 ? "i" : "j");
    });
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 7 - row; i++) {
        const x = 4 + i * 2 + row, y = 16 + row * 2;
        const thr = ((i * 7 + row * 3) % 11) / 11 * 0.8 + (1 - row) * 0.08;
        const c = t > thr + 0.05 ? "T" : t > thr - 0.08 ? "R" : "h";
        put(x, y, c); put(x + 1, y, c === "T" ? "S" : c === "R" ? "Q" : "g");
      }
    }
    put(4, 14, "W"); put(4, 15, "W"); put(17, 14, "W");
    part(() => {
      rect(6, 14, 11, 1, "3");
      rect(7, 13, 9, 1, "v");
      art(8, 11, [".pp....", "oopooo."]);
    });
    part(() => { rect(1, 9, 20, 2, "j"); rect(1, 9, 20, 1, "W"); rect(17, 10, 4, 1, "h"); });
    part(() => {
      ell(11, 9, 9, 5, (x, y, nx) => y > 8 ? null : y === 8 ? "i" : nx > 0.55 ? "i" : "j");
      line(5, 7, 7, 5, "W");
    });
    part(() => {
      rect(10, 3, 3, 2, "i");
      ell(11, 2.4, 2.4, 1.4, "j");
      put(10, 2, "W");
    });
    if (f % 24 < 10) star(6, 6, f % 24 < 5 ? 1 : 0, "W", "W");
    if ((f + 12) % 24 < 10) star(19, 4, 1, "i", "W");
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
return desiccator_8bit;
},
function(){
const muumuu_dress_8bit = (() => {
  // 南国のムームー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", d: "#ec3d3c", o: "#ffcb3d", p: "#fff09a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff", B: "#7a3d22", C: "#a8622f", T: "#ee6a9a", Y: "#f07a22" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
    const puff = Math.sin(ph * 2);
    const sw = Math.sin(ph) * 1.1;
    const L = 2.5 - puff * 0.8 + sw, R = 19.5 + puff * 0.8 + sw;
    part(() => {
      poly([[8, 2.5], [5, 3.5], [1.5, 8.5], [4.5, 10.5], [9, 6]], "h");
      poly([[14, 2.5], [17, 3.5], [20.5, 8.5], [17.5, 10.5], [13, 6]], "g");
    });
    part(() => {
      const pts = [[8, 2.5], [14, 2.5], [15, 8], [R, 19]];
      pts.push([R - (R - L) * 0.33, 20.5 + Math.sin(ph * 3 + 2) * 0.8]);
      pts.push([R - (R - L) * 0.66, 19.2 + Math.sin(ph * 3 + 5) * 0.8]);
      pts.push([L, 19.8], [7, 8]);
      poly(pts, (x, y) => {
        const fold = Math.sin((x - 11) / (2 + (y - 3) * 0.08) * 1.7 + ph);
        return y > 9 && fold < -0.75 ? "g" : "h";
      });
    });
    const flower = (x, y, petal, hi) => {
      x = Math.round(x);
      art(x - 1, y - 1, ["." + petal + petal + ".", petal + petal + hi + petal, petal + hi + petal + petal, "." + petal + petal + "."]);
    };
    flower(8 + sw * 0.4, 12, "d", "p");
    flower(13 + sw * 0.7, 15, "d", "p");
    flower(6 + sw, 18, "T", "W");
    flower(16 + sw * 0.5, 19, "o", "Y");
    put(4, 7, "d"); put(17, 7, "d");
    part(() => { rect(9, 1, 5, 2, "C"); rect(10, 1, 3, 1, "B"); });
    const swing = Math.sin(ph * 2) * 0.8;
    part(() => {
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, s = Math.sin(u * Math.PI);
        put(7.5 + u * 7 + s * swing, 3 + s * 6.5, ["T", "T", "o", "o", "W", "W"][i % 6]);
      }
    });
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 1 + u * 3, y = 13 + i * 3 + Math.sin(u * 6);
      fx(x, y, "i"); fx(x + 1, y, "j");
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
return muumuu_dress_8bit;
},
function(){
const music_player_8bit = (() => {
  // 携帯音楽プレーヤー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 1: "#3b3a52", 2: "#5d6079", 4: "#bcc3d4", 5: "#e4e9f2", K: "#251728", W: "#ffffff", v: "#fff4e4", o: "#ffcb3d", p: "#fff09a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff", I: "#56b84a", J: "#a6e068", T: "#ee6a9a", L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda" };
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
    part(() => {
      line(12, 19, 15, 20, "v");
      line(15, 20, 17, 19, "v");
      line(17, 19, 17, 14, "v");
      line(17, 18, 20, 16, "v");
      line(20, 16, 20, 14, "v");
    });
    part(() => {
      rect(3, 2, 10, 19, "N");
      rect(2, 3, 12, 17, "N");
      rect(2, 3, 1, 17, "O");
      rect(12, 3, 2, 17, "M");
      rect(13, 3, 1, 17, "L");
    });
    rect(3, 3, 10, 8, "1");
    rect(4, 4, 8, 6, "g");
    rect(4, 4, 3, 3, "T"); put(5, 5, "p");
    rect(8, 4, 3, 1, "j");
    for (let i = 0; i < 4; i++) {
      const h = 1 + Math.round(2 * Math.abs(Math.sin(ph * 2 + i * 1.3)));
      rect(7 + i, 9 - h, 1, h, i % 2 ? "J" : "I");
    }
    put(4 + Math.floor(f / N * 8), 9, "o");
    const a = ph * 2;
    ell(7.5, 15.5, 4.3, 4.3, (x, y) => {
      let d = (a - Math.atan2(y - 15.5, x - 7.5)) % TAU;
      if (d < 0) d += TAU;
      return d < 0.7 ? "h" : d < 1.5 ? "i" : d < 2.2 ? "j" : "v";
    });
    rect(7, 15, 2, 2, "4");
    put(7, 12, "2"); put(8, 12, "2");
    const bud = (x) => part(() => {
      rect(x, 11, 2, 2, "5");
      put(x, 11, "W");
      put(x + 1, 13, "4");
    });
    bud(15);
    bud(19);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = Math.round(15.5 + Math.sin(t * 7 + i) + i), y = Math.round(9 - t * 8);
      const c = ["T", "o", "i"][i];
      fx(x, y, c); fx(x + 1, y, c); fx(x + 1, y - 1, c); fx(x + 1, y - 2, c); fx(x + 2, y - 2, c);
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
return music_player_8bit;
}
]);
