window.pixelBatch("3061-8bit",[
function(){
const fukuwarai_board_8bit = (() => {
  // 福笑い　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = {
    K: "#251728", N: "#251728",
    a: "#c8b4b8", b: "#e4d4d4", c: "#f6ecec", d: "#fffafa",
    h: "#14101c", i: "#2a2234", j: "#433a52", k: "#6a5a80",
    r: "#a01830", s: "#d82c44", t: "#ff5a68", v: "#e8a8a0", R: "#c82030", T: "#ff6a70"
  };
  function scene(f) {
    const ph = f * 2 * Math.PI / N, a = sm(0.5 - 0.75 * Math.cos(ph));
    const P = (k) => rnd(k * a);
    // 黒髪
    ell(11, 8.6, 7.4, 5.4, "hij");
    ell(4.8, 12, 1.8, 3.2, "hij");
    ell(17.2, 12, 1.8, 3.2, "hij");
    put(9, 4, "k"); put(10, 4, "k"); put(8, 5, "k");
    // おたふくの白い顔
    ell(11, 12.7, 6.6, 6.7, "bcd");
    line(11, 4, 11, 6, "h");
    // 福笑いのパーツ（ずれてからもとの笑顔へ）
    const bx = P(-2), by = P(-2);
    put(6 + bx, 9 + by, "N"); put(7 + bx, 8 + by, "N"); put(8 + bx, 8 + by, "N"); put(9 + bx, 9 + by, "N");
    const cx = P(1), cy = P(2);
    put(13 + cx, 9 + cy, "N"); put(14 + cx, 8 + cy, "N"); put(15 + cx, 8 + cy, "N"); put(16 + cx, 9 + cy, "N");
    const ex = P(1), ey = P(1);
    put(7 + ex, 12 + ey, "N"); put(8 + ex, 11 + ey, "N"); put(9 + ex, 12 + ey, "N");
    const fx = P(0), fy = P(-2);
    put(13 + fx, 12 + fy, "N"); put(14 + fx, 11 + fy, "N"); put(15 + fx, 12 + fy, "N");
    ell(5.8 + P(-1), 14.4 + P(1), 1.8, 1.2, "s");
    ell(16.2 + P(1), 14.4 + P(-2), 1.8, 1.2, "s");
    put(11 + P(1), 13 + P(-1), "v"); put(11 + P(1), 14 + P(-1), "v");
    const mx = P(1), my = P(1);
    ell(11 + mx, 17.4 + my, 2.6, 1.4, "R");
    put(10 + mx, 17 + my, "T");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return fukuwarai_board_8bit;
},
function(){
const kintsugi_bowl_8bit = (() => {
  // 金継ぎの器　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = {
    K: "#251728", W: "#ffffff",
    b: "#14204e", c: "#1f3470", d: "#2f4c96", e: "#4a6ec0", f: "#9ab4ee",
    g: "#8a6a48", h: "#b08c62", i: "#d4b080",
    l: "#c28a1c", m: "#ffcb3d", n: "#fff09a",
    o: "#060a1c", p: "#0e1636", q: "#18244e"
  };
  const PATHS = [[[13, 7], [12, 9], [14, 10], [12, 12], [13, 14], [11, 16]], [[12, 9], [10, 10], [9, 12]], [[12, 12], [10, 13], [9, 15]]];
  function scene(f) {
    const u = f / N;
    const p = u < 0.06 ? 0 : u < 0.72 ? (u - 0.06) / 0.66 : 1.2;
    const yl = 18 - 13 * p;
    // 藍色の胴
    for (let y = 7; y <= 16; y++) {
      const hw = 8.3 * Math.sqrt(1 - Math.pow((y - 7) / 10.4, 2));
      for (let x = Math.ceil(11 - hw); x <= Math.floor(11 + hw); x++) {
        const t = (x - (11 - hw)) / (2 * hw);
        let v = 1 - Math.abs(t - 0.3) * 1.5;
        if (y >= 15) v -= 0.15;
        put(x, y, t > 0.14 && t < 0.24 && y > 8 && y < 14 ? "f" : pick("bcde", v));
      }
    }
    // 口縁と内側
    ell(11, 7, 8.3, 2.2, "cdef");
    ell(11, 7.4, 7.2, 1.5, "opq");
    // 高台
    rect(8, 17, 7, 1, "h"); rect(8, 18, 7, 1, "g"); put(8, 17, "i"); put(9, 17, "i");
    // 金継ぎのひび割れ
    const saved = g;
    g = blank();
    for (const path of PATHS) for (let i = 1; i < path.length; i++) line(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], "m");
    const crack = g;
    g = saved;
    let best = null;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!crack[y][x] || !g[y][x]) continue;
        const d = Math.abs(y - yl);
        g[y][x] = d < 1 ? "W" : d < 2 ? "n" : (x + y) % 3 === 0 ? "l" : "m";
        if (!best || d < best[2]) best = [x, y, d];
      }
    }
    if (best && best[2] < 1.5 && yl > 6) star(best[0], best[1], 1, "n", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return kintsugi_bowl_8bit;
},
function(){
const edo_kiriko_8bit = (() => {
  // 江戸切子グラス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = {
    K: "#251728",
    a: "#aac4e8", b: "#cfe0f6", c: "#e8f2ff", d: "#ffffff",
    e: "#0a1440", f: "#14266e", g: "#1f3d9a", h: "#3563c8", i: "#6a96ec",
    j: "#b8d4ff", k: "#ffffff", l: "#8ab4f0"
  };
  const STAR = ["j.j.j", ".jjj.", "jjkjj", ".jjj.", "j.j.j"];
  function scene(f) {
    const u = f / N;
    const s0 = u < 0.08 ? -20 : u < 0.72 ? -14 + 29 * (u - 0.08) / 0.64 : 24;
    const band = (x, y) => Math.abs((x - 0.9 * y) - s0) < 1.7;
    for (let y = 5; y <= 18; y++) {
      const hw = 6.2 - 1.1 * (y - 5) / 13;
      for (let x = Math.ceil(11 - hw); x <= Math.floor(11 + hw); x++) {
        const nx = (x - 11) / hw;
        if (y > 17 + 1.0 * Math.sqrt(Math.max(0, 1 - nx * nx))) continue;
        const v = 1 - Math.abs(nx + 0.4) * 0.75, bd = band(x, y);
        let c;
        if (y <= 8 || y >= 17) c = bd ? "d" : pick("abcd", v * 0.9 + 0.1);
        else if (y === 9) c = ((x + y) & 1) ? pick("fgh", v) : pick("abc", v);
        else if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) c = bd ? "k" : "l";
        else c = bd ? "i" : pick("fgh", v * 0.9);
        put(x, y, c);
      }
    }
    ell(11, 5, 6.3, 1.5, "cdd");
    ell(11, 5.3, 5, 0.9, "bcb");
    // 星のカット
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        const ch = STAR[j][i];
        if (ch !== ".") put(9 + i, 11 + j, band(9 + i, 11 + j) && ch === "j" ? "k" : ch);
      }
    }
    if (Math.abs(s0 - (11 - 0.9 * 13)) < 2.5) star(11, 13, 2, "k", "j");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return edo_kiriko_8bit;
},
function(){
const lacquer_bowl_8bit = (() => {
  // 漆塗りの椀　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#0c0910", b: "#181320", c: "#2a2234", d: "#433a52", e: "#6a5c7e", f: "#a8a0c0",
    g: "#6a0e18", h: "#a8182a", i: "#d82e38", j: "#ff5a50",
    k: "#7a4e10", l: "#c28a1c", m: "#ffcb3d", n: "#fff09a"
  };
  const leaf = ["m.m.m", "mmmmm", ".mmm.", "..l.."];
  function scene(f) {
    const u = f / N;
    const L = rnd(2 * (u < 0.12 ? 0 : u < 0.38 ? sm((u - 0.12) / 0.26) : u < 0.56 ? 1 : u < 0.8 ? 1 - sm((u - 0.56) / 0.24) : 0));
    const cy = 11 - L;
    // 高台と椀の胴
    rect(8, 18, 7, 2, "c"); rect(8, 18, 7, 1, "d"); put(8, 18, "e");
    ell(11, 11, 7.8, 7, (nx, ny) => (ny < 0 ? null : pick("abcd", lit(nx * 0.95, ny * 0.95 - 0.28))));
    // 内側の朱
    ell(11, 11, 7.8, 2, "bcd");
    ell(11, 11.2, 6.6, 1.3, "ghi");
    // ふた
    ell(11, cy, 7.6, 4.3, (nx, ny) => (ny > 0 ? null : pick("abcd", lit(nx * 0.95, ny * 0.95 + 0.12))));
    rect(3, cy, 16, 1, "l");
    rect(4, cy + 1, 14, 1, "b");
    rect(9, cy - 5, 4, 1, "d"); rect(8, cy - 4, 6, 1, "c");
    art(leaf, 9, cy - 3);
    // 艶
    put(5, 13, "e"); put(5, 14, "e"); put(6, 16, "e");
    put(6, cy - 2, "e"); put(7, cy - 3, "f");
    if (L >= 2) star(17, cy - 1, 1, "n", "m");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return lacquer_bowl_8bit;
},
function(){
const tetsubin_kettle_8bit = (() => {
  // 南部鉄瓶　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = {
    K: "#251728", a: "#0e0e14", b: "#1a1a22", c: "#2a2a36", d: "#3e3e4c", e: "#58586a", f: "#7c7c92", g: "#a8a8bc",
    h: "#7a4e10", i: "#c28a1c", j: "#ffcb3d", s: "#f4f7fc", t: "#c4d0de"
  };
  const IRON = "abcdefg";
  function puff(x, y, r) {
    x = rnd(x); y = rnd(y);
    if (r > 0.95) { for (const q of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) post.push([x + q[0], y + q[1], q[0] + q[1] > 0 ? "t" : "s"]); }
    else if (r > 0.5) post.push([x, y, "s"], [x + 1, y, "t"]);
    else post.push([x, y, "s"]);
  }
  function scene(f) {
    const u = f / N;
    // つる（弧を描く鉄の持ち手）
    let bx = 4.2, by = 11, cx0 = 5.1, cy0 = 11;
    for (let k = 1; k <= 14; k++) {
      const an = Math.PI + Math.PI * k / 14;
      const x = 11 + 6.8 * Math.cos(an), y = 11 + 7.6 * Math.sin(an);
      line(bx, by, x, y, "f");
      line(cx0, cy0, 11 + 5.9 * Math.cos(an), 11 + 6.7 * Math.sin(an), "d");
      bx = x; by = y; cx0 = 11 + 5.9 * Math.cos(an); cy0 = 11 + 6.7 * Math.sin(an);
    }
    // 注ぎ口
    line(5, 15, 3, 12, "d"); line(6, 15, 4, 12, "e"); line(3, 12, 3, 9, "d"); line(4, 12, 4, 9, "e");
    put(3, 9, "a"); put(4, 9, "a");
    // 胴（あられ模様）
    ell(11, 13.4, 6.8, 5.4, (nx, ny, x, y) => {
      let k = Math.floor(lit(nx, ny) * 4.2) - 1;
      if ((y & 1) === 0 && ((x + ((y >> 1) & 1)) & 1) === 0) k++;
      return IRON[k < 0 ? 0 : k > 6 ? 6 : k];
    });
    // ふたとつまみ
    ell(11, 8.4, 3.8, 1.4, "cdef");
    rect(10, 6, 2, 2, "i"); put(10, 6, "j"); put(11, 7, "h");
    rect(4, 10, 2, 2, "d"); rect(17, 10, 2, 2, "c");
    put(6, 12, "g"); put(6, 13, "g"); put(7, 11, "f");
    // 湯気
    for (let k = 0; k < 4; k++) {
      const a = (u + k / 4) % 1;
      puff(3.5 + 1.3 * Math.sin(a * 6 + k * 1.3), 7.5 - 5.5 * a, 1.2 * Math.sin(Math.PI * a) + 0.3);
    }
    for (let k = 0; k < 2; k++) {
      const a = (u + k / 2 + 0.2) % 1;
      puff(15 + 1.2 * Math.sin(a * 5 + k), 6.5 - 3.5 * a, 0.9 * Math.sin(Math.PI * a) + 0.2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return tetsubin_kettle_8bit;
},
function(){
const chasen_whisk_8bit = (() => {
  // 茶筅　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = { K: "#251728", a: "#6a4a26", b: "#92683a", c: "#bc9060", d: "#dcb884", e: "#f2d8a6", f: "#fff0cc", g: "#3e2814", h: "#2a2a34" };
  const rad = (s) => 1.4 + 3.8 * Math.sin(Math.PI * Math.pow(s, 0.82));
  function scene(f) {
    const ph = f * 2 * Math.PI / N, T = 8;
    const spin = 4 * (2 * Math.PI / T) * (f / N), flex = 1 + 0.07 * Math.sin(2 * ph);
    // 持ち手
    for (let y = 3; y <= 9; y++) for (let x = 9; x <= 12; x++) put(x, y, y === 3 ? "e" : ["c", "e", "d", "b"][x - 9]);
    rect(9, 6, 4, 1, "b");
    // 穂先の芯
    for (let y = 10; y <= 19; y++) {
      const hw = rad((y - 10) / 9) * flex * 0.5;
      for (let x = Math.ceil(10.5 - hw); x <= Math.floor(10.5 + hw); x++) put(x, y, "g");
    }
    // 細かく割いた竹の穂（回転）
    const order = [];
    for (let k = 0; k < T; k++) order.push([k, Math.cos(2 * Math.PI * k / T + spin)]);
    order.sort((p, q) => p[1] - q[1]);
    for (const [k, z] of order) {
      const sn = Math.sin(2 * Math.PI * k / T + spin);
      let px = 10.5 + rad(0) * sn, py = 10;
      for (let y = 11; y <= 19; y++) {
        const x = 10.5 + rad((y - 10) / 9) * flex * sn;
        line(px, py, x, y, z < 0 ? "a" : pick("cdef", 0.3 + 0.35 * (-sn) + 0.3 * z));
        px = x; py = y;
      }
    }
    // 結い糸
    rect(8, 9, 5, 1, "h"); rect(9, 10, 3, 1, "h");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return chasen_whisk_8bit;
},
function(){
const natsume_caddy_8bit = (() => {
  // 棗　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#0c0910", b: "#181320", c: "#2a2234", d: "#433a52", e: "#6a5c7e", f: "#a8a0c0",
    g: "#7a4e10", h: "#c28a1c", i: "#ffcb3d", j: "#fff09a", k: "#2a1a14", l: "#44302a"
  };
  const CY = 11.6, HW = 6.4, HH = 7.4, CUT = 9.4;
  const inside = (x, y) => Math.pow(Math.abs((x - 10.5) / HW), 3.4) + Math.pow(Math.abs((y - CY) / HH), 3.4) < 1;
  const cloud = [".ii..", "iiiii", ".iiii"];
  const dust = [[15, 13], [8, 17], [14, 17], [7, 14], [16, 15]];
  function scene(f) {
    const u = f / N;
    const L = rnd(2 * (u < 0.14 ? 0 : u < 0.36 ? sm((u - 0.14) / 0.22) : u < 0.56 ? 1 : u < 0.8 ? 1 - sm((u - 0.56) / 0.24) : 0));
    // 身
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (y < CUT || !inside(x, y)) continue;
        put(x, y, pick("abcd", lit((x - 10.5) / HW * 0.95, (y - CY) / HH * 0.95)));
      }
    }
    // ふたとの隙間
    if (L > 0) {
      for (let y = Math.ceil(CUT - 0.5 - L); y < CUT; y++) for (let x = 5; x <= 16; x++) put(x, y, y === Math.ceil(CUT - 0.5 - L) ? "g" : "k");
      for (let y = Math.ceil(CUT - 0.5 - L); y < CUT; y++) put(5, y, "l");
    }
    // ふた
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const sy = y + L;
        if (sy >= CUT - 0.5 || !inside(x, sy)) continue;
        put(x, y, sy > CUT - 1.7 ? (x < 9 ? "i" : "h") : pick("abcd", lit((x - 10.5) / HW * 0.95, (sy - CY) / HH * 0.95)));
      }
    }
    // 金の雲と金粉
    art(cloud, 6, 12);
    art(cloud, 11, 15);
    art(cloud, 10, 5 + (L ? 0 : 1) - L + 1);
    for (const d of dust) if (g[d[1]][d[0]] && "abcd".indexOf(g[d[1]][d[0]]) >= 0) put(d[0], d[1], "h");
    put(6, 6 - L, "e"); put(6, 7 - L, "e"); put(5, 14, "e"); put(5, 15, "e");
    if (L >= 2) star(17, 8, 1, "j", "i");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return natsume_caddy_8bit;
},
function(){
const furoshiki_wrap_8bit = (() => {
  // 風呂敷包み　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = { K: "#251728", a: "#0a1238", b: "#142058", c: "#1e3380", d: "#2c4aa8", e: "#4466cc", f: "#7a98e8", p: "#b8d0ff", r: "#6ad0a0" };
  const curl = ["pp.", "p.p"];
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    // 上のしぼり
    for (let y = 7; y <= 11; y++) {
      for (let x = 4; x <= 17; x++) {
        const nx = (x - 10.5) / 6.4, ny = (y - 11.5) / 4.6;
        if (nx * nx + ny * ny >= 1) continue;
        const fold = Math.sin(Math.atan2(x - 10.5, y - 6) * 8);
        put(x, y, pick("bcde", 0.5 + 0.2 * fold - 0.1 * nx + 0.06 * Math.sin(x * 0.6 - ph)));
      }
    }
    // 箱を包んだ布
    for (let y = 11; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - 10.5) / 8.2, ny = (y - 15.2) / 4.8;
        if (Math.pow(Math.abs(nx), 5) + Math.pow(Math.abs(ny), 5) >= 1) continue;
        let v = 0.55 - 0.18 * ny - 0.14 * nx + 0.12 * Math.sin(x * 0.55 - ph);
        if (y === 11) v -= 0.2;
        if ((x === 6 || x === 15) && y > 12) v = 0.05;
        put(x, y, pick("bcde", v));
      }
    }
    // 唐草
    for (const q of [[4, 13], [9, 13], [13, 14], [6, 16], [11, 16], [15, 17], [3, 17]]) art(curl, q[0], q[1]);
    put(8, 17, "r"); put(14, 13, "r"); put(4, 16, "r");
    // 結び目と風に揺れる端
    for (const sd of [-1, 1]) {
      const w1 = 0.6 * Math.sin(ph + (sd < 0 ? 0.4 : 2.3)), w2 = 1.2 * Math.sin(ph + (sd < 0 ? 1.2 : 3.1));
      const bx = 10.5 + sd * 1, mx = 10.5 + sd * 3.4 + w1, tx = 10.5 + sd * 5.2 + w2;
      line(bx, 7, mx, 4.6, "e"); line(bx - sd, 8, mx - sd, 5.6, "d");
      line(mx, 4.6, tx, 3.2 + Math.abs(w2) * 0.4, "f"); line(mx - sd, 5.6, tx - sd, 4.2 + Math.abs(w2) * 0.4, "e");
    }
    ell(10.5, 7.5, 2.6, 2, "bcde");
    put(9, 7, "a"); put(10, 7, "a"); put(11, 7, "a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return furoshiki_wrap_8bit;
},
function(){
const wagasa_umbrella_8bit = (() => {
  // 番傘　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#a88c64", g: "#d0b488", h: "#ecd8ac", i: "#f8ecc8", j: "#fffaf0",
    k: "#4a2a14", l: "#5a3a1a", m: "#8a5a2a", n: "#b8844a", o: "#dcae6e", p: "#f4d8a0"
  };
  function scene(f) {
    const u = f / N, P = 12;
    const spin = (2 * Math.PI / 6) * u;
    // 柄
    rect(10, 14, 2, 6, "m"); rect(10, 14, 1, 6, "o"); put(11, 19, "l"); put(10, 19, "n");
    // 開いた傘（朱と生成りの和紙）
    ell(10.5, 10, 8.3, 7, (nx, ny) => {
      const r = Math.sqrt(nx * nx + ny * ny), an = Math.atan2(ny, nx);
      const sec = (an - spin) / (2 * Math.PI) * P;
      const idx = ((Math.floor(sec) % P) + P) % P, fr = sec - Math.floor(sec);
      const red = (idx & 1) === 0;
      let v = 0.8 - 0.5 * r - 0.3 * nx - 0.3 * ny + 0.14 * Math.sin(fr * Math.PI);
      if (r > 0.9) v -= 0.1;
      if ((fr < 0.1 || fr > 0.9) && r > 0.22) v = 0.02;
      return pick(red ? "abcde" : "fghij", v);
    });
    // 中心のろくろ
    ell(10.5, 10, 2.2, 1.8, "kmo");
    put(10, 9, "p");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wagasa_umbrella_8bit;
},
function(){
const hakama_skirt_8bit = (() => {
  // 袴　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const rnd = Math.round;
  let g = [], post = [];
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && c !== "." && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上から光が当たる球状の明るさ（0=暗 → 1=明）
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d) + 0.55) / 1.9;
  }
  // 楕円（c: 1文字=単色 / 暗→明の文字列=陰影 / 関数）。ang で回転
  function ell(cx, cy, rx, ry, c, ang) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) > 1) continue;
        const nx = ang ? dx / R : dx / rx, ny = ang ? dy / R : dy / ry;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c.length === 1 ? c : pick(c, lit(nx, ny)));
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
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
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
  function art(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 行ごとに横ずらし（傾き・揺れ）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 別レイヤーに描いて回転・移動してから重ねる
  function part(draw, a, cx, cy, dx, dy) {
    const base = g;
    g = blank();
    draw();
    const src = g;
    g = base;
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ux = x - dx - cx, uy = y - dy - cy;
        const sx = rnd(cx + ux * c + uy * s), sy = rnd(cy - ux * s + uy * c);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && src[sy][sx]) g[y][x] = src[sy][sx];
      }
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
      ctx.fillRect(rnd(q[0]), rnd(q[1]), 1, 1);
    }
  }

  const pal = { K: "#251728", a: "#10183a", b: "#1b2a5c", c: "#2a3f84", d: "#3f5aaa", e: "#6a86d0", f: "#9cb4ee", g: "#9aa4c0", h: "#d0d8ec", i: "#ffffff" };
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const sway = (y) => 1.1 * Math.sin(ph - (y - 5) * 0.3) * Math.min(1, (y - 5) / 14);
    // 深い紺のひだ
    for (let y = 5; y <= 19; y++) {
      const t = (y - 5) / 14, hw = 3.4 + 4.1 * Math.pow(t, 1.1), sw = sway(y);
      for (let x = Math.floor(10.5 + sw - hw); x <= Math.ceil(10.5 + sw + hw); x++) {
        const dx = x - 10.5 - sw;
        if (Math.abs(dx) > hw) continue;
        if (y > 17.6 + 0.9 * Math.sin(x * 1.2 - ph)) continue;
        if (y >= 12 && Math.abs(dx) < (y - 11.5) * 0.28) { put(x, y, "a"); continue; }
        const phs = dx / 2.4 + 100, fr = phs - Math.floor(phs), tri = fr < 0.5 ? fr * 2 : (1 - fr) * 2;
        let v = 0.3 + 0.5 * tri + 0.15 * t - 0.1 * (dx / 8);
        if (fr < 0.12) v = 0.05;
        put(x, y, pick("abcdef", v));
      }
    }
    // 腰板
    for (let y = 3; y <= 4; y++) for (let x = 7; x <= 14; x++) put(x, y, y === 3 ? (x < 11 ? "e" : "d") : "c");
    // 腰ひも
    const s1 = sway(13), s2 = sway(9);
    line(9.5, 5, 8.6 + s2, 9, "h"); line(8.6 + s2, 9, 8 + s1, 13, "g");
    line(11.5, 5, 12.4 + s2, 9, "h"); line(12.4 + s2, 9, 13 + s1, 13, "g");
    put(10, 4, "i"); put(11, 4, "h");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return hakama_skirt_8bit;
}
]);
