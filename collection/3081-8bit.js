window.pixelBatch("3081-8bit",[
function(){
const chabudai_table_8bit = (() => {
  // ちゃぶ台　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#3e140c", b: "#5f2113", c: "#842f1b", d: "#a8452a", e: "#c9613b", f: "#e6845a",
    g: "#ffb68a", W: "#fff0dc", n: "#d9b24a"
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
    const sweep = -6 + 34 * f / N;
    const leg = (x0, y0, x1, y1, c1, c2) => {
      for (const p of pts(x0, y0, x1, y1)) { put(p[0], p[1], c1); put(p[0] + 1, p[1], c2); }
    };
    leg(7, 14, 6, 17, "b", "a"); leg(14, 14, 15, 17, "b", "a");
    leg(4, 15, 3, 19, "d", "c"); leg(16, 15, 17, 19, "c", "b");
    // 天板の厚み
    ell(10.5, 12, 8.2, 4, (nx) => (nx < -0.5 ? "d" : nx < 0.3 ? "c" : "b"));
    // 天板（木目と光沢）
    ell(10.5, 10, 8.2, 4, (nx, ny, x, y) => {
      const d = Math.sqrt(nx * nx + ny * ny);
      if (d > 0.86) return nx + ny * 0.6 < 0 ? "g" : "d";
      const lit = -0.4 * nx - 0.5 * ny + 0.5;
      let k = lit > 0.62 ? 4 : lit > 0.42 ? 3 : lit > 0.22 ? 2 : 1;
      const ring = d * 3.4 + 0.6 * Math.sin(nx * 4 + ny * 2);
      if (ring - Math.floor(ring) < 0.2) k -= 1;
      const df = Math.abs(x + y * 1.6 - sweep);
      if (df < 1.4 && d < 0.8) k += 2; else if (df < 2.4 && d < 0.8) k += 1;
      return "bcdefgW"[Math.max(0, Math.min(6, k))];
    });
    put(5, 15, "n"); put(16, 15, "n");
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
return chabudai_table_8bit;
},
function(){
const hanging_scroll_8bit = (() => {
  // 掛け軸　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#4e6a4a", b: "#6f9068", c: "#93b88a", d: "#b8d6aa", e: "#d9ecc9", p: "#d8c79e",
    q: "#efe2c0", r: "#fbf4dc", i: "#22222e", j: "#4a4a5c", k: "#7a7a8e", l: "#a9a9b8",
    R: "#c41c18", n: "#8a5426", o: "#bf8040", G: "#d9a82c", H: "#fff08a"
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
    const th = 0.07 * Math.sin(ph);
    // 吊り紐と天の軸
    put(10, 2, "n"); put(11, 2, "n"); put(9, 3, "n"); put(12, 3, "n");
    rect(4, 4, 14, 1, (x) => (x < 5 || x > 16 ? "n" : "o"));
    // 緑の裂地
    for (let y = 5; y <= 17; y++) {
      for (let x = 5; x <= 16; x++) {
        const u = x - 5;
        let k = u < 2 ? 3 : u < 4 ? 2 : u > 9 ? 0 : 1;
        if (Math.round(y * 0.5 + 1.6 * Math.sin(ph) + x * 0.2) % 5 === 0) k = Math.max(0, k - 1);
        if (y === 5) k = Math.min(4, k + 1);
        put(x, y, "abcde"[k]);
      }
    }
    // 和紙の絵
    rect(7, 7, 8, 9, (x, y) => (Math.round((y - 7) * 0.6 + x * 0.15 + 2 * Math.sin(ph)) % 6 === 0 ? "p" : x === 7 ? "q" : "r"));
    spr([
      "........",
      ".....RR.",
      ".....RR.",
      "...k....",
      "..kjk.k.",
      ".kjjjkjk",
      ".jiijijj",
      "llkllkll",
      "........"
    ], 7, 7);
    // 下の軸木
    rect(4, 18, 14, 1, "o"); rect(4, 19, 14, 1, "n");
    rect(3, 18, 1, 2, "G"); rect(18, 18, 1, 2, "G"); put(3, 18, "H");
    // 下の軸木を支点に風でわずかに揺れる
    shear(2, 19, (y) => Math.round(th * (19 - y)));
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
return hanging_scroll_8bit;
},
function(){
const ikebana_vase_8bit = (() => {
  // 生け花　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#120d1a", b: "#241b30", c: "#3a2d4c", d: "#5a4a74", e: "#8a78a8", w: "#1f5f86",
    x: "#2f86ad", y: "#5cb8d8", z: "#a6e6f2", W: "#ffffff", g: "#16421f", h: "#23692e",
    i: "#35a044", j: "#63cf62", n: "#6e4220", F: "#7a0a1c", G: "#b8102a", H: "#e6243a",
    I: "#ff5a62", J: "#ffa0a0", Y: "#ffe04a", Z: "#d99a14"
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
    const s1 = Math.sin(ph), s2 = Math.sin(ph + 1.6), s3 = Math.sin(ph + 3.1);
    // 黒い水盤と澄んだ水
    ell(10.5, 17, 8.2, 2.6, "abbc");
    ell(10.5, 15.8, 8.2, 2.5, "e");
    ell(10.5, 16, 7, 1.8, "wxxy");
    const sp = [[7, 16], [14, 16], [11, 17]];
    sp.forEach((p, i) => {
      const t = (f + i * 8) % 24;
      if (t < 5) glint(p[0], p[1], t < 3 ? "z" : "W");
    });
    // 枝
    const fx = 8 + Math.round(s2 * 0.6);
    line(10, 15, 9, 10, "n"); line(9, 10, fx + 1, 9, "n");
    line(11, 15, 14, 10, "n"); line(14, 10, 17, 7, "n");
    const leaf = (x0, y0, x1, y1) => {
      line(x0, y0, x1, y1, "i"); line(x0, y0 - 1, x1, y1 - 1, "j");
      put(x1, y1, "h");
    };
    leaf(13, 12, 17 + Math.round(s1), 11);
    leaf(14, 10, 16, 4 + Math.round(s2));
    leaf(15, 8, 12 + Math.round(s3), 3);
    leaf(9, 14, 4, 13 + Math.round(s3));
    // 赤い椿
    ell(fx, 7, 3.6, 3.3, "FGHI");
    put(fx - 1, 6, "J"); put(fx - 2, 6, "I");
    put(fx, 7, "Y"); put(fx + 1, 7, "Y"); put(fx, 8, "Z"); put(fx + 1, 8, "Z");
    put(fx + 2, 9, "F"); put(fx - 2, 8, "G");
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
return ikebana_vase_8bit;
},
function(){
const karesansui_tile_8bit = (() => {
  // 枯山水　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#a79f8e", b: "#c9c1b0", c: "#e6e0d2", d: "#f6f2e8", e: "#fffbee", p: "#a8793c",
    o: "#7e5428", n: "#5a3a1c", m: "#3a2410", r: "#2f3230", s: "#4d514c", t: "#737870",
    u: "#9a9f96", v: "#c0c4ba", g: "#234f22", h: "#3c7a30", i: "#62a846", j: "#93d466",
    k: "#c6f08c", W: "#ffffff"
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
    const sweep = -4 + 40 * f / N;
    // 木枠
    for (let y = 3; y <= 16; y++) {
      const l = Math.round(6 - (y - 4) / 6) - 1, r = Math.round(15 + (y - 4) / 6) + 1;
      for (let x = l; x <= r; x++) put(x, y, y === 3 ? "p" : x === l ? "p" : x === r ? "n" : "o");
    }
    rect(3, 17, 16, 3, (x, y) => (y === 17 ? "p" : y === 18 ? "o" : "n"));
    // 砂紋
    for (let y = 4; y <= 16; y++) {
      const tt = (y - 4) / 12;
      const l = Math.round(6 - (y - 4) / 6), r = Math.round(15 + (y - 4) / 6);
      for (let x = l; x <= r; x++) {
        const cx = 10.5 + (x - 10.5) / (0.7 + 0.3 * tt), cy = y;
        const d1 = Math.sqrt((cx - 8) * (cx - 8) * 0.7 + (cy - 10.5) * (cy - 10.5)) - 3.4;
        const d2 = Math.sqrt((cx - 15) * (cx - 15) * 0.7 + (cy - 13.5) * (cy - 13.5)) - 1.8;
        const rr = (Math.min(d1, d2) + 0.5 * Math.sin(cx * 0.5)) / 2.2;
        const fr = rr - Math.floor(rr);
        const lit = Math.abs(x + y * 1.2 - sweep) < 3;
        put(x, y, fr < 0.4 ? (lit ? "b" : "a") : (lit ? "e" : "d"));
      }
    }
    // 大きな苔石と小さな苔石
    ell(8.5, 11.5, 4.4, 3.6, "rrstuv");
    ell(8, 10, 3.6, 1.8, "ghijk", "rstuv");
    ell(15, 14.5, 2.8, 2.3, "rrstuv");
    ell(15, 13.6, 2.2, 1.2, "ghijk", "rstuv");
    if (Math.abs(f - 12) < 4) glint(6, 9, "W");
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
return karesansui_tile_8bit;
},
function(){
const bamboo_fence_8bit = (() => {
  // 竹垣　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#123d1e", b: "#1f5a2a", c: "#2f8040", d: "#4aa856", e: "#7fd070", f: "#b4eea0",
    n: "#8bbf70", o: "#cde8a8", r: "#1a1410", s: "#3a2c20", t: "#6a5238"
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
    const V = [4, 10, 16], H = [4, 10, 16];
    // 縦竹
    V.forEach((x, i) => {
      const yh = Math.floor(((f * 18 / N + i * 6) % 18)) + 2;
      for (let y = 2; y <= 19; y++) {
        const hl = y >= yh && y < yh + 3;
        let c0 = hl ? "f" : "d", c1 = hl ? "e" : "b";
        if (y === 2) { c0 = "o"; c1 = "n"; }
        if (y === 8 || y === 15) { c0 = "o"; c1 = "n"; }
        put(x, y, c0); put(x + 1, y, c1);
      }
    });
    // 横竹（手前）
    H.forEach((y, i) => {
      const xh = Math.floor(((f * 18 / N + i * 6 + 9) % 18)) + 2;
      for (let x = 2; x <= 19; x++) {
        const hl = x >= xh && x < xh + 3;
        let c0 = hl ? "f" : "d", c1 = hl ? "e" : "b";
        if (x === 7 || x === 13) { c0 = "o"; c1 = "n"; }
        put(x, y, c0); put(x, y + 1, c1);
      }
    });
    // しゅろ縄の結び目
    const sw1 = Math.round(Math.sin(ph)), sw2 = Math.round(Math.sin(ph + 1.8));
    V.forEach((x, i) => H.forEach((y, j) => {
      for (let yy = y; yy <= y + 1; yy++) for (let xx = x; xx <= x + 1; xx++) put(xx, yy, (xx + yy) & 1 ? "r" : "s");
      put(x - 1, y, "s"); put(x + 2, y + 1, "s"); put(x, y, "t");
      const ss = (i + j) & 1 ? sw1 : sw2;
      if (y + 3 <= 19) put(x + 2, y + 3, "s");
      if (y + 4 <= 19 && x + 2 + ss <= 19) put(x + 2 + ss, y + 4, "r");
    }));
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
return bamboo_fence_8bit;
},
function(){
const engawa_veranda_8bit = (() => {
  // 縁側　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#2e1a0e", b: "#4a2c16", c: "#6e4524", d: "#946138", e: "#b9844d", f: "#a87040",
    g: "#c48a50", h: "#dba466", i: "#f0c27c", j: "#ffe0a6", k: "#fff1c8", l: "#a6dcf0",
    m: "#c4ecf6", n: "#e0f6f2", o: "#2f6a34", p: "#4a9a46", q: "#74c460", r: "#a6e07c",
    t: "#e87aa0", u: "#f6a4c2", v: "#ffd0e0", w: "#fff0f6", x: "#5a3a24", y: "#8a8a92",
    z: "#b4b4bc", W: "#ffffff"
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
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    // 庭の空と地面
    rect(2, 5, 18, 14, (x, y) => {
      if (y < 7) return "l";
      if (y < 9) return "m";
      if (y < 10) return "n";
      return (x * 3 + y * 7) % 5 === 0 ? "q" : "p";
    });
    // 生け垣と桜の木
    ell(6, 10.5, 4.6, 2.6, "opqr");
    ell(11, 11, 3, 1.8, "opqr");
    line(15, 13, 15, 8, "x");
    ell(15, 6.5, 3.6, 2.4, "tuvw");
    ell(12.5, 8, 2.4, 1.6, "tuvw");
    ell(17.5, 8, 2, 1.6, "tuvw");
    // 飛び石
    ell(8, 12.6, 2.2, 0.9, "yzzW"); ell(12, 12.3, 1.8, 0.8, "yzz");
    // 縁側の床板
    rect(2, 14, 18, 5, (x, y) => {
      if (y === 16 || y === 18) return "c";
      const row = y < 16 ? 0 : y < 18 ? 1 : 2;
      if ((x + row * 5) % 9 === 0) return "c";
      return y === 14 ? "d" : ["g", "g", "h"][row];
    });
    // 差し込む光
    const L1 = { g: "h", h: "i", c: "f", d: "e" }, L2 = { g: "i", h: "j", c: "g", d: "g", i: "k" };
    const T = pulse > 0.5 ? L2 : L1;
    poly([[6, 14], [12, 14], [16, 18], [9, 18]], (x, y) => { const m = T[at(x, y)]; return m || at(x, y); });
    rect(2, 19, 18, 1, "b");
    // 柱と梁
    rect(2, 5, 2, 15, (x) => (x === 2 ? "a" : "c"));
    rect(18, 5, 2, 15, (x) => (x === 18 ? "c" : "a"));
    rect(2, 2, 18, 3, (x, y) => (y === 2 ? "e" : y === 3 ? "d" : "b"));
    // 舞い散る花びらとほこり
    for (let i = 0; i < 3; i++) {
      const t = ((f / N) + i / 3) % 1;
      glint(9 + i * 3 + Math.round(1.6 * Math.sin(ph * 2 + i * 2)), 6 + Math.round(t * 7), (f + i * 3) % 6 < 3 ? "W" : "k");
    }
    for (let i = 0; i < 2; i++) {
      const t = ((f / N) + i / 2 + 0.2) % 1;
      glint(14 + i * 2 + Math.round(Math.sin(ph * 2 + i)), 9 + Math.round(t * 6), i ? "v" : "u");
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
return engawa_veranda_8bit;
},
function(){
const mt_fuji_dawn_8bit = (() => {
  // 赤富士　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#2b2260", b: "#4b2c78", c: "#7a3b84", d: "#b24a7a", e: "#e0705f", f: "#ff9f5a",
    g: "#ffc870", h: "#ffe3a0", r: "#6e0c26", s: "#a3142e", t: "#d02a30", u: "#f2503a",
    v: "#ff7a48", w: "#ffb070", S: "#c9b6d8", T: "#f0d8e6", U: "#fff0f0", V: "#ffffff",
    P: "#8a5a9a", m: "#a85a1c", n: "#d98a28", o: "#ffc24c", p: "#ffe58a", q: "#fff6c8"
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
    const glow = 0.5 + 0.5 * Math.sin(ph);
    // 朝焼けの空
    rect(2, 2, 18, 18, (x, y) => "aabbccddeeffgghhhh"[y - 2]);
    // 朝日
    ell(16, 9, 3.4 + glow * 0.8, 3.4 + glow * 0.8, "g");
    ell(16, 9, 2.2, 2.2, "opq");
    // 赤富士と雪冠
    const PX = 9.5, PY = 4;
    for (let y = PY; y <= 19; y++) {
      const dy = y - PY;
      const hw = 1.2 + 0.62 * dy + 0.0035 * dy * dy;
      for (let x = Math.ceil(PX - hw); x <= Math.floor(PX + hw); x++) {
        const nx = (x - PX) / hw;
        const snowEdge = 4.6 + 1.2 * Math.sin(x * 0.9) + 0.8 * Math.sin(x * 0.35 + 1) - Math.abs(nx) * 1.4;
        if (dy < snowEdge) {
          put(x, y, nx < -0.4 ? "U" : nx < 0.1 ? "T" : nx > 0.55 ? "P" : "S");
        } else {
          let k = nx < -0.65 ? 5 : nx < -0.3 ? 4 : nx < 0.05 ? 3 : nx < 0.4 ? 2 : nx < 0.75 ? 1 : 0;
          if (dy > 8 && Math.round(nx * 4 + dy * 0.15) % 3 === 0) k = Math.max(0, k - 1);
          put(x, y, "rstuvw"[k]);
        }
      }
    }
    put(9, 4, glow > 0.5 ? "V" : "U"); put(10, 4, "U");
    // たなびく金の雲海
    for (let i = 0; i < 4; i++) {
      const t = (f / N + i / 4) % 1;
      const xx = -6 + t * 34;
      ell(xx, 15 + (i % 2), 5.5, 1.5, "mnop");
      ell(xx + 5, 14 + (i % 3 === 0 ? 1 : 0), 3.2, 1, "mnop");
    }
    rect(2, 17, 18, 3, (x, y) => (y === 17 && (x & 1) ? "n" : "m"));
    for (let i = 0; i < 3; i++) {
      const t = (f / N + i / 3 + 0.1) % 1;
      ell(-5 + t * 32, 18 + (i & 1), 4.5, 1, "mnop");
    }
    crop(2, 2, 19, 19);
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
return mt_fuji_dawn_8bit;
},
function(){
const bamboo_lantern_8bit = (() => {
  // 竹灯籠　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#0f3a1c", b: "#1b5a2a", c: "#2c8038", d: "#46a84c", e: "#78d06a", f: "#b6ee94",
    n: "#c9e0a0", o: "#e8f4c0", g: "#7a3a08", h: "#c26a10", i: "#ff9d1c", j: "#ffcf3a",
    k: "#fff08a", l: "#fffbd0"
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
    const fl = 0.5 + 0.5 * Math.sin(ph) + 0.18 * Math.sin(ph * 3 + 1);
    const lv = fl > 1.0 ? 2 : fl > 0.5 ? 1 : 0;
    const cy = (x) => 4.6 + (x - 10.5) * 0.32;
    const e = (x) => { const nx = Math.min(1, Math.abs(x - 10.5) / 5.2); return 2.1 * Math.sqrt(1 - nx * nx * 0.92); };
    const col = ["b", "d", "e", "e", "d", "d", "c", "c", "b", "a"];
    for (let x = 6; x <= 15; x++) {
      const yTop = Math.round(cy(x) - e(x)), yOpen = Math.round(cy(x) + e(x));
      for (let y = yTop; y <= 19; y++) {
        if (y <= yOpen) {
          const rim = y === yTop || y === yOpen || x === 6 || x === 15;
          put(x, y, rim ? "n" : lv === 2 ? "k" : lv === 1 ? "j" : "i");
        } else if (y === 19) put(x, y, "a");
        else if (y === 14) put(x, y, x < 11 ? "o" : "n");
        else if (y === 15) put(x, y, "a");
        else put(x, y, col[x - 6]);
      }
    }
    // 竹の節の光
    put(7, 13, "f"); put(8, 13, "e");
    // 透かし彫りの穴
    const hole = [[9, 10], [10, 10], [11, 10], [12, 10], [9, 11], [10, 11], [11, 11], [12, 11], [9, 12], [10, 12], [11, 12], [12, 12], [10, 9], [11, 9], [10, 13], [11, 13]];
    const small = [[7, 9], [14, 10], [7, 17], [14, 17]];
    const bodyTint = { a: "b", b: "c", c: "d", d: "e", e: "f", f: "n" };
    const halo = (cx, cy2, r) => {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > r) continue;
        tint(cx + dx, cy2 + dy, bodyTint);
      }
    };
    if (lv > 0) { halo(10.5, 11, lv + 3); small.forEach((p) => halo(p[0], p[1], lv)); }
    hole.forEach((p) => put(p[0], p[1], lv === 2 ? "k" : lv === 1 ? "j" : "i"));
    put(10, 11, lv === 2 ? "l" : lv === 1 ? "k" : "j"); put(11, 11, lv === 2 ? "l" : lv === 1 ? "k" : "j");
    small.forEach((p) => put(p[0], p[1], lv === 2 ? "k" : lv === 1 ? "j" : "i"));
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
return bamboo_lantern_8bit;
},
function(){
const tanuki_ceramic_8bit = (() => {
  // 信楽焼のたぬき　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#3a2010", b: "#5c3418", c: "#7e4a22", d: "#a2652e", e: "#c98443", f: "#e6a860",
    g: "#b8864e", h: "#d8aa70", i: "#f0cc94", j: "#fff0c8", W: "#ffffff", m: "#6a4a1c",
    n: "#9a7430", o: "#cba24a", p: "#f0d078", B: "#1f4a6a", C: "#3a7aa0", D: "#7ac0e4",
    E: "#cdf0ff", R: "#c8283c", S: "#e8707c", T: "#6a5030", V: "#efe4c4"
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
    const th = 0.06 * Math.sin(ph);
    // 足と胴と丸いお腹
    ell(7.5, 18.4, 2.6, 1.2, "abcd"); ell(13.5, 18.4, 2.6, 1.2, "abcd");
    ell(10.5, 14.8, 6.6, 4.6, "abbcdef");
    ell(10.5, 15.8, 4.7, 3.4, "ghhiij");
    put(10, 17, "g"); put(11, 17, "g");
    // 徳利を持つ手と通い帳を持つ手
    ell(16.5, 15.5, 2.2, 3, "BCCDE");
    rect(16, 11, 2, 2, (x) => (x === 16 ? "D" : "C"));
    ell(14.6, 15.6, 1.6, 1.4, "cdef");
    rect(3, 14, 4, 4, (x, y) => (x === 3 || y === 14 ? "T" : x === 6 ? "V" : "j"));
    put(4, 16, "m"); put(5, 16, "m");
    ell(6.6, 16.4, 1.6, 1.4, "cdef");
    // 頭と耳
    ell(5, 8.2, 1.5, 1.5, "abc"); ell(16, 8.2, 1.5, 1.5, "abc");
    ell(10.5, 9.6, 5.4, 4.2, "abcdeef");
    // 目と口まわり
    rect(6, 9, 3, 3, "b"); rect(13, 9, 3, 3, "b");
    put(7, 10, "W"); put(8, 10, "K"); put(8, 11, "K"); put(14, 10, "W"); put(13, 10, "K"); put(13, 11, "K");
    ell(10.5, 12.2, 3.1, 1.9, "hhij");
    put(10, 11, "K"); put(11, 11, "K");
    put(9, 13, "K"); put(10, 13, "K"); put(11, 13, "K"); put(12, 13, "K");
    put(5, 12, "S"); put(16, 12, "S");
    // 笠
    ell(10.5, 5.2, 7.5, 1.5, "mnnop");
    rect(10, 2, 2, 1, "o"); rect(9, 3, 4, 1, "o"); rect(8, 4, 6, 1, (x) => (x < 10 ? "p" : "n"));
    // 全体がゆらゆら左右に揺れる
    shear(2, 19, (y) => Math.round(th * (19 - y)));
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
return tanuki_ceramic_8bit;
},
function(){
const komodaru_barrel_8bit = (() => {
  // 菰樽　12fps・24コマ
  const S = 22, N = 24;
  const pal = {
    K: "#251728",
    a: "#6a4a1a", b: "#97702a", c: "#c29c44", d: "#e2c264", e: "#f6e294", r: "#6e0c12",
    s: "#a8161c", t: "#dc2c24", u: "#ff6a48", v: "#ffb090", m: "#5a3c1c", n: "#8e6830",
    o: "#c49c58", p: "#ecd088", g: "#5a3416", h: "#8a5a2a", i: "#b88040", j: "#dcac62",
    k: "#f6d68e", W: "#ffffff", Y: "#fff08a"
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
    let th;
    if (f < 2) th = 0;
    else if (f < 10) { const t = (f - 2) / 8; th = 0.4 * (1 - Math.cos(t * Math.PI)) / 2; }
    else if (f < 16) th = 0.4;
    else if (f < 22) { const t = (f - 16) / 6; th = 0.4 * (1 - t * t); }
    else th = 0;
    const hit = f >= 22 || f < 2;
    // 藁の胴
    for (let y = 10; y <= 19; y++) {
      let hw = 7 + 0.9 * (1 - Math.pow((y - 14.5) / 5, 2));
      if (y >= 19) hw -= 1;
      for (let x = Math.ceil(10.5 - hw); x <= Math.floor(10.5 + hw); x++) {
        const nx = (x - 10.5) / hw;
        let k = nx < -0.6 ? 4 : nx < -0.25 ? 3 : nx < 0.3 ? 2 : nx < 0.7 ? 1 : 0;
        if (x % 3 === 0 && y % 5 !== 0) k = Math.max(0, k - 1);
        let c = "abcde"[k];
        if (y >= 14 && y <= 16) {
          let r = nx < -0.2 ? 3 : nx < 0.45 ? 2 : 1;
          if (hit) r = Math.min(4, r + 1);
          c = y === 14 ? "v" : "rstuv"[r - (y === 16 ? 1 : 0)];
        }
        put(x, y, c);
      }
    }
    // 縄
    for (const y of [12, 18]) rect(3, y, 16, 1, (x) => (at(x, y) ? ((x + y) & 1 ? "o" : "n") : ""));
    for (const x of [7, 14]) rect(x, 13, 1, 5, (xx, y) => (at(xx, y) ? ((xx + y) & 1 ? "o" : "n") : ""));
    // 鏡ぶた
    ell(10.5, 10, 7.8, 2.8, (nx, ny) => {
      const d = Math.sqrt(nx * nx + ny * ny);
      if (d > 0.84) return ny < 0 ? "i" : "h";
      const lit = -0.5 * nx - 0.6 * ny + 0.5;
      return "ghijk"[lit > 0.75 ? 4 : lit > 0.5 ? 3 : lit > 0.3 ? 2 : 1];
    });
    // 木槌
    const PX = 18, PY = 4, L = 7.4, phi = 2.7 + th;
    const co = Math.cos(phi), si = Math.sin(phi);
    const Hx = PX + L * co, Hy = PY + L * si;
    for (const p of pts(PX, PY, Hx, Hy)) { put(p[0], p[1], "j"); put(p[0], p[1] + 1, "i"); }
    for (let y = 1; y <= 11; y++) for (let x = 5; x <= 16; x++) {
      const dx = x - Hx, dy = y - Hy;
      const u = dx * co + dy * si, v = -dx * si + dy * co;
      if (Math.abs(u) > 1.7 || Math.abs(v) > 2.4) continue;
      put(x, y, Math.abs(u) > 1.1 ? "g" : v < -0.8 ? "k" : v < 0.8 ? "j" : "i");
    }
    if (hit) { glint(Hx - 3, Hy - 1, "Y"); glint(Hx + 3, Hy, "W"); glint(Hx - 1, Hy - 3, "Y"); }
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
return komodaru_barrel_8bit;
}
]);
