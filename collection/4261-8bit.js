window.pixelBatch("4261-8bit",[
function(){
const yerba_mate_8bit = (() => {
  // マテ茶　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", o: "#e8a82a", p: "#ffd447", f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80", B: "#1f7040", C: "#369e4a", D: "#6cc84e", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    A([
      "...hiiiiih...",
      "..hijjiiiih..",
      ".hijjiiiiihg.",
      "hijiiiiiiiihg",
      "ggggoggogoggg",
      "gfffffpffffff",
      "hiiiiiiiiihhg",
      ".hiiiiiiihhg.",
      "..gghhhhhgg..",
      "....XZZZX...."
    ], 4, 10);
    R(6, 8, 9, 2, "B"); R(7, 7, 3, 1, "C"); R(11, 7, 3, 1, "C"); P(8, 8, "D"); P(10, 8, "C"); P(12, 8, "D"); P(7, 9, "C"); P(13, 9, "C");
    R(5, 10, 11, 1, "Z"); P(5, 10, "Y"); P(15, 10, "Y"); R(7, 10, 3, 1, "z");
    const straw = [[12, 9], [13, 8], [14, 7], [15, 6], [16, 5], [17, 4], [18, 3], [19, 3], [20, 3]];
    for (const [x, y] of straw) { P(x, y, "Z"); P(x, y + 1, "X"); }
    const t = f % 24;
    if (t < 9) { const [x, y] = straw[8 - t]; P(x, y, "W"); if (t === 0) D(x - 1, y - 1, "W"); }
    for (const [x, o] of [[6, 0], [10, 10]]) {
      const s = ((f + o) % 24) / 24;
      for (let k = 0; k < 3; k++) {
        const y = 5 - k - Math.floor(s * 3);
        if (y >= 1) D(x + Math.round(Math.sin(k * 1.5 - ph * 4 + o)), y, "Y");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return yerba_mate_8bit;
},
function(){
const chicha_morada_8bit = (() => {
  // チチャ・モラーダ　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", d: "#ee4a3e", p: "#ffd447", C: "#369e4a", I: "#70c4f0", J: "#cdeeff", M: "#562684", N: "#7e3eb0", O: "#ac68d6", Z: "#c3cbdb", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 2));
    R(18, 7, 3, 2, "I"); R(20, 8, 1, 7, "I"); R(18, 14, 3, 2, "I");
    R(9, 5, 10, 14, "J"); R(10, 19, 8, 1, "I"); R(8, 4, 12, 1, "Z"); P(7, 4, "Z");
    for (let x = 9; x <= 18; x++) {
      const s = 8 + Math.round(0.6 * Math.sin(x * 0.7 + ph * 4));
      for (let y = s; y <= 18; y++) P(x, y, y === s ? "O" : x > 15 || y > 16 ? "M" : "N");
    }
    R(11, 9 + bob, 3, 3, "J"); P(11, 9 + bob, "W");
    R(15, 11 - bob, 3, 2, "J"); P(15, 11 - bob, "W");
    R(11, 14 - bob, 2, 2, "p"); R(14, 15 + bob, 2, 2, "d"); R(16, 14 - bob, 2, 2, "C");
    R(10, 6, 1, 2, "W"); P(10, 16, "O");
    R(2, 13, 6, 7, "J"); R(3, 15 + (f % 8 < 4 ? 0 : 1), 4, 1, "O"); R(3, 16, 4, 3, "N"); R(3, 19, 4, 1, "M");
    const pts = [[7, 5], [6, 5], [5, 6], [5, 7], [4, 8], [4, 9], [4, 10], [4, 11], [4, 12], [4, 13], [4, 14]];
    pts.forEach(([x, y], k) => { P(x, y, (k - f + 48) % 4 < 2 ? "N" : "O"); if (k > 0) P(x + 1, y, "M"); });
    const t = f % 12;
    if (t < 6) { D(2 - (t > 3 ? 1 : 0), 12 - (t < 3 ? t : 5 - t), "O"); D(8, 12 - (t < 3 ? t : 5 - t), "O"); }
    if (f % 24 < 8) { D(21, 4, "I"); D(21, 3, "W"); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return chicha_morada_8bit;
},
function(){
const eggnog_cup_8bit = (() => {
  // エッグノッグ　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", a: "#7a0e22", c: "#d02432", d: "#ee4a3e", p: "#ffd447", q: "#fff3a6", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80", B: "#1f7040", C: "#369e4a", Y: "#9099ad", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const puff = Math.round(Math.sin(ph * 2));
    R(16, 11, 4, 2, "c"); R(18, 13, 2, 3, "c"); R(16, 16, 4, 2, "a");
    R(4, 10, 13, 9, "c"); R(5, 19, 11, 1, "a"); R(16, 10, 1, 9, "a"); R(5, 11, 1, 7, "d");
    R(4, 12, 13, 5, "B"); R(4, 12, 4, 5, "C");
    for (const x of [6, 10, 14]) { P(x, 14, "v"); P(x - 1, 14, "W"); P(x + 1, 14, "W"); P(x, 13, "W"); P(x, 15, "W"); }
    for (let x = 4; x <= 16; x += 2) { P(x, 11, "p"); P(x + 1, 17, "p"); }
    R(4, 9, 13, 1, "q");
    E(10, 8 - puff * 0.3, 6.4, 2.6 + puff * 0.4, "v");
    E(8, 7 - puff, 3, 2, "W"); E(12.5, 7, 3, 2, "v");
    for (const [x, y] of [[7, 7], [10, 6], [12, 8], [9, 9], [14, 8]]) P(x, y - (puff > 0 ? 1 : 0), "i");
    for (let k = 0; k < 7; k++) { P(12 + k, 8 - k, "h"); P(13 + k, 8 - k, k > 4 ? "j" : "g"); }
    for (const [x, o] of [[5, 0], [9, 9]]) {
      const s = ((f + o) % 16) / 16;
      for (let k = 0; k < 2; k++) {
        const y = 4 - k - Math.floor(s * 3);
        if (y >= 1) D(x + Math.round(Math.sin(k * 1.5 - ph * 6 + o)), y, "Y");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return eggnog_cup_8bit;
},
function(){
const treasure_ship_8bit = (() => {
  // 七福の宝船　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c", o: "#e8a82a", p: "#ffd447", q: "#fff3a6", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff", u: "#f0e0c8", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    const billow = Math.sin(ph * 4);
    R(11, 4 + bob, 1, 11, "g");
    for (let y = 5; y <= 11; y++) {
      const push = Math.round(Math.sin((y - 4) / 8 * Math.PI) * (1 + billow * 0.8));
      for (let x = 6; x <= 16; x++) P(x + push, y + bob, y % 3 === 0 ? "o" : x < 8 ? "q" : "p");
    }
    const cx = 11 + Math.round(1 + billow * 0.8);
    R(cx - 1, 6 + bob, 3, 3, "c"); P(cx - 1, 6 + bob, "e");
    R(5, 4 + bob, 13, 1, "h"); R(12, 3 + bob, 3 + (billow > 0 ? 1 : 0), 1, "d");
    A(["uju", "jij", "uju"], 3, 11 + bob);
    A(["d..d", ".d.d", "ddd.", ".d.."], 16, 10 + bob);
    A(["..pp....", ".pqop.p.", "opopqopo"], 7, 11 + bob);
    R(2, 14 + bob, 19, 1, "i"); R(3, 15 + bob, 17, 1, "h"); R(4, 16 + bob, 15, 2, "g");
    P(2, 13 + bob, "i"); P(20, 13 + bob, "i");
    for (let x = 5; x <= 17; x += 4) P(x, 15 + bob, "p");
    for (let x = 2; x <= 20; x++) {
      const s = 17 + Math.round(0.8 * Math.sin(x * 0.7 + ph * 4));
      for (let y = s; y <= 20; y++) P(x, y, y === s ? "J" : y === s + 1 ? "I" : "H");
    }
    const t = f % 48, k = (t / 8) | 0, u = t % 8;
    if (u < 6) {
      const [x, y] = [[8, 12], [17, 10], [13, 11], [4, 11], [9, 5], [15, 13]][k];
      D(x, y + bob, "W");
      if (u > 1 && u < 5) { D(x - 1, y + bob, "q"); D(x + 1, y + bob, "q"); D(x, y - 1 + bob, "q"); D(x, y + 1 + bob, "q"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return treasure_ship_8bit;
},
function(){
const ship_in_bottle_8bit = (() => {
  // ボトルシップ　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", c: "#d02432", d: "#ee4a3e", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff", t: "#d9c2a6", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const rock = Math.sin(ph * 2);
    R(4, 18, 13, 1, "i"); R(3, 19, 15, 2, "h"); R(3, 20, 15, 1, "g");
    E(9.5, 11, 7.6, 6.6, "I");
    R(16, 8, 3, 7, "I"); R(18, 9, 1, 5, "J"); R(19, 9, 2, 5, "i"); R(20, 9, 1, 5, "h");
    for (let x = 2; x <= 17; x++) {
      const s = 13 + Math.round(0.6 * Math.sin(x * 0.8 - ph * 4) + rock * (x - 10) * 0.08);
      for (let y = s; y <= 16; y++) {
        const nx = (x - 9.5) / 7.6, ny = (y - 11) / 6.6;
        if (nx * nx + ny * ny <= 0.95) P(x, y, y === s ? "J" : y > 14 ? "G" : "H");
      }
    }
    const tl = (y) => Math.round(rock * 0.9 * (13 - y) / 7);
    const hb = Math.round(rock * 0.4);
    for (let y = 6; y <= 11; y++) P(10 + tl(y), y + hb, "g");
    for (let y = 7; y <= 10; y++) {
      for (let x = 10 - (y - 6); x < 10; x++) P(x + tl(y), y + hb, x === 9 ? "t" : "v");
      for (let x = 11; x <= 10 + Math.min(3, y - 6); x++) P(x + tl(y), y + hb, "W");
    }
    R(10 + tl(5), 5 + hb, 3, 1, "d");
    R(5, 11 + hb, 11, 1, "c"); R(6, 12 + hb, 9, 1, "h"); R(7, 13 + hb, 7, 1, "g");
    const gx = Math.round(1.5 * Math.sin(ph));
    R(5 + gx, 6, 2, 1, "W"); P(4 + gx, 7, "W"); P(13 + gx, 15, "W");
    if (f % 24 < 6) { const x = f < 24 ? 3 : 18; D(x, 4, "W"); D(x - 1, 4, "I"); D(x + 1, 4, "I"); D(x, 3, "I"); D(x, 5, "I"); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ship_in_bottle_8bit;
},
function(){
const shisa_statue_8bit = (() => {
  // シーサー　12fps・48コマ
  const S = 24;
  const PAL = {
    "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "6": "#17131f", K: "#251728", a: "#7a0e22", d: "#ee4a3e", p: "#ffd447", q: "#fff3a6", f: "#41231b", g: "#6d3b23", h: "#9a5b31", Y: "#9099ad", Z: "#c3cbdb", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    R(3, 19, 17, 2, "Y"); R(3, 19, 17, 1, "Z");
    const tw = Math.round(Math.sin(ph * 2));
    R(17, 14, 2, 3, "2"); R(18 + tw, 12, 2, 3, "3");
    R(5, 14, 13, 5, "2"); R(4, 17, 5, 2, "3"); R(14, 17, 5, 2, "3"); R(9, 15, 5, 3, "h");
    for (const x of [5, 7, 15, 17]) P(x, 18, "v");
    const curls = [[5, 5.5], [8, 4], [11, 4], [14, 4], [17, 5.5], [4, 8], [18, 8], [4, 11], [18, 11], [6, 13], [16, 13]];
    curls.forEach(([x, y], i) => {
      const bx = Math.round(x), by = Math.round(y);
      E(bx, by, 2, 2, i % 2 ? "2" : "3");
      P(bx, by, "4"); P(bx + 1, by, "h");
    });
    E(11, 9.5, 6, 5.5, "3"); R(8, 5, 7, 1, "4");
    const open = Math.round(1.5 + 1.5 * Math.max(-0.7, Math.sin(ph * 4)));
    const glow = f % 24 >= 16 && f % 24 < 22;
    for (const x of [6, 13]) { R(x, 7, 4, 1, "g"); R(x, 8, 3, 2, "W"); R(x + 1, 8, 2, 2, glow ? "p" : "6"); if (!glow) P(x + 1, 8, "W"); }
    R(9, 10, 5, 2, "h"); P(10, 11, "f"); P(12, 11, "f");
    R(6, 12, 11, 1, "g"); R(7, 13, 9, 1 + open, "a"); R(7, 13, 9, 1, "v"); P(9, 13, "a"); P(11, 13, "a"); P(13, 13, "a");
    if (open > 1) R(9, 13 + open - 1, 5, 1, "d");
    R(7, 14 + open, 9, 1, "2"); P(7, 13 + open, "v"); P(15, 13 + open, "v");
    if (glow && f % 24 > 16 && f % 24 < 21) { D(5, 8, "q"); D(17, 8, "q"); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return shisa_statue_8bit;
},
function(){
const turkish_mosaic_lamp_8bit = (() => {
  // モザイクランプ　12fps・48コマ
  const S = 24;
  const PAL = {
    "3": "#f0741c", "4": "#ff9e30", K: "#251728", e: "#ff8a6c", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6", C: "#369e4a", D: "#6cc84e", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    R(10, 16, 3, 2, "n"); R(8, 18, 7, 1, "p"); R(6, 19, 11, 2, "o"); R(6, 20, 11, 1, "n");
    const active = ((f / 6) | 0) % 3;
    const flick = Math.sin(ph * 6) * 0.8 + Math.sin(ph * 10) * 0.5;
    const base = ["H", "3", "C"], lit = ["I", "4", "D"];
    for (let y = 4; y <= 16; y++) {
      for (let x = 4; x <= 18; x++) {
        const nx = (x - 11) / 6.8, ny = (y - 10) / 6.4;
        if (nx * nx + ny * ny > 1.03) continue;
        const row = Math.floor((y - 4) / 2);
        const col = Math.floor((x + (row & 1)) / 2);
        const k = (col * 2 + row) % 3;
        let c = k === active ? lit[k] : base[k];
        if (Math.hypot(x - 11, y - 11) + flick < 2.6) c = k === active ? "q" : "p";
        if ((y - 4) % 4 === 3 && (x + (row & 1)) % 4 === 0) c = "n";
        P(x, y, c);
      }
    }
    P(7, 7, "W"); P(8, 6, "J");
    R(8, 3, 7, 1, "o"); R(9, 2, 5, 1, "p"); R(8, 16, 7, 1, "o");
    const on = ((f / 6) | 0) % 4;
    const rays = [[2, 5, "I"], [20, 5, "4"], [2, 14, "D"], [20, 14, "e"]];
    rays.forEach(([x, y, c], i) => {
      if ((i + on) % 4 > 1) return;
      D(x, y, c);
      if (f % 6 < 3) { D(x, y - 1, c); D(x, y + 1, c); }
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return turkish_mosaic_lamp_8bit;
},
function(){
const canopy_bed_8bit = (() => {
  // 天蓋付きベッド　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", M: "#562684", N: "#7e3eb0", O: "#ac68d6", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    R(4, 5, 15, 9, "M");
    R(6, 9, 11, 1, "i"); R(5, 10, 13, 5, "h");
    R(5, 12, 6, 3, "v"); R(12, 12, 6, 3, "v"); R(6, 12, 4, 1, "W"); R(13, 12, 4, 1, "W"); P(11, 12, "p");
    R(3, 15, 17, 2, "W"); R(3, 17, 17, 2, "O");
    for (let x = 4; x <= 18; x++) P(x, 17 + Math.round(0.5 * Math.sin(x * 0.8)), "W");
    R(3, 19, 17, 1, "g");
    for (const s of [-1, 1]) {
      const x = 11 + s * 6, t = Math.round(0.8 * Math.sin(ph * 3 + s));
      R(x - 1, 6, 3, 4, "N"); R(x, 10, 1, 2, "p"); R(x - 1, 12, 3, 2, "N"); P(x - 1 + (t > 0 ? 1 : 0), 14 + Math.abs(t), "N"); P(x, 7, "O"); P(x, 8, "O");
      P(x + s + t * 0, 11, "o"); P(x + s + t, 12, "p");
    }
    for (const x of [3, 19]) { R(x, 4, 1, 16, "o"); for (let y = 7; y <= 17; y += 3) P(x, y, "n"); P(x, 2, "p"); R(x, 20, 1, 1, "n"); }
    R(2, 3, 19, 3, "N"); R(3, 3, 17, 1, "O");
    for (let x = 3; x <= 19; x++) {
      const k = (x - 3) % 4;
      const d = k === 2 ? 2 : k === 1 || k === 3 ? 1 : 0;
      R(x, 6, 1, d, "N"); P(x, 5 + d, "p");
    }
    for (let k = 0; k < 4; k++) { const t = Math.round(0.7 * Math.sin(ph * 3 + k)); P(5 + k * 4 + t, 8, "o"); }
    P(11, 2, "p");
    const t = f % 48;
    if (t % 16 < 6) { const x = [3, 11, 19][(t / 16) | 0]; D(x, 1, "q"); D(x - 1, 2, "q"); D(x + 1, 2, "q"); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return canopy_bed_8bit;
},
function(){
const apothecary_chest_8bit = (() => {
  // 百味箪笥　12fps・48コマ
  const S = 24;
  const PAL = {
    "6": "#17131f", K: "#251728", p: "#ffd447", q: "#fff3a6", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    R(3, 19, 3, 2, "g"); R(17, 19, 3, 2, "g");
    R(3, 4, 17, 15, "g"); R(2, 2, 19, 2, "i"); R(2, 3, 19, 1, "h");
    const order = [5, 10, 3, 12, 6, 9, 0, 15];
    const open = order[((f / 6) | 0) % 8], u = f % 6;
    const out = u === 0 || u === 5 ? 0 : 1;
    for (let n = 0; n < 16; n++) {
      const x = 4 + (n % 4) * 4, y = 5 + ((n / 4) | 0) * 3 + (n >= 12 ? 0 : 0);
      R(x, y, 3, 2, "i"); P(x + 1, y + 1, "p");
    }
    R(4, 17, 15, 1, "h");
    {
      const x = 4 + (open % 4) * 4, y = 5 + ((open / 4) | 0) * 3;
      if (out) {
        R(x, y, 3, 1, "6");
        R(x, y + 1, 3, 2, "j"); P(x + 1, y + 2, "q");
        if (u === 2 || u === 3) D(x - 1, y, "W");
      } else { R(x, y, 3, 2, "j"); P(x + 1, y + 1, "p"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return apothecary_chest_8bit;
},
function(){
const pet_dog_bed_8bit = (() => {
  // ペットベッド　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", a: "#7a0e22", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c", I: "#70c4f0", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const br = Math.sin(ph * 2);
    const up = br > 0.35 ? 1 : 0;
    E(11, 13.5, 9.4, 6.5 + up * 0.5, "Y");
    E(11, 12.5 - up, 9, 4.8, "Z");
    E(11, 13, 7, 3.6, "X");
    const d = Math.sin(ph * 2 - 0.7);
    for (let x = 5; x <= 17; x++) {
      const top = 12 + Math.round(Math.sin(x * 0.55 + 1) * 0.9 + d * Math.sin(x * 0.5) * 0.9);
      const bottom = 16 - (x === 5 || x === 17 ? 1 : 0);
      for (let y = top; y <= bottom; y++) P(x, y, y === top ? "e" : (x + y) % 4 === 0 ? "a" : "c");
    }
    const bone = ["vv.....vv", "vWWWWWWWv", "vv.....vv"];
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) A(bone.map((r) => r.replace(/[vW]/g, "X")), 7 + ox, 8 - up + oy);
    A(bone, 7, 8 - up);
    for (let x = 2; x <= 20; x++) {
      const nx = (x - 11) / 9.4;
      const y = 14 + Math.round(3.4 * Math.sqrt(Math.max(0, 1 - nx * nx)));
      P(x, y, "Z"); P(x, y + 1, "Y"); P(x, y + 2, "X");
      if (x > 4 && x < 8) P(x, y, "z");
    }
    A(["d.d", "ddd", ".d."], 10, 17);
    if (f % 24 < 8) { const x = f < 24 ? 3 : 19; D(x, 5, "I"); if (f % 24 > 1 && f % 24 < 6) { D(x, 4, "W"); D(x - 1, 5, "W"); D(x + 1, 5, "W"); D(x, 6, "W"); } }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pet_dog_bed_8bit;
}
]);
