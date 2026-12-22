window.pixelBatch("3251-8bit",[
function(){
const butler_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#2a2634","b":"#463f54","c":"#15131f","h":"#c6cad8","i":"#9a9db0","j":"#eef1fa","k":"#ffffff","p":"#b01f36","q":"#e24a5a"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  const ph = f * Math.PI * 2 / N;
  const bow = Math.max(0, Math.sin(ph - 0.3));
  const hd = Math.round(1.6 * bow), hx = Math.round(bow), ty = Math.round(bow);
  const shine = Math.max(0, Math.sin(ph * 2 - 1.2));
  body({ top: "b", pants: "a", pants2: "b", shoe: "c" });
  rect(4, 14, 2, 3, "b"); put(4, 16, "a"); put(5, 16, "a");
  rect(8, 11, 2, 4, "j");
  put(9, 10, "p"); put(8, 10, "q");
  head({ hair: "h", hair2: "j", X: hx, Y: hd, blink: f === 30 || f === 31 });
  put(10 + hx, 8 + hd, "i");
  rect(8, 12, 3, 2, "b"); rect(11, 12, 1, 2, "k");
  rect(10, 11 + ty, 9, 1, "q"); put(10, 11 + ty, "k"); put(18, 11 + ty, "i");
  rect(12, 12 + ty, 5, 1, "i");
  rect(12, 9 + ty, 6, 2, "j"); rect(13, 8 + ty, 4, 1, "j"); rect(14, 7 + ty, 2, 1, "q");
  put(12, 9 + ty, "k"); put(12, 10 + ty, "k"); put(13, 8 + ty, "k");
  put(17, 9 + ty, "i"); put(17, 10 + ty, "i"); put(16, 8 + ty, "i");
  if (shine > 0.35) star(18, 6, shine > 0.8 ? 2 : 1, "k");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return butler_8bit;
},
function(){
const housemaid_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#2e2b40","b":"#464260","c":"#1c1a28","f":"#cfd5ea","g":"#eef1fb","h":"#ffffff","j":"#6b3d2e","k":"#8f5a3d","m":"#c8456f","n":"#ee6f98","o":"#ff9fbd","p":"#ffd2e1","q":"#8a5a2c"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  const ph = f * Math.PI * 2 / N;
  const wv = Math.sin(ph * 2);
  body({ top: "a", pants: "c", shoe: "c" });
  rect(4, 14, 7, 5, "a"); rect(3, 17, 9, 2, "a"); rect(4, 14, 1, 5, "b"); rect(3, 17, 1, 2, "b");
  rect(7, 11, 3, 2, "g"); rect(7, 13, 4, 5, "g"); rect(10, 14, 1, 4, "f"); put(7, 11, "h"); put(8, 11, "h");
  head({ hair: "j", hair2: "k", blink: f === 30 || f === 31 });
  rect(4, 2, 3, 2, "j"); put(5, 2, "k");
  rect(7, 3, 4, 1, "h"); put(10, 4, "h"); put(6, 4, "h");
  rect(3, 5, 2, 2, "n"); put(3, 5, "o");
  const tx = 14 + Math.round(1.5 * wv);
  rect(8, 11, 3, 2, "a"); put(11, 11, "s");
  line(11, 10, tx, 6, "q");
  rect(tx - 1, 3, 4, 3, "o"); put(tx - 1, 3, "p"); put(tx + 2, 3, "p"); put(tx + 1, 4, "p");
  put(tx - 1, 5, "n"); put(tx + 2, 5, "n"); put(tx, 5, "m");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return housemaid_8bit;
},
function(){
const lifeguard_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"s":"#e0975f","t":"#c47a4c","f":"#c02636","g":"#e84850","h":"#ff7a78","j":"#eaac1c","k":"#ffd23c","n":"#c8d0e0","z":"#c9892c","A":"#e8ac3c"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  const ph = f * Math.PI * 2 / N;
  const w = Math.round(0.5 + 0.5 * Math.sin(ph * 2));
  const a = Math.round(0.5 + 0.5 * Math.sin(ph));
  body({ top: "f", pants: "s", shoe: "t" });
  rect(5, 15, 5, 1, "k"); rect(5, 16, 5, 1, "j"); rect(8, 16, 2, 1, "j");
  rect(3, 11, 2, 6, "g"); rect(3, 13, 2, 1, "W"); rect(3, 16, 2, 1, "f"); put(3, 11, "h");
  line(6, 10, 9, 13, "h");
  put(9, 11, "n");
  head({ hair: "z", hair2: "A", blink: f === 30 || f === 31 });
  put(4, 5, "z"); put(4 - w, 6, "z"); put(3 - w, 7, "z");
  thick(9, 11, 13, 10, "s");
  line(13, 9, 13, 5 + a, "s"); line(14, 9, 14, 5 + a, "s");
  rect(12, 4 + a, 3, 1, "s");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return lifeguard_8bit;
},
function(){
const parkranger_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#4a2e18","b":"#6e4626","c":"#936038","d":"#b58250","E":"#8a7a45","f":"#ad9b58","g":"#cdbb74","h":"#e8d894","m":"#1c1c24","n":"#3a3a48","o":"#5c5c70","p":"#9a9ab4","q":"#ffd23c","u":"#5a3a22"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  let p = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 32 ? 1 : f < 42 ? (42 - f) / 10 : 0;
  const bx = 7 + Math.round(3 * p), by = 12 - Math.round(5 * p);
  body({ top: "f", pants: "E", shoe: "u" });
  rect(5, 10, 1, 6, "g"); put(7, 12, "q"); rect(8, 14, 2, 1, "E");
  head({ hair: "a", hair2: "b", blink: f === 30 || f === 31 });
  rect(4, 4, 9, 1, "c"); rect(5, 4, 4, 1, "d"); rect(6, 2, 5, 2, "b"); rect(6, 3, 5, 1, "a"); put(7, 2, "c");
  line(8, 10, bx + 1, by, "n");
  thick(9, 11, bx + 1, by + 2, "f");
  rect(bx, by, 4, 2, "m"); rect(bx + 1, by, 2, 1, "n"); put(bx + 3, by, "o"); put(bx + 3, by + 1, "p");
  put(bx + 1, by + 2, "s"); put(bx + 2, by + 2, "s");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return parkranger_8bit;
},
function(){
const zookeeper_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#1f5a30","b":"#2f8044","c":"#48a85a","d":"#78d080","f":"#d8c298","g":"#f0e0b8","h":"#b8a07a","i":"#141c40","j":"#243068","k":"#3a4c96","m":"#2a4a8a","n":"#3a68b4","o":"#5a8ee0","p":"#9cc4ff","q":"#d86a1c","u":"#2a2028","v":"#c8d4e4"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  const ph = f * Math.PI * 2 / N;
  const m = f % 24;
  const lift = m < 8 ? 0 : m < 10 ? 1 : m < 12 ? 2 : m < 14 ? 1 : 0;
  const wg = Math.round(Math.sin(ph * 4));
  body({ top: "f", pants: "h", shoe: "j" });
  rect(5, 17, 2, 2, "j"); rect(8, 17, 2, 2, "j"); put(5, 17, "k"); put(8, 17, "k");
  rect(5, 10, 1, 6, "g");
  head({ hair: "u", hair2: "u", blink: f === 30 || f === 31 });
  rect(5, 2, 6, 3, "c"); rect(6, 2, 2, 1, "d"); rect(10, 4, 4, 1, "b"); rect(5, 4, 5, 1, "b");
  const by = 14 - lift;
  rect(8, 11, 2, 3, "g"); rect(10, 12, 2, 2, "s");
  rect(13 + wg, by - 3, 3, 3, "v"); put(14 + wg, by - 3, "e"); put(13 + wg, by - 1, "q"); put(15 + wg, by - 2, "q"); put(16 + wg, by - 1, "q");
  rect(12, by, 5, 1, "p"); rect(12, by + 1, 5, 2, "o"); put(16, by + 1, "n"); put(16, by + 2, "n"); rect(13, by + 3, 3, 1, "m");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return zookeeper_8bit;
},
function(){
const watchmaker_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#4a2a14","b":"#6e4020","c":"#945a2c","d":"#b87a42","B":"#b0b4c8","h":"#d0d4e4","H":"#eceffa","q":"#3a3a58","y":"#2a1c14","n":"#b88a1c","o":"#f0c43c","p":"#fff09a","v":"#c8f4ff","j":"#9494a6","k":"#bcbccc"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  const ph = f * Math.PI * 2 / N;
  const tw = Math.round(Math.sin(ph * 4));
  body({ top: "B", pants: "q", shoe: "y" });
  rect(6, 11, 4, 6, "c"); rect(6, 11, 1, 6, "d"); put(8, 14, "b"); rect(6, 16, 4, 1, "b");
  head({ hair: "h", hair2: "H", blink: f === 30 || f === 31 });
  rect(10, 6, 3, 3, "n"); put(11, 7, "v"); put(10, 6, "o");
  rect(8, 11, 3, 2, "B"); rect(11, 12, 2, 2, "s");
  rect(12, 13, 4, 4, "o"); rect(13, 14, 2, 2, "W"); put(12, 13, "p"); put(13, 12, "n"); put(14, 12, "n"); put(15, 16, "n");
  line(11, 10, 14, 12 + (tw > 0 ? 1 : 0), "k"); put(14, 12 + (tw > 0 ? 1 : 0), "j");
  if (f % 48 >= 20 && f % 48 < 28) star(17, 12, 1, "p");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return watchmaker_8bit;
},
function(){
const tailor_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#3a2c5c","b":"#54427e","c":"#7260a2","d":"#9484c4","f":"#d8d4e6","g":"#eeecf8","j":"#42424e","i":"#2a2a34","m":"#d8a812","n":"#ffd42c","o":"#ffe872","q":"#9a1c2c","u":"#d02c3c","v":"#ff6070","w":"#8a90a8","x":"#c0c8dc","y":"#f4f8ff","z":"#6a3a24","A":"#8c5232"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  const sw = Math.round(Math.sin(f * Math.PI * 2 / N * 2));
  const o = [0, 1, 2, 1][Math.floor(f / 3) % 4];
  body({ top: "g", pants: "j", shoe: "i" });
  rect(6, 11, 4, 5, "c"); rect(6, 15, 4, 1, "b"); rect(6, 11, 1, 5, "d"); put(9, 12, "o"); put(9, 14, "o");
  rect(8, 10, 1, 5, "n"); rect(9, 10, 1, 3, "o"); put(8 + sw, 15, "n"); put(9 + sw, 13, "o");
  head({ hair: "z", hair2: "A", blink: f === 30 || f === 31 });
  rect(4, 12, 2, 2, "u"); put(4, 12, "v"); put(5, 11, "W"); put(4, 11, "W");
  rect(8, 11, 3, 2, "g"); put(11, 12, "s");
  put(11, 11, "n"); put(11, 13, "n");
  line(12, 12, 17, 12 - o, "x"); line(12, 12, 17, 12 + o, "w");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return tailor_8bit;
},
function(){
const jeweler_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#101a3c","b":"#1c2c66","c":"#2c428c","d":"#4a64b4","f":"#d8d4e6","g":"#eeecf8","h":"#2a2a3c","i":"#44445c","j":"#8a8aa6","x":"#5c3c28","w":"#3a2418","D":"#8a5a1c","m":"#6a1220","n":"#a81c30","o":"#d83a4c","p":"#ff7482","q":"#1c5ad8","y":"#3c8cff","z":"#82c4ff","A":"#d8f0ff","B":"#e8f0ff"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  const ph = f * Math.PI * 2 / N;
  const near = 0.5 - 0.5 * Math.cos(ph);
  body({ top: "f", pants: "h", shoe: "i" });
  rect(6, 11, 4, 6, "b"); put(7, 11, "c"); rect(6, 11, 1, 6, "c"); put(8, 14, "a");
  head({ hair: "x", hair2: "D", blink: f === 30 || f === 31 });
  rect(8, 6, 3, 3, "j"); put(9, 7, "e"); if (f !== 30 && f !== 31) put(9, 6, "e"); put(7, 7, "j");
  rect(8, 11, 3, 2, "f"); put(11, 13, "s"); put(12, 13, "s");
  rect(11, 14, 5, 1, "n"); rect(12, 15, 3, 1, "m"); put(11, 14, "p");
  rect(12, 12, 3, 2, "y"); put(12, 12, "A"); put(14, 13, "q"); put(13, 11, "z");
  const lx = 14, ly = 6 + Math.round(3 * near);
  line(11, 10, lx, ly + 3, "D"); put(10, 10, "s"); put(11, 10, "s");
  rect(lx, ly, 4, 4, "j"); rect(lx + 1, ly + 1, 2, 2, "B");
  if (near > 0.7) { put(lx + 1, ly + 1, "z"); put(lx + 2, ly + 2, "y"); star(12, 11, 1, "A"); }

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return jeweler_8bit;
},
function(){
const sculptor_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#3c3e4c","b":"#5c5e72","c":"#8486a0","d":"#acaec8","f":"#44444e","F":"#2a2a34","w":"#1c1620","v":"#fffaf0","z":"#b0a898","o":"#c88a48","n":"#9a5e2c","m":"#6a3c1c","p":"#e8b878","q":"#7a8098","Q":"#aab0c8","S":"#e4eaf8"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  const ds = [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const d = ds[f % 24];
  body({ top: "d", pants: "f", shoe: "F" });
  rect(6, 11, 4, 6, "c"); rect(6, 11, 1, 6, "d"); rect(6, 16, 4, 1, "b");
  put(7, 13, "W"); put(9, 15, "W"); put(6, 12, "W");
  head({ hair: "w", hairTop: "v", hair2: "W", blink: f === 30 || f === 31 });
  put(4, 4, "v"); put(3, 5, "z"); put(4, 5, "z");
  const ym = 4 + 2 * d, hy = ym + 4;
  thick(9, 11, 12, hy, "d");
  put(12, hy, "s"); put(12, hy + 1, "s");
  line(12, hy, 14, ym + 2, "m");
  rect(14, ym, 4, 3, "o"); rect(14, ym + 2, 4, 1, "n"); put(14, ym, "p");
  rect(8, 14, 5, 2, "d"); put(13, 15, "s"); put(13, 14, "s");
  put(15, 13, "S"); line(15, 14, 15, 17, "Q"); put(15, 18, "q");
  if (d === 3) star(18, 11, 1, "W");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sculptor_8bit;
},
function(){
const geologist_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#7a6030","b":"#a48444","c":"#cca862","d":"#ecd08a","f":"#687c3c","g":"#8aa052","h":"#aac070","E":"#4a5a2c","i":"#5a3c24","T":"#3a2418","y":"#8a5a2c","m":"#4a2a7a","n":"#7a4cb8","o":"#a878e8","p":"#e0c4ff","Q":"#a4abc4","S":"#e6ecfa","u":"#5a3a28","q":"#6a7088"});
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let er = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * er;
      if (e2 >= dy) { er += dy; x0 += sx; }
      if (e2 <= dx) { er += dx; y0 += sy; }
    }
  }
  function thick(x0, y0, x1, y1, c) {
    line(x0, y0, x1, y1, c);
    if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) line(x0, y0 + 1, x1, y1 + 1, c);
    else line(x0 + 1, y0, x1 + 1, y1, c);
  }
  function star(x, y, r, c) {
    post.push([x, y, c]);
    for (let k = 1; k <= r; k++) post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
  }
  // 脚と胴体（右向きの標準体型）
  function body(o) {
    const dy = o.dy || 0, st = o.st || 0;
    rect(5, 16, 2, 3, o.pants); rect(8 + st, 16, 2, 3, o.pants2 || o.pants);
    rect(5, 19, 3, 1, o.shoe); rect(8 + st, 19, 4, 1, o.shoe);
    rect(5, 10 + dy, 5, 6, o.top);
  }
  // 頭（右向き）
  function head(o) {
    const X = o.X || 0, Y = o.Y || 0, sk = o.skin || "s";
    if (o.hair) rect(5 + X, 5 + Y, 2, 3, o.hair);
    rect(7 + X, 5 + Y, 4, 5, sk);
    put(11 + X, 7 + Y, sk);
    put(8 + X, 9 + Y, "t");
    const ht = o.hairTop || o.hair;
    if (ht) {
      rect(5 + X, 3 + Y, 6, 2, ht);
      if (o.hair2) rect(6 + X, 3 + Y, 3, 1, o.hair2);
    }
    put(9 + X, 7 + Y, "e");
    if (!o.blink) put(9 + X, 6 + Y, "e");
    put(10 + X, 8 + Y, "r");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
    }
  }

  function scene(f) {

  const ph = f * Math.PI * 2 / N;
  const tl = Math.round(Math.sin(ph));
  const shine = Math.max(0, Math.sin(ph * 2 - 1));
  const hb = Math.round(0.5 + 0.5 * Math.sin(ph));
  line(6, 13, 4, 8 + hb, "u"); line(7, 13, 5, 8 + hb, "u");
  rect(2, 6 + hb, 4, 3, "Q"); rect(2, 6 + hb, 4, 1, "S"); put(5, 8 + hb, "q");
  body({ top: "g", pants: "i", shoe: "T" });
  rect(5, 10, 5, 5, "f"); rect(5, 10, 1, 5, "g"); put(8, 13, "E"); put(9, 11, "h");
  head({ hair: "y", hair2: "y", blink: f === 30 || f === 31 });
  rect(6, 2, 4, 2, "c"); rect(5, 3, 6, 1, "c"); rect(4, 4, 9, 1, "b"); put(6, 2, "d"); put(7, 2, "d"); rect(5, 3, 6, 1, "a"); put(6, 3, "c"); put(8, 3, "c");
  rect(8, 11, 3, 2, "g"); put(11, 12, "s");
  rect(12, 11, 3, 2, "n"); put(12, 11, "o"); put(14, 12, "m");
  rect(12 + tl, 9, 3, 2, "o"); put(13 + tl, 8, "p"); put(12 + tl, 9, "p");
  put(15, 12, "n"); put(15, 11, "o");
  if (shine > 0.5) star(17, 8, shine > 0.85 ? 2 : 1, "p");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return geologist_8bit;
}
]);
