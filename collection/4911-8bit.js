window.pixelBatch("4911-8bit",[
function(){
const ginger_honey_yu_8bit = (() => {
  // しょうが湯　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", v: "#8a93ad", o: "#f58426", O: "#ffab3e", y: "#ffd24a", Y: "#fff09a", n: "#c8841a", b: "#925030", B: "#673522", C: "#e2a265", z: "#fff2dc", d: "#27489c", i: "#3472d0", I: "#52a8ee", j: "#a9e2fa" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0, post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    // 厚い湯のみ
    rect(3, 12, 14, 6, "i"); rect(4, 18, 12, 1, "b"); rect(5, 19, 10, 1, "b"); rect(6, 20, 8, 1, "B");
    rect(3, 17, 14, 1, "z");
    rect(3, 12, 2, 5, "I"); rect(15, 12, 2, 5, "d");
    for (const x of [8, 13]) { put(x, 14, "z"); put(x - 1, 15, "z"); put(x + 1, 15, "z"); put(x, 16, "z"); put(x, 15, "y"); }
    part(() => { ell(9.5, 11.5, 7, 2.6, "j"); });
    ell(9.5, 11.5, 5.6, 1.6, "o");
    const bob = sn(2) > 0 ? 1 : 0;
    rect(5, 10 + bob, 4, 2, "Y"); put(6, 10 + bob, "n");
    rect(10, 12 - bob, 4, 2, "Y"); put(12, 12 - bob, "n");
    // 蜜の匙と垂れる蜜
    line(16, 6, 20, 3, "b"); line(16, 5, 19, 3, "C");
    part(() => { ell(14.5, 6.5, 2.4, 2.4, "y"); line(13, 5, 16, 8, "n"); line(15, 4, 17, 6, "n"); put(14, 5, "Y"); });
    const u = (f % 24) / 24;
    const len = 1 + Math.round(u * 2);
    rect(14, 9, 1, len, "y"); rect(14, 9 + len, 1, 1, "O");
    if (u > 0.6) { dot(12, 11, "Y"); dot(16, 11, "Y"); }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % N) / N;
      const x = 4 + k * 3, y = 8 - t * 5;
      for (let j = 0; j < 1 + Math.round(Math.sin(t * Math.PI) * 2); j++) dot(x + Math.round(Math.sin((j + t * 8) * 1.3)), y - j, "v");
    }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(F);
    flush();
    return canvas;
  };
})();
return ginger_honey_yu_8bit;
},
function(){
const whirling_pole_8bit = (() => {
  // 回旋塔の遊具　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", x: "#bcc5d8", v: "#8a93ad", u: "#5d6580", r: "#d92a35", e: "#ff7a62", o: "#f58426", y: "#ffd24a", C: "#e2a265", g: "#34994a", i: "#3472d0", I: "#52a8ee", m: "#7a3fa6" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0, post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const th = f * Math.PI * 2 / N;
    const spread = 6.6 + sn(1) * 0.8;
    const cols = ["r", "y", "i", "g", "m", "o"];
    const items = [];
    for (let k = 0; k < 6; k++) {
      const a = th + k * Math.PI / 3;
      items.push({ x: 11.5 + Math.cos(a) * spread, y: 14 - (spread - 6) * 0.7 + Math.sin(a) * 3, s: Math.sin(a), c: cols[k] });
    }
    const ring = it => {
      const x = Math.round(it.x - 1.5), y = Math.round(it.y - 1);
      line(11.5, 5, it.x, y, "v");
      part(() => { rect(x + 1, y, 2, 1, it.c); put(x, y + 1, it.c); put(x + 3, y + 1, it.c); rect(x + 1, y + 2, 2, 1, it.c); });
    };
    rect(5, 19, 14, 2, "C"); put(5, 19, ""); put(18, 19, "");
    items.filter(i => i.s < 0).forEach(ring);
    part(() => { rect(11, 5, 2, 15, "x"); rect(12, 5, 1, 15, "v"); for (let y = 6; y < 18; y += 4) rect(11, y + ((f >> 2) % 4), 2, 1, "r"); });
    rect(10, 18, 4, 2, "u");
    items.filter(i => i.s >= 0).forEach(ring);
    part(() => { rect(9, 4, 6, 2, "r"); rect(10, 3, 4, 1, "r"); rect(11, 2, 2, 1, "y"); put(10, 4, "e"); });
    if (f % 16 < 8) { dot(3, 6, "y"); dot(20, 7, "y"); }
    else { dot(2, 9, "I"); dot(20, 4, "I"); }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(F);
    flush();
    return canvas;
  };
})();
return whirling_pole_8bit;
},
function(){
const macrame_hanger_8bit = (() => {
  // マクラメの鉢吊り　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", b: "#925030", c: "#bd7444", C: "#e2a265", z: "#fff2dc", Z: "#ecd6b4", g: "#34994a", l: "#66c64c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f) {
    const sw = sn(1) * 1.2;
    const X = (x, y) => Math.round(x + sw * (y - 2) / 18);
    const cord = (x0, y0, x1, y1, c) => line(X(x0, y0), y0, X(x1, y1), y1, c);
    rect(10, 2, 4, 1, "c"); rect(10, 5, 4, 1, "b"); rect(10, 3, 1, 2, "c"); rect(13, 3, 1, 2, "b");
    cord(11, 6, 11, 7, "Z"); cord(12, 6, 12, 7, "Z");
    cord(11, 7, 5, 12, "Z"); cord(12, 7, 18, 12, "Z"); cord(11.5, 7, 11.5, 10, "Z");
    // 葉
    for (const [x, y, ph] of [[8, 10, 0], [15, 10, 1], [11.5, 9, 2]]) {
      const d = Math.round(sn(2, ph) * 0.6);
      part(() => { ell(X(x, y) + d, y, 2, 1.5, "l"); put(X(x, y) + d, y, "g"); });
    }
    // 鉢
    part(() => {
      for (let y = 12; y <= 16; y++) {
        const h = y === 12 ? 6 : y < 15 ? 5 : 4;
        for (let x = 12 - h; x <= 11 + h; x++) put(X(x, y), y, y === 12 ? "C" : x < 9 ? "C" : x > 14 ? "b" : "c");
      }
    });
    cord(6, 13, 8, 15, "z"); cord(8, 15, 11.5, 18, "z"); cord(17, 13, 15, 15, "z"); cord(15, 15, 11.5, 18, "z");
    cord(8, 15, 11.5, 13, "z"); cord(15, 15, 11.5, 13, "z");
    rect(X(11, 18), 17, 2, 2, "Z");
    const t = Math.round(sn(1, -0.8));
    for (let k = -1; k <= 1; k++) line(X(11.5, 19) + k, 19, X(11.5, 20) + k * 2 + t, 20, k ? "Z" : "z");
    // 垂れる蔓
    for (const [bx, len] of [[6, 7], [17, 6]]) {
      for (let k = 0; k <= len; k++) {
        const x = X(bx, 12 + k) + (bx < 12 ? -1 : 1) * (k > 2 ? 1 : 0);
        put(x, 12 + k, "g");
        if (k % 3 === 2) { const s = (k / 3 | 0) % 2 ? 1 : -1; put(x + s, 12 + k, "l"); put(x + s, 11 + k, "l"); }
        if (k === len) { put(x - 1, 12 + k, "l"); put(x, 12 + k, "l"); }
      }
    }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    scene(F);
    flush();
    return canvas;
  };
})();
return macrame_hanger_8bit;
},
function(){
const finger_sack_8bit = (() => {
  // 事務用指サック　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", v: "#8a93ad", o: "#f58426", O: "#ffab3e", y: "#ffd24a", Y: "#fff09a", n: "#c8841a", b: "#925030", s: "#ffc595", S: "#e39a6c", G: "#1d6b3a", l: "#66c64c", h: "#b0ea72", I: "#52a8ee" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0, post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const u = (f % 24) / 24;
    const push = u < 0.25 ? u * 4 : u < 0.75 ? 1 : (1 - u) * 4;
    // 紙束
    poly([[2, 13], [11, 10], [18, 16], [9, 20]], "x");
    poly([[2, 14], [9, 20], [9, 21], [2, 15]], "v");
    poly([[9, 20], [18, 16], [18, 17], [9, 21]], "x");
    poly([[2, 13], [11, 10], [18, 15], [9, 19]], "W");
    line(6, 13, 10, 12, "x"); line(8, 15, 12, 14, "x"); line(10, 17, 14, 16, "x");
    // めくれる紙
    const lift = u < 0.2 || u > 0.75 ? 0 : (u - 0.2) / 0.55;
    if (lift > 0) {
      const ex = 18 - lift * 11, ey = 15 - Math.sin(lift * Math.PI) * 5 - lift * 2;
      part(() => { poly([[11, 10], [ex - lift * 2, ey - 3], [ex, ey + 0.5], [9, 19]], "w"); line(ex - lift * 2, ey - 3, ex, ey, "W"); });
    }
    // 指とサック
    const ox = -Math.round(push * 2), oy = Math.round(push);
    part(() => { for (let k = 0; k < 3; k++) line(18 + k, 3 + k, 16 + k + ox, 7 + k + oy, "s"); put(20, 5, "S"); });
    part(() => {
      for (let k = 0; k < 4; k++) line(15 + k + ox, 7 + k * 0.5 + oy, 12 + k + ox, 11 + k * 0.5 + oy, k < 1 ? "O" : k > 2 ? "n" : "o");
      put(15 + ox, 9 + oy, "Y"); put(16 + ox, 10 + oy, "Y");
    });
    // 置いてあるサック
    const cap = (x, y, c, s, hi) => part(() => {
      rect(x + 1, y, 2, 1, c); rect(x, y + 1, 4, 4, c); rect(x + 3, y + 1, 1, 4, s);
      put(x + 1, y + 2, hi); put(x + 2, y + 4, hi); rect(x, y + 5, 4, 1, s);
    });
    cap(2, 3, "l", "G", "h");
    cap(8, 2, "o", "b", "y");
    cap(17, 15, "l", "G", "h");
    if (u > 0.2 && u < 0.6) { dot(14, 7, "I"); dot(13, 6, "I"); dot(16, 6, "I"); dot(16, 5, "I"); }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(F);
    flush();
    return canvas;
  };
})();
return finger_sack_8bit;
},
function(){
const sky_temple_clouds_8bit = (() => {
  // 雲上の神殿　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", v: "#8a93ad", u: "#5d6580", y: "#ffd24a", Y: "#fff09a", n: "#c8841a", i: "#3472d0", I: "#52a8ee", j: "#a9e2fa" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0, post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c, big) {
    dot(x, y, "W");
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
    if (big) { dot(x - 2, y, c); dot(x + 2, y, c); dot(x, y - 2, c); dot(x, y + 2, c); }
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const inside = (x, y) => x >= 2 && x <= 20 && y >= 2 && y <= 20 && !((x < 3 || x > 19) && (y < 3 || y > 19));
    const clip = (x, y, c) => { if (inside(x, y)) put(x, y, c); };
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) clip(x, y, y < 6 ? "i" : y < 10 ? "I" : y < 15 ? "j" : "w");
    // 光の筋
    for (let k = 0; k < 2; k++) {
      if (sn(1, k * 3) < -0.3) continue;
      for (let y = 2; y < 14; y++) if ((y + k) % 3) clip(3 + k * 11 + (y >> 1), y, "Y");
    }
    const cloud = (cy, ph, c, s) => {
      for (let x = 2; x <= 20; x++) {
        const m = (x + ph + 80 - Math.floor(f / 6)) % 8;
        const top = cy + [2, 1, 0, 0, 0, 1, 2, 2][m];
        for (let y = top; y <= 20; y++) clip(x, y, y === top ? c : s);
      }
    };
    cloud(12, 3, "W", "w");
    // 神殿
    part(() => {
      rect(6, 8, 11, 6, "u");
      for (const x of [6, 9, 13, 16]) { rect(x, 8, 1, 6, "W"); }
      rect(11, 10, 1, 4, "y");
      rect(5, 7, 13, 1, "w"); rect(5, 14, 13, 1, "W"); rect(4, 15, 15, 1, "x");
    });
    part(() => {
      rect(10, 3, 3, 1, "y"); rect(8, 4, 7, 1, "y"); rect(6, 5, 11, 1, "y"); rect(4, 6, 15, 1, "n");
      put(11, 4, "Y"); put(11, 5, "Y");
    });
    cloud(17, 0, "W", "w");
    cloud(19, 4, "w", "j");
    // 細い階段
    for (let y = 16; y <= 20; y++) { const w = y < 18 ? 3 : 5; rect(11 - (w >> 1), y, w, 1, y % 2 ? "v" : "W"); }
    spark(11, 3, "Y", f % 16 < 8);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(F);
    flush();
    return canvas;
  };
})();
return sky_temple_clouds_8bit;
},
function(){
const handball_throw_8bit = (() => {
  // ハンドボールのシュート　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", x: "#bcc5d8", v: "#8a93ad", r: "#d92a35", O: "#ffab3e", y: "#ffd24a", s: "#ffc595", S: "#e39a6c", i: "#3472d0", I: "#52a8ee" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0, post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c, big) {
    dot(x, y, "W");
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
    if (big) { dot(x - 2, y, c); dot(x + 2, y, c); dot(x, y - 2, c); dot(x, y + 2, c); }
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const shake = f >= 22 && f < 38 ? Math.sin((f - 22) * 1.3) * (1 - (f - 22) / 16) : 0;
    const bulge = f >= 22 && f < 38 ? Math.min(2, Math.round((1 - (f - 22) / 16) * 1.6 + shake)) : 0;
    // ゴールと網
    for (let y = 10; y <= 20; y += 3) line(13, y, 18 + (y > 10 && y < 19 ? bulge : 0), y, "v");
    for (let x = 15; x <= 18; x += 3) { line(x, 9, x + bulge, 14, "x"); line(x + bulge, 14, x, 19, "x"); }
    const bar = (x0, y0, x1, y1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, (i >> 1) % 2 ? "W" : "r");
    };
    bar(12, 8, 19, 9); bar(20, 9, 20, 20); bar(12, 8, 12, 20);
    // 腕の位置
    let hx, hy, held = true;
    if (f < 12) { hx = 5 - f * 0.08; hy = 7 + sn(4) * 0.4; }
    else if (f < 17) { const u = (f - 12) / 5; hx = 4 + u * 5; hy = 7 - Math.sin(u * Math.PI) * 2 + u * 2; }
    else if (f < 40) { hx = 9; hy = 11; held = false; }
    else { const u = (f - 40) / 8; hx = 9 - u * 4; hy = 11 - u * 4; held = f >= 44; }
    const ex = 3 + (hx - 3) * 0.3, ey = 14 + (hy - 7) * 0.4;
    part(() => {
      line(5, 18, ex, ey, "s"); line(6, 18, ex + 1, ey, "s");
      line(ex, ey, hx - 0.5, hy + 2, "s"); line(ex + 1, ey, hx + 0.5, hy + 2, "S");
      rect(hx - 1, hy + 1, 3, 2, "s");
    });
    part(() => { poly([[2, 21], [3, 17], [7, 16], [10, 19], [11, 21]], "I"); line(3, 19, 9, 19, "y"); rect(2, 20, 9, 1, "i"); });
    const ball = (x, y) => part(() => {
      x = Math.round(x); y = Math.round(y);
      rect(x - 1, y - 2, 3, 5, "i"); rect(x - 2, y - 1, 5, 3, "i");
      const t = held ? 0 : f % 4;
      put(x - 2 + t, y - 1, "y"); put(x - 1 + t, y, "y"); put(x - 2 + t, y + 1, "y");
      put(x - 1, y - 1, "W");
    });
    if (held) {
      ball(hx, hy - 2);
      part(() => { put(hx - 2, hy, "s"); put(hx - 2, hy - 1, "s"); rect(hx + 1, hy + 1, 2, 1, "s"); put(hx + 3, hy, "s"); });
    } else {
      for (let k = 0; k < 3; k++) line(hx + 1, hy + 1 + k, hx + 3, hy + k * 2, "s");
      let bx, by;
      if (f < 22) { const u = (f - 16) / 6; bx = 9 + u * 9; by = 9 + u * 5; }
      else if (f < 34) { bx = 17 + bulge * 0.5; by = 14 + (f > 26 ? Math.min(4, (f - 26) * 0.7) : 0); }
      else { bx = 17; by = 18; }
      ball(bx, by);
      if (f < 24) for (let k = 0; k < 3; k++) { const y = by - 2 + k * 2; dot(bx - 5, y - 1, "O"); dot(bx - 4, y, "O"); }
      if (f >= 22 && f < 27) spark(18, 12, "y", f < 25);
    }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(F);
    flush();
    return canvas;
  };
})();
return handball_throw_8bit;
},
function(){
const wall_arrow_trap_8bit = (() => {
  // 矢が飛び出す罠の壁　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", v: "#8a93ad", u: "#5d6580", t: "#3a3f58", r: "#d92a35", R: "#8e1428", e: "#ff7a62", y: "#ffd24a", c: "#bd7444", C: "#e2a265", z: "#fff2dc", g: "#34994a", G: "#1d6b3a", l: "#66c64c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0, post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = (f + 5) % 24;
    const down = t < 12;
    // 苔むした石壁
    rect(2, 3, 9, 16, "v");
    for (const y of [6, 11, 16]) rect(2, y - 3, 9, 1, "u");
    put(3, 4, "u"); put(3, 5, "u"); put(4, 9, "u"); put(4, 10, "u"); put(3, 14, "u"); put(3, 15, "u");
    rect(2, 2, 9, 2, "g"); for (const x of [2, 5, 6, 9]) put(x, 4, "G"); put(3, 2, "l"); put(7, 2, "l"); put(8, 2, "l");
    put(2, 12, "g"); put(3, 18, "g"); put(2, 17, "l");
    // 獣の口の形の穴
    for (const y of [6, 11, 16]) {
      rect(5, y - 1, 5, 3, "K"); rect(6, y - 2, 3, 1, "K");
      put(6, y - 1, "W"); put(8, y - 1, "W"); put(7, y + 1, "z"); put(9, y + 1, "z");
      put(4, y - 2, down ? "r" : "y"); put(10, y - 2, down ? "r" : "y");
    }
    // 床と踏み板
    rect(2, 19, 19, 2, "u"); rect(2, 19, 19, 1, "x"); put(7, 20, "t"); put(12, 20, "t"); put(17, 20, "t");
    part(() => { rect(13, down ? 18 : 17, 6, down ? 1 : 2, "c"); put(14, down ? 18 : 17, "C"); });
    // 飛び出す矢
    for (let k = 0; k < 3; k++) {
      const u = (t - k * 3 + 24) % 24;
      if (u > 11) continue;
      const y = 6 + k * 5, head = Math.min(21, Math.round(11 + u * 1.7)), tail = Math.max(9, head - 6);
      part(() => {
        rect(tail, y, head - tail - 1, 1, "c");
        put(head - 2, y - 1, "w"); put(head - 1, y, "W"); put(head - 2, y, "W"); put(head - 2, y + 1, "x");
        if (head - 6 >= 9) { put(tail, y - 1, "r"); put(tail + 1, y - 1, "e"); put(tail, y + 1, "r"); put(tail + 1, y + 1, "R"); }
      });
      dot(tail - 2, y - 1, "v"); dot(tail - 3, y + 1, "v");
    }
    if (t < 4) { dot(12 - (t >> 1), 17 - t, "v"); dot(20 + (t >> 1), 17 - t, "v"); }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(F);
    flush();
    return canvas;
  };
})();
return wall_arrow_trap_8bit;
},
function(){
const glass_harp_8bit = (() => {
  // グラスハープ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", y: "#ffd24a", n: "#c8841a", b: "#925030", C: "#e2a265", s: "#ffc595", S: "#e39a6c", g: "#34994a", l: "#66c64c", i: "#3472d0", I: "#52a8ee", j: "#a9e2fa", p: "#e4648c", P: "#ff9ab0", m: "#7a3fa6" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0, post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c, big) {
    dot(x, y, "W");
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
    if (big) { dot(x - 2, y, c); dot(x + 2, y, c); dot(x, y - 2, c); dot(x, y + 2, c); }
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 12;
    rect(2, 19, 19, 2, "b"); rect(2, 19, 19, 1, "C");
    const glasses = [[2, 14, "I", "i"], [7, 12, "P", "p"], [12, 13, "l", "g"], [17, 11, "y", "n"]];
    glasses.forEach(([x, level, c, s]) => {
      part(() => {
        for (let y = 10; y <= 15; y++) {
          const e = y === 15 ? 1 : 0;
          for (let i = e; i < 4 - e; i++) {
            let col = i === 0 ? "j" : "w";
            if (y >= level) col = i === 3 - e ? s : c;
            put(x + i, y, col);
          }
        }
        put(x + 1, 11, "W");
        rect(x + 1, 16, 2, 2, "x"); rect(x, 18, 4, 1, "w");
      });
    });
    // 水面の波紋
    const u = (f % 12) / 12;
    put(8 + Math.round(u), 12, "W"); put(9 - Math.round(u), 12, "W");
    // 縁をなぞる指
    const px = Math.round(9 + Math.cos(a) * 1.6), py = Math.round(9 + Math.sin(a) * 0.7);
    part(() => {
      for (let k = 0; k < 5; k++) rect(px + k, py - 1 - k, 2, 2, k > 2 ? "m" : "s");
      put(px + 2, py - 1, "S"); put(px + 3, py - 2, "S");
    });
    // 澄んだ響き
    for (let k = 0; k < 2; k++) {
      const v = ((f + k * 12) % 24) / 24, r = 3 + v * 4;
      for (let an = -2.9; an <= -1.9; an += 0.2) dot(9 + Math.cos(an) * r, 9 + Math.sin(an) * r, v < 0.5 ? "i" : "I");
    }
    spark(4, 4 + Math.round(sn(2)), "I", f % 16 < 8);
    spark(19, 7, "y", false);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(F);
    flush();
    return canvas;
  };
})();
return glass_harp_8bit;
},
function(){
const whoopee_cushion_8bit = (() => {
  // ブーブークッション　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", v: "#8a93ad", r: "#d92a35", R: "#8e1428", e: "#ff7a62", y: "#ffd24a", I: "#52a8ee", j: "#a9e2fa", P: "#ff9ab0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0, post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c, big) {
    dot(x, y, "W");
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
    if (big) { dot(x - 2, y, c); dot(x + 2, y, c); dot(x, y - 2, c); dot(x, y + 2, c); }
  }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = (f + 30) % N;
    let k;
    if (t < 24) k = 0.35 + 0.65 * Math.sin(t / 24 * Math.PI / 2);
    else if (t < 29) k = 1;
    else if (t < 34) k = 1 - (t - 29) / 5;
    else k = Math.max(0, (t - 44) / 4) * 0.35;
    const ry = 3 + k * 4.2, rx = 7 - k * 0.6, cy = Math.round(19 - ry);
    const air = t >= 29 && t < 42;
    const wob = air ? t % 2 : 0;
    ell(9, cy + 1, rx + 0.6, ry * 0.5 + 0.5, "R");
    ell(9, cy, rx, ry, "r");
    put(9 - rx * 0.5, cy - ry * 0.4, "e"); put(10 - rx * 0.5, cy - ry * 0.55, "e"); put(11 - rx * 0.5, cy - ry * 0.6, "e");
    put(9 - rx * 0.5, cy - ry * 0.55, "P");
    for (let a = 0.5; a < 2.6; a += 0.1) put(9 + Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.66, "R");
    if (k < 0.45) { line(5, cy - 1, 8, cy, "R"); line(10, cy - 1, 13, cy, "R"); }
    // 吹き口
    part(() => { rect(15, cy, 3, 2, "r"); rect(17, cy - 1 + wob, 2, 4, "r"); rect(17, cy - 1 + wob, 2, 1, "e"); rect(18, cy + wob, 1, 3, "R"); });
    if (air) {
      const u = (t - 29) / 13;
      const x = Math.round(19 + u);
      for (let j = -1; j <= 1; j++) {
        const y = Math.round(cy + 1 + j * (3 + u * 3));
        dot(x, y - 1, "I"); dot(x + 1, y, "I"); dot(x, y + 1, "I"); dot(x - 1, y + (j < 0 ? 0 : 1), "j"); dot(x, y, "j");
      }
    } else if (t < 24) {
      for (let j = 0; j < 2; j++) { const x = 21 - ((t + j * 6) % 12) / 4; dot(x, cy - 2 + j * 5, "v"); dot(x - 1, cy - 2 + j * 5, "v"); }
    }
    if (t >= 24 && t < 29) { spark(4, cy - ry - 2, "y"); spark(16, cy - ry - 1, "y", true); }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(F);
    flush();
    return canvas;
  };
})();
return whoopee_cushion_8bit;
},
function(){
const portable_power_station_8bit = (() => {
  // ポータブル電源　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", v: "#8a93ad", u: "#5d6580", t: "#3a3f58", r: "#d92a35", o: "#f58426", O: "#ffab3e", y: "#ffd24a", Y: "#fff09a", l: "#66c64c", d: "#27489c", I: "#52a8ee" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), F = 0, post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 部品の周りに境目の線を入れて重ねる
  function part(draw) {
    const base = g;
    g = blank();
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) continue;
        if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (top[y][x]) g[y][x] = top[y][x];
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c, big) {
    dot(x, y, "W");
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
    if (big) { dot(x - 2, y, c); dot(x + 2, y, c); dot(x, y - 2, c); dot(x, y + 2, c); }
  }

  // 外周に濃い輪郭をつけて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const level = Math.min(5, Math.floor(((f + 24) % N) / 8) + 1);
    rect(7, 3, 10, 2, "v"); rect(7, 3, 10, 1, "x"); rect(6, 4, 2, 3, "v"); rect(16, 4, 2, 3, "u");
    rect(3, 7, 18, 12, "o"); rect(3, 7, 18, 1, "O");
    rect(3, 8, 1, 10, "t"); rect(20, 8, 1, 10, "t");
    rect(4, 19, 3, 2, "t"); rect(17, 19, 3, 2, "t");
    rect(5, 8, 14, 11, "t");
    // 表示窓と残量
    rect(6, 9, 12, 5, "d");
    for (let k = 0; k < level; k++) rect(7 + k * 2, 10, 1, 3, level === 1 ? "r" : "l");
    // 稲妻
    const c = f % 8 < 4 ? "Y" : "y";
    part(() => { rect(17, 9, 2, 2, c); rect(16, 11, 3, 1, c); put(17, 12, c); put(16, 13, c); });
    // 差込口と端子
    for (const x of [6, 10]) { rect(x, 15, 3, 3, "w"); put(x, 16, "K"); put(x + 2, 16, "K"); }
    rect(14, 15, 4, 1, "o"); rect(14, 17, 4, 1, "I");
    if (level >= 4) { spark(19, 4, "y", f % 8 < 4); spark(4, 4, "y", f % 8 >= 4); }
    else { dot(20, 4, "y"); dot(19, 5, "y"); dot(3, 4, "y"); dot(4, 5, "y"); }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(F);
    flush();
    return canvas;
  };
})();
return portable_power_station_8bit;
}
]);
