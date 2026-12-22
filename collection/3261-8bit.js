window.pixelBatch("3261-8bit",[
function(){
const weathercaster_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#2c5a8a","b":"#3c82b8","c":"#62aee0","d":"#a0d8f8","g":"#ffffff","h":"#a8202c","i":"#e04050","j":"#ff7882","k":"#2a3a5a","u":"#5e3c28","q":"#7a5a3a","n":"#e8a010","o":"#ffd23c","p":"#fff08a","v":"#dde8f4","w":"#9ab0c8"});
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
  const tap = Math.round(Math.sin(ph * 2));
  body({ top: "c", pants: "b", shoe: "k" });
  rect(5, 10, 1, 6, "d"); rect(8, 10, 2, 3, "g"); put(9, 11, "h"); put(9, 12, "i");
  head({ hair: "u", hair2: "q", blink: f === 30 || f === 31 });
  put(10, 9, "i");
  rect(9, 10, 4, 2, "c"); put(13, 10, "s"); put(13, 11, "s");
  put(14, 9, "q"); put(14, 8, "q");
  rect(12, 3, 5, 5, "w"); rect(13, 4, 3, 3, "v"); rect(14, 5, 1, 1, "o"); put(13, 4, "n"); put(15, 6, "n"); put(15, 4, "p"); put(13, 6, "p");
  rect(8, 13, 3, 2, "c"); put(11, 14, "s");
  line(11, 14, 18, 12 + tap, "i"); put(18, 12 + tap, "j");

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
return weathercaster_8bit;
},
function(){
const referee_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#16141c","b":"#2c2a36","o":"#f4f8ff","m":"#8a90a8","n":"#c0c8dc","i":"#ffd21c","j":"#fff070","h":"#c89a0c","T":"#34283a","u":"#503e56"});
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
  const up = m >= 4 && m <= 9 ? 1 : 0;
  const wsw = Math.sin(ph * 4) > 0 ? 1 : 0;
  body({ top: "o", pants: "a", shoe: "a" });
  rect(6, 10, 1, 6, "a"); rect(8, 10, 1, 6, "a");
  put(8 + wsw, 12, "n"); put(8 + wsw, 13, "m");
  head({ hair: "T", hair2: "u", blink: f === 30 || f === 31 });
  put(10, 9, "n");
  thick(9, 10, 13, 9, "s");
  rect(13, 7 - up, 2, 2, "s");
  rect(13, 3 - up, 3, 4, "i"); rect(13, 3 - up, 1, 4, "j"); rect(15, 3 - up, 1, 4, "h");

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
return referee_8bit;
},
function(){
const figureskater_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#2c7ab8","b":"#4aa4e0","c":"#82ccf4","d":"#c8f0ff","g":"#ffffff","h":"#6a7088","i":"#a4abc4","T":"#5a2c1c","u":"#84462c","v":"#ffd8a0","m":"#ffe878"});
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
  const a = Math.round(Math.sin(ph * 2));
  const lg = Math.round(0.5 + 0.5 * Math.sin(ph));
  line(10, 13, 6, 11 - lg, "v"); line(10, 14, 6, 12 - lg, "v");
  rect(3, 10 - lg, 3, 2, "g"); rect(3, 9 - lg, 3, 1, "i"); put(3, 10 - lg, "d");
  line(11, 9, 7, 6 + a, "s"); line(11, 10, 7, 7 + a, "s");
  rect(11, 14, 2, 3, "v"); rect(10, 17, 4, 2, "g"); rect(9, 19, 7, 1, "i"); put(15, 18, "i");
  rect(11, 9, 3, 3, "b"); put(11, 9, "c"); put(13, 11, "a");
  rect(9, 12, 6, 2, "c"); rect(9, 13, 6, 1, "b");
  if (f % 8 < 4) { put(10, 12, "d"); put(13, 13, "m"); } else { put(12, 12, "m"); put(14, 12, "d"); }
  rect(13, 5, 3, 3, "s"); put(16, 6, "s"); put(13, 8, "s");
  rect(12, 4, 4, 1, "T"); rect(12, 5, 1, 3, "T"); rect(11, 3, 2, 2, "T"); put(12, 3, "u");
  put(14, 6, f === 30 || f === 31 ? "t" : "e"); put(15, 7, "r");
  thick(13, 9, 18, 6 + a, "s");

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
return figureskater_8bit;
},
function(){
const skier_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#8a1020","b":"#c41e30","c":"#ee4450","d":"#ff8080","g":"#465080","f":"#2c3252","i":"#3c82f0","j":"#8cc8ff","k":"#d8f0ff","m":"#d8d8e8","o":"#ffffff","t":"#6a6a80","u":"#a0a0b8","y":"#ff9a28"});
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
  const bob = Math.round(0.5 + 0.5 * Math.sin(ph * 2));
  const sw = Math.round(Math.sin(ph * 2));
  line(15, 12 + bob, 5, 18 + sw, "u"); line(14, 11 + bob, 4, 17 + sw, "t");
  rect(3, 19, 17, 1, "o"); put(19, 18, "o"); rect(8, 19, 2, 1, "y");
  rect(8, 17, 4, 2, "f");
  thick(10, 17, 12, 14, "g"); thick(12, 14, 8, 12 + bob, "g");
  const rows = [[8, 9, 4], [9, 8, 5], [10, 7, 5], [11, 6, 5], [12, 6, 4]];
  for (const r of rows) { rect(r[1], r[0] + bob, r[2], 1, "b"); put(r[1], r[0] + bob, "c"); put(r[1] + r[2] - 1, r[0] + bob, "a"); }
  thick(11, 9 + bob, 14, 12 + bob, "b");
  rect(14, 12 + bob, 2, 2, "m");
  rect(12, 3 + bob, 3, 1, "c"); rect(11, 4 + bob, 5, 2, "c"); put(12, 4 + bob, "d");
  rect(12, 6 + bob, 5, 2, "i"); put(12, 6 + bob, "k"); put(13, 6 + bob, "j");
  rect(13, 8 + bob, 3, 1, "s"); put(10, 6 + bob, "c");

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
return skier_8bit;
},
function(){
const acrobat_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#34146a","b":"#5a28a0","c":"#7e46c8","d":"#aa78f0","f":"#d89c28","g":"#ffc83c","h":"#fff088","j":"#b0482c","k":"#d8704a","m":"#ff5a8a"});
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
  const up = Math.sin(ph) > 0.35 ? 1 : 0;
  const o = -up;
  const blink = f === 30 || f === 31;
  rect(8, 13 + o, 2, 4, "c"); rect(12, 13 + o, 2, 4, "c"); put(8, 13 + o, "d"); put(12, 13 + o, "d");
  rect(8, 17 + o, 2, 3, "g"); rect(12, 17 + o, 2, 3, "g"); put(7, 17 + o, "f"); put(14, 17 + o, "f");
  rect(8, 9 + o, 6, 4, "b"); rect(8, 9 + o, 1, 4, "c"); rect(8, 12 + o, 6, 1, "g"); put(10, 10 + o, "g"); put(12, 11 + o, "g"); put(11, 10 + o, "h");
  thick(8, 10 + o, 3, 6 + o - up, "b"); thick(13, 10 + o, 18, 6 + o - up, "b");
  rect(2, 4 + o - up, 2, 2, "s"); rect(18, 4 + o - up, 2, 2, "s");
  rect(8, 3 + o, 6, 2, "j"); put(9, 3 + o, "k"); put(7, 4 + o, "j"); put(14, 4 + o, "j"); put(7, 5 + o, "j"); put(14, 5 + o, "j");
  rect(8, 5 + o, 6, 4, "s");
  put(9, 7 + o, "e"); put(12, 7 + o, "e"); if (!blink) { put(9, 6 + o, "e"); put(12, 6 + o, "e"); }
  put(10, 8 + o, "m"); put(11, 8 + o, "m"); put(8, 8 + o, "r"); put(13, 8 + o, "r");
  const pos = [[5, 9], [16, 9], [11, 15]];
  const p = pos[Math.floor(f / 4) % 3];
  star(p[0], p[1], 1, "h");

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
return acrobat_8bit;
},
function(){
const miner_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#c88a0c","b":"#f0b81c","c":"#ffd84a","d":"#fff290","f":"#243068","g":"#3a4c96","h":"#5870c4","i":"#8a1c28","j":"#c4303c","m":"#4a5068","n":"#7a8098","o":"#a8b0c8","q":"#5a3818","t":"#2a1c14","w":"#fffbd0","x":"#ffe04a","y":"#ffa800"});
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
  const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
  const sx = Math.round(Math.sin(ph));
  line(11, 13, 5, 6, "q"); line(12, 13, 6, 6, "q");
  put(2 + sx, 5, "m"); put(3 + sx, 4, "n"); put(4 + sx, 4, "o"); put(5 + sx, 4, "o"); put(6 + sx, 5, "n"); put(7 + sx, 6, "m");
  body({ top: "j", pants: "f", shoe: "t" });
  rect(5, 12, 5, 4, "f"); rect(6, 11, 3, 1, "f"); put(6, 12, "x"); put(8, 12, "x"); rect(5, 12, 1, 4, "g"); put(8, 15, "h");
  head({ hair: "a", hair2: "a", blink: f === 30 || f === 31 });
  put(8, 8, "t"); put(9, 9, "t");
  rect(6, 2, 5, 2, "b"); rect(5, 4, 8, 1, "c"); rect(5, 3, 1, 1, "b"); rect(6, 2, 2, 1, "c"); put(10, 3, "a");
  const lc = pulse > 0.6 ? "w" : pulse > 0.3 ? "x" : "y";
  rect(11, 2, 2, 2, lc);
  if (pulse > 0.75) star(14, 4, 2, "d");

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
return miner_8bit;
},
function(){
const guitarist_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#101018","b":"#22222e","c":"#3c3c4e","d":"#5c5c72","j":"#2c3c78","E":"#7a0c1c","f":"#b81c30","g":"#ec3c4c","h":"#ff8a8a","m":"#8a90a8","n":"#c0c8dc","o":"#f4f8ff","p":"#2a2a34","u":"#5a3820","v":"#c8a060"});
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
  const beat = f % 12 < 6 ? 0 : 1;
  const strum = Math.round(0.5 + 0.5 * Math.sin(ph * 8));
  body({ top: "c", pants: "j", shoe: "a", st: 1, dy: beat });
  rect(5, 14 + beat, 5, 2, "b"); rect(5, 10 + beat, 1, 4, "d"); put(8, 10 + beat, "o"); put(9, 11 + beat, "d");
  head({ hair: "a", hair2: "b", Y: beat, blink: f === 30 || f === 31 });
  put(5, 2 + beat, "a"); put(7, 2 + beat, "a"); put(9, 2 + beat, "a"); put(4, 5 + beat, "a"); put(4, 6 + beat, "a");
  ell(9.5, 14.5 + beat, 3, 2.7, "f"); put(8, 13 + beat, "g"); put(8, 14 + beat, "h"); rect(9, 15 + beat, 4, 1, "E"); rect(10, 14 + beat, 2, 2, "p");
  thick(12, 13 + beat, 19, 8 + beat, "u"); put(19, 7 + beat, "a"); put(19, 6 + beat, "a");
  thick(9, 12 + beat, 14, 11 + beat, "c"); put(15, 10 + beat, "s"); put(15, 11 + beat, "s");
  line(8, 11 + beat, 10, 13 + 2 * strum + beat, "c"); put(10, 13 + 2 * strum + beat, "s"); put(11, 13 + 2 * strum + beat, "s");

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
return guitarist_8bit;
},
function(){
const weddingbride_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#a8b0d4","b":"#d0d8f0","c":"#eef2fc","d":"#ffffff","f":"#e8eefc","g":"#c8d4f0","m":"#d83c78","n":"#f46c9c","o":"#ff9cc0","p":"#ffd0e0","q":"#2c6a38","T":"#4a2a20","U":"#6e4030","y":"#ffd860","z":"#fff6c0"});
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
  const blink = f === 30 || f === 31;
  for (let y = 5; y <= 17; y++) {
    const sh = Math.round(Math.sin(ph - y * 0.3) * (y - 5) / 7);
    rect(5 + sh, y, 12, 1, y % 3 === 0 ? "g" : "f");
  }
  const rows = [[12, 8, 13], [13, 7, 14], [14, 7, 14], [15, 6, 15], [16, 6, 15], [17, 5, 16], [18, 4, 17], [19, 4, 17]];
  for (const r of rows) {
    rect(r[1], r[0], r[2] - r[1] + 1, 1, "d");
    put(r[2], r[0], "a"); put(r[2] - 1, r[0], "b"); put(r[1], r[0], "c");
  }
  for (let x = 4; x <= 17; x += 2) put(x, 19, "b");
  rect(8, 9, 6, 3, "d"); rect(9, 12, 4, 1, "c"); put(13, 10, "b"); put(13, 11, "b");
  rect(8, 3, 6, 2, "T"); put(9, 3, "U"); rect(7, 5, 1, 3, "T"); rect(14, 5, 1, 3, "T");
  rect(8, 5, 6, 4, "s"); put(9, 7, "e"); put(12, 7, "e"); if (!blink) { put(9, 6, "e"); put(12, 6, "e"); }
  put(10, 8, "m"); put(11, 8, "m"); put(8, 8, "r"); put(13, 8, "r");
  rect(9, 2, 4, 1, "y"); put(10, 2, "z");
  rect(9, 10, 4, 2, "n"); put(9, 10, "o"); put(12, 11, "m"); put(10, 11, "p"); put(11, 10, "m");
  rect(10, 12, 2, 1, "q"); put(8, 11, "s"); put(13, 11, "s");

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
return weddingbride_8bit;
},
function(){
const viking_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#4a5268","b":"#7a8298","c":"#aab2c8","d":"#dce4f4","f":"#d8ccaa","g":"#f4ecd0","i":"#7a1c10","j":"#b03418","k":"#e0602a","l":"#ff9248","m":"#5a4030","n":"#7e5c44","o":"#a88060","q":"#2a3a5a","R":"#44587e","t":"#3a2a20","u":"#5a4030","w":"#8a5a2c","x":"#b88448","y":"#e0b068","z":"#c42030"});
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
  const lift = Math.round(0.5 + 0.5 * Math.sin(ph));
  const sway = Math.round(Math.sin(ph * 2));
  rect(3, 11, 2, 5, "m"); put(3 + sway, 16, "m"); put(4, 11, "n");
  body({ top: "q", pants: "R", shoe: "t" });
  rect(5, 14, 5, 1, "t"); put(7, 14, "y");
  rect(4, 10, 6, 3, "n"); put(4, 13, "o"); put(6, 13, "o"); put(8, 13, "o"); rect(4, 10, 6, 1, "o");
  head({ hair: "b", hairTop: "c", hair2: "d", blink: f === 30 || f === 31 });
  rect(5, 5, 7, 1, "b"); put(11, 6, "b");
  put(4, 4, "g"); put(4, 3, "f"); put(3, 2, "f"); put(11, 4, "g"); put(11, 3, "f"); put(12, 2, "f");
  rect(8, 8, 4, 3, "k"); put(8, 8, "l"); put(10, 9, "j");
  put(10 + sway, 11, "j"); put(10 + sway, 12, "k"); put(10 + sway, 13, "j"); put(10 + sway, 14, "y");
  line(12, 9 - lift, 15, 4 - lift + 1, "u"); thick(9, 11, 12, 9 - lift, "q"); put(12, 9 - lift, "s");
  rect(14, 3 - lift, 3, 3, "b"); put(16, 4 - lift, "d"); put(14, 3 - lift, "c"); put(17, 4 - lift, "d");
  ell(10, 15, 3, 3, "z"); ell(10, 15, 2, 2, "x"); put(9, 14, "y"); put(10, 15, "c"); put(11, 16, "w");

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
return viking_8bit;
},
function(){
const gladiator_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"s":"#c98a5a","t":"#a8683e","a":"#5a3418","b":"#8a5428","c":"#b87c40","f":"#a8741c","g":"#e0a830","h":"#ffd868","i":"#8a1018","j":"#c42030","k":"#ee4a50","m":"#8a90a8","n":"#c4ccdf","o":"#f8fcff","p":"#2a1c14","q":"#4a3020"});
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
  const dy = Math.round(0.5 + 0.5 * Math.sin(ph * 2));
  const sw = Math.round(Math.sin(ph * 2));
  body({ top: "s", pants: "s", shoe: "p", st: 2, dy });
  rect(5, 15 + dy, 5, 2, "b"); rect(5, 15 + dy, 5, 1, "c"); put(6, 16 + dy, "a"); put(8, 16 + dy, "a");
  line(5, 10 + dy, 9, 14 + dy, "b");
  rect(5, 17, 2, 2, "t"); rect(10, 17, 2, 2, "t");
  rect(5, 10 + dy, 3, 2, "g"); put(5, 10 + dy, "h");
  head({ hair: "f", hairTop: "f", hair2: "h", Y: dy, blink: false });
  rect(8, 8 + dy, 3, 2, "f"); put(11, 6 + dy, "f"); put(11, 8 + dy, "f");
  rect(6, 2 + dy, 5, 1, "k"); rect(5, 3 + dy, 6, 1, "j"); put(4, 3 + dy, "i"); put(4, 4 + dy, "i"); put(3, 5 + dy + sw, "i");
  thick(9, 11 + dy, 11, 10 + dy, "s");
  thick(12, 10 + dy, 18, 7 + dy, "n"); rect(11, 9 + dy, 2, 3, "q"); put(18, 7 + dy, "o");
  if (f % 24 < 4) star(18, 4 + dy, 1, "o");
  ell(10, 15 + dy, 3, 3, "f"); ell(10, 15 + dy, 2, 2, "g"); put(9, 14 + dy, "h"); put(10, 15 + dy, "f");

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
return gladiator_8bit;
}
]);
