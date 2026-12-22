window.pixelBatch("3001-8bit",[
function(){
const daruma_doll_8bit = (() => {
  // だるま　12fps・48コマ
  const S = 22;
  const pal = { K: "#251728", a: "#7a0e22", b: "#b01228", c: "#d92a35", d: "#f2524a", e: "#ff8a74", o: "#ffd24a", n: "#c8841a", w: "#fff2e2", s: "#e6c4aa", x: "#ff9a8a", v: "#ffffff" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.15 * Math.sin(ph) + 0.025 * Math.sin(3 * ph);
    const look = th > 0.05 ? 1 : th < -0.05 ? -1 : 0;
    // 真っ赤な丸い胴
    ell(11, 11.5, 7.4, 7.9, ball("abcde"));
    // 裾の金の波文様
    for (let y = 17; y <= 19; y++) {
      for (let x = 3; x <= 19; x++) {
        if (g[y][x]) g[y][x] = y === 17 ? "n" : ((x + (y & 1) * 2) & 3) < 2 ? "o" : "n";
      }
    }
    // 金縁の白い顔
    ell(11, 10, 5.6, 5, (nx, ny) => (nx + ny > 0.55 ? "n" : "o"));
    ell(11, 10, 4.6, 4.1, (nx, ny) => (ny > 0.65 ? "s" : "w"));
    put(7, 10, "x"); put(15, 10, "x");
    // 目と太い眉
    for (const ex of [8, 13]) {
      rect(ex + look, 9, 2, 2, "K");
      put(ex + look, 9, "v");
    }
    for (const q of [[8, 7], [9, 7], [10, 7], [7, 8], [12, 7], [13, 7], [14, 7], [15, 8]]) put(q[0], q[1], "K");
    // 鼻とひげ
    put(11, 11, "s");
    for (const q of [[9, 12], [10, 12], [12, 12], [13, 12], [11, 13]]) put(q[0], q[1], "K");
    // 丸い底を支点に左右へコロンと傾く
    shear(0, 19, (y) => Math.round(th * (19 - y)));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return daruma_doll_8bit;
},
function(){
const omamori_charm_8bit = (() => {
  // お守り袋　12fps・48コマ
  const S = 24;
  const pal = { K: "#251728", A: "#341650", B: "#4e2478", C: "#6c36a2", D: "#8a52c4", o: "#ffcb3d", n: "#cf8d1e", p: "#fff3a8", W: "#ffffff", F: "#8a0f24", G: "#c3162f", H: "#ee3a45", I: "#ff7a78" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.12 * Math.sin(ph);
    const band = f < 34 ? -6 + 36 * f / 34 : -99;
    const lit = (x, y) => Math.abs(x + y * 0.55 - band) < 1.6;
    // 紫の錦織りの袋（首元をすぼめた形）
    rect(6, 11, 12, 10, (x, y) => {
      if (y === 20 && (x === 6 || x === 17)) return "";
      if (x === 6 || x === 17 || y === 20) return lit(x, y) ? "p" : x === 6 ? "o" : "n";
      if (y === 11) return lit(x, y) ? "p" : "o";
      if (x % 2 === 0 && (x + y) % 4 === 0) return lit(x, y) ? "W" : "o";
      return x <= 8 ? "D" : x <= 11 ? "C" : x <= 14 ? "B" : "A";
    });
    rect(7, 8, 10, 3, (x) => (x < 10 ? "D" : x < 13 ? "C" : "B"));
    // 赤い二重叶結びのひも
    rect(7, 9, 10, 1, (x) => (x < 10 ? "I" : "G"));
    for (const q of [[11, 3, "H"], [12, 3, "H"], [10, 4, "G"], [13, 4, "F"], [10, 5, "G"], [13, 5, "F"], [11, 6, "G"], [12, 6, "F"]]) put(q[0], q[1], q[2]);
    ell(8.5, 10, 1.8, 1.3, "G");
    ell(14.5, 10, 1.8, 1.3, "G");
    ell(11.5, 9.5, 2, 2, ball("FGHI"));
        // 上の結び目を支点に振り子のように揺れる
    shear(3, 21, (y) => Math.round(th * (y - 3)));
    // 金糸の模様がきらり
    if (f >= 20 && f < 29) {
      const r = [0, 1, 2, 2, 2, 1, 1, 0, 0][f - 20];
      if (r) star(14 + Math.round(th * 13), 16, r, "p", "W");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return omamori_charm_8bit;
},
function(){
const ema_plaque_8bit = (() => {
  // 絵馬　12fps・48コマ
  const S = 24;
  const pal = { K: "#251728", e: "#7a4a24", a: "#b57f4a", b: "#d9b27a", c: "#ecc98e", d: "#f8e2b4", h: "#3a2010", r: "#a81c38", s: "#e8526c", t: "#ff9aac", y: "#ffd24a", z: "#fff3a8", F: "#8a0f24", G: "#c3162f", H: "#ee3a45", I: "#ff7a78" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.09 * Math.sin(ph);
    const band = f < 40 ? -14 + 52 * f / 40 : -99;
    // 五角形の白木板
    poly([[11.5, 5.5], [18.5, 10.5], [18.5, 20.5], [4.5, 20.5], [4.5, 10.5]], "e");
    poly([[11.5, 7.5], [17.5, 11.5], [17.5, 19.5], [5.5, 19.5], [5.5, 11.5]], (x, y) => {
      let k = 2 + (x + y < 24 ? 1 : 0) - (x + y > 32 ? 1 : 0);
      if (y % 4 === 1 && x % 7 !== 3) k -= 1;
      const d = Math.abs(x + y * 0.8 - band);
      if (d < 1.5) k += 2; else if (d < 3.2) k += 1;
      return "abcd"[Math.max(0, Math.min(3, k))];
    });
    // 梅の紋
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      ell(11.5 + Math.cos(a) * 2.9, 15.5 + Math.sin(a) * 2.9, 1.9, 1.9, ball("rst"));
    }
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + Math.PI / 5 + i * Math.PI * 2 / 5;
      put(11.5 + Math.cos(a) * 2.2, 15.5 + Math.sin(a) * 2.2, "F");
    }
    ell(11.5, 15.5, 1.3, 1.3, ball("yyz"));
    // 穴と赤い結びひも
    put(9, 10, "h"); put(14, 10, "h");
    line(9, 10, 11, 4, "G"); line(14, 10, 12, 4, "G");
    rect(11, 3, 2, 2, "H"); put(11, 3, "I");
    // 赤いひもを支点に左右へ揺れる
    shear(3, 21, (y) => Math.round(th * (y - 3)));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return ema_plaque_8bit;
},
function(){
const omikuji_box_8bit = (() => {
  // おみくじ筒　12fps・48コマ
  const S = 24;
  const pal = { K: "#251728", a: "#2e1b14", b: "#46291d", c: "#5e3a2a", d: "#764a34", e: "#8e5c40", f: "#a87450", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", h: "#150b12", q: "#fff0b8", s: "#cfa65a", t: "#a8803c", u: "#d0283a", v: "#ff6a58", F: "#8a0f24", G: "#c3162f", H: "#ee3a45" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    let ty = 0, ext = 0;
    if (f < 16) ty = -Math.round(1.4 * Math.abs(Math.sin(f * Math.PI / 4)));
    if (f >= 18 && f < 42) ext = Math.round(3 * Math.sin((f - 18) * Math.PI / 24));
    // 六角柱の側面（左が明るく右が暗い）
    for (let x = 7; x <= 16; x++) {
      const nx = (x - 11.5) / 5, s = Math.sqrt(Math.max(0, 1 - nx * nx));
      const top = Math.floor(8 + 2.4 * s), bot = Math.floor(18.5 + 2 * s);
      const base = x <= 8 ? "e" : x <= 11 ? "d" : x <= 13 ? "c" : "b";
      for (let y = 8; y <= bot; y++) {
        let c = base;
        if (y === top + 1) c = "o";
        else if (y === top + 2) c = "n";
        else if (y === bot - 1) c = "n";
        else if (y === bot) c = "m";
        else if ((x === 9 || x === 14) && y > top + 2) c = "a";
        put(x, y, c);
      }
    }
    // 前面の朱の札
    rect(11, 13, 2, 6, (x) => (x === 11 ? "H" : "G"));
    put(11, 13, "o"); put(12, 13, "n");
    // 上面と丸い穴
    ell(11.5, 8, 5.1, 2.4, (nx, ny) => (ny > 0.1 ? "n" : "o"));
    ell(11.5, 8, 4.1, 1.6, (nx, ny) => (nx + ny < 0 ? "f" : "e"));
    ell(11.5, 8, 2.8, 1.2, "h");
    // 穴から顔を出す竹串（すっと伸びて戻る）
    const L = 3 + ext;
    rect(11, 8 - L, 2, L + 1, (x, y) => (y < 8 - L + 2 ? "u" : y % 4 === 0 ? "t" : x === 11 ? "q" : "s"));
    put(11, 8 - L, "v");
    // 筒が上下に小さく二度振られる
    shiftY(ty);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return omikuji_box_8bit;
},
function(){
const saisen_box_8bit = (() => {
  // 賽銭箱　12fps・48コマ
  const S = 24;
  const pal = { K: "#251728", a: "#2e1b14", b: "#46291d", c: "#5e3826", d: "#7a4a32", e: "#946042", f: "#b07a54", g: "#cc9468", h: "#120a10", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", W: "#ffffff" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ty = f === 14 || f === 15 ? 1 : 0;
    const lit = f >= 20 && f < 44 ? Math.floor((f - 20) / 4) % 5 : -1;
    // 右の側面
    for (let x = 17; x <= 21; x++) {
      const t = 12 - (x - 17), b = 20 - (x - 17);
      for (let y = t; y <= b; y++) put(x, y, y - t < 2 ? "d" : y > b - 2 ? "a" : x === 19 ? "a" : "b");
    }
    // 前面
    rect(3, 12, 14, 9, (x, y) => {
      const d = y - 12;
      if (d === 0) return "g";
      if (d <= 2) return x < 5 || x > 14 ? "e" : "f";
      if (d === 3) return "c";
      if (d >= 8) return d === 8 ? "d" : "b";
      if (x === 3) return "e";
      if (x === 16) return "c";
      if (x === 9 || x === 10) return "a";
      return x < 9 ? "c" : "b";
    });
    ell(9.5, 16.5, 2.5, 2.5, ball("mnop"));
    put(9, 16, "a"); put(10, 16, "a"); put(9, 17, "a"); put(10, 17, "a");
    put(4, 13, "o"); put(15, 13, "o");
    // 上面の格子（奥へ斜めに走る細い桟）
    for (let y = 8; y <= 11; y++) {
      const xl = 3 + (12 - y), xr = 16 + (12 - y);
      for (let x = xl; x <= xr; x++) {
        const xp = x - xl;
        let c;
        if (y === 8 || y === 11 || xp === 0 || xp === 13) c = y === 11 ? "g" : "f";
        else if (xp % 3 === 2) c = "h";
        else c = Math.floor(xp / 3) === lit ? "g" : xp % 3 === 0 ? "f" : "e";
        put(x, y, c);
      }
    }
    if (ty) shiftY(ty);
    // 上空から落ちてくる硬貨（格子の奥へ吸い込まれる）
    if (f < 12) {
      const cy = Math.round(5 + 6 * (f / 11) * (f / 11));
      const rx = Math.max(1, Math.round(2 * Math.abs(Math.cos(f * 0.8))));
      const shade = ball("mnop");
      ell(12, cy, rx, 2, (nx, ny, x, y) => (y > 9 ? "" : shade(nx, ny, x, y)));
    }
    if (f >= 12 && f <= 16) star(12, 8, [1, 2, 2, 1, 0][f - 12], "p", "W");
    if (f >= 44) star(12, 5, [1, 1, 2, 1][f - 44], "p", "W");
    if (f === 0) star(12, 5, 1, "p", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return saisen_box_8bit;
},
function(){
const shimenawa_rope_8bit = (() => {
  // しめ縄　12fps・48コマ
  const S = 24;
  const pal = { K: "#251728", a: "#7a4a10", b: "#b8791c", c: "#e0a63a", d: "#f6cf6a", e: "#fff0a8", W: "#ffffff", S: "#dfe6f2", T: "#aab6d2" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  const rad = (x) => {
    const u = Math.abs(x - 11.5) / 8.5;
    return 1.5 + 2.0 * Math.pow(Math.max(0, 1 - u * u), 1.1);
  };
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 中央が太く両端が細い、よりをかけた黄金色のわら縄
    for (let x = 3; x <= 20; x++) {
      const r = rad(x);
      for (let y = 0; y < S; y++) {
        const v = (y - 6) / r;
        if (Math.abs(v) > 1) continue;
        let k = v < -0.5 ? 4 : v < -0.1 ? 3 : v < 0.3 ? 2 : v < 0.7 ? 1 : 0;
        if (Math.floor((x + (y - 6) * 1.6) / 2.5) % 2 === 0) k -= 2;
        put(x, y, "abcde"[Math.max(0, Math.min(4, k))]);
      }
    }
    // 垂れる四枚の白い紙垂（左から右へ波打つ）
    [4, 9, 14, 19].forEach((bx, i) => {
      const y0 = Math.round(6 + rad(bx + 1));
      for (let r = 0; r < 12; r++) {
        
        const dx = Math.round(1.4 * (r / 11) * Math.sin(ph - i * 0.85 - r * 0.3));
        const fold = r % 4 === 3;
        const cols = fold ? "TT" : "WS";
        for (let k = 0; k < 2; k++) put(bx + k + dx, y0 + r, cols[k]);
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return shimenawa_rope_8bit;
},
function(){
const suzugane_bell_8bit = (() => {
  // 神社の鈴緒　12fps・48コマ
  const S = 24;
  const pal = { K: "#251728", a: "#6a3d0c", b: "#a3641a", c: "#d49a2c", d: "#ffc94a", e: "#fff0a0", F: "#7a0e22", G: "#c3162f", H: "#ee3a45", W: "#ffffff", S: "#dfe6f2", T: "#aab6d2" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const jit = f % 24 < 8 ? [0, 1, 0, -1, 0, 1, 0, -1][f % 24] : 0;
    const sweep = f < 30 ? -4 + 36 * f / 30 : -99;
    // 丸い真鍮の本坪鈴（小刻みに震えて光る）
    SH = (x, y) => Math.abs(x + y * 0.6 - sweep) < 1.8;
    ell(11.5 + jit, 6, 4.4, 3.6, ball("abcd"));
    SH = null;
    rect(9 + jit, 7, 6, 1, "K");
    put(11 + jit, 8, "a"); put(12 + jit, 8, "a");
    rect(9, 10, 6, 1, "c");
    rect(10, 10, 2, 1, "d");
    // 紅白の太い編み縄
    for (let y = 11; y <= 19; y++) {
      const red = Math.floor((y - 11) / 2) % 2 === 0;
      const cols = red ? "HGGF" : "WWST";
      for (let i = 0; i < 4; i++) put(10 + i, y, cols[i]);
    }
    for (let x = 9; x <= 14; x++) put(x, 20, x % 2 ? "G" : "W");
    // 縄がしなやかに左右へ大きく揺れる
    shear(11, 20, (y) => Math.round(4 * Math.sin(ph - (y - 10) * 0.18) * (y - 10) / 10));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return suzugane_bell_8bit;
},
function(){
const komainu_statue_8bit = (() => {
  // 狛犬　12fps・48コマ
  const S = 24;
  const pal = { K: "#251728", a: "#343a50", b: "#565d78", c: "#7b839d", d: "#a4abc2", e: "#cfd5e6", f: "#f0f3fa", m: "#3a1220", n: "#c93a4a", W: "#ffffff", p: "#ffe9a0" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sweep = -12 + 56 * f / N;
    SH = (x, y) => Math.abs(x * 0.8 + y * 0.6 - sweep) < 1.8;
    const R = ball("abcd");
    // 石の台座
    rect(3, 19, 18, 1, "e");
    rect(3, 20, 18, 1, (x) => (x < 10 ? "c" : x < 16 ? "b" : "a"));
    // 巻いたしっぽ
    ell(5, 15, 2.2, 2.6, R);
    ell(4.5, 11, 2, 2.2, R);
    ell(5.5, 7.8, 1.8, 1.8, R);
    // 体と後ろ脚・胸
    ell(9.5, 14.5, 5.5, 4.2, R);
    ell(7, 16, 3.5, 3, R);
    ell(13.5, 13, 3, 3.5, R);
    // 前脚（指の筋つき）
    rect(13, 14, 3, 5, (x) => (x < 14 ? "d" : "c"));
    ell(14.5, 18, 2.4, 1, R);
    put(14, 18, "a"); put(16, 18, "a");
    // 巻き毛のたてがみ
    const manes = [[11.5, 6, 2.6], [13.5, 3.5, 2.4], [10.5, 10, 2.5], [12.5, 13.5, 2.2], [17, 3.5, 2.1]];
    for (const m of manes) ell(m[0], m[1], m[2], m[2], R);
    for (const m of manes) { put(m[0] - 1, m[1] + 1, "a"); put(m[0] + 1, m[1], "a"); put(m[0], m[1] - 1, "a"); }
    // 頭と、口を開けた鼻先
    const H = ball("bcde");
    ell(16.5, 7.5, 4.2, 3.8, H);
    ell(19.5, 8, 2.4, 1.6, H);
    rect(18, 10, 4, 2, "m");
    put(18, 10, "W"); put(21, 10, "W"); put(19, 11, "n"); put(20, 11, "n");
    ell(19.5, 12.5, 2.2, 0.9, H);
    put(21, 7, "K");
    // 目と眉
    put(17, 6, "W"); put(18, 6, "K");
    line(15, 4, 19, 5, "a");
    SH = null;
    // 周囲に浮く光の粒
    const y0 = Math.round(18 - 13 * f / N), x0 = Math.round(21 + Math.sin(ph * 2));
    star(Math.min(21, x0), y0, f < 6 || f > 41 ? 0 : 1, "p", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return komainu_statue_8bit;
},
function(){
const jizo_statue_8bit = (() => {
  // お地蔵さま　12fps・48コマ
  const S = 24;
  const pal = { K: "#251728", a: "#3c4256", b: "#5a6178", c: "#7e869e", d: "#a6aec4", e: "#cdd3e4", f: "#eef1f8", F: "#7a0e22", G: "#c3162f", H: "#ee3a45", I: "#ff7a78" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const w = 3 * (0.5 - 0.5 * Math.cos(ph));
    const sweep = -14 + 60 * f / N;
    SH = (x, y) => Math.abs(x * 0.7 + y * 0.7 - sweep) < 1.8;
    // 台座
    rect(5, 19, 14, 1, "d");
    rect(5, 20, 14, 1, (x) => (x < 10 ? "c" : x < 15 ? "b" : "a"));
    // ゆるやかな鐘形の衣
    for (let y = 10; y <= 18; y++) {
      const hw = 3.5 + (y - 10) * 0.35;
      for (let x = Math.ceil(11.5 - hw); x <= Math.floor(11.5 + hw); x++) {
        const v = (x - (11.5 - hw)) / (2 * hw);
        let k = v < 0.25 ? 4 : v < 0.5 ? 3 : v < 0.75 ? 2 : 1;
        if (y > 14 && (x === 9 || x === 11 || x === 14)) k -= 2;
        if (SH(x, y)) k += 1;
        put(x, y, "abcdef"[Math.max(0, Math.min(5, k))]);
      }
    }
    // 丸い頭と耳
    ell(7.5, 7.5, 1.1, 2, "c");
    ell(15.5, 7.5, 1.1, 2, "b");
    ell(11.5, 6.5, 4.3, 4.3, ball("cdef"));
    SH = null;
    // おだやかな顔
    for (const q of [[9, 7], [10, 7], [13, 7], [14, 7]]) put(q[0], q[1], "K");
    put(11, 9, "G"); put(12, 9, "G");
    put(9, 8, "I"); put(14, 8, "I");
    // 首のひもと赤いよだれかけ（裾が左へふわりとなびく）
    rect(9, 10, 6, 1, "H");
    put(8 - Math.round(w * 0.6), 10, "G");
    for (let y = 11; y <= 15; y++) {
      const s = Math.round(w * (y - 10) / 5);
      const x0 = 9 - (y > 13 ? 1 : 0) - s, x1 = 14 + (y > 13 ? 1 : 0) - s;
      for (let x = x0; x <= x1; x++) put(x, y, x === x0 ? "H" : x === x1 ? "F" : "G");
    }
    // 合掌
    ell(11.5, 13.5, 1.8, 1.7, "e");
    put(11, 13, "c"); put(11, 14, "c");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return jizo_statue_8bit;
},
function(){
const inari_fox_statue_8bit = (() => {
  // お稲荷の狐像　12fps・48コマ
  const S = 24;
  const pal = { K: "#251728", a: "#707a98", b: "#9aa4bf", c: "#c4cce0", d: "#e2e7f3", e: "#f8faff", f: "#5a6482", F: "#7a0e22", G: "#c3162f", H: "#ee3a45", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff3a8", W: "#ffffff" };
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], SH = null;

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny, x, y) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    const k = Math.floor(v * n) + (SH && SH(x, y) ? 1 : 0);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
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
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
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
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const w = 1.6 * Math.sin(ph) + 1.6;
    const sweep = -12 + 56 * f / N;
    SH = (x, y) => Math.abs(x * 0.7 + y * 0.7 - sweep) < 1.8;
    const R = ball("bcde");
    // 台座
    rect(4, 19, 16, 1, "c");
    rect(4, 20, 16, 1, (x) => (x < 11 ? "b" : "a"));
    // ふさふさのしっぽ
    ell(5.5, 16.5, 2.8, 2.6, R);
    ell(4.5, 12.5, 2.3, 3, R);
    ell(5, 8.5, 2, 3, R);
    ell(7, 5.5, 1.6, 1.5, R);
    ell(8.5, 4.5, 1.1, 1, R);
    // 細身の体と前脚
    ell(9, 16, 4.2, 3.6, R);
    ell(11.5, 12.5, 3.2, 4.2, R);
    rect(13, 13, 2, 6, (x) => (x < 14 ? "e" : "d"));
    // 頭・耳・とがった口先
    poly([[11.5, 5.5], [11, 3], [14, 5]], "d");
    poly([[14, 5], [15.5, 2.5], [17, 5.5]], "e");
    ell(14.5, 8, 3.4, 3.1, R);
    poly([[17, 7], [21, 9.5], [20.5, 11], [16.5, 11]], (x, y) => (y < 9 ? "e" : "d"));
    put(21, 9, "K");
    put(15, 7, "K"); put(16, 7, "K");
    SH = null;
    // くわえた金の玉
    ell(19.5, 12.5, 1.6, 1.6, ball("mnop"));
    if (f >= 20 && f < 28) star(19, 12, [0, 1, 1, 1, 1, 1, 0, 0][f - 20], "p", "W");
    // 赤い前掛け（端が風に揺れる）
    rect(11, 10, 6, 1, "H");
    for (let y = 11; y <= 15; y++) {
      const s = Math.round(w * (y - 10) / 5);
      const x0 = 12 + s, x1 = 15 + s;
      for (let x = x0; x <= x1; x++) put(x, y, x === x0 ? "H" : x === x1 ? "F" : "G");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    SH = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return inari_fox_statue_8bit;
}
]);
