window.pixelBatch("4921-8bit",[
function(){
const rubber_latex_8bit = (() => {
  // 天然ゴムの樹液　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", v: "#8a93ad", b: "#925030", B: "#673522", c: "#bd7444", C: "#e2a265", g: "#34994a", G: "#1d6b3a", l: "#66c64c" };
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
    // 幹
    rect(3, 3, 9, 18, "b"); rect(2, 19, 11, 2, "b");
    rect(3, 3, 2, 17, "c"); rect(10, 3, 2, 17, "B");
    part(() => { ell(7, 3, 4.4, 1.2, "C"); });
    rect(6, 3, 3, 1, "c");
    // 斜めの切り込みと乳液
    for (const y of [6, 10, 14]) {
      for (let x = 4; x <= 10; x++) {
        const yy = y + Math.round((x - 4) * 0.4);
        put(x, yy - 1, "B"); put(x, yy, "W");
      }
    }
    line(10, 8, 10, 16, "W");
    const run = 8 + ((f >> 1) % 9);
    put(10, run, "x");
    // 受け口と滴
    rect(11, 15, 3, 1, "x"); put(11, 16, "v");
    const u = (f % 24) / 24;
    const dy = u < 0.3 ? 16 : 16 + Math.round((u - 0.3) * 3);
    put(14, 16, "W"); put(14, dy, "W");
    if (u >= 0.3) put(14, dy + 1, "w");
    // 吊った器
    line(11, 13, 13, 18, "v"); line(11, 13, 20, 18, "v");
    part(() => { rect(12, 19, 9, 1, "c"); rect(13, 20, 7, 1, "b"); rect(12, 18, 9, 1, "C"); });
    rect(13, 18, 7, 1, "W");
    if (u > 0.75 || u < 0.2) {
      const r = u > 0.75 ? 1 : 2;
      put(16 - r, 18, "x"); put(16 + r, 18, "x");
    }
    // 葉
    const s = Math.round(sn(1));
    part(() => { poly([[12, 5], [15 + s, 1.5], [20 + s, 2.5], [17 + s, 6]], "g"); line(13, 5, 18 + s, 3, "l"); });
    part(() => { poly([[12, 7], [16 - s, 6], [20 - s, 10], [15 - s, 10]], "G"); line(13, 7, 18 - s, 9, "g"); });
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    scene(F);
    flush();
    return canvas;
  };
})();
return rubber_latex_8bit;
},
function(){
const hand_warmer_kairo_8bit = (() => {
  // 使い捨てカイロ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", x: "#bcc5d8", r: "#d92a35", o: "#f58426", O: "#ffab3e", y: "#ffd24a", Y: "#fff09a", s: "#ffc595", S: "#e39a6c", i: "#3472d0", I: "#52a8ee" };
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
    const dx = Math.round(Math.sin(f * Math.PI / 4)), dy = Math.round(Math.sin(f * Math.PI / 2) * 0.6);
    // 熱の波
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      const r = 6.5 + u * 3.5, c = u < 0.35 ? "r" : u < 0.7 ? "o" : "O";
      for (let a = -2.5; a <= -0.64; a += 0.09) {
        const w = Math.round(Math.sin(a * 14 + k));
        dot(11.5 + Math.cos(a) * r, 11.5 + Math.sin(a) * r + w * 0.5, c);
      }
    }
    // 不織布の小袋
    part(() => {
      rect(6 + dx, 7 + dy, 12, 13, "W");
      rect(17 + dx, 8 + dy, 1, 12, "x"); rect(6 + dx, 19 + dy, 12, 1, "x");
      for (let x = 7; x <= 16; x += 2) { put(x + dx, 8 + dy, "x"); put(x + dx, 18 + dy, "x"); }
    });
    ell(11.5 + dx, 13 + dy, 4, 4, "Y");
    if (sn(4) > 0) ell(11.5 + dx, 13 + dy, 2.8, 2.8, "y");
    for (const x of [9, 12, 15]) {
      for (let y = 11; y <= 15; y++) {
        const wx = x + Math.round(Math.sin((y + f * Math.PI / 4) * 1.4) * 0.6) - 1;
        put(wx + dx, y + dy, "r");
      }
    }
    // 両手
    for (const s of [-1, 1]) {
      const X = v => Math.round(11.5 + s * v) + dx;
      part(() => {
        rect(X(7) - (s < 0 ? 1 : 0), 14 + dy, 2, 6, "s");
        line(X(6.5), 17 + dy, X(3.5), 18 + dy, "s"); line(X(6.5), 18 + dy, X(3.5), 19 + dy, "S");
        put(X(6.5), 12 + dy, "s"); put(X(6.5), 13 + dy, "s");
      });
      part(() => { rect(Math.round(11.5 + s * 7.5) - (s < 0 ? 1 : 0), 20, 2, 1, "I"); rect(Math.round(11.5 + s * 6.5) - (s < 0 ? 1 : 0), 20, 2, 1, "i"); });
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
return hand_warmer_kairo_8bit;
},
function(){
const ink_splash_8bit = (() => {
  // インクの大飛沫　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", m: "#7a3fa6", M: "#4d2672", L: "#b06cd0" };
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
    const t = (f + 12) % N;
    const grow = t < 16 ? Math.sin(t / 16 * Math.PI / 2) : 1;
    const fade = t < 28 ? 1 : Math.max(0, 1 - (t - 28) / 18);
    const k = (0.2 + 0.8 * grow) * (0.15 + 0.85 * fade);
    if (fade > 0.05) {
      // 王冠形の飛沫
      for (const [a, len] of [[-2.95, 8], [-2.3, 9], [-1.6, 10.5], [-0.85, 9], [-0.2, 8]]) {
        const l = len * k;
        const x = 11.5 + Math.cos(a) * l, y = 17 + Math.sin(a) * l;
        poly([[9, 17], [x - 0.7, y], [x + 0.7, y], [14, 17]], "m");
        line(11.5 + Math.cos(a) * 3, 17 + Math.sin(a) * 2, x, y, "m");
        ell(x, y, 1.3 * fade + 0.2, 1.3 * fade + 0.2, "m");
        if (fade > 0.6) put(x - 0.6, y - 0.6, "L");
      }
      ell(11.5, 18, 2 + 6.5 * k, 1 + 2 * k, "M");
      ell(11.5, 17, 1 + 4 * k, 0.5 + 1.5 * k, "m");
      put(11.5 - 4 * k, 17, "L"); put(12.5 - 4 * k, 17, "L"); put(12.5 - 4 * k, 16, "W");
    }
    // 飛び散る丸い滴
    [[-2.75, 10], [-1.95, 11], [-1.2, 11.5], [-0.45, 10], [2.9, 9], [0.25, 9]].forEach(([a, len], i) => {
      const u = Math.min(1, t / 26);
      const d = 3 + (len - 3) * Math.sin(u * Math.PI / 2);
      const x = Math.max(2, Math.min(19, Math.round(11.5 + Math.cos(a) * d))), y = Math.min(19, Math.round(15 + Math.sin(a) * d * 0.85 + u * u * 3));
      const s = t < 30 ? 1 : Math.max(0, 1 - (t - 30) / 14);
      if (s > 0.6 && i % 2 === 0) { rect(x, y, 2, 2, "m"); put(x, y, "L"); put(x + 1, y + 1, "M"); }
      else if (s > 0.2) put(x, y, "m");
    });
    if (fade <= 0.05) { ell(11.5, 17.5, 3.5, 1.4, "M"); put(10, 17, "L"); }
    if (t >= 3 && t < 12) { spark(4, 4, "L"); spark(18, 4, "L", t < 8); }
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
return ink_splash_8bit;
},
function(){
const recumbent_bike_8bit = (() => {
  // 寝そべり型自転車　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", w: "#e6ecf5", v: "#8a93ad", u: "#5d6580", t: "#3a3f58", r: "#d92a35", R: "#8e1428", e: "#ff7a62", y: "#ffd24a", n: "#c8841a", s: "#ffc595", S: "#e39a6c", g: "#34994a", l: "#66c64c", d: "#27489c", i: "#3472d0", I: "#52a8ee", j: "#a9e2fa", P: "#ff9ab0" };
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
    const wheel = (x, y, r, rot) => part(() => {
      ell(x, y, r, r, "t");
      ell(x, y, r - 1, r - 1, "w");
      line(x - Math.cos(rot) * (r - 1), y - Math.sin(rot) * (r - 1), x + Math.cos(rot) * (r - 1), y + Math.sin(rot) * (r - 1), "v");
      put(x, y, "t");
    });
    // 高い旗
    line(3, 3, 3, 15, "u");
    for (let i = 0; i < 5; i++) {
      const w = Math.round(sn(4, -i * 0.9) * 0.6 * i / 3);
      rect(4 + i, 3 + w + (i >> 2), 1, 4 - (i >> 1), i < 1 ? "e" : "r");
    }
    const bx = 18, by = 11;
    const leg = (ph, far) => {
      const px = Math.round(bx + Math.cos(a + ph) * 1.4), py = Math.round(by + Math.sin(a + ph) * 1.4);
      const kx = 14.5 + Math.cos(a + ph) * 0.6, ky = 9 + Math.sin(a + ph) * 0.8;
      part(() => {
        line(11, 13, kx, ky, far ? "d" : "i"); line(11, 14, kx, ky + 1, far ? "d" : "i");
        line(kx, ky, px, py, far ? "S" : "s");
        rect(px, py - 1, 2, 3, far ? "R" : "r");
      });
    };
    leg(Math.PI, true);
    wheel(6, 16.5, 4, f * Math.PI / 12);
    wheel(17, 17.5, 3, f * Math.PI / 8);
    // フレーム
    part(() => { line(7, 17, 11, 16, "y"); line(11, 16, 16, 15, "y"); line(8, 17, 11, 17, "y"); line(11, 17, 16, 16, "n"); line(16, 15, bx, by + 1, "n"); line(16, 15, 17, 17, "y"); });
    // 座椅子
    part(() => { line(6, 9, 8, 14, "u"); line(8, 15, 11, 15, "u"); });
    // 乗り手
    part(() => { poly([[8, 9], [11, 9], [13, 15], [9, 15]], "l"); line(9, 10, 10, 13, "g"); });
    part(() => { rect(8, 5, 4, 4, "s"); rect(8, 3, 4, 2, "I"); rect(7, 4, 2, 3, "I"); rect(10, 5, 3, 1, "i"); put(9, 3, "j"); });
    put(11, 6, "K"); put(11, 8, "P");
    part(() => { line(10, 11, 13, 12, "g"); line(13, 12, 14, 12, "s"); });
    leg(0, false);
    for (let k = 0; k < 2; k++) { const x = 14 - ((f + k * 6) % 12); if (x > 1) { dot(x, 21, "v"); dot(x + 1, 21, "v"); } }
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
return recumbent_bike_8bit;
},
function(){
const button_mash_gauge_8bit = (() => {
  // 連打ゲージ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", v: "#8a93ad", t: "#3a3f58", r: "#d92a35", R: "#8e1428", e: "#ff7a62", o: "#f58426", O: "#ffab3e", y: "#ffd24a", Y: "#fff09a", P: "#ff9ab0" };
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
    const hit = f % 6 < 3;
    const t = (f + 30) % N;
    const fill = Math.min(1, t / 36);
    const full = fill >= 1;
    const cx = 11.5, cy = 12.5, a0 = Math.PI * 0.75, span = Math.PI * 1.5;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d > 9.1 || d < 6) continue;
      let a = Math.atan2(y - cy, x - cx) - a0;
      while (a < 0) a += Math.PI * 2;
      if (a > span) continue;
      const u = a / span;
      let c = "t";
      if (u <= fill) {
        c = u < 0.3 ? "y" : u < 0.55 ? "O" : u < 0.78 ? "o" : "r";
        if (full && f % 4 < 2) c = d > 7.5 ? "Y" : c;
      }
      put(x, y, c);
    }
    // 土台とボタン
    part(() => { ell(cx, 14, 4.8, 4.6, "v"); });
    const push = hit ? 1 : 0;
    part(() => { ell(cx, 13, 3.8, 3.4, "R"); });
    part(() => { ell(cx, 11.5 + push * 1.5, 3.8, 3.4 - push * 0.4, "r"); rect(9, 10 + push * 2, 2, 1, "e"); put(10, 9 + push * 2, "P"); });
    if (hit) for (const [x, y] of [[6, 9], [5, 8], [17, 9], [18, 8]]) put(x, y, "W");
    const a = a0 + span * fill;
    const sx = Math.round(cx + Math.cos(a) * 7.5), sy = Math.round(cy + Math.sin(a) * 7.5);
    spark(sx, sy, "y", hit);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 3) % 8) / 8, an = a - 1 + k;
      dot(Math.max(2, Math.min(21, sx + Math.cos(an) * (1.5 + u * 1.5))), Math.max(2, sy + Math.sin(an) * (1.5 + u * 1.5)), u < 0.5 ? "y" : "o");
    }
    if (full) { spark(4, 4, "y", f % 8 < 4); spark(19, 4, "y", f % 8 >= 4); }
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
return button_mash_gauge_8bit;
},
function(){
const parliament_hall_8bit = (() => {
  // 議事堂　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const W = "#f2f3fb", L = "#ffffff", D = "#b9bbd6", V = "#8f8db0", B = "#2f74d4", Y = "#ffd545";
    // 基壇の階段
    rect(2, 19, 18, 1, D); rect(3, 18, 16, 1, W);
    // 左右の翼棟
    for (const x of [2, 15]) {
      rect(x, 12, 5, 6, W); rect(x, 11, 5, 1, L);
      rect(x + 1, 14, 1, 4, V); rect(x + 3, 14, 1, 4, V);
      put(x + 1, 12, (Math.floor(f / 4)) % 3 === 0 ? Y : B);
      put(x + 3, 12, (Math.floor(f / 4)) % 3 === 1 ? Y : B);
    }
    // 中央の塔
    rect(8, 9, 6, 3, W); rect(9, 6, 4, 3, W); rect(9, 6, 4, 1, L);
    put(10, 7, f % 16 < 8 ? "#fff39c" : "#eaae2a"); put(11, 7, f % 16 < 8 ? "#fff39c" : "#eaae2a");
    [9, 12].forEach((x, k) => put(x, 10, (Math.floor(f / 6) + k) % 3 === 0 ? Y : B));
    poly([[9, 6], [11, 2.5], [13, 6]], (x) => (x < 11 ? "#4cc7ad" : "#1a6b73"));
    // 正面の列柱と破風
    part(() => {
      rect(7, 13, 8, 5, W);
      rect(8, 14, 6, 4, V);
      for (const x of [7, 9, 12, 14]) rect(x, 14, 1, 4, L);
      rect(10, 15, 2, 3, "#8a4a26");
      poly([[6, 13], [11, 10], [16, 13]], W);
      rect(7, 13, 8, 1, D);
      put(11, 11, Y); put(10, 11, Y);
    });
    // 旗
    put(11, 1, "#ffd545"); put(11, 2, "#ffd545");
    for (let i = 0; i < 5; i++) {
      const d = Math.round(Math.sin(ph * 4 - i * 0.9) * Math.min(0.7, i * 0.3));
      glint(12 + i, 1 + Math.max(0, d), "#f2493f"); glint(12 + i, 2 + Math.max(0, d), "#d5282f");
    }
    if (f % 24 < 6) spark(f < 24 ? 4 : 17, 11, 1, "#ffd545");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return parliament_hall_8bit;
},
function(){
const frost_flower_8bit = (() => {
  // フロストフラワー　12fps・48コマ
  const S = 22, K = "#4a6aa8";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const I = "#ffffff", L = "#ffffff", M = "#bcdcf6";
    // 薄い氷の面
    ell(11, 17.5, 9, 2.4, (nx, ny) => (ny > 0.3 ? "#2f74d4" : ny < -0.4 ? "#e0f3ff" : "#8cb4e0"));
    const grow = 0.92 + 0.08 * Math.sin(ph);
    const tips = [[-8, -4], [8, -4], [-6, -11], [6, -11], [0, -14]];
    part(() => {
      tips.forEach((t) => {
        const ex = 11 + t[0] * grow, ey = 16 + t[1] * grow;
        const dir = Math.atan2(t[1], t[0]);
        for (const u of [0.45, 0.72]) {
          const x = 11 + (ex - 11) * u, y = 16 + (ey - 16) * u;
          for (const s of [-1, 1]) {
            const a = dir + s * 0.9, len = u < 0.6 ? 3 : 2;
            line(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, M);
          }
        }
        line(11, 16, ex, ey, I);
        put(ex, ey, L);
      });
      ell(11, 15.5, 2.3, 1.8, I);
      put(11, 15, "#ff9ab8"); put(10, 15, "#ea6e98"); put(12, 15, "#ea6e98");
    });
    const hue = ["#ff8fb0", "#ffd545", "#8ef0c0", "#7fd0ff", "#d3a8f5"];
    tips.forEach((t, n) => {
      const s = (f + n * 9) % 24;
      if (s < 12) spark(11 + t[0] * grow, 16 + t[1] * grow, 1, hue[(n + Math.floor(f / 12)) % 5]);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return frost_flower_8bit;
},
function(){
const bola_weapon_8bit = (() => {
  // 三つ球の投げ縄　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 左上から光が当たる3段階の陰影
  const ball = (dark, mid, light) => (nx, ny) => (nx + ny < -0.6 ? light : nx + ny > 0.55 ? dark : mid);
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const spin = f * Math.PI / 8;
    const balls = [0, 1, 2].map(k => {
      const a = spin + k * Math.PI * 2 / 3;
      return { a, x: 11 + Math.cos(a) * 6.5, y: 11 + Math.sin(a) * 6.5 };
    });
    for (const b of balls) {
      const mx = 11 + Math.cos(b.a - 0.55) * 4, my = 11 + Math.sin(b.a - 0.55) * 4;
      line(11, 11, mx, my, "#dcab68"); line(mx, my, b.x, b.y, "#dcab68");
    }
    ell(11, 11, 1.5, 1.5, "#8a4a26"); put(11, 11, "#f2cd8e");
    for (const b of balls) {
      part(() => {
        ell(b.x, b.y, 2.6, 2.6, ball("#5e2e1d", "#8a4a26", "#b56d35"));
        put(b.x - Math.cos(b.a), b.y - Math.sin(b.a), "#f2cd8e");
        put(b.x - 1, b.y - 1, "#ffeabb");
      });
      for (let i = 0; i < 3; i++) {
        const a = b.a - 0.55 - i * 0.17;
        glint(11 + Math.cos(a) * 9, 11 + Math.sin(a) * 9, i < 2 ? "#8cb4e0" : "#bcdcf6");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bola_weapon_8bit;
},
function(){
const shoe_shine_kit_8bit = (() => {
  // 靴磨きセット　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    // 足置き台
    rect(3, 14, 11, 2, "#dcab68"); rect(4, 16, 9, 4, "#8a4a26"); rect(4, 16, 9, 1, "#5e2e1d");
    put(8, 18, "#ffd545"); put(9, 18, "#eaae2a");
    // 革靴
    part(() => {
      poly([[2.5, 14], [2.5, 6], [8, 6], [9, 8.5], [13, 9.5], [16.5, 11], [17, 14]], (x, y) => (y > 11 ? "#701f22" : "#a03a2c"));
      rect(3, 6, 5, 1, "#423a52");
      put(9, 9, "#f2cd8e"); put(11, 10, "#f2cd8e");
      rect(3, 13, 14, 1, "#2d2538"); rect(3, 13, 3, 2, "#2d2538");
      put(4, 8, "#e08058"); put(4, 9, "#e08058");
      put(14, 11, "#e08058"); put(15, 11, "#ffc9a0");
    });
    // 靴墨の缶
    part(() => {
      rect(15, 17, 5, 3, "#d5282f"); rect(15, 17, 5, 1, "#b4b7c8");
      put(16, 18, "#ff8a70"); put(17, 19, "#ffd545");
    });
    // ブラシ
    part(() => {
      rect(14, 14, 6, 1, "#f2cd8e");
      for (let x = 14; x < 20; x++) put(x, 15, x % 2 ? "#423a52" : "#8a82a0");
    });
    // 往復する磨き布
    const m = Math.round(Math.sin(ph * 4) * 2);
    part(() => {
      poly([[13 + m, 7], [17 + m, 7], [18.5 + m * 0.5, 13], [15.5 + m * 0.5, 13], [15 + m, 10], [13 + m, 10]], "#e0f3ff");
      line(14 + m, 8, 17 + m, 11, "#4aa6ee");
    });
    const s = f % 24;
    if (s >= 12 && s < 22) spark(16, 7, s < 15 || s > 19 ? 1 : 2, "#ffd545");
    if (s < 8) spark(3, 10, 1, "#ffd545");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return shoe_shine_kit_8bit;
},
function(){
const pomodoro_timer_ui_8bit = (() => {
  // 集中タイマー　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 左上から光が当たる3段階の陰影
  const ball = (dark, mid, light) => (nx, ny) => (nx + ny < -0.6 ? light : nx + ny > 0.55 ? dark : mid);
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const done = f >= 36;
    const hop = done ? -Math.round(Math.abs(Math.sin((f - 36) * Math.PI / 6)) * 2) : 0;
    const cy = 12 + hop;
    ell(11, cy, 8.5, 8, done ? ball("#236b37", "#36983f", "#62c24a") : ball("#a5182c", "#d5282f", "#f2493f"));
    // へた
    part(() => {
      rect(8, cy - 8, 7, 1, "#337f58"); rect(10, cy - 7, 3, 1, "#337f58");
      put(7, cy - 7, "#236148"); put(15, cy - 7, "#236148");
      put(11, cy - 9, "#58a872"); put(12, cy - 10, "#58a872");
    });
    const left = done ? 1 : 1 - f / 36;
    ell(11, cy + 1, 6, 6, (nx, ny, x, y) => {
      const d = Math.hypot(x - 11, y - cy - 1);
      if (d < 3.9) return "#ffffff";
      const a = (Math.atan2(x - 11, cy + 1 - y) + Math.PI * 2) % (Math.PI * 2);
      if (a < Math.PI * 2 * (1 - left)) return "#b9bbd6";
      return done ? "#94bf2c" : "#ff9330";
    });
    // 再生三角
    const col = done ? "#36983f" : "#d5282f";
    rect(10, cy - 1, 1, 5, col); rect(11, cy, 1, 3, col); put(12, cy + 1, col);
    put(4, cy - 3, "#ffc9a0"); put(5, cy - 4, "#ffffff");
    if (done) {
      const r = f % 6 < 3 ? 1 : 0;
      spark(3, 4, r, "#ffd545"); spark(18, 5, 1 - r, "#ffd545");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pomodoro_timer_ui_8bit;
}
]);
