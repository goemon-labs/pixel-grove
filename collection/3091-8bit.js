window.pixelBatch("3091-8bit",[
function(){
const stone_grain_mill_8bit = (() => {
  // 石臼　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#3a3d46", b: "#575b66", c: "#767b87", d: "#9aa0ac", e: "#bcc2cc", f: "#dde1e8",
    W: "#ffffff", q: "#2a2d34", g: "#2e7a2c", h: "#58b040", i: "#90dc60", j: "#cff59c",
    m: "#5a3a18", n: "#8a5a26", o: "#bc8440", p: "#e0aa5c"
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
    const phi = 1.45 * Math.sin(ph);
    const sp = (x, y) => (((x * 13 + y * 7) % 11) === 0 ? 1 : (((x * 5 + y * 17) % 13) === 0 ? -1 : 0));
    const stone = (k) => "abcdef"[Math.max(0, Math.min(5, k))];
    // 下の臼
    for (let x = 3; x <= 18; x++) {
      const nx = (x - 10.5) / 8, ey = 3 * Math.sqrt(Math.max(0, 1 - nx * nx));
      for (let y = Math.round(14 - ey); y <= Math.round(14 + ey + 2.5); y++) {
        let k = nx < -0.6 ? 4 : nx < -0.2 ? 3 : nx < 0.3 ? 2 : nx < 0.7 ? 1 : 0;
        k -= 1;
        if (y >= Math.round(14 + ey + 1.5)) k -= 1;
        put(x, y, stone(k + sp(x, y)));
      }
    }
    ell(10.5, 14, 8, 3, (nx, ny, x, y) => {
      const lit = -0.5 * nx - 0.5 * ny + 0.55;
      return stone((lit > 0.7 ? 5 : lit > 0.5 ? 4 : lit > 0.3 ? 3 : 2) + sp(x, y));
    });
    // 上の臼：側面
    for (let x = 4; x <= 17; x++) {
      const nx = (x - 10.5) / 6.5, ey = 2.4 * Math.sqrt(Math.max(0, 1 - nx * nx));
      for (let y = Math.round(9.5 - ey); y <= Math.round(9.5 + ey + 3); y++) {
        let k = nx < -0.6 ? 5 : nx < -0.2 ? 4 : nx < 0.3 ? 3 : nx < 0.7 ? 2 : 1;
        if (y >= Math.round(9.5 + ey + 2)) k -= 1;
        put(x, y, stone(k + sp(x, y)));
      }
      // 隙間のお茶粉
      const yb = Math.round(9.5 + ey + 3) + 1;
      if (Math.abs(nx) < 0.97) put(x, yb, ((Math.floor(x / 2) + f) % 4) < 2 ? "j" : ((f >> 1) & 1 ? "i" : "h"));
    }
    // 上の臼：上面（放射状の溝）
    ell(10.5, 9.5, 6.5, 2.4, (nx, ny, x, y) => {
      const d = Math.sqrt(nx * nx + ny * ny);
      if (d > 0.86) return "f";
      if (d < 0.22) return "q";
      const ang = Math.atan2(ny, nx) + phi;
      const s8 = ang / (Math.PI / 4);
      const fr = s8 - Math.floor(s8);
      const lit = -0.5 * nx - 0.5 * ny + 0.55;
      let k = lit > 0.7 ? 5 : lit > 0.5 ? 4 : lit > 0.3 ? 3 : 2;
      if (fr < 0.2) k -= 3;
      return stone(k);
    });
    // 回し棒
    const al = phi + 1.2;
    const bx = Math.round(10.5 + 6.5 * Math.cos(al)), by = Math.round(9.5 + 2.4 * Math.sin(al));
    for (let k = 0; k < 4; k++) { put(bx, by - k, "n"); put(bx - 1, by - k, "o"); }
    put(bx, by - 4, "n"); put(bx - 1, by - 4, "p");
    put(bx, by, "q");
    const sx = 4 + ((f * 14 / 12) % 14);
    glint(sx, 8 + Math.round(1.5 * Math.sin(sx * 0.4)), "W");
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
return stone_grain_mill_8bit;
},
function(){
const konpeito_candy_8bit = (() => {
  // 金平糖　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#b0405f", b: "#dc6a8b", c: "#ff98b2", d: "#ffc6d6", e: "#fff0f4", f: "#336fa6",
    g: "#5f9fd4", h: "#92c8f0", i: "#c4e4fa", j: "#eef9ff", l: "#b8801a", m: "#e8b032",
    n: "#ffd45a", o: "#ffe896", p: "#fff7cc", q: "#3f8c48", r: "#6cbc66", s: "#9cdc86",
    t: "#c8f0b4", u: "#eefae2", W: "#ffffff"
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
    const PINK = "abcde", BLUE = "fghij", YEL = "lmnop", GRN = "qrstu";
    const candy = [
      [10.5, 6.5, PINK], [6.5, 10.5, BLUE], [14.5, 10.5, YEL],
      [4.5, 14.5, YEL], [10.5, 14.5, GRN], [16.5, 14.5, PINK]
    ];
    candy.forEach((c, i) => {
      const dy = Math.round(1.0 * Math.sin(ph + i * 0.9));
      const cx = c[0], cy = c[1] + dy, ramp = c[2];
      ell(cx, cy, 3, 3, ramp);
      // 角（とげ）
      put(cx - 0.5, cy - 3.5, ramp[2]); put(cx + 0.5, cy + 3.5, ramp[1]);
      if (cx - 3.5 >= 2) put(cx - 3.5, cy + 0.5, ramp[2]);
      if (cx + 3.5 <= 19) put(cx + 3.5, cy - 0.5, ramp[1]);
      put(cx - 2, cy + 1, ramp[1]); put(cx + 1, cy - 2, ramp[3]);
      // 順番にきらりと輝く
      const t = ((f - i * 4) % 24 + 24) % 24;
      if (t < 4) sparkle(cx - 1, cy - 1, 1, "W", ramp[4]);
    });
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
return konpeito_candy_8bit;
},
function(){
const nerikiri_sweet_8bit = (() => {
  // 練り切り　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#b04a6c", b: "#d4688a", c: "#ee90ac", d: "#f9b8cc", e: "#fdd8e2", f: "#fff0f4",
    s: "#8a3250", t: "#a64262", y: "#ffd84a", z: "#d9a01e", Y: "#fff3a0", o: "#ff9a2e",
    W: "#ffffff"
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
    const CX = 10.5, CY = 9.5;
    const petals = (dy, side) => {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const dx = x - CX, dyy = y - (CY + dy);
        const r = Math.sqrt(dx * dx + dyy * dyy);
        const th = Math.atan2(dyy, dx);
        const u = 5 * (th + Math.PI / 2) / (Math.PI * 2);
        const fr = u - Math.round(u);
        const R = 5.4 + 2.6 * (0.5 + 0.5 * Math.cos(fr * Math.PI * 2));
        if (r > R) continue;
        if (Math.abs(fr) < 0.075 && r > R - 2.3) continue;
        if (side) { put(x, y, r > R - 1.1 ? "s" : "t"); continue; }
        const t = r / R;
        const lit = -0.3 * dx / 8 - 0.35 * dyy / 8;
        let k = t < 0.3 ? 5 : t < 0.5 ? 4 : t < 0.68 ? 3 : t < 0.85 ? 2 : t < 0.95 ? 1 : 0;
        if (lit > 0.12) k = Math.min(5, k + 1);
        if (lit < -0.12) k = Math.max(0, k - 1);
        if (Math.abs(Math.abs(fr) - 0.5) < 0.05 && r > 3) k = Math.max(0, k - 2);
        put(x, y, "abcdef"[k]);
      }
    };
    petals(2, true); petals(1, true); petals(0, false);
    // 花びらを渡る光沢
    const ga = ph - 1.2;
    const gx = Math.round(CX + 5.2 * Math.cos(ga)), gy = Math.round(CY + 5 * Math.sin(ga));
    if ("cdef".indexOf(at(gx, gy)) >= 0 && at(gx, gy)) put(gx, gy, "W");
    const gx2 = Math.round(CX + 5.2 * Math.cos(ga + 3.14)), gy2 = Math.round(CY + 5 * Math.sin(ga + 3.14));
    if (at(gx2, gy2) && "cdef".indexOf(at(gx2, gy2)) >= 0) put(gx2, gy2, "W");
    // 中央の黄色い芯
    const pu = 0.5 + 0.5 * Math.sin(ph * 2);
    ell(CX, CY, 2.5, 2.5, "zzyY");
    put(CX - 0.5, CY - 0.5, pu > 0.5 ? "Y" : "o");
    if (pu > 0.85) glint(CX, CY - 4, "Y");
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
return nerikiri_sweet_8bit;
},
function(){
const osechi_jubako_8bit = (() => {
  // おせちの重箱　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#140e1c", b: "#261b34", c: "#3d2e52", d: "#5c4a7c", g: "#7a5410", h: "#c08a1c",
    i: "#f2c43a", j: "#ffe88a", k: "#fff8cc", W: "#ffffff", A: "#c8841a", B: "#f0b83a",
    C: "#ffe070", D: "#fff3a8", E: "#8a4a10", R: "#a31a24", S: "#e03a3a", T: "#ff7a6a",
    P: "#fbe8e4", Q: "#ffffff", U: "#1a1226", V: "#3a2c58", X: "#7a68a8", Y: "#d8cef0",
    m: "#c8281c", n: "#f05a38", p: "#7a1410", u: "#ffe0c0"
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
    // 手前の壁
    rect(2, 16, 18, 4, (x, y) => (y === 16 ? "j" : x < 4 ? "d" : x < 8 ? "c" : "b"));
    ell(10.5, 18, 1.5, 1.5, "ghij");
    // 重箱の縁と内側の赤漆
    rect(2, 3, 18, 13, (x, y) => (y === 3 ? "j" : x === 2 || x === 19 ? "i" : y === 15 ? "g" : "b"));
    rect(3, 4, 16, 11, (x, y) => ((x + y) % 7 === 0 ? "c" : "b"));
    // 仕切り
    rect(10, 4, 2, 11, (x) => (x === 10 ? "i" : "g"));
    rect(3, 9, 7, 1, "h"); rect(12, 9, 7, 1, "h");
    // 伊達巻
    ell(5, 6.2, 2.2, 2.2, "EABC"); put(5, 6, "E"); put(4, 5, "D");
    ell(8.2, 6.4, 1.7, 1.7, "EABC"); put(8, 6, "E");
    // 紅白かまぼこ
    [[12, 0], [14, 1], [16, 0]].forEach((s) => {
      const red = s[1] === 0;
      rect(s[0], 5, 2, 4, (x, y) => (y === 5 ? (red ? "T" : "Q") : y === 8 ? (red ? "p" : "u") : red ? (x === s[0] ? "S" : "R") : "P"));
    });
    // 黒豆
    [[3, 10], [6, 10], [4, 12], [7, 12]].forEach((b) => {
      put(b[0], b[1], "Y"); put(b[0] + 1, b[1], "X"); put(b[0], b[1] + 1, "V"); put(b[0] + 1, b[1] + 1, "U");
    });
    // 海老
    spr([
      "..TSST.",
      ".TSmmSS",
      "TSm..mS",
      "SR....R",
      "pR....."
    ], 12, 10);
    // 照りのきらめき
    const t1 = f % 24;
    if (t1 < 4) sparkle(4, 11, 1, "W", "Y");
    if (t1 >= 8 && t1 < 12) sparkle(15, 11, 1, "W", "T");
    if (t1 >= 16 && t1 < 20) sparkle(14, 7, 1, "W", "Q");
    glint(3 + Math.round(14 * f / 23), 3, "k");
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
return osechi_jubako_8bit;
},
function(){
const ozoni_soup_8bit = (() => {
  // お雑煮　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#14101c", b: "#262036", c: "#3e3454", d: "#5e5078", e: "#8a7aa8", r: "#5e0c16",
    s: "#9a1424", t: "#d02a30", u: "#f05a48", g: "#8a5a12", h: "#d0a02a", i: "#ffe27a",
    m: "#b88a30", n: "#e0b850", o: "#f6dc86", p: "#fff2b8", W: "#ffffff", x: "#f0eee8",
    y: "#d8d4cc", z: "#b8b2a6", T: "#a8682a", U: "#c88a44", C: "#c8481a", D: "#f07828",
    E: "#ffa850", G: "#2f7a30", H: "#58b048", J: "#98dc70", Z: "#eef4fa"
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
    const bob = Math.round(Math.sin(ph));
    // 椀の胴（黒漆）
    for (let y = 10; y <= 17; y++) {
      const t = (y - 9.5) / 10;
      const hw = 8.5 * Math.sqrt(1 - 0.88 * t * t);
      for (let x = Math.ceil(10.5 - hw); x <= Math.floor(10.5 + hw); x++) {
        const nx = (x - 10.5) / hw;
        let k = nx < -0.65 ? 4 : nx < -0.3 ? 3 : nx < 0.25 ? 2 : nx < 0.7 ? 1 : 0;
        if (y === 12) { put(x, y, "g"); continue; }
        put(x, y, "abcde"[k]);
      }
    }
    ell(10.5, 15, 1.6, 1.4, "hhi");
    rect(7, 18, 8, 2, (x, y) => (y === 18 ? "d" : "c"));
    // 口縁・朱の内側・お出汁
    ell(10.5, 9.5, 8.6, 3.1, "bcd");
    ell(10.5, 9.7, 7.5, 2.4, "rstu");
    ell(10.5, 10, 6.7, 1.9, "mnop");
    // 具材
    for (const p of [[6, 9], [5, 10], [7, 10], [6, 11], [6, 10]]) put(p[0], p[1], p[0] === 6 && p[1] === 10 ? "E" : "D");
    put(14, 10, "H"); put(15, 10, "J"); put(15, 9, "H"); put(14, 11, "G");
    // 丸餅
    const my = 7.8 + bob * 0.6;
    ell(10.5, my + 0.8, 4, 2.8, "zyxWW");
    put(9, my, "U"); put(10, my - 0.5, "T"); put(12, my + 1.5, "U");
    // 手前の縁
    for (let y = 6; y <= 13; y++) for (let x = 1; x <= 20; x++) {
      const a = (x - 10.5) / 8.6, b = (y - 9.5) / 3.1, a2 = (x - 10.5) / 7.5, b2 = (y - 9.7) / 2.4;
      if (a * a + b * b > 1 || a2 * a2 + b2 * b2 < 1) continue;
      put(x, y, y > 9.6 ? "b" : "d");
    }
    steam([[8, 5], [11, 5], [14, 5]], f, ph, 2);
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
return ozoni_soup_8bit;
},
function(){
const oshiruko_bowl_8bit = (() => {
  // おしるこ　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#4a0a12", b: "#7a1220", c: "#ac1e2c", d: "#d83a3a", e: "#f46a56", f: "#ff9a80",
    g: "#8a5a12", h: "#d0a02a", i: "#ffe27a", m: "#3a0e0a", n: "#5e1c12", o: "#84301c",
    q: "#d07a50", W: "#ffffff", x: "#f4f0e8", y: "#d8d2c6", z: "#b4ad9e", T: "#a8682a",
    U: "#c88a44", V: "#e8b070", Z: "#eef4fa", R: "#5a1c28"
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
    const bob = Math.round(Math.sin(ph + 0.5));
    // 椀の胴（朱漆）
    for (let y = 10; y <= 17; y++) {
      const t = (y - 9.5) / 10;
      const hw = 8.5 * Math.sqrt(1 - 0.88 * t * t);
      for (let x = Math.ceil(10.5 - hw); x <= Math.floor(10.5 + hw); x++) {
        const nx = (x - 10.5) / hw;
        let k = nx < -0.65 ? 5 : nx < -0.3 ? 4 : nx < 0.25 ? 3 : nx < 0.7 ? 2 : 1;
        if (y >= 17) k -= 1;
        if (y === 12) { put(x, y, "g"); continue; }
        put(x, y, "abcdef"[Math.max(0, k)]);
      }
    }
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 1.5;
      put(10.5 + Math.cos(a) * 1.8, 15 + Math.sin(a) * 1.6, "i");
    }
    rect(7, 18, 8, 2, (x, y) => (y === 18 ? "d" : "c"));
    // 口縁・汁
    ell(10.5, 9.5, 8.6, 3.1, "abc");
    ell(10.5, 9.7, 7.5, 2.4, "bcde");
    ell(10.5, 10, 6.7, 1.9, "mnoo");
    // 小豆の粒
    for (const b of [[6, 10], [8, 11], [13, 11], [15, 10], [5, 9], [14, 8.5]]) put(b[0], b[1], "R");
    put(7, 9, "q");
    // 焼き餅
    const my = 6 + bob;
    rect(7, my + 3, 8, 3, (x, y) => (y >= my + 5 ? "z" : x < 9 ? "x" : "y"));
    rect(7, my, 8, 3, (x, y) => (((x + y * 2) % 5 === 0 || (x > 12 && y === my) || (x < 9 && y === my + 2)) ? "V" : "W"));
    put(10, my + 1, "U"); put(11, my + 1, "T"); put(9, my + 2, "U");
    // 手前の縁
    for (let y = 6; y <= 13; y++) for (let x = 1; x <= 20; x++) {
      const a = (x - 10.5) / 8.6, b = (y - 9.5) / 3.1, a2 = (x - 10.5) / 7.5, b2 = (y - 9.7) / 2.4;
      if (a * a + b * b > 1 || a2 * a2 + b2 * b2 < 1) continue;
      put(x, y, y > 9.6 ? "b" : "e");
    }
    steam([[8, 4], [11, 4], [14, 4]], f, ph, 2);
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
return oshiruko_bowl_8bit;
},
function(){
const roasted_sweet_potato_8bit = (() => {
  // 石焼き芋　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#3a0e30", b: "#5e1a4a", c: "#862a66", d: "#a8428a", e: "#c866a8", m: "#b8721a",
    n: "#e49a28", o: "#ffc03c", p: "#ffe070", q: "#fff0a8", W: "#ffffff", s: "#ff9a1c",
    t: "#b85808", Z: "#eef4fa", r: "#f6b86a"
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
    const piece = (cx, cy, rx, ry, ang, fib) => {
      const co = Math.cos(ang), si = Math.sin(ang);
      const prof = (nx) => ry * Math.pow(1 - nx * nx, 0.62) * (1 - 0.2 * nx);
      for (let y = 1; y <= 20; y++) for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * co + dy * si, ly = -dx * si + dy * co;
        const nx = lx / rx;
        if (Math.abs(nx) >= 1) continue;
        const hh = prof(nx);
        // 皮（下側の厚み）
        const sy = ly - 2;
        if (Math.abs(sy) < hh) {
          const ny = sy / hh;
          put(x, y, "abcde"[(ny > 0.5 ? 0 : ny > 0 ? 1 : ny > -0.5 ? 2 : 3) + (nx < -0.5 ? 1 : 0)]);
        }
      }
      for (let y = 1; y <= 20; y++) for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * co + dy * si, ly = -dx * si + dy * co;
        const nx = lx / rx;
        if (Math.abs(nx) >= 1) continue;
        const hh = prof(nx);
        if (Math.abs(ly) >= hh) continue;
        const ny = ly / hh;
        const d = Math.max(Math.abs(nx) * 0.9, Math.abs(ny));
        if (d > 0.78) { put(x, y, ny < 0 ? "d" : "c"); continue; }
        const lit = -0.3 * nx - 0.5 * ny + 0.45;
        let k = lit > 0.62 ? 5 : lit > 0.42 ? 4 : lit > 0.22 ? 3 : 2;
        if (d > 0.6) k -= 1;
        if (Math.round(ly * 1.1 + 1.2 * Math.sin(lx * 0.5 + fib)) % 3 === 0 && d < 0.6) k -= 1;
        put(x, y, "mnopq"[Math.max(0, Math.min(4, k - 1))]);
      }
    };
    piece(13, 9.5, 5.7, 2.8, 0.25, 2);
    piece(9, 13.5, 7, 3.3, -0.28, 0);
    // 蜜のつや
    put(4, 15, "s"); put(5, 15, "t"); put(10, 13, "s"); put(15, 9, "s");
    const spots = [[6, 12], [10, 12], [14, 8], [17, 10]];
    spots.forEach((p, i) => {
      const tt = (f - i * 5 + 24) % 24;
      if (tt < 4) sparkle(p[0], p[1], 1, "W", "q");
    });
    steam([[5, 9], [9, 8], [13, 5], [17, 6]], f, ph, 2);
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
return roasted_sweet_potato_8bit;
},
function(){
const nagashi_somen_8bit = (() => {
  // 流しそうめん　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#123d1e", b: "#1f5a2a", c: "#2f8040", d: "#4aa856", e: "#7fd070", f: "#b4eea0",
    g: "#d8f6c0", w: "#0e3a66", x: "#1a5c94", y: "#2f84bc", z: "#68b8e4", W: "#ffffff",
    n: "#dfe8f6", o: "#f8fbff", p: "#b4c4e0", q: "#8a9cc4"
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
    const th = 0.62, C = Math.cos(th), Sn = Math.sin(th);
    const bundles = [-11 + ((f / N) % 1) * 22, -11 + (((f / N) + 0.5) % 1) * 22];
    for (let y = 1; y <= 20; y++) for (let x = 1; x <= 20; x++) {
      const dx = x - 10.5, dy = y - 10.5;
      const u = dx * C + dy * Sn, v = -dx * Sn + dy * C;
      if (Math.abs(u) > 8.2 || v < -3.6 || v > 3.6) continue;
      let c;
      if (v < -2.4) c = v < -3.1 ? "g" : "f";
      else if (v < 1.2) {
        c = v < -1.6 ? "w" : v < -0.4 ? "x" : v < 0.6 ? "y" : "z";
        if ((((Math.round(u) - f) % 6) + 6) % 6 === 0 && (Math.round(v * 2) & 1)) c = "W";
        for (const bu of bundles) {
          if (Math.abs(u - bu) < 2.6 && Math.abs(u) < 7.4 && v > -2.2 && v < 0.9) {
            c = ((x * 2 + y * 3) % 5 === 0) ? "p" : v < -1 ? "o" : v < 0 ? "n" : "p";
          }
        }
      } else c = v < 1.9 ? "e" : v < 2.6 ? "d" : v < 3.2 ? "c" : "b";
      put(x, y, c);
    }
    // 水滴
    for (let i = 0; i < 2; i++) {
      const t = (f + i * 12) % 24;
      if (t < 8) glint(17 + i, 16 + Math.round(t * 0.4), t % 2 ? "z" : "W");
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
return nagashi_somen_8bit;
},
function(){
const sukiyaki_pot_8bit = (() => {
  // すき焼き鍋　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#14111a", b: "#262230", c: "#3c364a", d: "#5a5270", e: "#8a80a4", f: "#b8aed0",
    m: "#3a1808", n: "#5e280e", o: "#84401a", p: "#a85c28", R: "#a8121c", S: "#d83040",
    T: "#f06a74", P: "#ffe0e0", u: "#d8bd88", v: "#f2e2b4", w: "#fff4d8", x: "#a87030",
    y: "#7a4818", g: "#3c8a3c", h: "#74c460", i: "#b8ec94", s: "#4a2a14", t: "#7a4a22",
    l: "#a06a34", q: "#f4e8d0", B: "#e8a860", C: "#ffd89a", D: "#fff0c8", W: "#ffffff",
    Z: "#eef4fa"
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
    // 取っ手と胴
    rect(2, 9, 2, 2, (x, y) => (y === 9 ? "d" : "c"));
    rect(18, 9, 2, 2, (x, y) => (y === 9 ? "d" : "c"));
    for (let y = 10; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - 10.5) / 8.4, ny = (y - 11) / 7.6;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, "abcdef"[nx < -0.6 ? 4 : nx < -0.2 ? 3 : nx < 0.3 ? 2 : nx < 0.7 ? 1 : 0]);
      }
    }
    ell(10.5, 10, 8.4, 4.8, "bcdef");
    ell(10.5, 10.3, 7.4, 3.8, "a");
    ell(10.5, 10.6, 6.6, 3.2, "mnop");
    // 具材
    spr(["TTS.", "SPSR", ".RRR"], 5, 8);
    spr(["wwwv", "vvvv", "uuux", "xxyy"], 11, 8);
    rect(6, 12, 6, 1, "i"); rect(7, 13, 5, 1, "h");
    rect(14, 9, 3, 1, "i");
    ell(14.5, 12, 2, 1.4, "stll"); put(14, 12, "q"); put(15, 11, "q");
    // 煮汁のあわ
    [[9, 11], [12, 12], [8, 9], [16, 11]].forEach((b, i) => {
      const t = (f + i * 6) % 24;
      if (t < 3) put(b[0], b[1], "D");
      else if (t < 6) { put(b[0], b[1], "B"); put(b[0] - 1, b[1], "C"); put(b[0] + 1, b[1], "C"); put(b[0], b[1] - 1, "C"); }
      else if (t < 8) { glint(b[0] - 1, b[1] - 1, "D"); glint(b[0] + 1, b[1] - 1, "D"); }
    });
    steam([[7, 5], [11, 5], [15, 5]], f, ph, 2);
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
return sukiyaki_pot_8bit;
},
function(){
const amazake_cup_8bit = (() => {
  // 甘酒　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#6a3a24", b: "#8e5232", c: "#b06c40", d: "#cf8c58", e: "#e8aa72", f: "#f8c890",
    g: "#ffe0b8", s: "#5a3220", m: "#d8c8a8", n: "#ece0c4", o: "#f8f0dc", p: "#fffaec",
    W: "#ffffff", x: "#c8a838", y: "#e8cc58", z: "#fff08a", Z: "#eef4fa"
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
    const wob = Math.round(0.8 * Math.sin(ph));
    // 素焼きの湯飲みの胴
    for (let y = 9; y <= 17; y++) {
      const t = (y - 9) / 8;
      let hw = 7.4 - 2.2 * t;
      if (y === 17) hw -= 1;
      for (let x = Math.ceil(10.5 - hw); x <= Math.floor(10.5 + hw); x++) {
        const nx = (x - 10.5) / hw;
        let k = nx < -0.7 ? 5 : nx < -0.35 ? 4 : nx < 0.1 ? 3 : nx < 0.5 ? 2 : nx < 0.8 ? 1 : 0;
        const sp = (x * x * 3 + y * y * 5 + x * y * 7) % 29;
        if (sp === 0) { put(x, y, "s"); continue; }
        if (sp === 11) k = Math.min(6, k + 1);
        put(x, y, "abcdefg"[k]);
      }
    }
    rect(8, 18, 6, 2, (x, y) => (y === 18 ? "c" : x < 10 ? "b" : "a"));
    // 口縁と乳白色の甘酒
    ell(10.5, 8.5, 7.8, 2.8, "bcdef");
    ell(10.5, 8.8, 7.2, 2.3, "aab");
    ell(10.5, 9, 6.5, 1.9, "mnop");
    // さざ波
    const rr = ((f % 12) / 12) * 0.8 + 0.2;
    for (let y = 6; y <= 12; y++) for (let x = 3; x <= 18; x++) {
      const nx = (x - 10.5 + wob * 0.5) / (6.5 * rr), ny = (y - 9) / (1.9 * rr);
      const d = Math.sqrt(nx * nx + ny * ny);
      if (d > 1 || d < 0.7) continue;
      if (at(x, y) && "mnop".indexOf(at(x, y)) >= 0) put(x, y, "W");
    }
    // おろし生姜
    const gx = 11 + wob;
    for (const p of [[-1, 0, "y"], [0, 0, "z"], [1, 0, "y"], [0, 1, "x"], [1, 1, "x"], [-1, -1, "z"]]) {
      if (at(gx + p[0], 9 + p[1]) && "mnopW".indexOf(at(gx + p[0], 9 + p[1])) >= 0) put(gx + p[0], 9 + p[1], p[2]);
    }
    // 口縁の手前
    for (let y = 5; y <= 12; y++) for (let x = 2; x <= 19; x++) {
      const a = (x - 10.5) / 7.8, b = (y - 8.5) / 2.8, a2 = (x - 10.5) / 7.2, b2 = (y - 8.8) / 2.3;
      if (a * a + b * b > 1 || a2 * a2 + b2 * b2 < 1) continue;
      put(x, y, y > 8.6 ? "d" : "g");
    }
    steam([[8, 5], [11, 5], [14, 5]], f, ph, 2);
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
return amazake_cup_8bit;
}
]);
