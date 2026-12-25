window.pixelBatch("4901-8bit",[
function(){
const leafcutter_ant_8bit = (() => {
  // ハキリアリ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", b: "#925030", c: "#bd7444", C: "#e2a265", g: "#34994a", l: "#66c64c", h: "#b0ea72" };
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
    const step = f % 8 < 4 ? 1 : 0;
    const sw = Math.round(sn(2));
    // 後ろの小さい蟻
    for (const x of [2, 4, 6]) line(x + 1, 18, x + ((x / 2 + step) % 2), 20, "b");
    ell(3, 17, 1.4, 1.4, "c"); rect(5, 17, 1, 1, "b"); ell(7, 16.5, 1.2, 1.2, "c"); put(7, 16, "K");
    line(6, 16, 5, 13, "g");
    part(() => { ell(5 - sw, 11.5, 2.4, 1.8, "l"); line(3 - sw, 12, 7 - sw, 11, "h"); });
    // 先頭の大きい蟻
    for (let k = 0; k < 3; k++) {
      const d = (k + step) % 2 ? 1 : -1;
      line(12 + k * 2, 17, 10 + k * 4 + d, 20, "b");
    }
    part(() => { ell(10.5, 16, 2.7, 2.1, "c"); put(9, 15, "C"); put(10, 15, "C"); put(11, 18, "b"); put(10, 18, "b"); });
    rect(13, 16, 3, 2, "b");
    part(() => { ell(17.5, 14.5, 2.6, 2.4, "c"); put(16, 13, "C"); put(17, 13, "C"); });
    put(18, 14, "K"); put(19, 14, "K"); put(18, 13, "W");
    line(19, 12, 20, 9, "b");
    line(17, 12, 15, 8, "g");
    part(() => {
      poly([[5 + sw, 7], [8 + sw, 3], [13 + sw, 2], [19 + sw, 3], [16 + sw, 5], [19 + sw, 7], [15 + sw, 10], [8 + sw, 10]], "g");
      poly([[6 + sw, 6], [9 + sw, 3], [15 + sw, 2.5], [17 + sw, 3], [10 + sw, 6]], "l");
      line(7 + sw, 8, 16 + sw, 4, "h");
      put(10 + sw, 5, "h"); put(10 + sw, 4, "h"); put(13 + sw, 7, "h"); put(14 + sw, 7, "h");
    });
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    g = blank();
    scene(F);
    flush();
    return canvas;
  };
})();
return leafcutter_ant_8bit;
},
function(){
const wanyudo_8bit = (() => {
  // 輪入道　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", r: "#d92a35", O: "#ffab3e", y: "#ffd24a", b: "#925030", B: "#673522", s: "#ffc595", S: "#e39a6c", z: "#fff2dc" };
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
    const cx = 11.5, cy = 11.5;
    for (let k = 0; k < 9; k++) {
      const a = k * Math.PI * 2 / 9 + 0.25;
      const up = Math.max(0, -Math.sin(a)) * 1.2;
      const len = 9.6 + up + sn(3, k * 2.4) * 1.2;
      const tip = a + 0.28 + sn(4, k * 1.7) * 0.12;
      poly([[cx + Math.cos(a - 0.4) * 6, cy + Math.sin(a - 0.36) * 6], [cx + Math.cos(tip) * len, cy + Math.sin(tip) * len], [cx + Math.cos(a + 0.36) * 6, cy + Math.sin(a + 0.36) * 6]], "r");
      line(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, cx + Math.cos(tip) * (len - 1), cy + Math.sin(tip) * (len - 1), k % 2 ? "O" : "y");
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (x < 2 || y < 2 || x > 20 || y > 20) put(x, y, "");
    ell(cx, cy, 6.1, 6.1, "b");
    ell(cx, cy, 5.2, 5.2, "B");
    const rot = f * Math.PI / 2 / N;
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4;
      put(cx + Math.cos(a) * 5.1, cy + Math.sin(a) * 5.1, "y");
    }
    part(() => { ell(cx, cy, 4, 4.2, "s"); });
    put(11, 8, "z"); put(12, 8, "z");
    // 眉と目と口
    line(9, 9, 10, 10, "K"); line(14, 9, 13, 10, "K");
    const eye = sn(2) > 0.6 ? "r" : "K";
    put(9, 11, "W"); put(10, 11, eye); put(13, 11, eye); put(14, 11, "W");
    put(11, 12, "S"); put(12, 12, "S");
    rect(9, 13, 6, 2, "K"); put(10, 13, "W"); put(13, 13, "W");
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 11) % 24) / 24;
      dot(6 - t * 3 + (k % 2) * 2, 6 - t * 3 + (k % 3), t < 0.4 ? "y" : t < 0.7 ? "O" : "r");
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
return wanyudo_8bit;
},
function(){
const andean_weaver_8bit = (() => {
  // アンデスの織り手　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", r: "#d92a35", y: "#ffd24a", b: "#925030", B: "#673522", c: "#bd7444", C: "#e2a265", s: "#ffc595", S: "#e39a6c", z: "#fff2dc", g: "#34994a", i: "#3472d0", p: "#e4648c", P: "#ff9ab0", m: "#7a3fa6" };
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
    const hy = sn(4) > 0 ? 1 : 0;
    const sh = Math.round(sn(3) * 2);
    rect(19, 9, 2, 12, "b"); put(19, 9, "C");
    // 張った糸と織り上がる布
    for (let x = 15; x <= 18; x++) { put(x, 13, "z"); put(x, 15, "r"); put(x, 17, "z"); }
    for (let x = 11; x <= 15; x++) {
      const m = (x + Math.floor(f / 4)) % 4;
      put(x, 13, "r"); put(x, 14, m < 2 ? "i" : "y"); put(x, 15, m % 3 === 0 ? "W" : "r"); put(x, 16, m < 2 ? "y" : "i"); put(x, 17, "r");
    }
    line(16, 12 + sh, 16, 17 + sh * 0.5, "c");
    // スカートと足
    part(() => { ell(7.5, 18.5, 5.4, 2, "m"); line(4, 19, 11, 19, "p"); });
    rect(12, 19, 2, 2, "b");
    // 肩掛け
    part(() => {
      const cols = ["r", "y", "i", "W", "g"];
      for (let y = 11; y <= 17; y++) {
        const w = Math.min(5, 2 + (y - 11));
        for (let x = 7 - w; x <= 8 + w; x++) put(x, y, cols[(y - 11) % 5]);
      }
    });
    // 顔とおさげ
    part(() => { rect(5, 6, 6, 5, "s"); put(5, 10, ""); put(10, 10, ""); });
    rect(4, 7, 1, 7, "K"); rect(11, 7, 1, 6, "K"); put(4, 13, "r"); put(11, 12, "r");
    rect(5, 6, 6, 1, "K");
    if (f % 24 > 21) { put(6, 8, "S"); put(9, 8, "S"); } else { put(6, 8, "K"); put(9, 8, "K"); }
    put(5, 9, "P"); put(10, 9, "P"); put(8, 10, "r");
    // 山高帽
    part(() => { rect(6, 2, 4, 1, "b"); rect(5, 3, 6, 1, "b"); rect(5, 4, 6, 1, "r"); rect(3, 5, 10, 1, "B"); put(6, 3, "c"); });
    // 織る手
    part(() => { line(10, 13, 13, 14 + hy, "z"); rect(14, 14 + hy, 2, 2, "s"); });
    part(() => { line(7, 15, 10, 17 - hy, "z"); rect(11, 17 - hy, 2, 2, "s"); });
    if (sn(4) > 0.5) spark(20, 6, "y");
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
return andean_weaver_8bit;
},
function(){
const dashiki_8bit = (() => {
  // ダシキ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", o: "#f58426", O: "#ffab3e", y: "#ffd24a", n: "#c8841a", B: "#673522", d: "#27489c", j: "#a9e2fa", P: "#ff9ab0" };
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
    const sw = Math.round(sn(2));
    const cyc = Math.floor(f / 4) % 4, cols = ["y", "W", "j", "P"];
    // 左右の袖
    poly([[8, 3], [5, 4], [3, 12 + sw], [7, 14 + sw], [8, 10]], "o");
    poly([[16, 3], [19, 4], [21, 12 - sw], [17, 14 - sw], [16, 10]], "o");
    line(3, 11 + sw, 6, 13 + sw, "d"); line(20, 11 - sw, 17, 13 - sw, "d");
    put(4, 11 + sw, cols[cyc]); put(5, 12 + sw, cols[(cyc + 1) % 4]);
    put(19, 11 - sw, cols[cyc]); put(18, 12 - sw, cols[(cyc + 1) % 4]);
    // 身ごろ
    part(() => {
      poly([[7, 3], [17, 3], [17, 12], [18, 21], [6, 21], [7, 12]], "o");
      rect(7, 9, 1, 9, "O"); rect(16, 10, 1, 8, "n");
    });
    // 襟の刺繍
    poly([[8, 3], [16, 3], [16, 7], [13, 13], [11, 13], [8, 7]], "d");
    const a = cols[cyc], b = cols[(cyc + 1) % 4], c = cols[(cyc + 2) % 4];
    for (const [x, y] of [[9, 4], [9, 6], [10, 8], [11, 10]]) { put(x, y, a); put(23 - x, y, a); }
    put(10, 5, b); put(13, 5, b); put(11, 7, b); put(12, 7, b);
    rect(11, 11, 2, 2, c); put(11, 14, c); put(12, 14, c);
    rect(10, 3, 4, 2, "B"); put(10, 4, "d"); put(13, 4, "d");
    // 裾の帯
    rect(6, 17, 12, 3, "d");
    for (let x = 6; x < 18; x++) {
      const m = (x + 2) % 4, k = (Math.floor(f / 6) + ((x + 2) >> 2)) % 3;
      if (m === 1 || m === 2) put(x, 18, cols[k]);
      if (m === 1) { put(x, 17, "W"); put(x, 19, "W"); }
    }
    if (f % 16 < 8) spark(19, 3, "y");
    else spark(3, 19, "y");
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
return dashiki_8bit;
},
function(){
const paper_chromatography_8bit = (() => {
  // 色が分かれるろ紙実験　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", v: "#8a93ad", u: "#5d6580", y: "#ffd24a", b: "#925030", C: "#e2a265", i: "#3472d0", I: "#52a8ee", j: "#a9e2fa", p: "#e4648c" };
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
    const t = ((f + 32) % N) / N;
    const run = Math.min(1, t * 1.25);
    // 水の入った器
    rect(5, 11, 14, 10, "j"); put(5, 20, ""); put(18, 20, "");
    rect(6, 16, 12, 4, "I"); rect(6, 19, 12, 1, "i"); rect(6, 16, 12, 1, "W");
    // 支え棒とろ紙
    rect(3, 3, 18, 2, "b"); rect(3, 3, 18, 1, "C");
    part(() => {
      rect(8, 3, 8, 15, "W");
      const front = Math.round(15 - run * 8);
      for (let y = front; y <= 15; y++) rect(9, y, 6, 1, y === front ? "x" : "w");
      rect(8, 16, 8, 2, "j");
      if (run > 0.22) {
        rect(10, Math.round(14 - run * 8), 4, 2, "y");
        rect(10, Math.round(15 - run * 5.5), 4, 2, "p");
        rect(10, Math.round(15 - run * 2), 4, 1, "i");
      }
      if (run < 0.6) rect(11, Math.round(14 - run * 5), 2, run < 0.3 ? 2 : 1, "K");
    });
    part(() => { rect(10, 2, 4, 3, "u"); put(10, 2, "v"); put(11, 2, "x"); });
    line(6, 12, 6, 18, "W"); put(17, 17, "w"); put(17, 18, "w");
    const k = f % 16;
    dot(7, 18 - (k >> 3), "W"); dot(16, 19 - ((k + 8) % 16 >> 3) * 2, "W");
    if (run > 0.7) spark(20, 8, "y", f % 8 < 4);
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
return paper_chromatography_8bit;
},
function(){
const titanium_joint_8bit = (() => {
  // 人工股関節　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", v: "#8a93ad", u: "#5d6580", j: "#a9e2fa" };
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
    const a = sn(1) * 0.22, ox = 13, oy = 9;
    const rot = (x, y) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
    // 金属の外殻と白い受け皿
    ell(13.5, 8, 7, 6.5, "v");
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if ((x - 13.5) * -0.55 + (y - 8) * 0.83 > 1.5) put(x, y, "");
    put(9, 3, "w"); put(10, 2, "w"); put(15, 2, "u"); put(18, 4, "u"); put(20, 8, "u");
    ell(13, 8.5, 5.4, 5, "W");
    // 柄
    part(() => {
      poly([[9, 11], [12, 13.5], [10, 16.5], [7, 20], [5, 19], [6, 15]].map(q => rot(q[0], q[1])), "x");
      const h0 = rot(7, 15), h1 = rot(6, 18);
      line(h0[0], h0[1], h1[0], h1[1], "W");
      const g0 = rot(10, 14), g1 = rot(7.5, 18);
      line(g0[0], g0[1], g1[0], g1[1], "v");
    });
    const p = rot(9, 12.5), q = rot(12, 10);
    line(p[0], p[1], q[0], q[1], "v"); line(p[0] - 1, p[1] - 1, q[0] - 1, q[1] - 1, "x");
    part(() => { ell(ox, oy, 2.8, 2.8, "x"); put(14, 10, "v"); put(13, 11, "v"); put(15, 9, "v"); put(14, 11, "v"); put(15, 10, "v"); });
    const u = Math.round(sn(1) * 1.2);
    rect(ox - 2 + u, oy - 2, 2, 2, "W");
    if (f % 24 < 10) spark(4, 6, "j", f % 24 < 5);
    else spark(17, 17, "j", f % 24 < 17);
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
return titanium_joint_8bit;
},
function(){
const vocal_cords_8bit = (() => {
  // 声帯　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", R: "#8e1428", I: "#52a8ee", j: "#a9e2fa", p: "#e4648c", P: "#ff9ab0", M: "#4d2672" };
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
    const open = (sn(6) + 1) / 2;
    const gap = Math.round(open * 3);
    ell(11.5, 11.5, 7, 8.6, "p");
    put(7, 5, "P"); put(8, 4, "P"); put(6, 7, "P"); put(6, 8, "P");
    part(() => { ell(11.5, 12, 4.6, 6.6, "R"); });
    // 左右のひだ
    for (let y = 6; y <= 17; y++) {
      const d = Math.round(gap * (y - 6) / 11);
      const w = y < 8 ? 1 : y < 11 ? 2 : 3;
      for (let i = 0; i < w; i++) {
        put(11 - d - i, y, i === 0 ? "W" : "w");
        put(12 + d + i, y, i === 0 ? "W" : "x");
      }
      for (let x = 12 - d; x <= 11 + d; x++) put(x, y, "M");
    }
    for (const x of [9 - gap, 13 + gap]) part(() => { rect(x, 17, 2, 2, "P"); });
    part(() => { ell(11.5, 4.5, 2.6, 1.2, "P"); });
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 8) % 16) / 16, d = u < 0.5 ? 0 : 1, c = u < 0.5 ? "I" : "j";
      if (k === 0 || u < 0.5) {
        for (const [x, y] of [[4, 8], [3, 9], [3, 10], [3, 11], [3, 12], [3, 13], [4, 14]]) { dot(x - d, y, c); dot(23 - x + d, y, c); }
      }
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
return vocal_cords_8bit;
},
function(){
const musical_chairs_8bit = (() => {
  // 椅子取りゲーム　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", v: "#8a93ad", r: "#d92a35", R: "#8e1428", O: "#ffab3e", y: "#ffd24a", n: "#c8841a", b: "#925030", B: "#673522", G: "#1d6b3a", l: "#66c64c", d: "#27489c", I: "#52a8ee", m: "#7a3fa6", M: "#4d2672", L: "#b06cd0" };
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
    const cols = [["r", "R"], ["I", "d"], ["y", "n"], ["l", "G"], ["L", "M"], ["O", "b"]];
    const seats = [[11, 5, 0], [18, 9, 1], [18, 16, 1], [11, 19, 0], [4, 16, -1], [4, 9, -1]];
    const gone = f >= 22 && f < 42;
    const chair = k => part(() => {
      const [x, y, side] = seats[k], [c, d] = cols[k];
      if (side) {
        const bx = side > 0 ? x + 2 : x - 1;
        rect(bx, y - 4, 1, 5, c);
        rect(x - 1, y, 4, 1, c);
        rect(x - 1, y + 1, 1, 2, d); rect(x + 2, y + 1, 1, 2, d);
      } else {
        rect(x - 1, y - 3, 4, 1, c); put(x - 1, y - 2, c); put(x + 2, y - 2, c); rect(x - 1, y - 1, 4, 1, c);
        rect(x - 1, y, 4, 1, c);
        put(x - 1, y + 1, d); put(x + 2, y + 1, d);
      }
    });
    for (const k of [0, 1, 5]) if (!(gone && k === 1)) chair(k);
    part(() => { rect(8, 9, 8, 6, "b"); rect(8, 9, 8, 1, "y"); rect(8, 14, 8, 1, "B"); });
    rect(10, 11, 4, 3, "K");
    if (sn(8) > 0) { rect(11, 11, 2, 3, "v"); put(10, 12, "v"); put(13, 12, "v"); }
    else rect(11, 12, 2, 1, "v");
    for (const k of [2, 4, 3]) chair(k);
    if (f >= 22 && f < 30) {
      const u = f - 22;
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + 0.4;
        dot(18 + Math.cos(a) * (1 + u * 0.4), 8 + Math.sin(a) * (1 + u * 0.4), "v");
      }
      spark(18, 8, "y", u < 4);
    }
    if (f >= 38 && f < 42) spark(18, 8, "I", f > 39);
    for (let k = 0; k < 3; k++) {
      const a = f * Math.PI * 2 / N + k * Math.PI * 2 / 3 - 0.5;
      const x = Math.round(11.5 + Math.cos(a) * 9), y = Math.round(12 + Math.sin(a) * 9);
      const c = ["m", "r", "d"][k];
      dot(x, y, c); dot(x - 1, y, c); dot(x, y - 1, c); dot(x, y - 2, c); dot(x + 1, y - 2, c);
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
return musical_chairs_8bit;
},
function(){
const fish_roaster_8bit = (() => {
  // 無煙魚焼きロースター　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", v: "#8a93ad", u: "#5d6580", t: "#3a3f58", r: "#d92a35", R: "#8e1428", O: "#ffab3e", Y: "#fff09a", B: "#673522", c: "#bd7444", l: "#66c64c", i: "#3472d0", I: "#52a8ee" };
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
    const glow = (sn(4) + 1) / 2;
    rect(3, 4, 18, 15, "x"); put(3, 4, ""); put(20, 4, "");
    rect(4, 5, 16, 1, "w"); rect(3, 18, 18, 1, "v");
    rect(4, 19, 3, 2, "t"); rect(17, 19, 3, 2, "t");
    rect(5, 6, 8, 1, "t"); put(14, 6, glow > 0.5 ? "r" : "R"); put(15, 6, "l"); rect(17, 5, 2, 2, "v");
    // のぞき窓と熱線
    part(() => { rect(4, 8, 16, 9, "t"); });
    rect(5, 9, 14, 7, "B");
    for (let x = 5; x <= 18; x++) put(x, 9 + (x % 4 < 2 ? 0 : 1), glow > 0.55 ? "O" : glow > 0.25 ? "r" : "R");
    for (let x = 6; x <= 18; x += 3) put(x, 15, "v");
    rect(5, 16, 14, 1, "v");
    // 魚（頭は左）
    poly([[14, 13], [18, 10], [18, 16]], "I");
    part(() => { ell(10.5, 12.5, 4.6, 2.2, "w"); rect(8, 10, 6, 1, "i"); rect(9, 11, 6, 1, "I"); });
    put(8, 12, "K"); put(6, 13, "x");
    for (const x of [11, 13]) { put(x + 1, 12, "c"); put(x, 13, "c"); }
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 5) % 12) / 12;
      if (u < 0.7) dot(8 + k * 4, 14 - u * 5, u < 0.3 ? "Y" : "W");
    }
    rect(8, 17, 8, 1, "W"); rect(8, 18, 8, 1, "u");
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
return fish_roaster_8bit;
},
function(){
const garden_swing_bench_8bit = (() => {
  // 屋根付きブランコベンチ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#fffdf8", w: "#e6ecf5", x: "#bcc5d8", u: "#5d6580", r: "#d92a35", y: "#ffd24a", n: "#c8841a", b: "#925030", B: "#673522", z: "#fff2dc", I: "#52a8ee", P: "#ff9ab0" };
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
    const dx = Math.round(sn(2) * 1.4);
    line(5, 7, 3, 20, "b"); line(6, 7, 5, 20, "B");
    line(18, 7, 20, 20, "b"); line(17, 7, 18, 20, "B");
    for (const x of [6, 17]) {
      for (let k = 0; k <= 6; k++) put(x + dx * k / 6, 7 + k, k % 2 ? "u" : "x");
    }
    // 二人掛けの椅子
    part(() => {
      rect(6 + dx, 11, 12, 1, "W");
      for (let x = 7; x <= 16; x += 3) rect(x + dx, 12, 1, 3, "w");
      rect(8 + dx, 12, 1, 3, "x"); rect(11 + dx, 12, 2, 3, "x"); rect(15 + dx, 12, 1, 3, "x");
    });
    part(() => { rect(7 + dx, 14, 4, 2, "I"); rect(13 + dx, 14, 4, 2, "P"); });
    part(() => { rect(5 + dx, 16, 14, 2, "W"); rect(5 + dx, 17, 14, 1, "x"); rect(5 + dx, 13, 1, 3, "W"); rect(18 + dx, 13, 1, 3, "W"); });
    // 縞の日除け屋根と房
    part(() => {
      for (let y = 2; y <= 6; y++) {
        const e = Math.min(2, y - 2);
        for (let x = 5 - e; x <= 18 + e; x++) put(x, y, Math.floor((x + 1) / 3) % 2 ? "r" : "z");
      }
      for (let x = 3; x <= 20; x++) if (x % 3 !== 1) put(x, 7, Math.floor((x + 1) / 3) % 2 ? "r" : "z");
    });
    for (let k = 0; k < 5; k++) {
      const s = Math.round(sn(2, k * 0.6 - 1) * 0.8);
      dot(4 + k * 4, 8, "n"); dot(4 + k * 4 + s, 9, "y");
    }
    if (f % 24 < 8) spark(20, 10, "y");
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
return garden_swing_bench_8bit;
}
]);
