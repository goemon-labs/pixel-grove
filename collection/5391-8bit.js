window.pixelBatch("5391-8bit",[
function(){
const cotton_bow_8bit = (() => {
  // 綿打ちの弓と槌　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU, k = f % 12;
    const hit = k >= 4 && k < 9;
    const amp = hit ? (9 - k) * 0.3 * (k % 2 ? -1 : 1) : 0;
    const A = [3, 12], B = [18, 5];
    part(() => {
      let p = A;
      for (let i = 1; i <= 16; i++) {
        const t = i / 16, u = 1 - t;
        const q = [0, 1].map(j => u * u * u * A[j] + 3 * u * u * t * [2, 3][j] + 3 * u * t * t * [9, 0][j] + t * t * t * B[j]);
        line(p[0], p[1], q[0], q[1], i >= 7 && i <= 10 ? "#d93438" : "#b87038");
        p = q;
      }
      put(A[0], A[1], "#ffd858"); put(B[0], B[1], "#ffd858");
    });
    for (let i = 1; i < 16; i++) {
      const u = i / 16, d = Math.sin(u * Math.PI) * amp;
      glint(A[0] + (B[0] - A[0]) * u + 0.42 * d, A[1] + (B[1] - A[1]) * u + 0.91 * d, "#8c4c28");
      if (hit && i % 2) glint(A[0] + (B[0] - A[0]) * u - 0.42 * d, A[1] + (B[1] - A[1]) * u - 0.91 * d, "#cda066");
    }
    function fluff(x, y, r) {
      part(() => {
        ell(x, y, r, r * 0.75, "#f4f4fa");
        put(x, y - r * 0.75, W); put(x + r * 0.5, y + r * 0.4, "#b8bcd4");
      }, "#8c8cb0");
    }
    fluff(4, 18, 2.2);
    fluff(9.5, 17.5, 2.8);
    fluff(15, 18.5, 2);
    [[6, 0, 1.4], [11, 16, 1.2], [8, 32, 1]].forEach(p => {
      const t = (f + p[1]) % 48 / 48;
      const x = p[0] + Math.sin(a * 2 + p[1]) + (t - 0.5) * 2, y = 16 - t * 9;
      fluff(x, y, p[2] * (1 - t * 0.3));
    });
    // 木槌
    const lift = k < 4 ? 3 - k * 0.3 : k < 6 ? 0 : (k - 5) * 0.4;
    const hx = 12.5 + lift * 0.9, hy = 10 + lift * 0.3;
    part(() => { line(18, 17, hx + 1, hy + 1, "#eac68a"); });
    part(() => {
      line(hx - 1.5, hy + 1.5, hx + 1.5, hy - 1.5, "#b87038");
      line(hx - 0.5, hy + 2, hx + 2, hy - 0.5, "#8c4c28");
    });
    if (k >= 4 && k < 7) spark(10, 9, 6 - k > 0 ? 6 - k : 1, "#eeb030");
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cotton_bow_8bit;
},
function(){
const noh_actor_8bit = (() => {
  // 能面をかけた能楽師　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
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
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const sx = x + 0.01, sy = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    const X = Math.round(Math.sin(a)), step = Math.round(Math.sin(a * 2));
    const tilt = Math.round(Math.sin(a * 2 + 0.6));
    const fy = Math.round(Math.sin(a) * 0.8);
    const R = "#a82038", D = "#781434", G = "#eeb030";
    part(() => { rect(6 + X + step, 19, 3, 1, W); rect(12 + X - step, 19, 3, 1, W); });
    part(() => {
      poly([[6 + X, 14], [15 + X, 14], [17 + X, 19], [5 + X, 19]], "#385488");
      for (const x of [8, 13]) line(x + X, 15, x + X + (x < 10 ? -1 : 1), 18, "#1c2448");
      line(10.5 + X, 16, 10.5 + X, 18, "#1c2448");
    });
    // 奥の袖と胴
    part(() => { poly([[8 + X, 9], [4 + X, 11], [2 + X, 16], [7 + X, 17], [8 + X, 14]], D); put(4 + X, 14, G); });
    part(() => {
      rect(7 + X, 9, 8, 6, R);
      rect(7 + X, 13, 8, 1, G); put(8 + X, 13, "#fff4ac"); put(12 + X, 13, "#fff4ac");
      put(9 + X, 9, W); put(12 + X, 9, W); put(10 + X, 10, W); put(11 + X, 10, W);
      put(10 + X, 11, "#283866"); put(11 + X, 11, "#283866");
      put(8 + X, 11, G); put(13 + X, 11, G);
    });
    part(() => { poly([[14 + X, 9], [17 + X, 11 + fy], [17 + X, 16 + fy], [13 + X, 15], [13 + X, 11]], R); put(15 + X, 13 + fy, G); });
    part(() => {
      art(["..ggg.", ".grrgg", "gggrgg", ".ggggg", "..ggg."], 14 + X, 6 + fy, { g: G, r: "#d93438" });
      put(16 + X, 11 + fy, "#8c4c28");
    }, "#3c1e1c");
    part(() => { put(16 + X, 12 + fy, "#fcc89c"); put(15 + X, 12 + fy, "#eaa478"); });
    // 頭
    part(() => {
      ell(10.5 + X, 5.5, 4.2, 3.4, "#2c2438");
      rect(6 + X, 6, 10, 3, "#2c2438");
      rect(9 + X, 2, 4, 1, "#40384e");
      rect(8 + X, 3, 6, 1, "#d93438");
    });
    const m = X;
    part(() => {
      rect(8 + m, 4, 6, 5, "#f4e4cc");
      rect(9 + m, 9, 4, 1, "#dcc4ac");
    }, "#6c4c48");
    const ey = 6 + (tilt > 0 ? 1 : 0);
    put(8 + m, ey - 2, "#605060"); put(13 + m, ey - 2, "#605060");
    rect(9 + m - 1, ey, 2, 1, K); rect(12 + m, ey, 2, 1, K);
    rect(10 + m, 8, 2, 1, "#d93438");
    if (tilt < 0) { put(9 + m, 7, "#d93438"); put(12 + m, 7, "#d93438"); }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return noh_actor_8bit;
},
function(){
const window_cleaner_8bit = (() => {
  // 高層の窓拭き職人　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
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
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    const p = 0.5 - 0.5 * Math.cos(a + 1.5);
    const bob = Math.round(Math.max(0, Math.sin(a * 2)) * 0.8);
    const sx = Math.round(9 + p * 8), sy = 6 + Math.round(Math.sin(a * 4) * 1.5);
    rect(3, 2, 16, 13, "#767c92");
    for (let y = 3; y < 14; y++) {
      for (let x = 4; x < 18; x++) {
        const clean = x < sx;
        put(x, y, clean ? (x + y * 0.5 === sx - 3 ? "#e8f8ff" : y < 6 ? "#3c84d8" : y < 10 ? "#5cacf0" : "#88ccfc") : (x * 7 + y * 3) % 8 < 2 ? "#9ca2b0" : "#c8ccd4");
      }
    }
    for (const [x, y] of [[5, 4], [6, 4], [7, 4], [6, 3], [14, 10], [15, 10], [15, 9]]) if (x < sx) put(x, y, W);
    for (let y = 2; y < 16 + bob; y++) { put(2, y, y % 3 ? "#a87848" : "#eac68a"); put(19, y, y % 3 ? "#a87848" : "#eac68a"); }
    // 作業員
    const bx = sx - 5;
    part(() => {
      rect(bx - 1, 12 + bob, 5, 4, "#2f74d4");
      put(bx, 13 + bob, "#eeb030"); put(bx + 2, 13 + bob, "#eeb030");
    });
    part(() => {
      rect(bx - 1, 8 + bob, 5, 4, "#fcc89c");
      rect(bx - 1, 7 + bob, 5, 2, "#ffd858"); rect(bx, 6 + bob, 3, 1, "#ffd858");
      rect(bx - 1, 9 + bob, 6, 1, "#eeb030");
    });
    put(bx + 1, 10 + bob, K); put(bx + 3, 10 + bob, K); put(bx + 2, 11 + bob, "#8c3c3c");
    part(() => { line(bx + 3, 13 + bob, sx, sy + 4, "#2f74d4"); });
    part(() => { rect(sx, sy - 2, 1, 5, "#f08228"); rect(sx + 1, sy - 3, 1, 7, "#2c2438"); });
    put(sx, sy + 3, "#fcc89c");
    if (p > 0.15) {
      const u = f % 16;
      spark(u < 8 ? sx - 2 : sx - 6, u < 8 ? 5 : 4, 1 - Math.floor((u % 8) / 4), "#e8f8ff");
    }
    // ゴンドラ
    part(() => {
      rect(2, 15 + bob, 18, 1, "#ccd2de");
      for (const x of [3, 9, 14, 18]) put(x, 16 + bob, "#a0a8ba");
      rect(2, 17 + bob, 18, 2, "#d93438");
      for (let x = 4; x < 18; x += 4) rect(x, 18 + bob, 2, 1, "#ffd858");
    });
    part(() => { rect(15, 14 + bob, 3, 1, "#66c455"); rect(15, 15 + bob, 3, 2, "#3a9a46"); });
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return window_cleaner_8bit;
},
function(){
const cooper_8bit = (() => {
  // 樽づくりの職人　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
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
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const k = f % 12, hit = k >= 5 && k < 8, d = hit ? 1 : 0;
    // 樽
    const top = 9 + d;
    for (let y = top; y <= 19; y++) {
      const h = 4 + Math.round(Math.sin((y - 9) / 10 * Math.PI) * (1.4 - d * 0.5));
      for (let x = 14 - h; x <= 14 + h; x++) {
        const hoop = y === top + 2 || y === 17;
        const seam = (x + Math.floor(f / 4)) % 3 === 0;
        put(x, y, hoop ? (x < 13 ? "#ccd2de" : x > 16 ? "#50546c" : "#a0a8ba") : seam ? "#62321f" : x > 16 ? "#8c4c28" : "#b87038");
      }
    }
    part(() => { rect(11, top, 7, 1, "#dc9c58"); rect(12, top, 5, 1, "#62321f"); });
    // 打ち込み中の輪
    const hy = hit ? top + 1 : top - 1;
    part(() => {
      rect(10, hy, 1, 1, "#a0a8ba"); rect(18, hy, 1, 1, "#767c92"); rect(11, hy + 1, 7, 1, "#ccd2de");
    });
    // 職人
    part(() => { rect(3, 16, 2, 3, "#40384e"); rect(7, 16, 2, 3, "#40384e"); });
    part(() => { rect(2, 19, 3, 1, "#8c4c28"); rect(7, 19, 3, 1, "#8c4c28"); });
    part(() => {
      rect(3, 10, 6, 7, "#f4f4fa");
      rect(5, 11, 4, 6, "#8c4c28"); put(6, 13, "#62321f"); put(7, 13, "#62321f");
    });
    part(() => {
      rect(3, 5 + d, 6, 5, "#fcc89c");
      rect(3, 3 + d, 5, 2, "#40384e"); rect(2, 5 + d, 7, 1, "#2f74d4"); put(2, 6 + d, "#2f74d4");
      rect(3, 6 + d, 2, 2, "#eaa478");
    });
    put(6, 7 + d, K); put(8, 7 + d, K); rect(6, 9 + d, 3, 1, "#4a2c24");
    // 腕と槌
    const ang = k < 4 ? -1.35 - k * 0.04 : k === 4 ? -0.8 : hit ? 0 : -0.3 - (k - 8) * 0.25;
    const hx = 8 + Math.cos(ang), hand = 11 + Math.sin(ang) * 2.5;
    const mx = hx + Math.cos(ang) * 4.5, my = hand + Math.sin(ang) * 4.5;
    part(() => { line(hx, hand, mx, my, "#eac68a"); });
    part(() => {
      const ex = -Math.sin(ang) * 1.5, ey = Math.cos(ang) * 1.5;
      line(mx - ex, my - ey, mx + ex, my + ey, "#767c92");
      line(mx - ex + 1, my - ey, mx + ex + 1, my + ey, "#a0a8ba");
    });
    part(() => { line(6, 11, hx, hand, "#dce0ee"); put(hx, hand, "#fcc89c"); });
    if (hit) {
      spark(mx + 3, my - 1, 7 - k > 0 ? 7 - k : 1, "#eeb030");
      glint(18 + (k - 5), 5 - (k - 5), "#eeb030"); glint(15, 3 - (k - 5), "#eeb030");
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cooper_8bit;
},
function(){
const raise_hand_button_8bit = (() => {
  // 会議の挙手ボタン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const press = f >= 8 && f < 13;
    const jump = f >= 13 && f < 25 ? Math.round(Math.sin((f - 13) / 12 * Math.PI) * 2) : f >= 25 && f < 29 ? Math.round(Math.sin((f - 25) / 4 * Math.PI)) : 0;
    const d = press ? 1 : 0;
    function round(y, h, c) { rect(3, y, 16, h, c); rect(2, y + 1, 18, h - 2, c); }
    round(12 + d, 8 - d, "#b8781c");
    round(11 + d, 7, "#eeb030");
    rect(3, 12 + d, 16, 2, "#ffd858"); rect(3, 12 + d, 2, 1, W); put(3, 13 + d, W);
    const wave = f >= 25 && f < 44 ? Math.round(Math.sin((f - 25) * 0.9)) : 0;
    const Y = 6 + d * 2 - jump;
    part(() => {
      art(["....w...", ".w..w...", ".w..w..w", ".w..w..w"], 6 + wave, Y - 1, { w: W });
      art(["..w.....", "..w.....", "..w.....", "..w....."], 6 + wave, Y - 1, { w: W });
      art([
        ".w.w.w.w",
        ".wwwwwww",
        "wwwwwwww",
        ".wwwwwwk",
        "..wwwwk."
      ], 6, Y + 3, { w: W, k: "#dce0ee" });
      put(5, Y + 6, W); put(4, Y + 5, W);
    }, "#7c4a14");
    for (let i = 0; i < 3; i++) {
      const on = f >= 15 + i * 7 || f < 4;
      const x = 4 + i * 6, pop = f >= 15 + i * 7 && f < 18 + i * 7;
      part(() => {
        rect(x, 2, 2, 2, on ? "#3a9a46" : "#a0a8ba");
        put(x, 2, on ? "#b0e678" : "#ccd2de");
      });
      if (pop) spark(x + 3, 3, 1, "#eeb030");
    }
    if (jump > 1) { glint(2, 6, "#f08228"); glint(3, 7, "#f08228"); glint(19, 6, "#f08228"); glint(18, 7, "#f08228"); }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return raise_hand_button_8bit;
},
function(){
const elephant_shrew_8bit = (() => {
  // ハネジネズミ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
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
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    const c = a * 4, hop = Math.round(Math.max(0, Math.sin(c)) * 2), y = -hop;
    const F = "#b8947c", H = "#d8b898", D = "#6c5048", P = "#ffab9a", E = "#4a3434";
    const m = Math.round(Math.sin(c));
    // 尾
    line(5, 11 + y, 3, 10 + y, "#eaa478"); line(3, 10 + y, 2, 7 + y + m, "#eaa478");
    // 細い脚
    line(8, 14 + y, 10 + m, 16 + y, D); line(10 + m, 16 + y, 6 - m, 18 - hop / 2, P); line(6 - m, 18 - hop / 2, 9 - m, 19 - hop, P);
    line(13, 13 + y, 14 - m, 18 - hop, P); put(15 - m, 19 - hop, P);
    part(() => {
      ell(8.2, 11.5 + y, 4.4, 3.4, F);
      line(5, 10 + y, 9, 9 + y, D); line(6, 12 + y, 7, 12 + y, D);
      rect(8, 14 + y, 4, 1, "#fbe6b8");
    }, E);
    const hy = y + Math.round(Math.sin(c + 0.5) * 0.6);
    part(() => { rect(10, 5 + hy, 2, 3, D); }, E);
    const q = a * 6, tx = 18.3 + Math.cos(q) * 0.8, ty = 11.5 + hy + Math.sin(q) * 1.6;
    part(() => {
      ell(12.8, 10 + hy, 3, 2.8, H);
      line(14, 10 + hy, tx, ty, H); line(14, 11 + hy, 16, ty, H);
    }, E);
    put(tx, ty, "#ea7098"); put(tx + 1, ty, "#ea7098");
    part(() => { art([".ff.", "fppf", "fppf", ".ff."], 11, 4 + hy, { f: F, p: "#ff9ebc" }); }, E);
    rect(13, 9 + hy, 2, 2, K); put(13, 9 + hy, W);
    put(12, 12 + hy, "#ff9ebc");
    for (let i = 0; i < 2; i++) {
      const x = 18 - ((f * 2 + i * 12) % 24) * 0.7;
      glint(x, 20, "#a87848"); glint(x + 1, 20, "#a87848");
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return elephant_shrew_8bit;
},
function(){
const ribbon_eel_8bit = (() => {
  // ハナヒゲウツボ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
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
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const sx = x + 0.01, sy = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    const B = "#245ce0", D = "#1c34a8", L = "#3c94f8";
    const spine = u => [8.5 + Math.sin(u * 7 - a * 2) * 3.2 * Math.sin(Math.min(1, u * 1.3) * Math.PI / 2) + u * 1.5, 18 - u * 11];
    ell(10, 18, 8, 1.8, "#cda066");
    part(() => {
      for (let i = 0; i <= 28; i++) {
        const p = spine(i / 28);
        put(p[0] - 2, p[1], "#ffd858");
      }
    }, "#7c4a14");
    part(() => {
      for (let i = 0; i <= 28; i++) {
        const p = spine(i / 28);
        rect(Math.round(p[0]) - 1, Math.round(p[1]), 3, 2, B);
      }
      for (let i = 2; i <= 28; i++) {
        const p = spine(i / 28);
        put(p[0], p[1], L); put(p[0] + 1, p[1] + 1, D);
      }
    }, "#141c64");
    const h = spine(1), hx = Math.round(h[0]) + 1, hy = Math.round(h[1]) - 1;
    const gape = Math.sin(a * 4) > 0 ? 1 : 0, fl = Math.round(Math.sin(a * 3) * 0.6);
    part(() => { rect(hx, hy + 2 + gape, 4, 1, "#eeb030"); });
    part(() => {
      ell(hx - 0.5, hy, 2.6, 2.4, B);
      art(["yyy..", "yyyyy", ".yyyy"], hx, hy - 1, { y: "#ffd858" });
      rect(hx - 1, hy + 2, 3, 1, B);
    }, "#141c64");
    put(hx, hy - 1, W); put(hx + 1, hy - 1, K);
    part(() => {
      put(hx + 5, hy - 1 + fl, "#ffd858"); put(hx + 4, hy - 2 - fl, "#eeb030"); put(hx + 6, hy + 1, "#ffd858");
    }, "#7c4a14");
    part(() => {
      poly([[2, 19], [5, 17], [8, 16.5], [9, 18], [12, 18], [13, 17], [16, 17.5], [19.5, 19], [19.5, 19.9], [2, 19.9]], "#eac68a");
      put(4, 19, "#a87848"); put(12, 19, "#a87848"); put(16, 18, "#fbe6b8"); put(6, 18, "#fbe6b8");
    });
    part(() => { rect(2, 18, 2, 2, "#767c92"); put(2, 18, "#a0a8ba"); });
    part(() => { const s = Math.round(Math.sin(a)); line(17, 18, 18, 15, "#3a9a46"); line(18, 15, 18 + s, 13, "#66c455"); }, "#173f2c");
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48, x = 3 + i + Math.round(Math.sin(a * 3 + i * 2) * 0.6), y = 14 - t * 0.25;
      glint(x, y, "#2f74d4");
      if (i === 0) { glint(x + 1, y, "#50a8f0"); glint(x, y - 1, "#a4e0ff"); }
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ribbon_eel_8bit;
},
function(){
const bee_eater_8bit = (() => {
  // 虹色のハチクイ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    const ease = t => t * t * (3 - 2 * t);
    let t = 0, fly = false;
    if (f >= 16 && f < 24) { t = ease((f - 15) / 9); fly = true; }
    else if (f >= 24 && f < 27) { t = 1; fly = true; }
    else if (f >= 27 && f < 36) { t = 1 - ease((f - 26) / 10); fly = true; }
    const x = Math.round(7 + 3 * t), y = Math.round(11 - 4 * t);
    const caught = f >= 24 && f < 46;
    const col = { g: "#3a9a46", G: "#66c455", o: "#f08228", y: "#ffd858", k: K, c: "#2cbcc0", b: "#2f74d4", r: "#d93438", w: W };
    // 枝
    part(() => {
      line(2, 17, 9, 16, "#8c4c28"); line(9, 16, 19, 15, "#8c4c28"); line(2, 18, 9, 17, "#62321f");
      line(13, 16, 16, 18, "#8c4c28"); put(5, 17, "#b87038"); put(12, 16, "#b87038");
    });
    part(() => { art(["gg.", ".gG"], 17, 17, col); art([".g", "gG"], 18, 13, col); art(["g.", "gg"], 3, 19, col); }, "#173f2c");
    const up = fly && f % 4 < 2;
    if (fly && up) part(() => { art(["oo...", "ooo..", ".ggg.", "..ggg"], x - 3, y - 5, col); });
    // 尾
    part(() => { art(["...gg", "..gg.", ".gg..", "bb...", "b...."], x - 5, y + 3, col); });
    if (!fly) { put(x + 1, 15, "#50546c"); put(x + 3, 15, "#50546c"); put(x + 1, 14, "#50546c"); put(x + 3, 14, "#50546c"); }
    part(() => {
      art([
        "..ooo...",
        ".ooggg..",
        ".kkkrkk.",
        "..bbyyy.",
        ".gggyy..",
        "gggccc..",
        ".ggccc..",
        "..ggc..."
      ], x - 2, y - 4 + (!fly && f < 16 && Math.sin(a * 6) > 0.7 ? 1 : 0), col);
    });
    part(() => { put(x + 6, y - 2, "#40384e"); put(x + 7, y - 2, "#40384e"); put(x + 8, y - 1, "#40384e"); });
    if (!fly) part(() => { art(["gg...", "ggg..", "oog..", "oo...", "o...."], x - 3, y, col); });
    else if (!up) part(() => { art(["..ggg", ".ggg.", "ooo..", "oo..."], x - 3, y + 1, col); });
    function bee(bx, by) {
      part(() => { put(bx - 1, by - 2, "#dce0ee"); put(bx + 1 - f % 2, by - 2, W); put(bx, by - 1, W); }, "#6478a8");
      part(() => { put(bx - 1, by, "#ffd858"); put(bx, by, K); put(bx + 1, by, "#ffd858"); put(bx - 1, by + 1, "#eeb030"); put(bx, by + 1, K); put(bx + 1, by + 1, "#eeb030"); });
    }
    if (caught) bee(Math.min(18, x + 9), y);
    else if (f < 24) {
      const u = f / 24;
      bee(17 + Math.round(Math.sin(a * 6) * (1 - u)), 6 + Math.round(Math.sin(a * 4) * (1 - u)));
    } else bee(17, 5);
    if (f >= 24 && f < 28) spark(18, 4, f < 26 ? 2 : 1, "#eeb030");
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bee_eater_8bit;
},
function(){
const larb_salad_8bit = (() => {
  // ひき肉のハーブ和えラープ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const sx = x + 0.01, sy = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const lift = f < 10 ? 0 : f < 20 ? (f - 10) / 10 : f < 32 ? 1 : f < 42 ? (42 - f) / 10 : 0;
    const C = "#a4d054", V = "#f0fab4";
    part(() => { ell(10.5, 15.5, 8.6, 4.2, "#dce0ee"); ell(10.5, 15, 7, 3, W); }, "#50546c");
    part(() => {
      poly([[2, 13], [3, 8], [6, 9], [8, 6], [11, 8], [14, 5], [16, 8], [19, 8], [19, 13], [15, 16], [6, 16]], C);
      line(10, 15, 4, 10, V); line(10, 15, 10, 9, V); line(10, 15, 15, 8, V);
    }, "#4c7c30");
    function meat(cx, cy, rx, ry) {
      part(() => {
        ell(cx, cy, rx, ry, "#a0582c");
        for (let j = Math.floor(cy - ry); j <= cy + ry; j++) {
          for (let i = Math.floor(cx - rx); i <= cx + rx; i++) {
            if (!g[j] || !g[j][i]) continue;
            const v = (i * 7 + j * 11 + 40) % 9;
            if (v === 0) g[j][i] = "#eac68a";
            else if (v === 2 || v === 5) g[j][i] = "#763820";
          }
        }
      }, "#4c2418");
    }
    meat(10, 13, 5.6, 3.4);
    for (const [x, y] of [[6, 13], [13, 14], [11, 10]]) {
      put(x, y, "#c04a78"); put(x + 1, y - 1, "#ffd4e0"); put(x + 2, y, "#c04a78");
    }
    for (const [x, y] of [[8, 11], [14, 11], [5, 14], [10, 15]]) { put(x, y, "#3a9a46"); put(x + 1, y, "#66c455"); }
    put(9, 10, "#66c455"); put(12, 12, "#d93438"); put(13, 11, "#d93438");
    part(() => {
      poly([[2, 15], [5, 14], [7, 17], [11, 17], [10, 19.9], [5, 19.9]], C);
      line(9, 19, 3, 16, V);
    }, "#4c7c30");
    // すくう葉
    const lx = 15 - Math.round(lift), ly = 16 - Math.round(lift * 9);
    if (lift > 0.1) {
      meat(lx - 1, ly - 0.5, 3, 2);
      put(lx - 2, ly - 2, "#66c455"); put(lx - 1, ly - 2, "#3a9a46"); put(lx, ly - 1, "#ffd4e0");
    }
    part(() => {
      poly([[lx - 4.5, ly - 0.2], [lx - 1, ly + 1], [lx + 1, ly + 1], [lx + 4.9, ly - 2], [lx + 4.9, ly + 1], [lx + 2, ly + 3.9], [lx - 2, ly + 3.9]], C);
      line(lx + 3, ly, lx - 2, ly + 2, V);
    }, "#4c7c30");
    if (lift >= 1) {
      const t = f % 8;
      glint(lx - 3, ly + 4 + t * 0.6, "#eeb030");
      glint(lx - 3, ly + 5 + t * 0.6, "#c4561c");
    }
    const gl = [[7, 12], [12, 13], [lx + 1, ly]];
    for (let i = 0; i < gl.length; i++) {
      const t = (f + i * 8) % 24;
      if (t < 6) spark(gl[i][0], gl[i][1], t < 2 || t > 3 ? 0 : 1, "#ffd858");
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return larb_salad_8bit;
},
function(){
const pupusa_8bit = (() => {
  // 具入り厚焼きププサ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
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
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    const s = Math.max(0, Math.min(1, 0.55 - 0.75 * Math.cos(a + 1.4)));
    const sep = Math.round(s * 2);
    part(() => { ell(10.5, 15, 8.6, 4.4, "#984830"); ell(10.5, 14.6, 7, 3.2, "#d8845c"); });
    function half(m) {
      part(() => {
        for (let y = 3; y <= 17; y++) {
          for (let x = 2; x <= 19; x++) {
            const X = x - 10.5 - m * sep;
            if (m < 0 ? X > 0 : X < 0) continue;
            const e = t => (X / 6.8) * (X / 6.8) + ((y - t) / 3.8) * ((y - t) / 3.8) <= 1;
            if (e(9)) put(x, y, X < -3 && y < 9 ? "#fff0b4" : X > 3 || y > 10 ? "#e8b45c" : "#f8d484");
            else if (e(11)) put(x, y, "#c4863c");
          }
        }
        for (const [dx, dy] of [[-4, -1], [-3, -1], [-2, 1], [3, -2], [4, -2], [4, 1], [2, 0]]) {
          if ((m < 0) === (dx < 0)) put(10.5 + m * sep + dx, 9 + dy, "#c4863c");
        }
        if (sep > 0) {
          const fx = m < 0 ? 10 - sep : 11 + sep;
          rect(fx, 7, 1, 6, W); put(fx, 6, "#f8d484");
        }
      }, "#8c5420");
    }
    // 伸びるチーズ
    half(-1);
    half(1);
    if (sep > 0) {
      for (const y of [8, 9, 11]) {
        for (let x = 11 - sep; x <= 10 + sep; x++) put(x, y + (x === 10 || x === 11 ? Math.round(s) : 0), y === 9 ? "#fff4ac" : W);
      }
    } else {
      put(10, 6, "#c4863c"); put(11, 7, "#c4863c"); put(10, 8, "#c4863c"); put(11, 9, "#c4863c"); put(10, 10, "#c4863c");
    }
    // 酢漬けキャベツ
    part(() => {
      ell(6, 17, 4, 2.4, "#dce8b4");
      for (const [x, y, c] of [[3, 17, "#8c9c68"], [5, 16, "#f4fadc"], [6, 18, "#f08228"], [7, 16, "#8c9c68"], [8, 17, "#f4fadc"], [4, 18, "#f4fadc"], [8, 15, "#b8cc90"], [5, 17, "#d93438"]]) put(x, y, c);
    }, "#4c5c38");
    part(() => { line(13, 18, 16, 17, "#d93438"); put(17, 17, "#f4604a"); put(12, 18, "#3a9a46"); }, "#6e0f24");
    if (s >= 0.2) {
      for (let i = 0; i < 3; i++) {
        const t = (f + i * 16) % 48;
        const x = 6 + i * 4.5 + Math.round(Math.sin(t * 0.3 + i) * 0.6), y = 5 - t * 0.06;
        for (let k = 0; k < 3; k++) glint(x + Math.round(Math.sin(k * 1.6 + a * 2) * 0.6), y - k, "#8c8cb0");
      }
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pupusa_8bit;
}
]);
