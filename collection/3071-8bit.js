window.pixelBatch("3071-8bit",[
function(){
const haori_jacket_8bit = (() => {
  // 羽織　12fps・48コマ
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

  const pal = { K: "#251728", a: "#16402a", b: "#225c3c", c: "#347a50", d: "#4e9c6c", e: "#82c89c", g: "#4a1020", h: "#7a1c34", i: "#a8304a", p: "#b0bcd0", q: "#e0e8f4", r: "#ffffff" };
  function scene(f) {
    const ph = f * 2 * Math.PI / N, op = 0.5 - 0.5 * Math.cos(ph), sw = Math.sin(ph);
    // 左右の四角い袂（風にふわりと広がる）
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? 3 : 15, cols = sd < 0 ? ["d", "c", "c", "b"] : ["c", "b", "b", "a"];
      for (let y = 5; y <= 15; y++) {
        const off = rnd(1.2 * op * (y - 5) / 10) * sd;
        for (let i = 0; i < 4; i++) {
          if (y === 15 && (i === 0 || i === 3)) continue;
          put(x0 + i + off, y, y === 15 ? "a" : cols[i]);
        }
      }
    }
    // 身頃
    const body = ["d", "d", "c", "c", "b", "b", "b", "a"];
    for (let y = 3; y <= 19; y++) for (let x = 7; x <= 14; x++) put(x, y, y === 19 ? "a" : body[x - 7]);
    // 折り返しの襟（赤い裏地）
    for (let y = 3; y <= 19; y++) {
      const x0 = y <= 6 ? 8 : 9, x1 = y <= 6 ? 13 : 12;
      for (let x = x0; x <= x1; x++) put(x, y, y === 19 ? "g" : ({ 8: "i", 9: "h", 10: "g", 11: "g", 12: "h", 13: "i" })[x]);
    }
    // 白い羽織紐
    put(8, 9, "r"); put(9, 9, "q"); put(8, 10, "q"); put(9, 10, "p");
    put(12, 9, "r"); put(13, 9, "q"); put(12, 10, "q"); put(13, 10, "p");
    line(9, 10, 10, 11.5, "q"); line(12, 10, 11, 11.5, "q");
    const tl = rnd(0.9 * sw);
    line(8.5, 11, 8.5 + tl, 13, "q"); put(8.5 + tl, 14, "r"); put(8.5 + tl, 15, "p");
    line(12.5, 11, 12.5 + tl, 13, "q"); put(12.5 + tl, 14, "r"); put(12.5 + tl, 15, "p");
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
return haori_jacket_8bit;
},
function(){
const zori_sandals_8bit = (() => {
  // 草履　12fps・48コマ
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
    K: "#251728", a: "#8a7040", b: "#b09a5c", c: "#d4c07c", d: "#ecdca0", e: "#fff4c8",
    f: "#14101c", g: "#2a2234", h: "#433a52",
    i: "#6e0f1e", j: "#a3162a", k: "#d02432", l: "#ec3d3c", m: "#ff9a88"
  };
  function zori(cx, cy, lift, u) {
    part(() => {
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const nx = (x - cx) / 3.7, ny = (y - cy - 0.4) / 7.4, m = Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.8);
          if (m >= 1) continue;
          if (m > 0.6) { put(x, y, pick("fgh", 0.45 - 0.2 * nx)); continue; }
          let v = 0.62 - 0.2 * nx - 0.1 * ny;
          if ((y & 1) === 0) v -= 0.16;
          put(x, y, pick("abcde", v));
        }
      }
      // 赤い縮緬の鼻緒（つやが走る）
      const hi = (u * 1.4) % 1;
      for (let i = 0; i <= 5; i++) {
        const t = i / 5, c = Math.abs(t - hi) < 0.17 ? "m" : "l";
        put(cx - 3 * t, cy - 3 + 4.2 * t, c); put(cx + 3 * t, cy - 3 + 4.2 * t, c);
        put(cx - 3 * t + 0.6, cy - 2 + 4.2 * t, "k"); put(cx + 3 * t - 0.6, cy - 2 + 4.2 * t, "k");
      }
      rect(cx - 1, cy - 4, 2, 2, "l"); put(cx - 1, cy - 4, "m");
      put(cx - 3, cy + 1.5, "i"); put(cx + 3, cy + 1.5, "i");
      if (lift) for (let y = 2; y <= cy - 3; y++) g[y - 1] = g[y].slice();
    }, 0, 0, 0, 0, 0);
  }
  function scene(f) {
    const u = f / N;
    const lift = (0.5 - 0.5 * Math.cos(2 * Math.PI * u)) > 0.55 ? 1 : 0;
    zori(6.5, 11.5, 0, u);
    zori(15, 11.5, lift, (u + 0.3) % 1);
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
return zori_sandals_8bit;
},
function(){
const tabi_socks_8bit = (() => {
  // 足袋　12fps・48コマ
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

  const pal = { K: "#251728", a: "#6a7298", b: "#9aa4cc", c: "#c8d0ec", d: "#eef2ff", e: "#ffffff", g: "#c28a1c", h: "#ffcb3d", i: "#fff09a", j: "#4a527a", k: "#343a5c" };
  function sample(lx, ly, dk) {
    const ank = lx >= 0 && lx <= 3 && ly >= 0 && ly <= 7;
    const nx = (lx - 4.5) / 5.4, ny = (ly - 8.2) / 3.0;
    const foot = Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(ny), 2.4) < 1;
    if (!ank && !foot) return "";
    if (ly >= 10) return "j";
    if (ly === 0) return "a";
    return pick("abcde", 0.86 - 0.3 * (lx - 4) / 5 - 0.2 * Math.max(0, (ly - 6) / 5) - dk);
  }
  function tabi(ox, oy, tt, k0, dk, spark) {
    if (spark) {
      // 手前の足袋の縁取り（奥の足袋と区別する）
      const m = new Set();
      for (let ly = 0; ly <= 11; ly++) for (let lx = 0; lx <= 9; lx++) if (sample(lx, ly - (lx >= 7 ? rnd(0.9 * tt) : 0), dk)) m.add((ox + lx) + "," + (oy + ly));
      for (const key of m) {
        const x = +key.split(",")[0], y = +key.split(",")[1];
        for (const q of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!m.has((x + q[0]) + "," + (y + q[1])) && g[y + q[1]] && g[y + q[1]][x + q[0]]) put(x + q[0], y + q[1], "a");
      }
    }
    for (let ly = 0; ly <= 11; ly++) {
      for (let lx = 0; lx <= 9; lx++) {
        const off = lx >= 7 ? rnd(0.9 * tt) : 0;
        put(ox + lx, oy + ly, sample(lx, ly - off, dk));
      }
    }
    line(ox + 7, oy + 8 + rnd(0.9 * tt), ox + 9, oy + 8 + rnd(0.9 * tt), "a");
    // 足首のこはぜ（金の小さな留め具）
    for (let k = 0; k < 3; k++) {
      put(ox + 1, oy + 1 + k * 2, k === k0 ? "i" : "h");
      put(ox + 1, oy + 2 + k * 2, "g");
    }
    if (spark) star(ox + 1, oy + 1 + k0 * 2, 1, "e", "i");
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const k0 = Math.floor(f / 4) % 3;
    tabi(10, 2, Math.sin(ph - 0.7), (k0 + 1) % 3, 0.15, false);
    tabi(2, 8, Math.sin(ph), k0, 0, true);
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
return tabi_socks_8bit;
},
function(){
const obi_bow_8bit = (() => {
  // 結び帯　12fps・48コマ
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
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a0a14", g: "#7a1020", h: "#a3162a",
    i: "#7a4e10", j: "#c28a1c", k: "#ffcb3d", l: "#fff09a"
  };
  function paint(x, y, v, m, s0) {
    const lite = Math.abs(x * 0.7 - y * 0.5 - s0) < 1.5 ? 0.3 : 0;
    if (m < 0.7 && ((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0) return pick("ijkl", v * 1.1 + lite + 0.1);
    return pick("abcde", v + lite * 0.7);
  }
  function scene(f) {
    const u = f / N, ph = f * 2 * Math.PI / N, s0 = -12 + 28 * u;
    // 垂れた帯先
    for (const sd of [-1, 1]) {
      const w = 0.8 * Math.sin(ph + (sd < 0 ? 0.4 : 2));
      for (let y = 12; y <= 19; y++) {
        const k = (y - 12.5) / 7, cx = 10.5 + sd * (1 + 0.85 * k) + w * k;
        for (let x = Math.ceil(cx - 1.8); x <= Math.floor(cx + 1.8); x++) {
          if (y === 19 && (x - cx) * sd > 0.5) continue;
          put(x, y, paint(x, y, 0.5 + 0.3 * (1 - Math.abs(x - cx) / 1.8) - 0.1 * k, 0.4, s0));
        }
      }
    }
    // 左右の大きな羽根
    for (const sd of [-1, 1]) {
      const fl = (sd < 0 ? 1 : -1) * Math.sin(ph);
      for (let x = 2; x <= 19; x++) {
        if ((x - 10.5) * sd < 0) continue;
        const dc = Math.abs(x - 10.5), d = (dc - 2.2) / 6.3;
        if (d < 0 || d > 1) continue;
        const hgt = 2.7 + 2.7 * d, cy = 9.3 + 0.8 * d + 0.8 * fl * d;
        for (let y = Math.floor(cy - hgt); y <= Math.ceil(cy + hgt); y++) {
          const ny = (y - cy) / hgt, m = Math.pow(Math.abs(ny), 2.4) + Math.pow(d, 5);
          if (m >= 1) continue;
          let v = 0.5 + 0.35 * (1 - Math.abs(ny)) - 0.2 * ny;
          if (m > 0.8) v -= 0.16;
          if (y === rnd(cy + 1.4) && d < 0.8) v = 0.05;
          put(x, y, paint(x, y, v, m, s0));
        }
      }
    }
    // 中央の結び目
    for (let y = 5; y <= 13; y++) {
      for (let x = 9; x <= 12; x++) {
        const c = ["h", "g", "g", "f"][x - 9];
        put(x, y, (y === 8 || y === 9) ? ["j", "k", "k", "i"][x - 9] : y === 7 || y === 11 ? "f" : c);
      }
    }
    if (Math.sin(ph * 2) > 0.9) star(10, 8, 1, "W", "l");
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
return obi_bow_8bit;
},
function(){
const kasa_hat_8bit = (() => {
  // 菅笠　12fps・48コマ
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
    K: "#251728", a: "#8a6c30", b: "#b08e46", c: "#d0aa5e", d: "#e8c878", e: "#f8e098", f: "#fff2bc",
    g: "#5a3a18", h: "#7a5226", i: "#a07236",
    j: "#6e0f1e", k: "#a3162a", l: "#d02432", m: "#ec3d3c", n: "#ff7a68"
  };
  function scene(f) {
    const ph = f * 2 * Math.PI / N, ta = 0.12 * Math.sin(ph);
    // 細かい編み目の円錐形
    for (let y = 3; y <= 14; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - 10.5) / 7.9, bot = 11.6 + 2.6 * Math.sqrt(Math.max(0, 1 - nx * nx));
        if (y > bot) continue;
        const hw = 7.9 * Math.pow(Math.min(1, (y - 2.6) / 9), 1.1);
        if (Math.abs(x - 10.5) > hw + 0.3) continue;
        const q = (y - 2.6) / (bot - 2.6), ring = Math.floor(q * 9), uu = (x - 10.5) / Math.max(hw, 1);
        if (bot - y < 1.3) { put(x, y, pick("ghi", 0.55 - 0.3 * uu)); continue; }
        let v = 0.66 - 0.3 * uu - 0.12 * q + ((ring & 1) ? 0.05 : -0.03);
        if ((ring & 1) && ((x + ring) & 1) === 0) v -= 0.1;
        put(x, y, pick("abcdef", v));
      }
    }
    put(10, 3, "h"); put(11, 3, "g");
    shear(0, 15, (y) => rnd(ta * (11 - y)));
    // 揺れる赤いあごひも
    const ax = 3 + rnd(ta * -1), bx = 18 + rnd(ta * -1), shift = 1.4 * Math.sin(ph - 0.9);
    let px = ax, py = 12;
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, x = ax + (bx - ax) * t + shift * Math.sin(Math.PI * t), y = 12 + 4.4 * 4 * t * (1 - t) * 0.9 + 0.4 * Math.sin(ph * 2) * Math.sin(Math.PI * t);
      line(px, py, x, y, k % 3 === 0 ? "m" : "l");
      px = x; py = y;
    }
    ell(px * 0 + (ax + bx) / 2 + shift, py * 0 + 16.4, 1.6, 1.2, "lmn");
    const mx = (ax + bx) / 2 + shift;
    line(mx - 1, 17.5, mx - 2 + shift * 0.4, 19, "k"); line(mx + 1, 17.5, mx + 2 + shift * 0.4, 19, "k");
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
return kasa_hat_8bit;
},
function(){
const tenugui_towel_8bit = (() => {
  // 手ぬぐい　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    W: "#ffffff", c: "#e6edf9", b: "#b9c8e6", j: "#2549a0", i: "#16306e"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function at(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function ok(x, y, only) {
    if (!only) return true;
    const o = at(x, y);
    return !!o && only.indexOf(o) >= 0;
  }
  function rect(x, y, w, h, c, only) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (ok(x + i, y + j, only)) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, only) {
    const fn = typeof c === "function" ? c : c.length > 1 ? ball(c) : () => c;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1 || !ok(x, y, only)) continue;
        put(x, y, fn(nx, ny, x, y));
      }
    }
  }
  function pts(x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const out = [];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      out.push([x0, y0]);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    for (const p of pts(x0, y0, x1, y1)) put(p[0], p[1], typeof c === "function" ? c(p[0], p[1]) : c);
  }
  function poly(p, c, only) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside && ok(x, y, only)) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function spr(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function tint(x, y, map) {
    const c = at(x, y);
    if (c && map[c]) put(x, y, map[c]);
  }
  // 行ごとに横ずらし（揺れ・傾きの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (x < x0 || x > x1 || y < y0 || y > y1) g[y][x] = "";
  }
  // 輪郭の外に載せるきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function steam(cols, f, ph, top) {
    cols.forEach((c, i) => {
      for (let y = c[1]; y >= top; y--) {
        if ((y + Math.floor(f / 3) + i * 2) % 4 > 2) continue;
        const x = c[0] + Math.round(1.2 * Math.sin(y * 0.8 - ph * 2 + i * 2.1));
        glint(x, y, y > top + 1 ? "W" : "Z");
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) {
          if (!pal[c]) throw new Error("bad color " + c);
          ctx.fillStyle = pal[c];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const wave = (y) => {
      const t = Math.max(0, Math.min(1, (y - 6) / 11));
      return 2.4 * t * t * (3 - 2 * t) * Math.sin(y * 0.5 - ph);
    };
    for (let y = 2; y <= 18; y++) {
      const o = Math.round(wave(y));
      const sl = wave(y + 1) - wave(y - 1);
      const s = sl > 0.6 ? 0 : sl < -0.6 ? 2 : 1;
      const py = y - 3;
      for (let u = 0; u < 10; u++) {
        if (y >= 17 && (u * 3 + y) % 4 === 0) continue;
        let c;
        if (y === 2) c = "W";
        else if (u === 0 || u === 9) c = s === 2 ? "j" : "i";
        else if (((u + py) & 3) === 0 || (((u - py) % 4) + 4) % 4 === 0) c = s === 0 ? "i" : "j";
        else c = "bcW"[s];
        put(6 + u + o, y, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tenugui_towel_8bit;
},
function(){
const inro_case_8bit = (() => {
  // 印籠　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#150f1e", b: "#2a1d3a", c: "#42325b", d: "#6a559a", e: "#9a86c4", f: "#cbbfe8",
    h: "#b27f16", i: "#f2b92c", j: "#ffe27a", r: "#85100f", s: "#c92a18", t: "#f45a38",
    u: "#ffa078", g: "#6e4b0a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function at(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function ok(x, y, only) {
    if (!only) return true;
    const o = at(x, y);
    return !!o && only.indexOf(o) >= 0;
  }
  function rect(x, y, w, h, c, only) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (ok(x + i, y + j, only)) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, only) {
    const fn = typeof c === "function" ? c : c.length > 1 ? ball(c) : () => c;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1 || !ok(x, y, only)) continue;
        put(x, y, fn(nx, ny, x, y));
      }
    }
  }
  function pts(x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const out = [];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      out.push([x0, y0]);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    for (const p of pts(x0, y0, x1, y1)) put(p[0], p[1], typeof c === "function" ? c(p[0], p[1]) : c);
  }
  function poly(p, c, only) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside && ok(x, y, only)) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function spr(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function tint(x, y, map) {
    const c = at(x, y);
    if (c && map[c]) put(x, y, map[c]);
  }
  // 行ごとに横ずらし（揺れ・傾きの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (x < x0 || x > x1 || y < y0 || y > y1) g[y][x] = "";
  }
  // 輪郭の外に載せるきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function steam(cols, f, ph, top) {
    cols.forEach((c, i) => {
      for (let y = c[1]; y >= top; y--) {
        if ((y + Math.floor(f / 3) + i * 2) % 4 > 2) continue;
        const x = c[0] + Math.round(1.2 * Math.sin(y * 0.8 - ph * 2 + i * 2.1));
        glint(x, y, y > top + 1 ? "W" : "Z");
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) {
          if (!pal[c]) throw new Error("bad color " + c);
          ctx.fillStyle = pal[c];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const sw = (y) => Math.round(1.3 * Math.sin(ph) * Math.max(0, 10 - y) / 8);
    // 朱の組みひも（輪と二本の足）
    const arch = [];
    for (let k = 0; k <= 12; k++) {
      const t = Math.PI * k / 12;
      arch.push([10.5 - 5.5 * Math.cos(t), 6 - 4 * Math.sin(t)]);
    }
    const cord = [];
    for (let k = 1; k < arch.length; k++) cord.push(...pts(arch[k - 1][0], arch[k - 1][1], arch[k][0], arch[k][1]));
    cord.push(...pts(5, 6, 9, 9), ...pts(16, 6, 12, 9));
    for (const p of cord) put(p[0] + sw(p[1]), p[1], (p[0] + p[1]) & 1 ? "s" : "t");
    // 黒漆の四段の胴
    for (let y = 9; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        const nx = (x - 10.5) / 6.2, ny = (y - 14.3) / 5.6;
        if (Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3) > 1) continue;
        if (y === 12 || y === 15 || y === 18) { put(x, y, x < 8 ? "j" : "i"); continue; }
        put(x, y, "abcd"[nx < -0.6 ? 3 : nx < -0.2 ? 2 : nx < 0.4 ? 1 : 0]);
      }
    }
    // 金の松
    line(6, 18, 9, 16, "h"); line(9, 16, 14, 13, "h");
    for (const t of [[7, 16], [13, 14]]) {
      put(t[0], t[1], "j"); put(t[0] - 1, t[1] - 1, "i"); put(t[0] + 1, t[1] - 1, "i"); put(t[0], t[1] - 1, "j");
      put(t[0] - 2, t[1], "i"); put(t[0] + 2, t[1], "i");
    }
    // 緒締め玉
    ell(10.5 + sw(8), 8.4, 2.1, 2, "rstu");
    // 斜めに渡る光沢
    const sweep = -2 + 24 * f / N;
    for (let y = 9; y <= 19; y++) for (let x = 4; x <= 17; x++) {
      if (Math.abs(x + y * 0.8 - sweep) < 0.9) tint(x, y, { a: "c", b: "d", c: "e", d: "f", h: "j", i: "j", g: "i" });
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return inro_case_8bit;
},
function(){
const goshuin_book_8bit = (() => {
  // 御朱印帳　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#8c2f55", b: "#c24f78", c: "#ee7ea0", d: "#ff9fbb", e: "#ffc1d3", W: "#ffffff",
    y: "#ffd24a", z: "#d99a1a", R: "#d02c3e", S: "#7a1f3c", t: "#fbf3dc", p: "#b9b2cf",
    q: "#dedaec", r: "#f7f4ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function at(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function ok(x, y, only) {
    if (!only) return true;
    const o = at(x, y);
    return !!o && only.indexOf(o) >= 0;
  }
  function rect(x, y, w, h, c, only) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (ok(x + i, y + j, only)) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, only) {
    const fn = typeof c === "function" ? c : c.length > 1 ? ball(c) : () => c;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1 || !ok(x, y, only)) continue;
        put(x, y, fn(nx, ny, x, y));
      }
    }
  }
  function pts(x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const out = [];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      out.push([x0, y0]);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    for (const p of pts(x0, y0, x1, y1)) put(p[0], p[1], typeof c === "function" ? c(p[0], p[1]) : c);
  }
  function poly(p, c, only) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside && ok(x, y, only)) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function spr(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function tint(x, y, map) {
    const c = at(x, y);
    if (c && map[c]) put(x, y, map[c]);
  }
  // 行ごとに横ずらし（揺れ・傾きの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (x < x0 || x > x1 || y < y0 || y > y1) g[y][x] = "";
  }
  // 輪郭の外に載せるきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function steam(cols, f, ph, top) {
    cols.forEach((c, i) => {
      for (let y = c[1]; y >= top; y--) {
        if ((y + Math.floor(f / 3) + i * 2) % 4 > 2) continue;
        const x = c[0] + Math.round(1.2 * Math.sin(y * 0.8 - ph * 2 + i * 2.1));
        glint(x, y, y > top + 1 ? "W" : "Z");
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) {
          if (!pal[c]) throw new Error("bad color " + c);
          ctx.fillStyle = pal[c];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph);
    const w = Math.round(9 - 5 * o);
    // 蛇腹の白いページ
    for (let y = 3; y <= 18; y++) {
      for (let x = 5; x <= 16; x++) {
        let c = (Math.floor((x - 5) / 3) & 1) ? "q" : "r";
        if (x > 5 && (x - 5) % 3 === 0) c = "p";
        if (x >= 15) c = (y & 1) ? "q" : "p";
        put(x, y, c);
      }
    }
    rect(11, 7, 3, 3, "R"); put(12, 8, "W");
    rect(8, 13, 5, 1, "p"); rect(8, 15, 4, 1, "p");
    // 背表紙
    rect(3, 2, 2, 18, (x) => (x === 3 ? "S" : "a"));
    for (const y of [5, 10, 15]) put(3, y, "z");
    // 桜柄の表紙（開くにつれて幅が縮む）
    const k = (9 - w) * 0.5;
    for (let i = 0; i < w; i++) {
      const x = 5 + i, u = i / w;
      const y0 = Math.round(2 + k * u), y1 = Math.round(19 - k * u);
      for (let y = y0; y <= y1; y++) {
        let c = ((x + y) & 1) ? "c" : "d";
        if (i === w - 1) c = "a";
        else if (y === y0) c = "e";
        else if (i === 0) c = "b";
        put(x, y, c);
      }
    }
    if (w >= 7) {
      rect(6, 4, 4, 7, (x, y) => (y === 4 || y === 10 || x === 6 || x === 9 ? "S" : "t"));
      put(7, 9, "R");
    }
    for (const fl of [[8, 15], [11, 13]]) {
      if (fl[0] + 1 > 4 + w - 2) continue;
      put(fl[0], fl[1], "y");
      put(fl[0] - 1, fl[1], "W"); put(fl[0] + 1, fl[1], "W"); put(fl[0], fl[1] - 1, "W"); put(fl[0], fl[1] + 1, "W");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return goshuin_book_8bit;
},
function(){
const andon_lamp_8bit = (() => {
  // 行灯　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#2e1a0e", b: "#4a2c16", c: "#6e4524", d: "#946138", e: "#b9844d", p: "#d8c28e",
    q: "#f2dc9c", r: "#ffe9a8", s: "#ffd36e", t: "#ffb349", R: "#a1141c", S: "#d62a2a",
    Y: "#fff08a", W: "#ffffff", O: "#ff6a1e"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function at(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function ok(x, y, only) {
    if (!only) return true;
    const o = at(x, y);
    return !!o && only.indexOf(o) >= 0;
  }
  function rect(x, y, w, h, c, only) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (ok(x + i, y + j, only)) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, only) {
    const fn = typeof c === "function" ? c : c.length > 1 ? ball(c) : () => c;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1 || !ok(x, y, only)) continue;
        put(x, y, fn(nx, ny, x, y));
      }
    }
  }
  function pts(x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const out = [];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      out.push([x0, y0]);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    for (const p of pts(x0, y0, x1, y1)) put(p[0], p[1], typeof c === "function" ? c(p[0], p[1]) : c);
  }
  function poly(p, c, only) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside && ok(x, y, only)) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function spr(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function tint(x, y, map) {
    const c = at(x, y);
    if (c && map[c]) put(x, y, map[c]);
  }
  // 行ごとに横ずらし（揺れ・傾きの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (x < x0 || x > x1 || y < y0 || y > y1) g[y][x] = "";
  }
  // 輪郭の外に載せるきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function steam(cols, f, ph, top) {
    cols.forEach((c, i) => {
      for (let y = c[1]; y >= top; y--) {
        if ((y + Math.floor(f / 3) + i * 2) % 4 > 2) continue;
        const x = c[0] + Math.round(1.2 * Math.sin(y * 0.8 - ph * 2 + i * 2.1));
        glint(x, y, y > top + 1 ? "W" : "Z");
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) {
          if (!pal[c]) throw new Error("bad color " + c);
          ctx.fillStyle = pal[c];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const fl = Math.sin(ph * 2 + 0.5) * 0.5 + Math.sin(ph * 3) * 0.3;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    // 和紙に広がる灯り
    for (let y = 5; y <= 14; y++) {
      for (let x = 7; x <= 14; x++) {
        const d = Math.sqrt((x - 10.5) * (x - 10.5) + (y - 11.5) * (y - 11.5) * 0.8);
        const r1 = 1.4 + pulse * 0.8 + fl * 0.5, r2 = 3.2 + pulse * 1.1 + fl * 0.6, r3 = 5 + pulse * 1.2, r4 = 6.8 + pulse;
        put(x, y, d < r1 ? "r" : d < r2 ? "s" : d < r3 ? "t" : d < r4 ? "p" : "q");
      }
    }
    rect(7, 7, 8, 1, "c");
    // 柱
    rect(5, 4, 2, 12, (x) => (x === 5 ? "d" : "b"));
    rect(15, 4, 2, 12, (x) => (x === 15 ? "d" : "b"));
    // 屋根と枠
    rect(8, 2, 6, 1, "e");
    rect(6, 3, 10, 1, "d");
    rect(5, 4, 12, 1, "c");
    rect(5, 15, 12, 1, "c");
    // ろうそくと炎
    rect(10, 13, 2, 2, (x) => (x === 10 ? "S" : "R"));
    const h = 3 + (fl > 0.1 ? 1 : 0) + (pulse > 0.75 ? 1 : 0);
    const sw = fl > 0.35 ? 1 : fl < -0.35 ? -1 : 0;
    for (let j = 0; j < h; j++) {
      const y = 12 - j;
      if (j === h - 1) { put(10 + (sw > 0 ? 1 : 0), y, "O"); continue; }
      const c = j === 0 ? "W" : j === 1 ? "Y" : "O";
      put(10 + (j > 1 ? sw : 0), y, c); put(11 + (j > 1 ? sw : 0), y, c);
    }
    // 引き出しと足
    rect(6, 16, 10, 3, (x, y) => (y === 16 ? "e" : y === 17 ? "d" : "c"));
    rect(10, 17, 2, 1, "a");
    rect(5, 19, 2, 1, "a"); rect(15, 19, 2, 1, "a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return andon_lamp_8bit;
},
function(){
const fusuma_doors_8bit = (() => {
  // 襖　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#150f1e", b: "#2a2038", c: "#46385e", d: "#6e5c8c", g: "#a5822a", h: "#d3a63c",
    i: "#f3d36a", j: "#fff3b0", m: "#e8cc84", n: "#f4e2a2", o: "#fff6cf", p: "#c9a85c",
    s: "#1c3a26", t: "#2f5e3c", u: "#4a8a52", v: "#7ab872", w: "#5a3a1c", y: "#0b0916",
    z: "#16122a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function at(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function ok(x, y, only) {
    if (!only) return true;
    const o = at(x, y);
    return !!o && only.indexOf(o) >= 0;
  }
  function rect(x, y, w, h, c, only) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (ok(x + i, y + j, only)) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, only) {
    const fn = typeof c === "function" ? c : c.length > 1 ? ball(c) : () => c;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1 || !ok(x, y, only)) continue;
        put(x, y, fn(nx, ny, x, y));
      }
    }
  }
  function pts(x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const out = [];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      out.push([x0, y0]);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    for (const p of pts(x0, y0, x1, y1)) put(p[0], p[1], typeof c === "function" ? c(p[0], p[1]) : c);
  }
  function poly(p, c, only) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside && ok(x, y, only)) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function spr(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function tint(x, y, map) {
    const c = at(x, y);
    if (c && map[c]) put(x, y, map[c]);
  }
  // 行ごとに横ずらし（揺れ・傾きの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function crop(x0, y0, x1, y1) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (x < x0 || x > x1 || y < y0 || y > y1) g[y][x] = "";
  }
  // 輪郭の外に載せるきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function steam(cols, f, ph, top) {
    cols.forEach((c, i) => {
      for (let y = c[1]; y >= top; y--) {
        if ((y + Math.floor(f / 3) + i * 2) % 4 > 2) continue;
        const x = c[0] + Math.round(1.2 * Math.sin(y * 0.8 - ph * 2 + i * 2.1));
        glint(x, y, y > top + 1 ? "W" : "Z");
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) {
          if (!pal[c]) throw new Error("bad color " + c);
          ctx.fillStyle = pal[c];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph);
    const d = Math.round(4 * Math.min(1, o * 1.35));
    // 奥の暗い空間
    rect(2, 2, 18, 18, (x, y) => ((x + y) % 5 === 0 ? "z" : "y"));
    const panel = (x0, back) => {
      for (let v = 0; v < 18; v++) {
        for (let u = 0; u < 9; u++) {
          const x = x0 + u, y = 2 + v;
          let c;
          if (v === 0 || v === 17 || u === 0 || u === 8) c = "b";
          else if (v === 1) c = "d";
          else {
            c = (x + y) % 7 === 0 ? "p" : "m";
            if (back ? (v === 4 || v === 5 || v === 14 || v === 15) : (v === 3 || v === 4 || v === 13 || v === 14)) c = "o";
            else if (v === (back ? 10 : 9)) c = "n";
          }
          put(x, y, c);
        }
      }
      if (back) {
        line(x0 + 3, 18, x0 + 3, 11, "w");
        ell(x0 + 3.5, 8.5, 2.8, 1.4, "stuv");
        ell(x0 + 5, 11.5, 2.3, 1.2, "stu");
        rect(x0 + 6, 12, 2, 2, (x, y) => (x === x0 + 6 && y === 12 ? "j" : y === 13 && x === x0 + 7 ? "h" : "i"));
      } else {
        line(x0 + 5, 14, x0 + 5, 17, "w");
        ell(x0 + 5, 13, 2.2, 1.1, "stu");
        rect(x0 + 1, 12, 2, 2, (x, y) => (x === x0 + 1 && y === 12 ? "j" : y === 13 && x === x0 + 2 ? "h" : "i"));
      }
    };
    panel(2, true);
    panel(11 - d, false);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return fusuma_doors_8bit;
}
]);
