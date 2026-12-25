window.pixelBatch("4771-8bit",[
function(){
const ear_pick_8bit = (() => {
  // 梵天の耳かき　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff", c: "#d02432",
    d: "#ec3d3c", j: "#ffd98a", m: "#8a5412", n: "#c8861c", o: "#f5bc32", p: "#ffe36a",
    q: "#fff6b8", r: "#3d2018", s: "#5e3220", t: "#87492a"
  };
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const a = t * TAU;
    const puff = sin(a * 2) > 0.5 ? 0.6 : 0;
    const sway = rnd(sin(a) * 0.8);
    // 竹の柄とさじ
    line(3, 17, 11, 9, "n"); line(4, 17, 12, 9, "o"); line(4, 18, 12, 10, "m");
    rect(2, 17, 3, 3, "n"); put(2, 17, "j"); put(3, 18, "m");
    put(6, 15, "t"); put(7, 15, "s");
    // 結び紐と飾り
    rect(9, 11, 2, 2, "c"); line(10, 12, 11 + sway, 15, "d");
    rect(10 + sway, 15, 3, 3, "o"); put(10 + sway, 15, "q"); put(11 + sway, 17, "r");
    put(10 + sway, 18, "c"); put(12 + sway, 18, "c"); put(10 + sway * 2, 19, "d"); put(12 + sway * 2, 19, "d");
    // 梵天
    const cx = 14, cy = 7.5;
    ell(cx, cy, 4.6 + puff, 4.6 + puff, "5");
    for (let i = 0; i < 8; i++) {
      const b = i / 8 * TAU + a / 4;
      put(cx + cos(b) * (4.8 + puff), cy + sin(b) * (4.8 + puff), sin(b) > 0.2 ? "4" : "W");
    }
    // くるくる回る毛の流れ
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 3; k++) {
        const th = a + i / 3 * TAU + k * 0.5;
        put(cx + cos(th) * (1.5 + k), cy + sin(th) * (1.5 + k), k < 2 ? "4" : "3");
      }
    }
    rect(12, 5, 2, 2, "W");
    spark(5, 5, rnd(Math.max(0, sin(a * 2) * 2)));
    spark(17, 15, rnd(Math.max(0, -sin(a * 2) * 2)));
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return ear_pick_8bit;
},
function(){
const trajectory_aim_8bit = (() => {
  // 投てきの放物線予測　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#fff3d4", "4": "#c6cce0", K: "#251728", W: "#ffffff", b: "#a3162a", c: "#d02432",
    d: "#ec3d3c", e: "#ff7a5c", g: "#d2601c", h: "#f58a24", i: "#ffb347", j: "#ffd98a",
    o: "#f5bc32", p: "#ffe36a", L: "#1d2f6e", M: "#2c56b0", N: "#3f8be0", X: "#dc9670",
    Y: "#f5bf94", Z: "#ffe0c0"
  };
  const TAU = Math.PI * 2, sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字列の絵を置く（. は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 着地点の輪
    const big = sin(t * TAU * 2) > 0;
    if (big) art(9, 14, [
      "..eeeeeee..",
      ".dWWWWWWWd.",
      "dWWWcccWWWd",
      "dWWWcccWWWd",
      ".bWWWWWWWb.",
      "..bbbbbbb.."
    ]);
    else art(10, 15, [
      "..eeeee..",
      ".dWWWWWd.",
      "dWWcccWWd",
      ".bWWWWWb.",
      "..bbbbb.."
    ]);
    // 点線の弧
    const curve = q => [6 + 9 * q, (1 - q) * (1 - q) * 8 + 2 * q * (1 - q) * -4 + q * q * 13];
    for (let i = 0; i < 4; i++) {
      const q = (i + (t * 4) % 1) / 4.3 + 0.08;
      if (q > 0.9) continue;
      const p = curve(q);
      rect(p[0], p[1], 2, 2, "W"); put(p[0] + 1, p[1] + 1, "4");
    }
    // 玉と手
    line(3, 19, 4, 16, "M"); line(4, 19, 5, 16, "N"); line(2, 19, 3, 16, "L"); line(2, 16, 6, 17, "o");
    ell(5.5, 10.5, 2.8, 2.8, "h");
    line(4, 12, 7, 9, "g"); put(4, 9, "0"); put(5, 9, "j"); put(4, 10, "j"); put(7, 11, "i");
    rect(3, 14, 5, 2, "Y"); put(2, 13, "Y"); put(2, 12, "Z");
    for (const y of [12, 14]) { put(8, y, "Z"); put(9, y - 1, "Y"); }
    put(8, 13, "X"); put(8, 15, "X");
    spark(18, 9, rnd(Math.max(0, sin(t * TAU * 2 + 1) * 2)));
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return trajectory_aim_8bit;
},
function(){
const spoonbill_8bit = (() => {
  // ヘラサギ　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff", o: "#f5bc32",
    p: "#ffe36a", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff", U: "#f7a0c4", y: "#2a2438",
    z: "#443a56"
  };
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const sw = sin(t * TAU);
    const bob = Math.abs(sw) > 0.7 ? 1 : 0;
    const sx = rnd(sw);
    // 浅瀬と水の輪
    ell(10.5, 17.8, 8.6, 2.1, "N");
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k / 2) % 1;
      for (let a = 0; a < 16; a++) {
        const x = 16 + sx + cos(a / 16 * TAU) * (1.5 + q * 2.5), y = 17.6 + sin(a / 16 * TAU) * (0.7 + q);
        if (x >= 3 && x <= 19) put(x, y, q < 0.6 ? "P" : "O");
      }
    }
    // 脚
    rect(6, 13, 1, 5, "y"); rect(9, 13, 1, 5, "y"); put(7, 17, "y"); put(10, 17, "y");
    // 尾と胴
    line(2, 14, 4, 11, "4");
    ell(7.5, 11, 4.8, 3, "5");
    rect(4, 9, 6, 1, "W"); rect(3, 10, 8, 1, "W"); line(4, 12, 9, 11, "3");
    // S字の首と頭
    const hy = 4 + bob;
    line(10, 10, 11, 8, "W"); line(11, 11, 12, 8, "5"); line(11, 8, 10, hy + 2, "W"); line(12, 8, 11, hy + 2, "5");
    ell(12, hy + 0.5, 2.4, 2, "W"); line(9, hy - 1, 7, hy, "5");
    put(12, hy, "K"); put(11, hy + 1, "U");
    // 黒いへら状のくちばし
    line(14, hy, 16 + sx, 13 + bob, "y"); line(14, hy + 1, 15 + sx, 13 + bob, "z");
    rect(15 + sx, 13 + bob, 3, 3, "y"); put(16 + sx, 13 + bob, "z"); put(16 + sx, 15 + bob, "o");
    spark(3, 17, rnd(Math.max(0, sin(t * TAU * 2))), "P");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return spoonbill_8bit;
},
function(){
const sleipnir_8bit = (() => {
  // 八本脚の神馬　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#6f7393", "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff",
    p: "#ffe36a", L: "#1d2f6e", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff", x: "#16121f"
  };
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const ph = t * TAU * 2;
    const bob = sin(ph) > 0.4 ? 1 : 0;
    // 八本の脚（波のように順に上がる）
    [3, 5, 7, 9, 11, 13, 15, 17].forEach((x, i) => {
      const lift = rnd(Math.max(0, cos(ph - i * 0.8)) * 2.4);
      rect(x, 12 + bob, 1, 7 - lift - bob, i % 2 ? "3" : "5");
      put(x, 19 - lift, "2");
    });
    // 尾
    const fl = rnd(sin(ph) * 0.8);
    line(4, 9 + bob, 2, 10 + bob + fl, "5"); line(2, 10 + bob + fl, 2, 14 - fl, "W");
    // 胴と首
    ell(10, 11 + bob, 7.3, 2.4, "4"); rect(5, 9 + bob, 7, 1, "5");
    for (let i = 0; i < 3; i++) line(13 + i, 9 + bob, 15 + i, 5 + bob, i === 2 ? "3" : "4");
    // 頭
    rect(14, 3 + bob, 3, 3, "4"); rect(16, 4 + bob, 3, 3, "4"); rect(17, 6 + bob, 3, 2, "3");
    put(14, 2 + bob, "4"); put(16, 2 + bob, "3");
    put(16, 4 + bob, "L"); put(19, 7 + bob, "x");
    // たてがみ
    for (let i = 0; i < 4; i++) {
      const x = 13 - i, y = 4 + bob + i * 2;
      const w = rnd(sin(ph - i * 1.1) * 0.8);
      line(x, y, x - 4, y - 1 + w, i % 2 ? "P" : "W");
    }
    // 足元と背中の風
    for (let i = 0; i < 3; i++) {
      const q = (t * 3 + i / 3) % 1;
      const x = 17 - q * 13;
      glint(x, 20, "O"); glint(x + 1, 20, "N");
    }
    for (let i = 0; i < 2; i++) {
      const q = (t * 3 + i / 2) % 1;
      const x = 6 - q * 3;
      glint(x, 3 + i * 3, "O"); glint(x + 1, 3 + i * 3, "N");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return sleipnir_8bit;
},
function(){
const riders_jacket_8bit = (() => {
  // ライダースジャケット　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#6f7393", "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff",
    b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", p: "#ffe36a", P: "#bfe8ff",
    x: "#16121f", y: "#2a2438", z: "#443a56", k: "#6a5e80"
  };
  const TAU = Math.PI * 2, sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字列の絵を置く（. は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const flap = rnd(Math.max(0, sin(t * TAU)));
    // 身頃
    for (let y = 3; y <= 18; y++) for (let x = 6; x <= 15; x++) put(x, y, x < 8 ? "k" : x > 13 ? "y" : "z");
    // 袖（身頃との境に濃い線）
    for (const d of [-1, 1]) {
      const x = v => d < 0 ? 10 - v : 11 + v;
      for (let y = 4; y <= 17; y++) {
        const o = rnd((y - 4) * 0.25);
        for (let v = 3 + o; v <= 5 + o; v++) put(x(v), y, v === 5 + o ? (d < 0 ? "k" : "y") : "z");
        if (y >= 7) put(x(2 + o), y, "x");
      }
      put(x(6), 15, "4"); put(x(7), 15, "3");
    }
    // 裾の帯
    rect(6, 16, 10, 1, "x"); rect(6, 17, 10, 2, "z"); rect(9, 17, 3, 2, "4"); put(10, 17, "x");
    // 中の服と襟
    art(8, 2, ["eddddc", ".dccb.", "..cc..", "..bb.."]);
    line(7, 3, 9, 7, "3"); line(14, 3, 12, 7, "2");
    rect(5 - flap, 5 - flap, 4, 2, "k"); put(5 - flap, 5 - flap, "4"); line(6, 7, 9, 7, "k");
    rect(13 + flap, 5 - flap, 4, 2, "k"); put(16 + flap, 5 - flap, "4"); line(12, 7, 15, 7, "k");
    // 斜めの銀ファスナー
    line(13, 9, 9, 15, "4");
    for (let k = 0; k <= 6; k += 2) put(13 - k * 4 / 6, 9 + k, "W");
    put(14, 9, "5"); put(14, 10, "4"); put(14, 11, "3");
    line(7, 13, 9, 12, "3"); line(12, 14, 14, 13, "3");
    // 金具が順に光る
    const spots = [[5 - flap, 5 - flap], [16 + flap, 5 - flap], [13, 9], [14, 12], [11, 12], [10, 17], [6, 9]];
    const q = (t * spots.length) % 1, i = Math.floor(t * spots.length);
    spark(spots[i][0], spots[i][1], q < 0.2 ? 1 : q < 0.65 ? 2 : 1, "P");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return riders_jacket_8bit;
},
function(){
const kakinoha_sushi_8bit = (() => {
  // 柿の葉寿司　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function scene(f, ph) {
    const open = ease(6, 16, f) - ease(34, 44, f);
    poly([[4, 5], [20, 5], [22, 17], [2, 17]], "#cf925a");
    rect(4, 7, 17, 10, "#6a3d24");
    line(5, 5, 19, 5, "#f6d49c");
    function leaf(x, y, w, h, dark, mid, light) {
      part(() => {
        rect(x, y, w, h, mid);
        line(x, y + h - 1, x + w - 1, y, light);
        put(x + w - 1, y + h - 1, dark);
      });
    }
    leaf(4, 7, 5, 4, "#153d2c", "#2f7a47", "#7cbc62");
    leaf(10, 7, 5, 4, "#9b2f25", "#c64a28", "#f4a043");
    leaf(16, 7, 5, 4, "#153d2c", "#2f7a47", "#7cbc62");
    leaf(3, 12, 4, 4, "#9b2f25", "#c64a28", "#f4a043");
    leaf(17, 12, 4, 4, "#9b2f25", "#c64a28", "#f4a043");
    leaf(8, 12, 8, 4, "#153d2c", "#2f7a47", "#7cbc62");
    if (open > 0.3) {
      rect(9, 13, 6, 3, "#fffaf0");
      rect(9, 13, 6, 2, "#f2b9ae");
      put(9, 13, "#6d88a8"); line(10, 13, 14, 13, "#6d88a8");
      put(11, 13, "#2b3a58"); put(13, 13, "#2b3a58"); line(10, 14, 12, 14, "#d98a90");
      const top = Math.round(12 - open * 5);
      part(() => {
        poly([[9, 12.9], [15, 12.9], [16, top], [8, top]], "#69a856");
        line(12, top, 12, 12, "#cfe59a");
      });
    } else line(12, 12, 12, 15, "#7cbc62");
    part(() => {
      rect(3, 17, 19, 4, "#cf925a");
      line(3, 17, 21, 17, "#f6d49c");
      line(5, 19, 9, 19, "#a9693a"); line(13, 19, 18, 19, "#a9693a");
    });
    if (open > 0.95) spark(18, 11, "#ffe98a");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kakinoha_sushi_8bit;
},
function(){
const butterfly_chair_8bit = (() => {
  // バタフライチェア　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    const t = f % 24;
    const sag = Math.round(Math.sin(t * Math.PI / 6) * 2 * Math.exp(-t / 10));
    // 交差する黒い折り脚
    line(5, 13, 18, 21, "#585b76");
    line(19, 13, 6, 21, "#747ea8");
    put(12, 17, "#e3e8ff");
    // 吊った帆布
    part(() => {
      poly([[3, 3], [7, 3], [10, 6 + sag], [12, 7 + sag], [14, 6 + sag], [18, 3], [22, 3], [20, 8], [21, 12], [17, 12 + sag], [12, 14 + sag], [7, 12 + sag], [3, 12], [4, 8]], "#f2b624");
      ell(12, 10 + sag, 5, 2, "#d28d18");
      line(10, 10 + sag, 14, 10 + sag, "#b97412");
      line(6, 5, 8, 9 + sag, "#ffee8a"); line(8, 12 + sag, 11, 13 + sag, "#ffd643");
    });
    for (const p of [[3, 3], [20, 3], [3, 11], [20, 11]]) rect(p[0], p[1], 2, 2, "#80461c");
    if (t > 2 && t < 8) { fx(2, 17, "#8b90ad"); fx(2, 18, "#8b90ad"); fx(22, 17, "#8b90ad"); fx(22, 18, "#8b90ad"); }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return butterfly_chair_8bit;
},
function(){
const platform_door_8bit = (() => {
  // 駅のホームドア　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function scene(f, ph) {
    const open = ease(6, 18, f) - ease(32, 44, f);
    // ホームの足元と黄色い線
    rect(3, 17, 19, 4, "#9aa0b4");
    rect(3, 18, 19, 2, "#f4c21f");
    for (let x = 4; x < 22; x += 3) put(x, 19, "#b98a10");
    // 開口の奥の線路
    rect(8, 10, 9, 7, "#2e2c44");
    line(8, 14, 16, 14, "#b9bfd2"); line(9, 16, 10, 16, "#5a4034"); line(14, 16, 15, 16, "#5a4034");
    const d = Math.round(open * 4);
    function door(x, w, inner) {
      if (w < 1) return;
      rect(x, 9, w, 8, "#f3f7fc");
      rect(x, 9, w, 2, "#2f74cc");
      if (w > 2) rect(x + 1, 12, w - 2, 2, "#9fd4f4");
      rect(x, 15, w, 1, "#1f4ea0");
      rect(inner, 9, 1, 8, "#3b4a72");
    }
    door(8, 5 - d, 12 - d);
    door(12 + d, 5 - d, 12 + d);
    const moving = f >= 4 && f < 46, lit = moving && Math.floor(f / 3) % 2 === 0;
    const lamp = open > 0.98 ? "#4ee08a" : lit ? "#ffb020" : "#8a5040";
    for (const x of [3, 17]) {
      part(() => {
        rect(x, 8, 5, 11, "#f3f7fc");
        rect(x, 8, 5, 2, "#2f74cc");
        rect(x + 1, 12, 3, 3, "#c7d3e8");
        line(x + 1, 13, x + 3, 13, "#8d9ab8");
        rect(x, 17, 5, 1, "#1f4ea0");
      });
      part(() => { rect(x + 1, 5, 3, 2, lamp); put(x + 1, 5, "#ffffff"); });
      if (lit || open > 0.98) { fx(x + 2, 2, lamp); }
    }
    if (open > 0.3) {
      const a = f % 8 < 4 ? 0 : 1;
      const c = "#2f74cc";
      fx(9 - a, 5, c); fx(10 - a, 4, c); fx(10 - a, 6, c);
      fx(15 + a, 5, c); fx(14 + a, 4, c); fx(14 + a, 6, c);
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return platform_door_8bit;
},
function(){
const underwater_city_8bit = (() => {
  // 海底都市の夜景　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    const sea = ["#101a4a", "#162660", "#1c3575", "#254889", "#2f5d9c"];
    for (let y = 3; y <= 21; y++) {
      const cut = y === 3 || y === 21 ? 2 : y === 4 || y === 20 ? 1 : 0;
      rect(3 + cut, y, 19 - cut * 2, 1, sea[Math.max(0, 4 - Math.floor((y - 3) / 3.5))]);
    }
    // 遠くの塔
    rect(11, 6, 2, 8, "#0b0f33"); rect(19, 9, 2, 8, "#0b0f33");
    put(11, 8, "#7fc8d8"); put(20, 11, Math.floor(f / 12) % 2 ? "#ffd978" : "#7fc8d8");
    rect(3, 19, 19, 2, "#3b3264"); line(5, 21, 19, 21, "#2a2352");
    line(6, 17, 18, 17, "#4b8fa8");
    function dome(cx, cy, r) {
      part(() => {
        for (let y = Math.floor(cy - r); y <= cy; y++) {
          for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
            const d = Math.hypot(x - cx, y - cy) / r;
            if (d <= 1.05) put(x, y, d > 0.76 ? "#8fe4e8" : "#1f4f78");
          }
        }
      }, "#0b0f33");
      put(cx - r * 0.45, cy - r * 0.6, "#ffffff");
      line(cx - r, cy + 1, cx + r, cy + 1, "#8496c4");
    }
    dome(6, 18, 3);
    dome(18, 18, 3);
    dome(12, 17, 5);
    [[10, 15], [13, 14], [12, 16], [15, 16], [6, 17], [18, 17], [9, 17]].forEach((p, i) => {
      put(p[0], p[1], (i + Math.floor(f / 8)) % 6 ? "#ffd45e" : "#365a80");
    });
    // 魚影
    const x = 1 + Math.floor(f / 2);
    const wy = 7 + Math.round(Math.sin(ph * 2));
    for (const q of [[0, -1], [0, 1], [1, 0], [2, 0], [3, 0], [2, -1], [2, 1]]) {
      if (x + q[0] >= 3 && x + q[0] <= 21) put(x + q[0], wy + q[1], "#7ab0d8");
    }
    if (x + 3 <= 21) put(x + 3, wy, "#dff8ff");
    for (const b of [[5, 0], [16, 20], [9, 34]]) {
      const t = (f + b[1]) % 48, y = 18 - Math.floor(t / 3);
      if (y > 4) fx(b[0] + Math.round(Math.sin(t * 0.4) * 0.6), y, "#bfefff");
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return underwater_city_8bit;
},
function(){
const stalagmite_field_8bit = (() => {
  // 石筍の群れ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f, ph) {
    poly([[6, 3], [19, 3], [17, 5], [8, 5]], "#615260");
    rect(11, 5, 3, 2, "#dcc9b0"); put(12, 7, "#b7a08c"); put(9, 5, "#b7a08c"); put(16, 5, "#b7a08c");
    ell(12, 19.5, 9.4, 1.8, "#615260");
    line(5, 20, 19, 20, "#463a4a");
    function column(x, top, base, w) {
      part(() => {
        const h = base - top;
        for (let y = top; y <= base; y++) {
          const half = Math.round(0.3 + w * (y - top) / h);
          for (let dx = -half; dx <= half; dx++) {
            put(x + dx, y, dx < 0 ? "#fffaec" : dx === 0 ? "#f2e6cf" : "#b7a08c");
          }
          if ((y - top) % 4 === 3) line(x - half, y, x + half, y, "#dcc9b0");
        }
      }, "#4a3440");
    }
    column(6, 10, 18, 2);
    column(18, 9, 18, 2);
    column(12, 12, 19, 3);
    column(9, 16, 20, 1);
    column(16, 15, 20, 1);
    // 滴と先端の波紋
    const t = f % 24;
    if (t < 8) { fx(12, 8, "#8fd8ff"); if (t > 3) fx(12, 9, "#4fb0ee"); }
    else if (t < 13) { const y = 8 + Math.round((t - 8) * 0.8); fx(12, y, "#bfe8ff"); fx(12, y + 1, "#4fb0ee"); }
    else if (t < 21) {
      const r = 1 + Math.floor((t - 13) / 3);
      fx(12, 11, "#ffffff");
      fx(12 - r, 11, "#4fb0ee"); fx(12 + r, 11, "#4fb0ee");
      fx(12 - r + 1, 10, "#8fd8ff"); fx(12 + r - 1, 10, "#8fd8ff");
    }
    spark(f % 16 < 8 ? 20 : 3, f % 16 < 8 ? 7 : 12, "#ffe36a");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return stalagmite_field_8bit;
}
]);
