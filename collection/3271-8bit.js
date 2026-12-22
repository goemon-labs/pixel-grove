window.pixelBatch("3271-8bit",[
function(){
const pharaoh_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"s":"#d8955f","t":"#a8683e","a":"#0c2a6a","b":"#1c4cb0","c":"#3c7ce0","d":"#7ab0ff","f":"#d89c28","g":"#ffc83c","h":"#fff088","j":"#d4d4e6","k":"#f4f4ff","l":"#ffffff"});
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
  const o = Math.round(0.5 + 0.5 * Math.sin(ph));
  const blink = f === 30 || f === 31;
  rect(8, 17, 2, 2, "s"); rect(12, 17, 2, 2, "s"); rect(8, 19, 3, 1, "f"); rect(12, 19, 3, 1, "f");
  rect(7, 14, 8, 3, "l"); put(9, 15, "j"); put(11, 15, "j"); put(13, 15, "j"); put(14, 16, "j"); rect(7, 14, 8, 1, "g");
  rect(8, 10 + o, 6, 4, "s");
  rect(6, 5 + o, 2, 7, "b"); rect(14, 5 + o, 2, 7, "b");
  for (let y = 5; y <= 11; y++) { if (y % 2) { put(6, y + o, "g"); put(7, y + o, "g"); put(14, y + o, "g"); put(15, y + o, "g"); } }
  rect(7, 3 + o, 8, 2, "b"); rect(7, 4 + o, 8, 1, "g"); rect(8, 3 + o, 2, 1, "c");
  rect(8, 5 + o, 6, 5, "s");
  put(9, 7 + o, "e"); put(12, 7 + o, "e"); if (!blink) { put(9, 6 + o, "e"); put(12, 6 + o, "e"); }
  put(10, 9 + o, "t"); put(11, 9 + o, "t");
  put(10, 5 + o, "g"); put(11, 5 + o, "g"); put(10, 4 + o, "h");
  put(10, 10 + o, "a"); put(11, 10 + o, "a"); put(10, 11 + o, "a");
  rect(7, 11 + o, 8, 2, "g"); put(8, 12 + o, "b"); put(10, 12 + o, "b"); put(12, 12 + o, "b"); put(14, 12 + o, "b"); put(8, 11 + o, "h");
  rect(6, 12 + o, 1, 4, "s"); rect(15, 12 + o, 1, 4, "s");
  line(8, 12 + o, 14, 15, "f"); line(14, 12 + o, 8, 15, "g");
  put(8, 12 + o, "h"); put(14, 15, "h");
  if (f >= 16 && f < 22) star(16, 3, 1, "h");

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
return pharaoh_8bit;
},
function(){
const plaguedoctor_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#16161f","b":"#2a2a3e","c":"#44445e","d":"#68688a","E":"#b0b0bc","f":"#d8d8e0","g":"#f4f4f8","i":"#7a5410","k":"#e8b830","l":"#fff080","m":"#a8481c","n":"#e07830","o":"#ffa848","p":"#ffe0a0","q":"#3a2418"});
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
  const lift = m >= 6 && m <= 8 ? 1 : 0;
  const sw = Math.round(Math.sin(ph * 2));
  rect(5, 19, 3, 1, "a"); rect(8, 19, 4, 1, "a");
  rect(5, 10, 6, 6, "b"); rect(4 + sw, 16, 8, 3, "b"); rect(5, 10, 1, 9, "c"); put(4 + sw, 16, "c"); rect(10, 12, 1, 7, "a");
  rect(7, 10, 4, 1, "a"); put(8, 11, "c");
  rect(7, 5, 4, 5, "g"); rect(7, 8, 4, 2, "f");
  rect(11, 6, 2, 1, "g"); rect(11, 7, 4, 1, "g"); rect(12, 8, 4, 1, "f"); rect(14, 9, 3, 1, "E"); put(16, 10, "E");
  rect(9, 6, 2, 2, "k"); put(9, 6, "l"); put(8, 5, "i"); put(9, 5, "i");
  rect(6, 2, 4, 2, "a"); rect(4, 4, 9, 1, "a"); put(7, 2, "c"); put(5, 4, "c");
  rect(10, 11, 2, 2, "b"); put(12, 12, "q"); put(12, 13, "q");
  rect(12, 8 - lift, 3, 2, "o"); put(12, 8 - lift, "p"); put(14, 9 - lift, "n");
  line(13, 10 - lift, 13, 19 - lift, "m"); put(13, 12 - lift, "n"); put(13, 15 - lift, "n");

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
return plaguedoctor_8bit;
},
function(){
const gondolier_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#a8841c","b":"#d8b038","c":"#f0d060","d":"#fff0a0","f":"#c82030","g":"#f04858","h":"#ff8890","i":"#b4b8d0","j":"#d8dcec","k":"#ffffff","l":"#141c40","m":"#243068","n":"#3a4c96","p":"#5a3418","q":"#8a5628","u":"#d8a860","t":"#2a2020","T":"#4a3a30"});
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
  const sw = Math.round(Math.sin(ph * 2));
  const ang = 0.75 + 0.2 * Math.sin(ph);
  const px = 10, py = 12;
  const tx = px + 9 * Math.sin(ang), ty = py - 9 * Math.cos(ang);
  const bx = px - 10 * Math.sin(ang), by = py + 10 * Math.cos(ang);
  thick(tx, ty, bx, by, "q");
  thick(px + (bx - px) * 0.6, py + (by - py) * 0.6, bx, by, "u");
  put(tx, ty, "d");
  body({ top: "k", pants: "m", pants2: "n", shoe: "t" });
  for (let y = 10; y <= 15; y++) rect(5, y, 5, 1, y % 2 ? "k" : "f");
  rect(9, 10, 1, 6, "j"); rect(5, 15, 5, 1, "l");
  head({ hair: "T", hair2: "T", blink: f === 30 || f === 31 });
  put(10, 8, "T");
  rect(4, 4, 9, 1, "b"); rect(6, 2, 5, 2, "c"); rect(6, 3, 5, 1, "f"); put(6, 2, "d"); put(5, 3, "f"); put(4, 3 + sw, "g"); put(3, 4 + sw, "g");
  rect(8, 11, 3, 2, "k");
  put(px + 1, py, "s"); put(px + 1, py + 1, "s");
  const hx = px + 4 * Math.sin(ang), hy = py - 4 * Math.cos(ang);
  put(hx, hy, "s"); put(hx + 1, hy, "s"); put(hx, hy + 1, "s");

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
return gondolier_8bit;
},
function(){
const towncrier_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#6a0c18","b":"#a01a28","c":"#d03040","d":"#ff6a70","f":"#d8a02c","g":"#ffd04c","h":"#fff090","u":"#1c1c28","w":"#4a4a60","y":"#fffaf0","x":"#e8e0d0","z":"#7a5a3a","m":"#b8984c","n":"#d8c070","o":"#f0e0a0","p":"#fff8d0","q":"#0c0c14"});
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
  const sw = f >= 6 && f < 30 ? Math.round(2 * Math.sin((f - 6) * Math.PI / 6)) : 0;
  body({ top: "c", pants: "u", shoe: "q" });
  rect(5, 10, 6, 8, "c"); rect(4, 15, 8, 3, "c"); rect(4, 17, 8, 1, "g"); rect(10, 11, 1, 6, "g");
  rect(5, 10, 1, 7, "b"); put(6, 11, "d"); put(6, 12, "d"); rect(4, 15, 1, 3, "b"); put(9, 12, "h"); put(9, 14, "h"); rect(7, 10, 4, 1, "g");
  head({ hair: "y", hairTop: "y", hair2: "y", blink: f === 30 || f === 31 });
  put(4, 6, "y"); put(4, 7, "y");
  rect(6, 2, 5, 2, "u"); put(4, 3, "u"); put(12, 3, "u"); rect(4, 4, 9, 1, "f"); put(7, 2, "w");
  thick(9, 11, 13, 9, "c"); put(14, 8, "s"); put(14, 7, "z");
  const s1 = Math.round(sw * 0.4), s2 = sw;
  rect(13 + s1, 9, 3, 1, "n"); rect(12 + s2, 10, 5, 2, "m"); rect(11 + s2, 12, 7, 1, "n"); put(14 + s1, 8, "o");
  put(12 + s2, 10, "p"); put(14 + Math.round(sw * 1.4), 13, "f");
  if (Math.abs(sw) === 2) { put(18, 6, "p"); put(19, 8, "p"); put(18, 9, "o"); }
  const sy = Math.round(0.5 * Math.abs(sw));
  rect(8, 13, 3, 2, "c"); put(11, 14, "s");
  rect(12, 12 + sy, 3, 1, "z"); rect(12, 13 + sy, 3, 3, "y"); rect(12, 16 + sy, 3, 1, "z"); put(13, 14 + sy, "x");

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
return towncrier_8bit;
},
function(){
const spartan_8bit = (() => {
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = Object.assign({ K: "#251728", e: "#33202e", s: "#f2b27a", t: "#c9855a", r: "#ff8f86", W: "#ffffff" }, {"a":"#6a4410","b":"#a8741c","c":"#e0a830","d":"#ffd868","E":"#6a0810","f":"#a8101c","g":"#d82434","h":"#ff5a62","i":"#8a90a8","j":"#c4ccdf","k":"#f8fcff","m":"#4a3018","n":"#6a4a28","q":"#2a1c14","s":"#d9985f","t":"#b07040"});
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
  const dy = Math.round(0.5 + 0.5 * Math.sin(ph));
  const sw = Math.round(Math.sin(ph * 2));
  rect(3 + sw, 10, 3, 9, "f"); rect(3 + sw, 10, 1, 9, "E"); rect(5 + sw, 12, 1, 5, "g");
  body({ top: "g", pants: "s", shoe: "q", dy });
  rect(5, 10 + dy, 5, 5, "b"); rect(5, 10 + dy, 5, 1, "c"); rect(8, 12 + dy, 1, 3, "c");
  rect(5, 15, 5, 2, "g"); put(6, 16, "f"); put(8, 16, "f");
  rect(5, 17, 2, 2, "b"); rect(8, 17, 2, 2, "b");
  rect(5, 4 + dy, 6, 5, "b"); rect(6, 4 + dy, 3, 1, "d"); rect(5, 5 + dy, 1, 4, "c"); rect(10, 8 + dy, 2, 2, "b");
  put(9, 6 + dy, "K"); put(10, 6 + dy, "K"); put(10, 7 + dy, "c");
  rect(6, 2 + dy, 4, 1, "g"); rect(5, 3 + dy, 5, 1, "f"); put(6, 2 + dy, "h"); put(4, 4 + dy, "f"); put(4, 5 + dy, "E"); put(3 + sw, 6 + dy, "f");
  thick(11, 11 + dy, 15, 12, "s");
  line(16, 5, 16, 19, "m"); put(15, 12, "s"); put(16, 12, "s"); put(17, 12, "s");
  put(16, 2, "k"); rect(15, 3, 3, 1, "j"); rect(15, 4, 3, 1, "i");
  ell(8, 15, 3, 3, "b"); ell(8, 15, 2, 2, "c"); put(7, 14, "d"); put(6, 15, "d"); put(8, 15, "b"); put(9, 15, "a");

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
return spartan_8bit;
},
function(){
const desertnomad_8bit = (() => {
  // 砂漠の遊牧民　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, w = wave(f, 24, 0), t = Math.round(w);
    const cr = "#e8e2cf", crD = "#c9c1b0", bl = "#2a4690", blL = "#476cc0", wh = "#f4f7fc", sk = "#d9a05a";
    person(f, { skin: sk, skinD: "#b87a3c", top: cr, topD: crD, leg: cr, boot: "#a38559" });
    // ゆったりした衣の裾（風でゆれる）
    rect(8, 16, 7, 3, cr); rect(8, 18, 7, 1, crD); put(11, 17, crD); put(13, 17, crD);
    shear(17, 18, () => w);
    // 藍の斜め掛け帯
    for (let i = 0; i < 4; i++) put(9 + i, 11 + B + i, bl);
    rect(9, 15, 5, 1, bl);
    // 水袋と曲刀
    rect(6, 15, 2, 3, "#92582a"); put(6, 17, "#6e3f1c"); put(7, 14, "#d9a05a");
    top(15, 14, "#f0b429"); top(15, 15, "#6e3f1c"); top(15, 16, "#6e3f1c"); top(16, 17, "#6e3f1c"); top(16, 18, "#d2dae8");
    // ターバンと砂除け布
    rect(9, h - 2, 5, 1, wh); rect(8, h - 1, 7, 2, wh); rect(8, h + 1, 7, 1, bl); rect(8, h + 2, 2, 3, wh);
    rect(10, h + 5, 5, 2, bl); put(11, h + 5, blL);
    put(7, h, wh); put(6, h + 1, wh); put(5, h + 1 + t, bl); put(4, h + 2 + t, bl);
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return desertnomad_8bit;
},
function(){
const nobleman_8bit = (() => {
  // 中世の貴族紳士　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, sw = Math.round(wave(f, 24, 0));
    const red = "#b3223a", redD = "#7a1626", gold = "#f0b429", wh = "#ffffff", sk = "#f7c9a0";
    person(f, { top: red, topD: redD, leg: "#34303f", boot: "#1d1a26" });
    rect(9, 16, 5, 2, red); rect(9, 17, 5, 1, redD);
    rect(9, 11 + B, 5, 1, wh); put(8, 12 + B, wh);
    put(11, 13, gold); put(11, 15, gold);
    // 髪と羽根付きの赤い帽子
    rect(8, h + 2, 2, 4, "#6e3f1c");
    rect(9, h - 2, 5, 1, red); rect(8, h - 1, 7, 2, red); rect(7, h + 1, 9, 1, redD);
    put(7, h - 2, wh); put(6, h - 1 + (sw > 0 ? 1 : 0), wh); put(5, h + (sw > 0 ? 1 : sw < 0 ? 0 : 0), wh);
    // 銀のステッキ
    top(15, 9 + B, gold); topLine(15, 10 + B, 15, 18, "#d2dae8"); put(15, 15, sk);
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return nobleman_8bit;
},
function(){
const noblelady_8bit = (() => {
  // 中世の貴婦人　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, sw = Math.round(wave(f, 24, 0)), fx = Math.round(wave(f, 16, 0) * 0.5 + 0.5);
    const bl = "#86a2e6", blD = "#476cc0", hair = "#ffd95a", hairD = "#f0b429", sk = "#f7c9a0";
    person(f, { top: bl, topD: blD, leg: bl, boot: "#ffffff" });
    // 大きく広がるドレス
    rect(8, 15, 7, 1, bl); rect(7, 16, 9, 1, bl); rect(6, 17, 11, 1, bl); rect(5, 18, 13, 1, bl); rect(5, 19, 13, 1, bl);
    for (let y = 16; y <= 19; y++) for (let x = 12 + (y - 16) * 0; x <= 17; x++) if (x > 10 + y - 16) put(x, y, blD);
    put(9, 17, blD); put(9, 18, blD); put(11, 18, "#a9c0f0"); put(8, 18, "#a9c0f0");
    shear(18, 19, () => sw);
    for (let x = 5; x <= 17; x++) put(x + sw, 19, x % 2 ? "#ffffff" : "#cdd9f0");
    // 髪とリボン
    rect(8, h, 7, 2, hair); rect(8, h + 2, 2, 3, hair); put(10, h, hairD);
    rect(7, h + 2, 1, 7, hair); rect(6, h + 4, 1, 5, hairD); put(7, h + 9 + (sw > 0 ? 1 : 0), hair);
    put(9, h - 1, "#ff6a62"); put(10, h - 1, "#ff6a62"); put(8, h - 1, "#ff6a62");
    // 口元の扇子
    spr(15 + fx, h + 4, ["..ww", ".www", "wwww"], { w: "#ffffff" });
    put(16 + fx, h + 6, "#cdd9f0"); put(17 + fx, h + 5, "#cdd9f0"); put(15, h + 7, sk);
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return noblelady_8bit;
},
function(){
const chimneysweep_8bit = (() => {
  // 煙突掃除の少年　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = (f % 12) < 6 ? 0 : 1, h = 4 + B, ky = 5 + (1 - B), sk = "#f7c9a0";
    person(f, { B: B, top: "#34303f", topD: "#1d1a26", leg: "#1d1a26", boot: "#0c0a12" });
    // ハンチング帽と煤のほお
    rect(8, h - 1, 7, 2, "#1d1a26"); rect(12, h + 1, 4, 1, "#1d1a26"); put(10, h - 1, "#55506a");
    rect(8, h + 2, 2, 2, "#6e3f1c"); put(13, h + 5, "#8a7a70");
    // 赤い首布
    rect(9, 11 + B, 5, 1, "#de3a45"); put(9, 12 + B, "#b3223a"); put(9, 13 + B, "#b3223a");
    // 肩の丸ブラシ
    spr(17, ky - 2, [".XXX.", "XxXxX", "XXxXX", "XxXxX", ".XXX."], { X: "#55506a", x: "#8a8aa0" });
    topLine(14, 13 + B, 17, ky + 3, "#c98160");
    const tt = f % 24;
    if (tt < 12) top(20 - (tt >> 2), ky + 3 + (tt >> 1), "#251728");
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return chimneysweep_8bit;
},
function(){
const lamplighter_8bit = (() => {
  // 街灯の点灯夫　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, d = (f % 24) < 12 ? 0 : 1, fl = (f % 6) < 3;
    const co = "#92582a", coD = "#6e3f1c", gold = "#f0b429";
    person(f, { top: co, topD: coD, leg: coD, boot: "#1d1a26" });
    rect(8, 15, 7, 4, co); rect(8, 18, 7, 1, coD); put(11, 16, coD); put(11, 17, coD);
    put(11, 13, gold); put(11, 15, gold);
    // 山高帽とひげ
    rect(9, h - 2, 5, 2, "#1d1a26"); rect(9, h - 1, 5, 1, "#b3223a"); rect(8, h, 7, 1, "#1d1a26");
    rect(11, h + 5, 4, 1, "#6e3f1c");
    // 真鍮の点火棒と先の炎
    for (let y = 5 + d; y <= 20; y++) top(16, y, y % 2 ? gold : "#b8801a");
    put(15, 14, "#f7c9a0");
    top(16, 4 + d, "#ee8a2a"); top(16, 3 + d, fl ? "#fff1a0" : "#ffd95a");
    if (fl) top(15, 4 + d, "#ee8a2a"); else top(17, 4 + d, "#ee8a2a");
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return lamplighter_8bit;
}
]);
