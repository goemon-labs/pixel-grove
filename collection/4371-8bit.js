window.pixelBatch("4371-8bit",[
function(){
const water_polo_cap_ball_8bit = (() => {
  // 水球　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", n: "#c2821c", o: "#ffd24a", y: "#fff3a6", W: "#ffffff", s: "#cfd8ea", B: "#356ccc", c: "#4d9eee", C: "#a4daff", a: "#48bccb", A: "#d6fffa", e: "#f07a24" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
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
    const t = (f + 14) % N;
    const air = t < 34 ? Math.sin(t * Math.PI / 34) : 0;
    const by = Math.round(13 - 8 * air), bx = 14;
    const bob = Math.round(0.8 * Math.sin(f * TAU / 24));
    ell(11, 17, 8.8, 2.4, (nx, ny) => ny < 0 ? "c" : "B");
    for (let i = 0; i < 4; i++) {
      const x = [4, 8, 14, 17][i], y = [17, 19, 18, 17][i];
      const dx = Math.round(Math.sin(f * TAU / 24 + i));
      line(x - 1 + dx, y, x + 1 + dx, y, i % 2 ? "a" : "C");
    }
    // 帽子
    const cy = 13 + bob;
    part(() => {
      paint([
        "...WWB...",
        "..WWWBs..",
        ".WWWWWBs.",
        "WWWWWWWBs",
        "WWWWWWWss",
        "BBBBBBBBB"
      ], 2, cy - 2);
      paint([".BB.", "BWWB", "BWWB", ".BB."], 2, cy);
      put(5, cy + 4, "s");
    });
    // ボール
    part(() => {
      ell(bx, by, 4, 4, (nx, ny) => nx + ny < -0.6 ? "y" : nx + ny > 0.7 ? "n" : "o");
      const a = t * TAU / 17;
      for (let i = -3; i <= 3; i++) {
        const u = i / 3, v = (1 - u * u) * 1.6;
        put(bx + u * 3.4 * Math.cos(a) - v * Math.sin(a), by + u * 3.4 * Math.sin(a) + v * Math.cos(a), "e");
      }
    });
    glint(bx - 2, by - 2, "W");
    if (t >= 34 || t < 8) {
      const u = t >= 34 ? (t - 34) / 22 : (t + 14) / 22;
      for (const q of [[-5, -5], [-4, -7], [4, -6], [6, -3], [-7, -2]]) {
        const x = bx + q[0] * (0.6 + 0.4 * u), y = 16 + q[1] * Math.sin(Math.min(1, u) * 2.4);
        glint(x, y, "C");
        glint(x, y + 1, "c");
      }
    }
    if (by > 11) for (const x of [10, 11, 13, 15, 17, 18]) { glint(x, 17 - (x % 2), "C"); glint(x, 18, "A"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return water_polo_cap_ball_8bit;
},
function(){
const hammer_throw_8bit = (() => {
  // ハンマー投げの鉄球　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#a3162a", o: "#ffd24a", W: "#ffffff", s: "#cfd8ea", S: "#9fa9c4", d: "#6f7999", c: "#4d9eee", C: "#a4daff", a: "#48bccb" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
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
    const a = f * TAU / 24 - 0.75;
    const c = Math.cos(a), s = Math.sin(a);
    const R = 5.8;
    const bx = Math.round(11 + c * R), by = Math.round(11 + s * R);
    for (let k = 30; k >= 8; k--) {
      const u = a - k * 0.09;
      glint(11 + Math.cos(u) * (R + 1), 11 + Math.sin(u) * (R + 1), k < 15 ? "a" : k < 23 ? "c" : "C");
    }
    line(11, 11, bx, by, "S");
    const P = (u, v) => [11 + c * u - s * v, 11 + s * u + c * v];
    part(() => {
      const p = [P(1.6, 0), P(-4, -3.6), P(-4, 3.6)];
      for (let i = 0; i < 3; i++) {
        const q = p[(i + 1) % 3];
        line(p[i][0], p[i][1], q[0], q[1], i === 1 ? "r" : "o");
      }
    });
    part(() => paint([".sss.", "sWWsS", "sWssSd", "sssSSd", "SsSSdd", ".Sdd."], bx - 3, by - 3));
    if (f % 12 < 6) sparkle(bx - 1, by - 1, f % 12 < 3 ? 1 : 0, "s");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hammer_throw_8bit;
},
function(){
const sepak_takraw_ball_8bit = (() => {
  // セパタクロー球　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", n: "#c2821c", o: "#ffd24a", y: "#fff3a6", m: "#733828", W: "#ffffff", S: "#9fa9c4", k: "#2a2636", E: "#ffa23c", h: "#eca020" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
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
    const t = f % 24;
    const up = Math.sin(t * Math.PI / 24);
    const cy = Math.round(12 - 4 * up), cx = 11;
    const sq = t < 2 || t > 22 ? 1 : 0;
    const rx = 7.2 + sq, ry = 7.2 - sq;
    const a = f * TAU / N, b = 0.65;
    const g0 = 0.5257, g1 = 0.8507;
    const axes = [[0, g0, g1], [0, -g0, g1], [g0, g1, 0], [-g0, g1, 0], [g1, 0, g0], [g1, 0, -g0]];
    // 球面上の向きを画面側へ回して、編み帯と穴の位置を決める
    const view = (n) => {
      const Y = n[1] * Math.cos(b) + n[2] * Math.sin(b), z = -n[1] * Math.sin(b) + n[2] * Math.cos(b);
      return [n[0] * Math.cos(a) - Y * Math.sin(a), n[0] * Math.sin(a) + Y * Math.cos(a), z];
    };
    const normals = axes.map(view);
    for (let y = 1; y < 21; y++) {
      for (let x = 1; x < 21; x++) {
        const nx = (x - cx) / rx, ny = (y - cy - sq) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const light = -0.5 * nx - 0.6 * ny + 0.4 * nz;
        const weave = normals.some((n) => Math.abs(nx * n[0] + ny * n[1] + nz * n[2]) < 0.07);
        put(x, y, weave ? (light > 0.3 ? "h" : "n") : light > 0.6 ? "y" : light > -0.2 ? "o" : "h");
      }
    }
    for (const n of normals) {
      const v = n[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      if (v[2] < 0.35) continue;
      const hx = Math.round(cx + v[0] * rx * 0.85 - 0.5), hy = Math.round(cy + sq + v[1] * ry * 0.85 - 0.5);
      rect(hx, hy, 2, 2, "m");
      put(hx, hy, "k");
    }
    glint(cx - 3, cy - 4, "W");
    if (t < 4) {
      for (const s of [-1, 1]) { glint(cx + s * 7, 19, "E"); glint(cx + s * 8, 18, "E"); glint(cx + s * 9, 17, "o"); }
    } else if (t < 14) {
      for (const x of [-4, 0, 4]) for (let y = cy + 10; y <= Math.min(20, cy + 11); y++) glint(cx + x, y, "S");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sepak_takraw_ball_8bit;
},
function(){
const pickleball_paddle_8bit = (() => {
  // ピックルボール　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", n: "#c2821c", o: "#ffd24a", y: "#fff3a6", j: "#403b53", J: "#5d5878", B: "#356ccc", c: "#4d9eee", C: "#a4daff", a: "#48bccb", A: "#d6fffa", e: "#f07a24", h: "#eca020" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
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
    const t = f % 24;
    const out = Math.sin(t * Math.PI / 24);
    const swing = t < 6 ? 0.28 * (1 - t / 6) : t > 18 ? -0.18 * Math.sin((t - 18) / 6 * Math.PI / 2) : 0;
    const ang = -0.62 + swing;
    const px = 4, py = 18;
    const ux = Math.sin(-ang), uy = -Math.cos(ang);
    part(() => {
      line(px - 1, py + 1, px + ux * 5, py + uy * 5, "j");
      line(px, py + 1, px + 1 + ux * 5, py + uy * 5, "J");
      rect(px - 2, py, 3, 2, "c");
    });
    part(() => {
      for (let y = 1; y < 21; y++) {
        for (let x = 1; x < 21; x++) {
          const u = (x - px) * ux + (y - py) * uy, v = (x - px) * -uy + (y - py) * ux;
          const du = Math.max(7.5 - u, u - 11.5, 0), dv = Math.max(Math.abs(v) - 1.5, 0);
          if (du * du + dv * dv > 9.6) continue;
          put(x, y, v < -2 ? "C" : v < 1.5 ? "a" : "B");
        }
      }
      line(px + ux * 8 - 2, py + uy * 8 - 1, px + ux * 13 - 2, py + uy * 13 - 1, "A");
    });
    const bx = Math.round(14 + 3 * out), by = Math.round(9 - 4 * out);
    if (t > 1 && t < 12) {
      for (let k = 1; k <= 3; k++) {
        const u = Math.sin((t - k * 1.6) * Math.PI / 24);
        if (u > 0) glint(14 + 3 * u - 1, 9 - 4 * u + 2, "h");
      }
    }
    part(() => {
      paint([".yoo.", "yoooo", "ooooo", "ooooh", ".ohh."], bx - 2, by - 2);
      const a = f * TAU / 12;
      put(bx, by, "n");
      for (let i = 0; i < 3; i++) put(bx + Math.round(Math.cos(a + i * TAU / 3) * 1.5), by + Math.round(Math.sin(a + i * TAU / 3) * 1.5), "n");
    });
    if (t < 4) for (const q of [[-4, -2], [-3, -4], [0, -4], [4, 0], [3, 3]]) glint(bx + q[0], by + q[1], "e");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pickleball_paddle_8bit;
},
function(){
const road_thermometer_8bit = (() => {
  // 街頭の温度塔　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", R: "#d92a35", q: "#ff7a66", o: "#ffd24a", y: "#fff3a6", W: "#ffffff", s: "#cfd8ea", S: "#9fa9c4", j: "#403b53", C: "#a4daff", P: "#ffa4c6", e: "#f07a24", h: "#eca020" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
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
    const ph = f * TAU / N;
    const level = Math.round(4 - 2.5 * Math.cos(ph));
    // 太陽
    const spin = f * TAU / N / 2;
    for (let i = 0; i < 8; i++) {
      const q = i * TAU / 8 + spin;
      const r = 4.2 + ((i + Math.floor(f / 6)) % 2) * 0.6;
      put(11 + Math.cos(q) * r, 5 + Math.sin(q) * r, i % 2 ? "e" : "o");
    }
    part(() => {
      paint([".yoo.", "yoooo", "oKoKo", "PoooP", ".ooh."], 9, 3);
    });
    part(() => {
      rect(7, 10, 9, 9, "W");
      rect(8, 9, 7, 1, "W");
      rect(14, 10, 2, 9, "s");
    });
    part(() => {
      rect(10, 10, 3, 7, "C");
      rect(9, 16, 5, 3, "R");
      rect(10, 15, 3, 1, "R");
      rect(10, 16 - level, 3, level, "R");
      rect(10, 16 - level, 3, 1, "q");
      put(10, 17, "q");
    });
    for (const y of [11, 13, 15]) { put(8, y, "j"); put(14, y, "j"); }
    part(() => {
      rect(5, 19, 13, 1, "S");
      rect(5, 19, 5, 1, "s");
    });
    if (f % 12 < 6) sparkle(18, 4, f % 12 < 3 ? 1 : 0, "o");
    else sparkle(4, 8, f % 12 < 9 ? 1 : 0, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return road_thermometer_8bit;
},
function(){
const steam_street_clock_8bit = (() => {
  // 蒸気時計　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const wrap = (v) => v - Math.floor(v);

  function scene(f, t) {
    // 台座と柱、真鍮玉の窓
    R(6, 18, 10, 2, "#205046"); R(6, 18, 10, 1, "#347061");
    R(8, 17, 6, 1, "#14352f");
    R(8, 13, 6, 4, "#205046"); R(8, 13, 1, 4, "#347061"); R(10, 13, 2, 4, "#181c48");
    R(10, 14 + Math.round(Math.sin(TAU * t)), 2, 2, "#ffd447");
    // 時計箱
    R(6, 6, 10, 7, "#205046"); R(6, 6, 1, 7, "#347061"); R(15, 6, 1, 7, "#14352f");
    R(8, 7, 6, 5, "#ffd447"); R(9, 6, 4, 7, "#ffd447");
    R(8, 8, 6, 3, "#f7f4f4"); R(9, 7, 4, 5, "#f7f4f4");
    L(10, 9, 10 + 2 * Math.sin(TAU * t), 9 - 2 * Math.cos(TAU * t), K);
    P(9, 9, "#cc2a34"); P(10, 9, K);
    // 屋根と汽笛
    R(5, 5, 12, 1, "#eaaa22"); R(7, 4, 8, 1, "#347061");
    R(10, 3, 2, 1, "#ffd447"); R(10, 2, 2, 1, "#fff3a8");
    R(6, 3, 1, 2, "#ffd447"); R(15, 3, 1, 2, "#ffd447");
    // 蒸気
    for (const [x0, dir, ph] of [[5, -1, 0], [15, 1, 0.5]]) {
      const p = wrap(t * 2 + ph);
      if (p > 0.85) continue;
      const x = x0 + dir * Math.round(3 * p), y = p < 0.35 ? 2 : 2 + Math.round(p);
      R(x, y, 2, p < 0.6 ? 2 : 1, "#e4e0ea"); P(x, y, "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return steam_street_clock_8bit;
},
function(){
const disaster_speaker_tower_8bit = (() => {
  // 防災放送塔　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  // 輪郭を付けずに重ねる点
  function FX(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f, t) {
    // 柱と基礎
    R(7, 18, 8, 2, "#7b859c"); R(7, 18, 8, 1, "#a9b3c6");
    R(10, 4, 2, 14, "#a9b3c6"); R(11, 4, 1, 14, "#7b859c");
    R(9, 14, 4, 3, "#d6e2f4"); P(10, 15, f % 16 < 8 ? "#62bd50" : "#22673a");
    // 上の拡声器と赤灯
    R(8, 4, 6, 1, "#d6e2f4"); R(9, 5, 4, 1, "#7b859c");
    R(10, 2, 2, 2, f % 12 < 6 ? "#ff8a6a" : "#cc2a34");
    // 左右のラッパ
    for (const s of [0, 1]) {
      const X = (x) => s ? 21 - x : x;
      R(X(7), 8, 1, 3, "#7b859c");
      R(X(6), 7, 1, 5, "#aab8d4");
      R(X(5), 6, 1, 7, "#d6e2f4");
      P(X(5), 9, "#525a70");
    }
    // 正面の拡声器
    E(10.5, 9.5, 3, 3, "#d6e2f4"); R(9, 8, 4, 4, "#525a70");
    R(10, 9, 2, 2, f % 4 < 2 ? "#141019" : "#aab8d4");
    // 音波
    const k = Math.floor(f / 4) % 3;
    for (const s of [0, 1]) {
      const X = (x) => s ? 21 - x : x;
      if (k < 2) for (let y = 7; y <= 11; y++) FX(X(y === 7 || y === 11 ? 4 : 3), y, "#ff9a30");
      if (k > 0) for (let y = 5; y <= 13; y++) FX(X(y === 5 || y === 13 ? 2 : 1), y, "#ea701c");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return disaster_speaker_tower_8bit;
},
function(){
const kataka_push_cart_8bit = (() => {
  // カタカタ押し車　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f, t) {
    const spin = TAU * t * 2;
    // 赤い持ち手
    L(7, 14, 3, 5, "#cc2a34"); L(8, 14, 4, 5, "#94192c");
    R(2, 3, 4, 2, "#ee4b41"); P(2, 3, "#ffd447"); P(5, 4, "#ffd447");
    // 台
    R(6, 14, 14, 2, "#a26030"); R(6, 14, 14, 1, "#cb8a47");
    // アヒル二羽
    for (const [x, ph] of [[7, 0], [13, Math.PI]]) {
      const n = Math.round(Math.sin(spin + ph));
      R(x, 11, 5, 3, "#ffd447"); P(x, 10, "#ffd447"); R(x + 1, 12, 3, 1, "#eaaa22");
      R(x + 2 + n, 7, 3, 3, "#ffd447"); R(x + 3 + (n > 0 ? 1 : 0), 10, 1, 1, "#ffd447");
      P(x + 2 + n, 7, "#fff3a8"); P(x + 3 + n, 8, K);
      P(x + 5 + n, 9, "#ff7a1a"); P(x + 4 + n, 9, "#ff9a30");
    }
    // 車輪
    const k = Math.floor(f / 3) % 4;
    for (const cx of [8, 17]) {
      R(cx - 1, 15, 3, 5, "#cc2a34"); R(cx - 2, 16, 5, 3, "#cc2a34");
      R(cx - 1, 16, 3, 3, "#f4d6a0");
      const d = [[1, 0], [1, 1], [0, 1], [-1, 1]][k];
      P(cx + d[0], 17 + d[1], "#754024"); P(cx - d[0], 17 - d[1], "#754024"); P(cx, 17, "#eaaa22");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return kataka_push_cart_8bit;
},
function(){
const magnet_fishing_game_8bit = (() => {
  // 磁石の魚釣り玩具　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けずに重ねる点
  function FX(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c) {
    FX(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { FX(x - k, y, c); FX(x + k, y, c); FX(x, y - k, c); FX(x, y + k, c); }
  }
  const ease = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };

  function scene(f, t) {
    // 丸池
    E(10.5, 15.5, 8.6, 4.2, "#2f73cc");
    E(10.5, 14.5, 8.6, 4.2, "#a8dcff");
    E(10.5, 14.8, 7.4, 3.2, "#2f73cc");
    const w = Math.round(Math.sin(TAU * t));
    const fish = (x, y, c, d) => { R(x, y, 3, 2, c); P(x - d + (d < 0 ? 2 : 0), y, c); P(d > 0 ? x + 2 : x, y, K); };
    fish(5 + w, 13, "#ee4b41", 1);
    fish(14 - w, 13, "#ffd447", -1);
    fish(6 - w, 16, "#62bd50", -1);
    fish(13 + w, 16, "#ffaec0", 1);
    // 磁石と釣れる魚
    let my;
    if (f < 10) my = 6 + 7 * ease(f / 10);
    else if (f < 22) my = 13 - 8 * ease((f - 10) / 12);
    else if (f < 32) my = 5;
    else if (f < 40) my = 5 + 8 * ease((f - 32) / 8);
    else my = 13 - 7 * ease((f - 40) / 8);
    my = Math.round(my);
    const caught = f >= 10 && f < 38;
    const mx = 10 + (caught && f >= 18 && f < 32 ? Math.round(Math.sin((f - 18) * Math.PI / 4)) : 0);
    // 竿と紐
    L(19, 8, 14, 2, "#cb8a47"); L(19, 9, 17, 6, "#cc2a34"); L(19, 8, 17, 5, "#ee4b41");
    L(14, 2, mx, 2, "#a9b3c6"); L(mx, 2, mx, my - 1, "#a9b3c6");
    if (caught) {
      R(mx, my + 3, 2, 3, "#ff9a30"); P(mx, my + 3, K); P(mx - 1, my + 6, "#ea701c"); R(mx, my + 6, 2, 1, "#ea701c"); P(mx + 2, my + 6, "#ea701c");
    } else {
      fish(9, 15, "#ff9a30", 1);
    }
    R(mx - 1, my, 4, 1, "#ee4b41"); P(mx - 1, my + 1, "#cc2a34"); P(mx + 2, my + 1, "#cc2a34");
    P(mx - 1, my + 2, "#ffffff"); P(mx + 2, my + 2, "#ffffff");
    if (f >= 10 && f < 18) { star(mx - 4, my + 4, 1, "#ffd447"); star(mx + 5, my + 3, 1, "#ffd447"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return magnet_fishing_game_8bit;
},
function(){
const push_puppet_8bit = (() => {
  // くにゃくにゃ人形　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // 輪郭を付けずに重ねる点
  function FX(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c) {
    FX(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { FX(x - k, y, c); FX(x + k, y, c); FX(x, y - k, c); FX(x, y + k, c); }
  }
  const ease = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };

  function scene(f, t) {
    const c = f < 10 ? 0 : f < 16 ? ease((f - 10) / 6) : f < 30 ? 1 : f < 35 ? 1.12 - 1.12 * ease((f - 30) / 5) : f < 39 ? -0.12 * Math.sin((f - 35) / 4 * Math.PI) : 0;
    // ボタンと台
    R(c > 0.5 ? 9 : 8, 19, c > 0.5 ? 4 : 6, 1, "#ee4b41");
    R(4, 16, 14, 3, "#369447"); R(3, 17, 16, 1, "#369447");
    R(5, 16, 12, 1, "#aee372"); R(3, 18, 16, 1, "#eaaa22");
    const M = (a, b) => Math.round(a + (b - a) * c);
    const bead = (x, y, col) => { R(x, y, 2, 2, col || "#dfb47c"); P(x, y, "#fff0cc"); P(x + 1, y + 1, "#a26030"); };
    // 尻尾と脚
    bead(M(3, 2), M(8, 14));
    P(M(3, 2), M(6, 13), "#ee4b41"); P(M(3, 2), M(7, 13), "#ee4b41");
    bead(M(6, 3), M(12, 14)); bead(M(6, 5), M(14, 14));
    bead(M(12, 14), M(12, 14)); bead(M(12, 16), M(14, 14));
    // 胴
    const by = M(9, 13);
    bead(M(5, 5), by); bead(M(7, 8), M(9, 14)); bead(M(9, 10), by); bead(M(11, 12), M(9, 14));
    // 首と頭
    bead(M(12, 13), M(8, 13));
    const hx = M(12, 13), hy = M(3, 10);
    R(hx + 1, hy, 4, 5, "#f4d6a0"); R(hx, hy + 1, 6, 3, "#f4d6a0");
    R(hx + 4, hy + 2, 3, 3, "#fff0cc"); P(hx + 6, hy + 2, K);
    R(hx, hy + 1, 2, 4, "#a26030");
    if (c > 0.7) R(hx + 3, hy + 2, 2, 1, K);
    else R(hx + 3, hy + 1, 1, 2, K);
    R(hx + 1, hy + 5, 3, 1, "#ee4b41"); P(hx + 3, hy + 6, "#ffd447");
    if (f >= 35 && f < 42) { star(4, 3, 1, "#ffd447"); star(9, 5, 1, "#ffd447"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return push_puppet_8bit;
}
]);
