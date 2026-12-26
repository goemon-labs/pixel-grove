window.pixelBatch("5311-8bit",[
function(){
const pollen_grain_8bit = (() => {
  // とげとげの花粉粒　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", g: "#6a7294", h: "#a4acc8", z: "#d8f4ff", c: "#b4e4fa", m: "#a8620c", n: "#d9910f", o: "#ffc62e", p: "#ffe36a", x: "#fff5b8", s: "#5cbf4a", t: "#b8ee7a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    ell(10.5, 10.5, 9, 9, (nx, ny) => (nx * nx + ny * ny > 0.74 ? (nx + ny < 0 ? "h" : "g") : nx + ny > 0.6 ? "c" : "z"));
    const grow = f < 8 ? 0 : f < 30 ? ease((f - 8) / 22) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
    const gx = 9.5, gy = 9.5;
    const rot = f / N * Math.PI / 2;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + rot;
      line(gx + Math.cos(a) * 3.5, gy + Math.sin(a) * 3.5, gx + Math.cos(a) * 6, gy + Math.sin(a) * 6, Math.sin(a) + Math.cos(a) < 0 ? "o" : "n");
    }
    if (grow > 0.05) {
      const L = grow * 5.5;
      const ex = 12 + L * 0.85, ey = 12 + L * 0.7;
      line(12, 12, ex, ey, "s"); line(13, 12, ex + 1, ey, "t");
      ell(ex + 0.5, ey, 1.3, 1.3, "t");
    }
    ell(gx, gy, 3.9, 3.9, (nx, ny) => (nx + ny > 0.8 ? "m" : nx + ny > 0.25 ? "n" : nx + ny < -0.7 ? "p" : "o"));
    for (let k = 0; k < 10; k++) {
      const lat = Math.asin(-0.8 + 1.6 * ((k * 0.618) % 1)), lon = k * 2.4 + f / N * Math.PI * 2;
      if (Math.cos(lat) * Math.cos(lon) < 0.35) continue;
      const x = gx + Math.cos(lat) * Math.sin(lon) * 3.1, y = gy + Math.sin(lat) * 3.1;
      put(x, y, x + y < gx + gy - 1 ? "x" : "m");
    }
    put(7.5, 7.5, "W");
    if (f % 24 < 8) spark(15, 5, f % 24 < 4 ? 1 : 0, "o");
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
return pollen_grain_8bit;
},
function(){
const planaria_8bit = (() => {
  // 再生するプラナリア　12fps・72コマ
  const S = 22, N = 72;
  const pal = { K: "#251728", W: "#ffffff", a: "#7a4420", b: "#b06c32", c: "#dc9a52", d: "#f8c880", y: "#8ee4ff", z: "#d8f4ff", p: "#ffc62e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const ph = f / N * Math.PI * 8;
    let split;
    if (f < 18) split = 0;
    else if (f < 36) split = ease((f - 18) / 18);
    else if (f < 58) split = 1;
    else split = 1 - ease((f - 58) / 14);
    const worm = (head, cy, len, eyes, amp) => {
      const tail = head - len + 1;
      for (let x = tail; x <= head; x++) {
        const i = head - x;
        const dy = i < 5 ? 0 : Math.round(Math.sin(i * 0.75 - ph) * amp);
        const thin = x < tail + 2;
        if (thin) { put(x, cy + dy, "c"); put(x, cy + 1 + dy, "b"); continue; }
        put(x, cy - 1 + dy, "d"); put(x, cy + dy, (x & 1) ? "c" : "b"); put(x, cy + 1 + dy, "c"); put(x, cy + 2 + dy, "a");
      }
      if (eyes) {
        art(["dd....", ".dd...", "dWKd..", "dddddc", "dWKd..", ".cc...", "cc...."], head - 4, cy - 3);
      }
    };
    const bob = Math.round(Math.sin(f / N * Math.PI * 2));
    if (split < 0.04) worm(19 + Math.min(0, bob), 10, 17, true, 1.2);
    else {
      const g1 = ease((split - 0.35) / 0.65);
      const fy = Math.round(10 - g1 * 5), by = Math.round(10 + g1 * 5);
      worm(19, fy, Math.round(8 + g1 * 6), true, 1);
      worm(Math.round(11 - split * 1.4 + g1 * 8), by, Math.round(8 + g1 * 6), split > 0.6, 1);
      if (f >= 40 && f < 52) { spark(4, 5, f % 6 < 3 ? 1 : 0, "p"); spark(4, 16, f % 6 < 3 ? 0 : 1, "p"); }
    }
    for (let k = 0; k < 4; k++) {
      const x = 1 + ((k * 7 - Math.floor(f * 20 / N)) % 20 + 20) % 20, y = k % 2 ? 19 - (k % 3) : 2 + (k % 3);
      pp(x, y, k % 2 ? "y" : "z");
    }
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
return planaria_8bit;
},
function(){
const giant_ball_roll_8bit = (() => {
  // 大玉転がし　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8c1622", b: "#c81e30", c: "#f2444a", d: "#ff8a74", l: "#d6dcec", s: "#ffd2a8", t: "#e8966a", h: "#4a2418", g: "#35b85a", n: "#2a7cf0", m: "#15295e", e: "#d9aa62", v: "#a8763c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const bx = 13, by = 10.5, R = 6.6, rot = f / N * Math.PI * 2;
    ell(bx, by, R, R, (nx, ny, x, y) => {
      const dx = x - bx, dy = y - by, dist = Math.hypot(dx, dy);
      const u = dx * Math.cos(rot) + dy * Math.sin(rot);
      const shade = dx + dy > R * 0.55;
      if (Math.abs(u) < 1.4 || dist < 1.2) return shade ? "l" : "W";
      return nx + ny > 0.8 ? "a" : nx + ny > 0.2 ? "b" : nx + ny < -0.8 ? "d" : "c";
    });
    put(10, 7, "W");
    const kid = (x, y, shirt, step) => {
      art(["hhh.", "WWWW", "hss.", "sKs."], x, y);
      rect(x, y + 4, 3, 3, shirt);
      put(x + 3, y + 4, "s"); put(x + 4, y + 4, "s");
      rect(x, y + 7, 3, 1, "m");
      if (step) { put(x - 1, y + 8, "s"); put(x + 2, y + 8, "s"); }
      else { put(x, y + 8, "s"); put(x + 1, y + 8, "s"); }
    };
    const step = Math.floor(f / 3) % 2;
    kid(3, 4, "g", !step);
    kid(5, 10, "n", step);
    rect(2, 19, 18, 1, "e");
    for (let k = 0; k < 3; k++) {
      const q = (f / N * 4 + k / 3) % 1;
      const x = 16 - q * 5 + k * 1.5, y = 18 - q * 1.5;
      pp(x, y, "e"); if (q > 0.25 && q < 0.75) { pp(x + 1, y, "e"); pp(x, y - 1, "v"); }
    }
    const o = Math.floor(f / 3) % 3;
    pp(18 + o % 2, 3, "l"); pp(19, 3, "l"); pp(19 - o % 2, 5, "l"); pp(20, 5, "l");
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
return giant_ball_roll_8bit;
},
function(){
const crossword_puzzle_8bit = (() => {
  // クロスワードの升目　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", g: "#6a7294", l: "#d6dcec", b: "#2a7cf0", y: "#ffc62e", o: "#ffe36a", n: "#d9820f", p: "#ff6fae", s: "#ffd2a8", m: "#a4acc8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const map = ["..#..", "#....", "...#.", ".#...", "....#"];
    const order = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2], [2, 3], [2, 4], [1, 4], [0, 2], [3, 3], [4, 3]];
    rect(2, 3, 16, 16, "g");
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const x = 3 + c * 3, y = 4 + r * 3;
      rect(x, y, 2, 2, map[r][c] === "#" ? "K" : "W");
      if (map[r][c] !== "#") put(x + 1, y + 1, "l");
    }
    const n = Math.min(order.length, Math.floor(f / 3));
    const done = f >= 36 && f < 46;
    for (let k = 0; k < n; k++) {
      const [c, r] = order[k], x = 3 + c * 3, y = 4 + r * 3;
      if (done && c === 2) { rect(x, y, 2, 2, "o"); put(x, y, "n"); }
      else { put(x, y, "b"); put(x + 1, y, "b"); put(x, y + 1, "b"); }
    }
    if (done) {
      const k = (f - 36) % 5;
      spark(9, 2, k < 3 ? 1 : 0, "y"); spark(9, 20, k < 3 ? 0 : 1, "y");
    }
    const writing = f < 36;
    const dy = writing ? [0, 1, 1, 0][f % 4] : Math.round(Math.sin(f * 0.5));
    rect(18, 3 + dy, 2, 2, "p");
    rect(18, 5 + dy, 2, 1, "m");
    rect(18, 6 + dy, 1, 9, "o"); rect(19, 6 + dy, 1, 9, "y");
    rect(18, 15 + dy, 2, 2, "s");
    put(18, 17 + dy, "g");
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
return crossword_puzzle_8bit;
},
function(){
const kibasen_8bit = (() => {
  // 騎馬戦　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", h: "#4a2418", s: "#ffd2a8", t: "#e8966a", w: "#ffffff", l: "#c4cce4", n: "#1552af", r: "#e8404a", a: "#8c1622", y: "#ffc62e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const sway = Math.round(Math.sin(f / N * Math.PI * 4));
    const lost = f >= 14 && f < 42;
    const reach = f < 6 ? 0 : f < 14 ? ease((f - 6) / 8) : f < 24 ? 1 - ease((f - 14) / 10) : 0;
    const horses = (x) => {
      for (const i of [0, 4]) {
        art([".hh.", ".ss.", "sssn", "wwww", "nnnn", "s..s", "s..s"], x + i, 12);
      }
      rect(x + 2, 15, 4, 1, "t");
    };
    horses(2); horses(12);
    const rider = (x, dir, shirt, shade, cap, capShade) => {
      if (cap) art([".cc.", "cccc"].map(r => r.replace(/c/g, cap)), x, 3);
      else art([".hh.", "hhhh"], x, 3);
      art(["ssss", "sKsK"], x, 5);
      if (dir < 0) art(["KsKs"], x, 6);
      rect(x, 7, 4, 4, shirt); rect(dir > 0 ? x : x + 3, 7, 1, 4, shade);
      rect(x, 11, 4, 1, "n");
      if (cap) put(x + (dir > 0 ? 3 : 0), 4, capShade);
    };
    const ax = 3 + sway, bx = 15 - sway;
    rider(ax, 1, "w", "l", "w", "l");
    rider(bx, -1, "r", "a", lost ? "" : "r", "a");
    const tx = ax + 5 + (bx - ax - 6) * reach, ty = 9 - reach * 5;
    line(ax + 4, 8, tx, ty, "s"); put(tx, ty + 1, "s");
    line(bx - 1, 8, bx - 3, 10 + Math.round(Math.sin(f / N * Math.PI * 8)), "t");
    if (lost) {
      const q = (f - 14) / 28;
      const x = Math.round(14 - Math.sin(q * Math.PI) * 4), y = Math.round(3 + q * q * 2 - Math.sin(q * Math.PI) * 1);
      art(Math.floor(f / 3) % 2 ? [".rr.", "rrra"] : ["rrra", ".ra."], x - 1, y - 1);
      if (q < 0.3) spark(17, 2, 1, "y");
    }
    if (f % 16 < 8) spark(10, 3, f % 16 < 4 ? 1 : 0, "y");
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
return kibasen_8bit;
},
function(){
const xiangqi_8bit = (() => {
  // 中国象棋の盤　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", j: "#8a4a1c", l: "#b8712e", n: "#f0bc6c", i: "#ffd894", c: "#fff6da", m: "#d9aa62", r: "#d81e2c", b: "#2a8cf0", y: "#8ee4ff", o: "#ffc62e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    rect(2, 2, 18, 18, "l");
    rect(3, 3, 16, 16, "n");
    rect(3, 3, 16, 1, "i");
    for (const x of [4, 7, 10, 13, 16]) { rect(x, 4, 1, 6, "l"); rect(x, 12, 1, 6, "l"); }
    for (const y of [6, 9, 12, 15]) rect(4, y, 14, 1, "l");
    rect(3, 10, 16, 2, "y");
    const o = Math.floor(f / 4) % 4;
    for (let x = 3 + o; x < 19; x += 4) { put(x, 10, "W"); put(x + 1, 11, "b"); }
    const piece = (x, y, ink, lift) => {
      const t = y - 1 - lift;
      art([".c.", "c" + ink + "c", ".m."], x - 1, t);
      put(x - 1, t, "c"); put(x + 1, t, "c"); put(x - 1, t + 2, "m"); put(x + 1, t + 2, "m");
    };
    let go;
    if (f < 8) go = 0; else if (f < 20) go = ease((f - 8) / 12); else if (f < 34) go = 1; else go = 1 - ease((f - 34) / 12);
    for (const x of [4, 10, 16]) { piece(x, 4, "K", 0); piece(x, 17, "r", 0); }
    if (!(f >= 20 && f < 40)) piece(7, 8, "K", f >= 40 ? Math.max(0, Math.round((44 - f) / 2)) : 0);
    piece(13, 8, "K", 0);
    piece(7, Math.round(14 - 6 * go), "r", go > 0 && go < 1 ? 1 : 0);
    if (f >= 20 && f < 34) {
      const k = (f - 20) / 14, R = 2.5 + k * 4;
      for (let a = 0; a < 20; a++) pp(7 + Math.cos(a * Math.PI / 10) * R, 8 + Math.sin(a * Math.PI / 10) * R, k < 0.5 ? "W" : "o");
      if (f < 26) spark(11, 6, 1, "o");
    }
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
return xiangqi_8bit;
},
function(){
const epilator_8bit = (() => {
  // 光美容器　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", w: "#ffffff", l: "#d6dcec", m: "#a4acc8", d: "#6a7294", p: "#ff6fae", q: "#c82a6e", v: "#8a2ce0", u: "#c46aff", z: "#ecc8ff", a: "#d9825a", b: "#f4a878", c: "#ffd2a8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const c = f % 24;
    const down = c < 6 ? ease(c / 6) : c < 16 ? 1 : 1 - ease((c - 16) / 8);
    const dy = Math.round((down - 1) * 2);
    const lit = c >= 7 && c < 13;
    for (let x = 2; x <= 19; x++) {
      const top = 17 + Math.round(Math.pow((x - 10) / 9, 2) * 1.4);
      for (let y = top; y <= 19; y++) put(x, y, y === top ? "c" : y === 19 ? "a" : "b");
    }
    art([
      "...........wwl..",
      ".........wwwlll.",
      "........wwwlllm.",
      ".......wwppllm..",
      "......wwppqlm...",
      ".....wwwlqlm....",
      "...wwwwwllm.....",
      ".wwwwwwllmm.....",
      "wwwwwwlllm......",
      "wlllllllmm......",
      "lllllllmm.......",
      "dddddddd........"
    ], 4, 4 + dy);
    rect(4, 16 + dy, 8, 1, lit ? "u" : "v");
    if (lit) { rect(5, 16 + dy, 3, 1, "z"); }
    put(17, 5 + dy, "d");
    if (c >= 7 && c < 16) {
      const k = (c - 7) / 9;
      const ink = k < 0.4 ? "z" : "u";
      const R = 5 + k * 5;
      for (const a of [0.1, 0.45, 0.8]) {
        for (let s = 0; s < 2; s++) pp(9 + Math.cos(a) * (R + s), 16 - Math.sin(a) * (R + s) * 0.8, s ? "u" : ink);
      }
      for (let s = 0; s < 2; s++) { pp(3 - s, 14 - s - k * 3, ink); pp(2, 17 - s - k * 2, "u"); }
      if (c < 11) for (let x = 4; x < 12; x++) pp(x, 17, x % 2 ? "z" : "u");
    }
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
return epilator_8bit;
},
function(){
const donut_maker_8bit = (() => {
  // ドーナツメーカー　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8c1622", b: "#c81e30", c: "#ef3c44", d: "#ff8a74", g: "#4a4c66", h: "#8a90ac", i: "#c4cce4", v: "#e8c888", x: "#fff0c4", n: "#c8781a", o: "#f2a62e", p: "#ffd86a", s: "#35d85a", l: "#e4e8f4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const T = (f + 30) % 48;
    const lid = T < 6 ? ease(T / 6) : T < 40 ? 1 : 1 - ease((T - 40) / 8);
    const bake = T < 8 ? 0 : T < 30 ? (T - 8) / 22 : 1;
    if (lid > 0.35) {
      const ry = 1.5 + lid * 2.8, cy = 10 - ry;
      ell(10.5, cy, 8.2, ry, (nx, ny) => (nx + ny < -0.8 ? "d" : nx > 0.5 ? "b" : "c"));
      ell(10.5, cy + 0.5, 6.6, ry - 1.3, "g");
      for (const x of [6, 10, 14]) { put(x, cy, "h"); put(x + 1, cy, "h"); put(x, cy + 1, "h"); put(x + 1, cy + 1, "h"); }
    }
    ell(10.5, 14, 8.9, 5.4, (nx, ny) => (nx > 0.6 ? "b" : "c"));
    ell(10.5, 13, 8, 4.4, "h");
    const pos = [[4, 9], [9, 9], [14, 9], [4, 13], [9, 13], [14, 13]];
    pos.forEach(([x, y], i) => {
      const k = Math.max(0, Math.min(1, bake * 1.3 - i * 0.04));
      const [hi, mid, lo] = k < 0.35 ? ["W", "x", "v"] : k < 0.65 ? ["x", "p", "o"] : ["p", "o", "n"];
      art([".hh.", "mggm", ".ll."].map(r => r.replace(/h/g, hi).replace(/m/g, mid).replace(/l/g, lo)), x, y + 1);
    });
    put(9, 19, bake < 1 ? "a" : "s"); put(11, 19, "o");
    if (lid <= 0.35) {
      ell(10.5, 12.5, 8.9, 5.6, (nx, ny) => (nx + ny < -0.6 ? "d" : nx + ny > 0.7 ? "b" : "c"));
      rect(8, 16, 6, 2, "h"); rect(8, 16, 6, 1, "i");
      put(6, 9, "W"); put(7, 9, "d");
    }
    if (bake > 0.5) for (let k = 0; k < 3; k++) {
      const q = (f / 24 + k / 3) % 1;
      const x = 5 + k * 5, y = 11 - q * 7;
      for (let j = 0; j < 3; j++) pp(x + Math.round(Math.sin((j + q * 12) * 1.2)), y - j, j === 1 ? "W" : "l");
    }
    if (T >= 30 && T < 40) { spark(2, 8, T % 4 < 2 ? 1 : 0, "p"); spark(19, 8, T % 4 < 2 ? 0 : 1, "p"); }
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
return donut_maker_8bit;
},
function(){
const hot_carpet_8bit = (() => {
  // ホットカーペット　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#7a1426", b: "#b8243a", d: "#e8505a", x: "#fff0cc", m: "#ffc45a", F: "#c85414", G: "#f2821e", H: "#ffaa3a", I: "#ffd488", p: "#ff7a8a", l: "#c4cce4", h: "#6a7294", s: "#35d85a", o: "#ff8a2a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = f / N;
    for (let y = 11; y <= 18; y++) {
      const off = Math.round((18 - y) * 0.5);
      for (let x = 2 + off; x <= 15 + off; x++) {
        const u = x - off - 2, v = y - 11;
        let ink = u === 0 || u === 13 || v === 0 || v === 7 ? "x" : (u % 4 === 2 || v % 3 === 2) ? "d" : "b";
        const wave = Math.abs(Math.hypot(u - 6.5, (v - 3.5) * 1.6) - ((t * 2) % 1) * 9) < 0.8;
        if (wave && ink !== "x") ink = "m";
        put(x, y, ink);
      }
      if (y === 18) rect(2, 19, 14, 1, "a");
    }
    rect(16, 16, 4, 4, "l"); rect(16, 19, 4, 1, "h");
    put(17, 17, f % 24 < 14 ? "o" : "a"); put(18, 17, "s");
    const s = ease(f < 12 ? 0 : f < 24 ? (f - 12) / 10 : f < 36 ? 1 : 1 - (f - 36) / 10);
    const br = Math.sin(t * Math.PI * 4) > 0 ? 0.3 : 0;
    line(15, 11, 17, 10 - s, "G"); line(17, 10 - s, 16 - s, 7 - s * 2, "H");
    line(15, 12, 18, 10 - s, "F");
    ell(11.5 + s * 0.5, 10.5 - s, 4.6 + s * 0.6, 2.8 + br, (nx, ny) => (ny > 0.45 ? "F" : ny < -0.3 ? "H" : "G"));
    put(11, 8 - s, "F"); put(11, 9 - s, "F"); put(13, 8 - s, "F"); put(13, 9 - s, "F");
    const px = Math.round(5 - s * 2);
    rect(px, 13, 3, 1, "I"); rect(px + 5, 13, 3, 1, "I");
    const hx = Math.round(7 - s), hy = Math.round(9 - s);
    art(["G.....F", "Gp...pF", "GGHHHGF", "GHHHHHG", "GKKHKKG", "GHIpIHG", ".IIIII."], hx - 3, hy - 3);
    if (s > 0.8) put(hx, hy + 3, "a");
    [[3, 7], [17, 5], [12, 4]].forEach(([x, y], k) => {
      const v = (t * 2 + k / 3) % 1;
      for (let j = 0; j < 3; j++) pp(x + Math.round(Math.sin((j + v * 10) * 1.3)), y - v * 3 - j, v < 0.6 ? "o" : "H");
    });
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
return hot_carpet_8bit;
},
function(){
const evaporative_cooler_8bit = (() => {
  // 冷風扇　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", w: "#ffffff", l: "#d6dcec", m: "#a4acc8", d: "#6a7294", g: "#4a4c66", z: "#d8f4ff", c: "#8ee4ff", b: "#2f9cf0", s: "#35d85a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = f / N;
    rect(2, 2, 10, 16, "l"); rect(2, 2, 7, 1, "w"); rect(2, 2, 1, 16, "w"); rect(10, 3, 2, 15, "m");
    rect(3, 3, 6, 1, "d"); put(4, 3, "s");
    rect(3, 5, 7, 7, "g");
    const tilt = Math.round(Math.sin(t * Math.PI * 2));
    for (const y of [5, 7, 9, 11]) { rect(3, y, 4, 1, "l"); rect(7, y + (y < 11 ? Math.max(0, tilt) : Math.min(0, tilt)), 3, 1, "l"); }
    for (let x = 3; x < 10; x++) {
      const wv = 14 + (Math.sin(x * 1.1 + t * Math.PI * 6) > 0.3 ? 1 : 0);
      for (let y = 13; y < 17; y++) put(x, y, y < wv ? "z" : y === wv ? "c" : "b");
    }
    put(4 + Math.round(t * 3 * 4) % 5, 15, "z");
    rect(3, 18, 2, 2, "d"); rect(9, 18, 2, 2, "d");
    for (let k = 0; k < 3; k++) {
      const y0 = 6 + k * 3.5;
      for (let j = 0; j < 9; j++) {
        const ph = ((j - f * 9 / 8 - k * 3) % 9 + 9) % 9;
        if (ph > 5) continue;
        pp(12 + j, y0 + (k - 1) * j * 0.35 + Math.sin(j * 0.8 + k) * 0.8, ph < 2 ? "c" : "b");
      }
    }
    for (let k = 0; k < 3; k++) {
      const v = (t * 2 + k / 3) % 1;
      const x = Math.round(14 + v * 4), y = Math.round(5 + k * 5.5 + (k - 1) * v * 2);
      pp(x, y - 1, "c"); pp(x - 1, y, "c"); pp(x, y, "W"); pp(x + 1, y, "b"); pp(x, y + 1, "b");
    }
    if (f % 16 < 8) spark(17, 3, f % 16 < 4 ? 1 : 0, "c");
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
return evaporative_cooler_8bit;
}
]);
