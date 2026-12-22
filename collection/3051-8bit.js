window.pixelBatch("3051-8bit",[
function(){
const shakuhachi_flute_8bit = (() => {
  // 尺八　12fps・48コマ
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

  const pal = { K: "#251728", a: "#3e220e", b: "#6a3d17", c: "#9a6226", d: "#c98f3f", e: "#ebbd6c", f: "#fbe3a0", i: "#24100a", W: "#fffaf0", g: "#fff7c8" };
  const body = [
    "....dc..",
    "..iWcb..",
    "..edcb..",
    "..eiib..",
    "..edcb..",
    ".dcbbba.",
    "..edcb..",
    "..eiib..",
    "..edcb..",
    "..edcb..",
    ".dcbbba.",
    "..edcb..",
    "..eiib..",
    "..edcb..",
    ".edddcb.",
    "edddcccb",
    ".bcccbb."
  ];
  function scene(f) {
    const ph = f * 2 * Math.PI / N, th = 0.08 * Math.sin(ph);
    art(body, 7, 2);
    shear(0, 19, (y) => rnd(th * (19 - y)));
    // 歌口付近のほのかな光
    star(7 + rnd(th * 16), 3, rnd(0.5 + 0.5 * Math.sin(ph)), "g", "f");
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
return shakuhachi_flute_8bit;
},
function(){
const biwa_lute_8bit = (() => {
  // 琵琶　12fps・48コマ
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

  const pal = { K: "#251728", j: "#e6b985", a: "#3a1a12", b: "#61301a", c: "#8c4a24", d: "#b56a32", h: "#a8743f", i: "#c8935a", n: "#2a1a1c", x: "#f3ead0", w: "#d8cba8", v: "#a89a78", y: "#fffaf0", s: "#e9eef7" };
  const AX = 0.66, AY = -0.75, PX = 0.75, PY = 0.66;
  function scene(f) {
    // 洋梨形の胴
    ell(9.8, 11.2, 3.4, 3.4, "abbc", 0.7);
    ell(6.9, 14.5, 5.1, 5.1, "abbc", 0.7);
    ell(7.3, 14.6, 3.3, 3.4, "hiij");
    put(10, 16.5, "n"); put(11, 15.8, "n"); put(4.6, 12.2, "n"); put(4.2, 13.3, "n");
    // 長い棹と後ろへ曲がった頭部
    line(10, 8.6, 15, 4, "c"); line(11, 8.6, 16, 4, "b");
    line(10, 9.6, 15, 5, "a");
    rect(14, 3, 3, 2, "b"); rect(12, 2, 3, 2, "c"); put(12, 4, "y"); put(15, 5, "y"); put(17, 4, "y"); put(11, 3, "y");
    // 弦の支え
    line(3.2, 16.8, 6.2, 19.2, "x"); line(3.6, 16.4, 6.6, 18.8, "w");
    // 四本の弦（撥のあと細かく震える）
    const vib = f >= 14 ? 1.3 * Math.exp(-(f - 14) * 0.17) : 0;
    for (let k = 0; k < 4; k++) {
      const off = (k - 1.5) * 2.4;
      const v = vib * Math.sin((f - 14) * (2.2 + k * 0.4) + k);
      const ax = 5.4 + PX * off, ay = 17 + PY * off, bx = 11.2 + PX * off * 0.4, by = 9.4 + PY * off * 0.4;
      const mx = (ax + bx) / 2 + PX * v, my = (ay + by) / 2 + PY * v;
      line(ax, ay, mx, my, "n"); line(mx, my, bx, by, "n");
    }
    // 象牙色の大きな撥
    let s = 4.5;
    if (f >= 4 && f < 14) s = 4.5 - 6 * sm((f - 4) / 10);
    else if (f >= 14 && f < 20) s = -1.5;
    else if (f >= 20 && f < 34) s = -1.5 + 6 * sm((f - 20) / 14);
    const cx = 9.5 + PX * s, cy = 12.2 + PY * s;
    const pt = (a, p) => [cx + AX * a + PX * p, cy + AY * a + PY * p];
    poly([pt(-3.6, 0), pt(3.6, 0), pt(1.4, 4.4), pt(-1.4, 4.4)], (x, y) => {
      const d = (x - cx) + (y - cy);
      return d > 3 ? "v" : d > 1 ? "w" : d < -1.5 ? "y" : "x";
    });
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
return biwa_lute_8bit;
},
function(){
const akabeko_toy_8bit = (() => {
  // 赤べこ　12fps・48コマ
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

  const pal = { K: "#251728", a: "#8c1422", b: "#c01e2c", c: "#e8383a", d: "#ff6a58", n: "#2e2034", x: "#f4f0f8", p: "#ffb0a0" };
  function spot(x, y) {
    put(x, y, "n"); put(x - 1, y, "x"); put(x + 1, y, "x"); put(x, y - 1, "x"); put(x, y + 1, "x");
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N, nod = 0.5 - 0.5 * Math.cos(2 * ph);
    // 奥の足
    rect(7, 15, 2, 3, "a"); rect(12, 15, 2, 3, "a"); put(7, 18, "n"); put(8, 18, "n"); put(12, 18, "n"); put(13, 18, "n");
    // しっぽ
    const tw = rnd(Math.sin(ph));
    line(3, 11, 2, 9 + tw, "n"); put(2, 8 + tw, "n");
    // 胴
    ell(8, 12.4, 5.4, 4.2, "abcd");
    rect(11, 8, 3, 6, "c");
    spot(5, 11); spot(9, 14);
    put(6, 9, "d"); put(7, 9, "d");
    // 手前の足
    rect(4, 15, 2, 3, "b"); rect(10, 15, 2, 3, "b"); put(4, 18, "n"); put(5, 18, "n"); put(10, 18, "n"); put(11, 18, "n");
    rect(4, 16, 2, 1, "x"); rect(10, 16, 2, 1, "x");
    // 首ふりの頭（右向き・こくりこくり）
    const dy = rnd(2 * nod), dx = rnd(0.6 * nod);
    ell(14 + dx, 9.6 + dy, 3.4, 3.2, "abcd");
    ell(16.6 + dx, 11.6 + dy, 1.8, 1.4, "p");
    put(17 + dx, 11.5 + dy, "n");
    put(12 + dx, 6 + dy, "x"); put(11 + dx, 5 + dy, "x");
    put(16 + dx, 6 + dy, "x"); put(17 + dx, 5 + dy, "x");
    put(10 + dx, 8 + dy, "a"); put(10 + dx, 9 + dy, "a");
    put(14 + dx, 9 + dy, "x"); put(15 + dx, 9 + dy, "n"); put(14 + dx, 8 + dy, "n");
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
return akabeko_toy_8bit;
},
function(){
const kokeshi_doll_8bit = (() => {
  // こけし　12fps・48コマ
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

  const pal = { K: "#251728", h: "#14101c", i: "#2a2234", j: "#433a52", s: "#d9a785", t: "#ecc7a2", u: "#f9ddbd", q: "#ff9a98", a: "#a8743a", b: "#c99a58", c: "#e6bd7c", d: "#f8dca4", r: "#8c1020", R: "#c82030", T: "#f04a50", U: "#ffc0b4", G: "#2e8a52", g: "#1c5a38", y: "#ffcb3d" };
  const flower = [".TRR.", "TRRRR", "RRyRr", "RRRRr", ".rRr."];
  const ring = [[1, 0], [2, 0], [3, 0], [4, 1], [4, 2], [4, 3], [3, 4], [2, 4], [1, 4], [0, 3], [0, 2], [0, 1]];
  const wood = "abcdddcb".split("");
  function scene(f) {
    const ph = f * 2 * Math.PI / N, th = 0.08 * Math.sin(ph);
    // 胴
    for (let y = 10; y <= 19; y++) {
      for (let x = 7; x <= 13; x++) {
        const i = x - 7;
        let c = ["b", "d", "d", "c", "c", "b", "a"][i];
        if (y <= 11 || y === 19) c = ["R", "T", "T", "R", "R", "r", "r"][i];
        else if (y === 17) c = ["g", "G", "G", "G", "G", "G", "g"][i];
        put(x, y, c);
      }
    }
    put(9, 10, "t"); put(10, 10, "u"); put(11, 10, "t");
    art(flower, 8, 12);
    put(7, 16, "G"); put(13, 16, "G");
    put(ring[(f >> 2) % 12][0] + 8, ring[(f >> 2) % 12][1] + 12, "U");
    // 頭
    ell(10, 6, 4.8, 3.8, "ijj");
    ell(10, 7.4, 3.5, 2.6, (nx, ny) => (ny > 0.55 ? "t" : "u"));
    put(8, 7, "h"); put(12, 7, "h"); put(7, 8, "q"); put(13, 8, "q"); put(10, 9, "R");
    shear(0, 19, (y) => rnd(th * (19 - y)));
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
return kokeshi_doll_8bit;
},
function(){
const temari_ball_8bit = (() => {
  // 手毬　12fps・48コマ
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

  const pal = { K: "#251728", A: "#0e1a3e", B: "#1b2f6a", C: "#2d4a96", D: "#4a6cc0", E: "#6a0e1e", F: "#a8182c", G: "#d82c3c", H: "#ff5a58", I: "#7a4e10", J: "#c28a1c", L: "#ffcb3d", M: "#fff09a", P: "#8892b8", Q: "#c0c8e4", R: "#f0f4ff", T: "#ffffff" };
  const CEN = [];
  for (let k = 0; k < 6; k++) {
    for (const la of [0.62, -0.62]) {
      const lo = Math.PI / 6 + k * Math.PI / 3;
      CEN.push([Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)]);
    }
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N, TILT = 0.5;
    const ca = Math.cos(ph), sa = Math.sin(ph), ct = Math.cos(TILT), st = Math.sin(TILT);
    const CX = 10.5, CY = 10.5, R0 = 8.3;
    ell(CX, CY, R0, R0, (nx, ny) => {
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const y1 = ny * ct - nz * st, z1 = ny * st + nz * ct;
      const qx = nx * ca + z1 * sa, qy = y1, qz = -nx * sa + z1 * ca;
      let col = 0;
      const ay = Math.abs(qy);
      if (ay < 0.1) col = 3; else if (ay < 0.16) col = 2;
      for (let k = 0; k < 3; k++) {
        const th = k * Math.PI / 3;
        const dd = Math.abs(qx * Math.cos(th) + qz * Math.sin(th));
        if (dd < 0.1) col = 3;
      }
      if (ay > 0.93) col = 3;
      for (const c of CEN) {
        const dp = qx * c[0] + qy * c[1] + qz * c[2];
        if (dp > 0.975) { col = 1; break; }
        if (dp > 0.935 && col === 0) { col = 2; break; }
      }
      const ramp = col === 0 ? "ABCD" : col === 1 ? "PQRT" : col === 2 ? "EFGH" : col === 3 ? "IJLM" : "PQRT";
      return pick(ramp, lit(nx, ny));
    });
    // 金糸のきらめき
    for (let i = 0; i < CEN.length; i++) {
      const c = CEN[i];
      const x1 = c[0] * ca - c[2] * sa, z1 = c[0] * sa + c[2] * ca, y1 = c[1];
      const ny = y1 * ct + z1 * st, nz = -y1 * st + z1 * ct;
      if (nz < 0.5) continue;
      if (0.5 + 0.5 * Math.sin(ph * 2 + i * 2.1) > 0.93) star(CX + x1 * R0, CY + ny * R0, 1, "M", "T");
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
return temari_ball_8bit;
},
function(){
const daruma_otoshi_8bit = (() => {
  // だるま落とし　12fps・48コマ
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
    K: "#251728", N: "#2e2034", W: "#ffffff", h: "#fff09a",
    a: "#1c5a38", b: "#2e8a52", c: "#5cc080", d: "#a0e8b0",
    e: "#a8741a", f: "#d9a028", g: "#ffcb3d",
    i: "#1c3a8a", j: "#2d5cc0", k: "#5c8ae8", l: "#a0c0ff",
    m: "#a8421a", n: "#e0702a", o: "#ff9a3c", p: "#ffcc80",
    q: "#6e0f1e", r: "#a3162a", s: "#d02432", t: "#ec3d3c", w: "#ecd2b8", x: "#fff0de",
    A: "#5a3216", B: "#8a5a2a", C: "#b8844a", D: "#dcae6e"
  };
  // 厚み3段の丸い木駒
  function disc(x, y, ramp) {
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 8; i++) {
        if (j !== 1 && (i === 0 || i === 7)) continue;
        put(x + i, y + j, j === 0 ? ramp[2] : j === 1 ? ramp[1] : ramp[0]);
      }
    }
    put(x + 1, y, ramp[3] || "W"); put(x + 2, y, ramp[3] || "W");
  }
  function scene(f) {
    const u = f / N;
    const ma = u < 0.3 ? 0.85 * (1 - sm(u / 0.3)) : u < 0.6 ? 0.85 * sm((u - 0.3) / 0.3) : 0.85;
    let dxb = 0;
    if (u >= 0.27 && u < 0.31) dxb = -2 * sm((u - 0.27) / 0.04);
    else if (u >= 0.31 && u < 0.62) dxb = -2 * (1 - sm((u - 0.31) / 0.31));
    const bx = rnd(dxb), dy = Math.abs(dxb) > 1 ? 1 : 0;
    disc(4, 17, "abcd");
    disc(4, 14, "efgh".replace("h", "g"));
    disc(4 + bx, 11, "ijkl");
    disc(4, 8 + dy, "mnop");
    // だるまの頭
    const hy = 4.7 + dy;
    ell(7.5, hy, 3.9, 3.0, "qrst");
    ell(7.5, hy + 0.7, 2.6, 1.9, "wx");
    put(6, hy + 0.3, "N"); put(9, hy + 0.3, "N");
    put(5, hy - 1, "N"); put(10, hy - 1, "N");
    put(6, hy + 2.3, "N"); put(9, hy + 2.3, "N");
    // 小槌
    part(() => {
      rect(12, 9, 3, 7, "C");
      rect(12, 9, 1, 7, "D"); rect(14, 9, 1, 7, "B");
      rect(12, 9, 3, 1, "A"); rect(12, 15, 3, 1, "A");
      rect(15, 12, 4, 2, "B"); rect(15, 12, 4, 1, "C");
    }, ma, 18.5, 12.5, 0, 0);
    if (u >= 0.28 && u < 0.36) star(12, 12, u < 0.32 ? 2 : 1, "W", "h");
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
return daruma_otoshi_8bit;
},
function(){
const paper_balloon_8bit = (() => {
  // 紙風船　12fps・48コマ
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
    K: "#251728", S: "#3a2430", W: "#fff6e8",
    a: "#a3162a", b: "#d02432", c: "#ff7a68",
    d: "#a8741a", e: "#e0a828", f: "#ffe066",
    g: "#1c3a8a", h: "#3a72d8", i: "#a8ccff",
    j: "#1c5a38", k: "#3ea060", l: "#9cecb0"
  };
  const RAMPS = ["abc", "def", "ghi", "jkl"];
  function scene(f) {
    const u = f / N;
    let hop = 0, s = 0;
    if (u < 0.6) hop = 3.6 * Math.sin(Math.PI * u / 0.6);
    else if (u < 0.76) s = Math.sin(Math.PI * (u - 0.6) / 0.16);
    else if (u < 0.9) s = -0.4 * Math.sin(Math.PI * (u - 0.76) / 0.14);
    const rx = 7.8 * (1 + 0.15 * s), ry = 6.6 * (1 - 0.2 * s);
    const cy = 19.4 - ry - hop;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const nx = (x - 10.5) / rx, ny = (y - cy) / ry;
        if (Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(ny), 2.4) >= 1) continue;
        const q = nx / Math.sqrt(Math.max(0.2, 1 - ny * ny * 0.75));
        const lon = Math.asin(q < -1 ? -1 : q > 1 ? 1 : q) + 0.55;
        const pos = (lon + Math.PI / 2) / (Math.PI / 4.2);
        const idx = Math.floor(pos), fr = pos - idx;
        const r = RAMPS[((idx % 4) + 4) % 4];
        put(x, y, fr < 0.1 || fr > 0.92 ? r[0] : pick(r, lit(nx * 0.85, ny * 0.85) + 0.12));
      }
    }
    put(10.5, Math.ceil(cy - ry) + 1, "S"); put(10.5, Math.floor(cy + ry) - 1, "S");
    put(6, cy - 3, "W"); put(6, cy - 2, "W"); put(7, cy - 4, "W");
    if (s > 0.25) { put(4, cy + ry - 1.5, "S"); put(17, cy + ry - 1.5, "S"); }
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
return paper_balloon_8bit;
},
function(){
const fukimodoshi_8bit = (() => {
  // 吹き戻し　12fps・48コマ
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
    K: "#251728", W: "#ffffff", w: "#d8d0e0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1c5a38", g: "#2e8a52", h: "#4cb870", i: "#8fe0a0",
    k: "#a8741a", l: "#d9a028", m: "#ffcb3d", n: "#ffe066"
  };
  function scene(f) {
    const u = f / N;
    const e = u < 0.1 ? 0 : u < 0.3 ? sm((u - 0.1) / 0.2) : u < 0.5 ? 1 : u < 0.8 ? 1 - sm((u - 0.5) / 0.3) : 0;
    const ls = 6 * e, rc = 5 - 1.6 * e, xe = 8 + ls;
    const ccx = xe + rc * 0.7, ccy = 10.5;
    // まっすぐ伸びた紙筒
    for (let x = 8; x <= Math.floor(xe + 1); x++) {
      for (let y = 9; y <= 12; y++) {
        const idx = ((x + y) >> 1) & 1;
        put(x, y, idx ? (y === 9 ? "n" : y < 12 ? "m" : "l") : (y === 9 ? "i" : y < 12 ? "h" : "g"));
      }
    }
    // 先端の渦巻き
    ell(ccx, ccy, rc, rc, (nx, ny, x, y) => {
      const r = Math.sqrt(nx * nx + ny * ny) * rc;
      if (r < 1.1) return "k";
      const w = (r / rc) * 2.3 + Math.atan2(ny, nx) / (2 * Math.PI) + e * 1.2;
      const idx = Math.floor(w * 2) & 1;
      if (w * 2 - Math.floor(w * 2) < 0.26) return idx ? "k" : "f";
      return pick(idx ? "lmn" : "ghi", lit(nx * 0.8, ny * 0.8) + 0.1);
    });
    // 赤い吹き口
    for (let x = 2; x <= 6; x++) {
      const y0 = x <= 4 ? 9 : 8, y1 = x <= 4 ? 12 : 13;
      for (let y = y0; y <= y1; y++) put(x, y, y === y0 ? "e" : y === y1 ? "b" : y === y1 - 1 ? "c" : "d");
    }
    for (let y = 9; y <= 12; y++) put(2, y, y === 12 ? "w" : "W");
    for (let y = 8; y <= 13; y++) put(7, y, y === 13 ? "w" : "W");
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
return fukimodoshi_8bit;
},
function(){
const otedama_bags_8bit = (() => {
  // お手玉　12fps・48コマ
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
    a: "#5e0e18", b: "#d02432", c: "#ff7a68",
    d: "#3a1a5a", e: "#8650b8", f: "#d8b0ff",
    g: "#14306a", h: "#3c82d8", i: "#b0dcff",
    p: "#ffcb3d", q: "#fff09a"
  };
  const RAMPS = ["abc", "def", "ghi"];
  function bag(cx, cy, kind) {
    const r = RAMPS[kind];
    for (let y = Math.floor(cy - 3.2); y <= Math.ceil(cy + 3.2); y++) {
      for (let x = Math.floor(cx - 4.2); x <= Math.ceil(cx + 4.2); x++) {
        const nx = (x - cx) / 4, ny = (y - cy) / 3, m = Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3);
        if (m >= 1) continue;
        if (m > 0.62) { put(x, y, r[0]); continue; }
        let c = lit(nx * 0.9, ny * 0.9) > 0.5 ? r[2] : r[1];
        if (kind === 0 && ((x + (y & 1) * 2) & 3) === 0 && (y & 1) === 0) c = "p";
        if (kind === 1 && ((x + y) & 3) === 0) c = "W";
        if (kind === 2 && (x & 1) === 0 && (y & 1) === 0) c = r[2];
        put(x, y, c);
      }
    }
    put(cx, cy, r[0]);
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const bags = [];
    for (let i = 0; i < 3; i++) {
      const th = ph + i * 2 * Math.PI / 3;
      bags.push({ x: 10.5 + 4.6 * Math.cos(th), y: 11.4 + 3.4 * Math.sin(th), k: i, d: Math.sin(th) });
    }
    bags.sort((p, q) => p.d - q.d);
    for (const b of bags) bag(rnd(b.x), rnd(b.y), b.k);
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
return otedama_bags_8bit;
},
function(){
const menko_discs_8bit = (() => {
  // めんこ　12fps・48コマ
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
    a: "#5e0e18", b: "#a3162a", c: "#d02432", d: "#ec3d3c",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#0e1a3e", k: "#1b2f6a", l: "#2d4a96", m: "#4a6cc0",
    y: "#8a6a48", z: "#d8c8a0"
  };
  function faceA(nx, ny) {
    const r = Math.sqrt(nx * nx + ny * ny), an = Math.atan2(ny, nx), L = lit(nx * 0.7, ny * 0.7);
    if (r > 0.82) return pick("jkl", L);
    if (r > 0.64) return pick("fgh", L + 0.1);
    if (r < 0.24) return pick("fgh", L + 0.2);
    const sec = Math.floor((an + Math.PI) / (2 * Math.PI) * 8);
    return pick((sec & 1) ? "abc" : "bcd", L);
  }
  function faceB(nx, ny) {
    const r = Math.sqrt(nx * nx + ny * ny), an = Math.atan2(ny, nx), L = lit(nx * 0.7, ny * 0.7);
    if (r > 0.82) return pick("abc", L);
    if (r > 0.64) return pick("fgh", L + 0.1);
    const rs = 0.62 * (0.4 + 0.6 * Math.pow(Math.abs(Math.cos(2.5 * (an + Math.PI / 2))), 1.4));
    if (r < 0.14) return pick("abc", L);
    return r < rs ? pick("fgh", L + 0.2) : pick("jkl", L);
  }
  function menko(cx, cy, R, c, side) {
    const ry = Math.max(R * Math.abs(c), 1.3);
    ell(cx, cy + 2, R, ry, "y");
    ell(cx, cy + 1, R, ry, "z");
    ell(cx, cy, R, ry, side ? faceB : faceA);
  }
  function scene(f) {
    const u = f / N;
    menko(8, 12.5, 5.2, 1, 1);
    let phi = 0, hop = 0;
    if (u >= 0.05 && u < 0.45) { const t = (u - 0.05) / 0.4; phi = Math.PI * sm(t); hop = 3 * Math.sin(Math.PI * t); }
    else if (u >= 0.45 && u < 0.55) phi = Math.PI;
    else if (u >= 0.55 && u < 0.95) { const t = (u - 0.55) / 0.4; phi = Math.PI + Math.PI * sm(t); hop = 3 * Math.sin(Math.PI * t); }
    else if (u >= 0.95) phi = 2 * Math.PI;
    const c = Math.cos(phi);
    menko(13.5, rnd(10.5 - hop), 5.2, c, c < 0 ? 1 : 0);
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
return menko_discs_8bit;
}
]);
