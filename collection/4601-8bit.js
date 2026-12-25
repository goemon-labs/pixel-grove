window.pixelBatch("4601-8bit",[
function(){
const ratatouille_8bit = (() => {
  // ラタトゥイユ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 9, CY = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    // 取っ手と赤い鍋
    rect(2, 13, 3, 2, "c"); rect(19, 13, 3, 2, "b");
    poly([[3.5, 13], [20.5, 13], [19, 19.5], [16, 21], [7, 21], [4, 19.5]], "c");
    rect(16, 15, 3, 4, "b"); rect(7, 20, 10, 1, "b"); rect(5, 16, 1, 3, "e");
    ell(11.5, 12, 9, 4.6, "d");
    ell(11.5, 12, 7.6, 3.4, "U");
    // 渦巻き状の薄切り野菜
    const veg = [["h", "j"], ["o", "p"], ["M", "v"], ["c", "y"]];
    [[5, 11], [7, 9], [11, 8], [15, 9], [17, 11], [14, 13], [10, 13], [7, 12], [9, 10], [13, 10]].forEach((q, k) => {
      const s = veg[k % 4];
      rect(q[0], q[1], 2, 2, s[0]); px(q[0], q[1], s[1]);
    });
    px(12, 12, "i"); px(11, 11, "g");
    // ふつふつ泡
    [[6, 14, 0], [15, 14, 9], [12, 9, 17]].forEach(b => {
      const t = (f + b[2]) % 24;
      if (t < 7) glint(b[0], b[1], "Z");
      else if (t < 15) { glint(b[0], b[1] - 1, "p"); glint(b[0], b[1], "Z"); }
      else if (t < 18) { glint(b[0] - 1, b[1] - 1, "Z"); glint(b[0] + 1, b[1] - 1, "Z"); }
    });
    // 湯気
    [7, 12, 17].forEach((x, k) => {
      const off = Math.floor(((f + k * 16) % 48) / 16);
      for (let j = 0; j < 4; j++) glint(x + Math.round(Math.sin(j * 1.4 - ph * 3 + k * 2)), 6 - j - off + 1, j % 3 ? "H" : "I");
    });
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return ratatouille_8bit;
},
function(){
const gibbon_8bit = (() => {
  // テナガザル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 11, CY = 15;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f, ph) {
    const a = 0.45 * Math.sin(ph * 2);
    const sx = 11.5 + Math.sin(a) * 6, sy = 4 + Math.cos(a) * 6;
    const side = f < 24 ? 1 : -1;
    const swing = Math.sin((f % 24) / 24 * Math.PI);
    // 枝と葉
    rect(3, 3, 18, 2, "R"); rect(3, 4, 18, 1, "Q");
    const w = Math.round(Math.sin(ph * 2) * 0.6);
    rect(2, 2, 3, 2, "h"); px(2 + w, 2, "j"); rect(19, 2, 3, 2, "h"); px(20 + w, 2, "j");
    // 脚
    [-1, 1].forEach(s => {
      const hx = sx + s * 1.5 - Math.sin(a) * 2, hy = sy + 8;
      const kx = hx + s * 3 - a * 2, ky = hy + 1;
      const fx = hx + s * 1.5 - a * 4, fy = hy + 3.6;
      line(hx, hy, kx, ky, "7"); line(kx, ky, fx, fy, "7"); line(hx, hy + 1, kx, ky + 1, "6");
      rect(Math.round(fx) - (s < 0 ? 1 : 0), Math.round(fy), 2, 1, "u");
    });
    // 胴
    ell(sx - Math.sin(a) * 1.5, sy + 5.5, 3, 3.6, "7");
    // 自由な腕
    const fx = 11.5 + side * (3 + swing * 6), fy = 5 + swing * 9;
    line(sx + side * 3, sy + 3, (sx + fx) / 2 + side * 3, (sy + fy) / 2 + 2, "8");
    line((sx + fx) / 2 + side * 3, (sy + fy) / 2 + 2, fx, fy, "8");
    rect(Math.round(fx) - 1, Math.round(fy), 2, 2, "u");
    // つかむ腕
    const gx = 11.5 - side * 3;
    line(sx - side * 3, sy + 3, gx - side * 2, (sy + 4) / 2 + 2, "8");
    line(gx - side * 2, (sy + 4) / 2 + 2, gx, 4, "8");
    rect(Math.round(gx) - 1, 2, 3, 3, "u");
    // 白い縁の黒い顔
    const hx = Math.round(11.5 + Math.sin(a) * 4 - 0.5), hy = Math.round(sy) - 4;
    const eye = f === 20 || f === 21 ? "u" : "W";
    art(hx - 3, hy, [
      "..6666..",
      ".666666.",
      "66uuuu66",
      "6u6666u6",
      "6u6666u6",
      "66uqqu66",
      ".66uu66."
    ]);
    px(hx - 1, hy + 3, eye); px(hx + 2, hy + 3, eye);
    px(hx, hy + 5, "5"); px(hx + 1, hy + 5, "5");
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return gibbon_8bit;
},
function(){
const garuda_8bit = (() => {
  // 神鳥ガルーダ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 11, CY = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    const flap = Math.sin(ph * 2);
    const y = Math.round(-0.7 * flap);
    // 赤金の翼
    [-1, 1].forEach(s => {
      const X = x => s < 0 ? x : 23 - x;
      const up = Math.round(flap * 3);
      poly([[X(9), 10 + y], [X(2), 4 - up], [X(2), 8 - up], [X(1.5), 11 - up * 0.6], [X(3), 14 - up * 0.3], [X(6), 15], [X(9), 14 + y]], "c");
      line(X(3), 5 - up, X(8), 10 + y, "o");
      line(X(3), 9 - up * 0.6, X(7), 11 + y, "e");
      line(X(4), 13 - up * 0.3, X(8), 13 + y, "a");
      px(X(2), 4 - up, "p"); px(X(2), 8 - up, "o"); px(X(3), 13 - up * 0.3, "o");
    });
    // 尾羽と脚
    rect(11, 17 + y, 2, 4, "o"); px(11, 20 + y, "p");
    rect(8, 17 + y, 2, 3, "c"); rect(14, 17 + y, 2, 3, "c");
    rect(7, 20 + y, 3, 1, "n"); rect(14, 20 + y, 3, 1, "n");
    // 胴と首飾り
    rect(9, 11 + y, 6, 5, "q"); rect(9, 11 + y, 1, 5, "l");
    rect(8, 15 + y, 8, 3, "d"); rect(8, 15 + y, 8, 1, "o"); px(12, 17 + y, "a"); px(11, 17 + y, "a");
    rect(9, 14 + y, 2, 1, "n"); rect(13, 14 + y, 2, 1, "n"); px(11, 14 + y, "r"); px(12, 14 + y, "r");
    line(9, 11 + y, 11, 12 + y, "o"); line(14, 11 + y, 12, 12 + y, "o"); px(11, 13 + y, "3"); px(12, 13 + y, "3");
    // 鳥の頭と宝冠
    ell(11.5, 7.5 + y, 3.6, 3.2, "d");
    rect(9, 7 + y, 6, 3, "u");
    px(10, 7 + y, "K"); px(13, 7 + y, "K");
    rect(11, 8 + y, 2, 2, "o"); px(11, 10 + y, "n"); px(12, 9 + y, "n");
    art(8, 2 + y, ["o..oo..o", "oo.pp.oo", "oodoodoo"]);
    // 炎色の光
    for (let k = 0; k < 6; k++) {
      const t = (f * 2 + k * 11) % 48;
      if (t < 30) {
        const x = k % 2 ? 17 + (k * 3) % 5 : 2 + (k * 3) % 5;
        const yy = 22 - t * 0.2 - (k % 3);
        glint(x, yy, t < 15 ? "o" : "Y");
        if (t > 8 && t < 20) glint(x, yy - 1, "V");
      }
    }
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return garuda_8bit;
},
function(){
const peking_opera_8bit = (() => {
  // 京劇の武将役　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 11, CY = 13;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    const tilt = Math.round(0.6 * Math.sin(ph));
    // 背の四本の旗
    [[-1, "c", 4], [1, "c", 4], [-1, "C", 10], [1, "h", 10]].forEach((q, k) => {
      const s = q[0], X = x => s < 0 ? x : 23 - x;
      const w = Math.round(Math.sin(ph * 3 + k * 1.7));
      const top = q[2];
      const tx = k < 2 ? 4 : 2;
      line(X(8), 15, X(tx), top, "n");
      poly([[X(tx), top], [X(tx + 3), top + 2], [X(tx + 2), top + 7 + w * 0.6], [X(tx - 2.2), top + 4 + w]], q[1]);
      px(X(tx + 1), top + 3, k < 2 ? "e" : k === 2 ? "D" : "i");
      px(X(tx), top - 1, "o");
    });
    // 雉の羽
    [-1, 1].forEach(s => {
      const bend = Math.round(sw * s);
      const X = x => s < 0 ? x + tilt : 23 - x + tilt;
      line(X(9), 5, X(7), 2, "X"); line(X(7), 2, X(4), 2 + bend, "T"); px(X(3), 3 + bend, "R");
    });
    // 靴と衣装
    rect(7, 20, 3, 2, "7"); rect(14, 20, 3, 2, "7");
    poly([[8, 13.5], [16, 13.5], [18, 20], [5.5, 20]], "c");
    poly([[10, 16], [14, 16], [15, 20.5], [9, 20.5]], "h");
    rect(11, 17, 2, 3, "o");
    rect(8, 15, 8, 1, "o"); px(11, 15, "3"); px(12, 15, "3");
    const arm = Math.round(sw);
    rect(5, 14, 3, 3, "d"); px(7, 16, "q");
    rect(16, 14, 2, 2, "d"); rect(17, 12 - arm, 2, 3, "d"); rect(17, 11 - arm, 2, 1, "W"); rect(17, 10 - arm, 2, 1, "q");
    rect(6, 13, 4, 2, "o"); rect(14, 13, 4, 2, "o"); px(7, 13, "p"); px(15, 13, "p");
    // 隈取りの顔と冠
    const x = 8 + tilt;
    art(x, 7, [
      ".vvvvvv.",
      "vKKccKKv",
      "vKWKKWKv",
      "vvvccvvv",
      "cvvccvvc",
      ".daaaad.",
      "..vccv.."
    ]);
    art(x - 1, 3, ["....cc....", "...occo...", ".oooppooo.", "xoCoddoCox"]);
    px(x - 1, 8, "d"); px(x + 8, 8, "d");
    px(x - 1, 9 + Math.round(sw * 0.6), "c"); px(x + 8, 9 - Math.round(sw * 0.6), "c");
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return peking_opera_8bit;
},
function(){
const mobius_strip_8bit = (() => {
  // メビウスの帯　12fps・60コマ
  const S = 24, N = 60, TAU = Math.PI * 2;
  const CX = 8, CY = 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    const depth = new Array(S * S).fill(-999);
    const rad = 7.4, wid = 3.4, tilt = 1.02;
    const ct = Math.cos(tilt), st = Math.sin(tilt), wob = 0.12 * Math.sin(ph);
    const point = (u, v) => {
      const rr = rad + v * Math.cos(u / 2);
      const x = rr * Math.cos(u - 0.15), y = rr * Math.sin(u - 0.15), z = v * Math.sin(u / 2) * 1.35;
      const Y = y * ct - z * st, Z = y * st + z * ct;
      const c = Math.cos(wob), s = Math.sin(wob);
      return [11.5 + x * c - Y * s, 12 + x * s + Y * c, Z];
    };
    // ねじれた青と橙の帯
    for (let i = 0; i < 160; i++) {
      const u = i / 160 * TAU;
      for (let j = 0; j <= 14; j++) {
        const v = -wid + j / 14 * 2 * wid;
        const p = point(u, v);
        const x = Math.round(p[0]), y = Math.round(p[1]), k = y * S + x;
        if (p[2] <= depth[k]) continue;
        depth[k] = p[2];
        const blue = Math.cos(u) > -0.05;
        let c = blue ? "C" : "V";
        if (Math.abs(v) > wid - 0.9) c = blue ? "E" : "p";
        else if (v < -0.6) c = blue ? "D" : "Y";
        else if (v > 1.2) c = blue ? "B" : "U";
        px(x, y, c);
      }
    }
    const edges = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        if (g[k] && [k - 1, k + 1, k - S, k + S].some(n => g[n] && depth[n] - depth[k] > 2.6)) edges.push(k);
      }
    }
    for (const k of edges) g[k] = "A";
    // 帯の上を巡る光の玉
    for (let t = 3; t >= 0; t--) {
      const u = ((f - t * 1.8 + N) % N) / N * TAU * 2;
      const p = point(u, 0);
      const x = Math.round(p[0]), y = Math.round(p[1]) - 1;
      if (t > 0) glint(x, y, t < 2 ? "p" : "o");
      else { glint(x, y, "W"); glint(x + 1, y, "p"); glint(x, y + 1, "p"); glint(x + 1, y + 1, "o"); glint(x - 1, y, "p"); glint(x, y - 1, "p"); }
    }
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return mobius_strip_8bit;
},
function(){
const throat_spray_8bit = (() => {
  // のど用スプレー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 16, CY = 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    const t = f % 24;
    const d = t < 3 ? Math.ceil(t / 2) : t < 11 ? 2 : t < 14 ? 1 : 0;
    // 青い小瓶と十字ラベル
    rect(12, 14, 9, 7, "C"); rect(13, 13, 7, 1, "C"); rect(13, 21, 7, 1, "B");
    rect(19, 14, 2, 7, "B"); rect(13, 14, 1, 6, "E");
    rect(14, 11, 5, 2, "D");
    rect(15, 15, 4, 5, "J"); rect(16, 16, 2, 3, "3"); rect(15, 17, 4, 1, "3");
    // 噴射器と曲がった長いノズル
    rect(13, 9, 7, 2, "I"); rect(14, 10, 5, 1, "H");
    rect(15, 7 + d, 3, 2 - d, "G");
    line(14, 7 + d, 10, 6 + d, "J"); line(10, 6 + d, 7, 7 + d, "J"); line(7, 7 + d, 5, 9 + d, "I");
    line(14, 8 + d, 10, 7 + d, "H"); line(10, 7 + d, 8, 8 + d, "H");
    rect(4, 9 + d, 2, 2, "B");
    rect(14, 5 + d, 5, 2, "J"); rect(14, 6 + d, 5, 1, "I");
    // 親指
    line(21, 2 + d, 17, 3 + d, "q"); line(21, 3 + d, 16, 4 + d, "q"); line(21, 4 + d, 18, 4 + d, "l");
    px(16, 3 + d, "y"); px(15, 4 + d, "z");
    // 扇状に広がる霧
    if (t >= 2 && t < 20) {
      const age = t - 2;
      for (let k = 0; k < 20; k++) {
        const spread = ((k * 7) % 20) / 20 - 0.5;
        const dist = 1 + age * (0.5 + (k % 4) * 0.12) - (k % 5) * 0.5;
        if (dist < 1 || dist > 10 - (age > 11 ? (age - 11) : 0)) continue;
        const ang = 2.05 + spread * 1.2;
        glint(4 + Math.cos(ang) * dist * 0.8, 11 + d + Math.sin(ang) * dist, k % 3 === 0 ? "C" : "D");
      }
    }
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return throat_spray_8bit;
},
function(){
const painted_nails_8bit = (() => {
  // ネイルした指先　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 10, CY = 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    const lift = k => {
      const t = (f - k * 8 + N) % N;
      return t < 12 ? Math.round(1.6 * Math.sin(t / 12 * Math.PI)) : 0;
    };
    // 手の甲と手首
    ell(10.5, 15, 7, 4, "q");
    rect(6, 17, 10, 3, "q"); rect(14, 15, 2, 4, "l");
    rect(6, 19, 11, 3, "y"); rect(6, 19, 11, 1, "z"); px(8, 20, "w"); px(11, 20, "v"); px(14, 20, "w");
    // 親指
    const tl = lift(4);
    line(15, 17, 19, 12 - tl, "q"); line(16, 18, 20, 13 - tl, "q"); line(17, 18, 20, 14 - tl, "l");
    // そろえた四本の指
    const nail = (x, y, k) => {
      px(x, y, "o"); px(x + 1, y, "p");
      rect(x, y + 1, 2, 2, "x"); px(x, y + 1, "y");
      if (((f * 2 - k * 7 + 96) % 48) < 6) px(x + 1, y + 1, "v");
      px(x + (k % 2), y + 2, k % 2 ? "E" : "w");
    };
    [[4, 7], [7, 4], [10, 3], [13, 5]].forEach((q, k) => {
      const up = lift(k);
      const x = q[0], y = q[1] - up;
      rect(x, y + 2, 3, 14 - y, "q"); rect(x + 2, y + 3, 1, 12 - y, "k");
      nail(x, y, k);
    });
    nail(19, 10 - tl, 4);
    [[3, 4, 0], [19, 5, 16], [3, 16, 32]].forEach(s => {
      const t = (f + s[2]) % 24;
      if (t < 12) spark(s[0], s[1], t < 3 || t > 8 ? 0 : 1, "o");
    });
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return painted_nails_8bit;
},
function(){
const bamboo_leaf_boat_8bit = (() => {
  // 笹舟　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 10, CY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 2));
    // 青い水
    ell(11.5, 17, 9.6, 4.4, "C");
    ell(11.5, 18.5, 7, 2.2, "B");
    const t = (f % 24) / 24;
    for (let k = 0; k < 40; k++) {
      const a = k * TAU / 40;
      if (k % 10 < 6) px(11.5 + Math.cos(a) * (7 + t * 2.4), 17 + Math.sin(a) * (2.6 + t * 1.6), t < 0.6 ? "D" : "E");
    }
    // 笹の葉の小舟
    const y = bob;
    line(18, 12 + y, 21, 4 + y, "i"); line(19, 12 + y, 21, 7 + y, "h"); px(21, 3 + y, "j");
    line(4, 12 + y, 2, 10 + y, "X"); px(2, 9 + y, "T");
    poly([[3, 12 + y], [21, 11 + y], [18, 15 + y], [14, 17.5 + y], [8, 17.5 + y], [5, 15 + y]], "h");
    rect(8, 12 + y, 8, 2, "f");
    line(6, 15 + y, 10, 16 + y, "j"); line(10, 16 + y, 18, 13 + y, "j");
    // 折り返して差し込んだ両端
    art(3, 9 + y, ["..iii.", ".ijjhh", "ij.fhh", "ihhfhh"]);
    art(15, 9 + y, [".iii..", "hhjji.", "hhf.ji", "hhfhhi"]);
    for (let x = 6; x <= 17; x += 2) glint(x, 19 + y, (x + f) % 6 < 3 ? "W" : "E");
    if (f % 24 < 12) spark(19, 19, f % 24 < 4 || f % 24 > 8 ? 0 : 1, "E");
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bamboo_leaf_boat_8bit;
},
function(){
const ice_maker_machine_8bit = (() => {
  // 卓上製氷機　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 16, CY = 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    // 銀の箱と脚
    rect(5, 21, 3, 1, "7"); rect(16, 21, 3, 1, "7");
    rect(3, 3, 18, 18, "I");
    rect(4, 2, 16, 1, "J"); rect(3, 3, 18, 2, "J"); rect(19, 5, 2, 16, "H"); rect(6, 3, 12, 1, "H");
    // 透明な覗き窓
    rect(5, 6, 14, 11, "B"); rect(5, 6, 14, 1, "A"); rect(5, 7, 14, 2, "H");
    // 製氷の棒と弾丸形の氷
    [7, 11, 15].forEach((x, k) => {
      px(x + 1, 9, "I");
      const tt = (f + k * 16) % 48;
      if (tt < 26) {
        const h = Math.min(3, 1 + Math.floor(tt / 8));
        rect(x, 10, 3, h - 1, "E");
        px(x + 1, 9 + h, "E"); if (h > 2) { rect(x, 12, 3, 1, "E"); px(x + 1, 13, "D"); }
        px(x, 10, "W");
      } else if (tt < 34) {
        const d = tt - 26;
        const ix = x + Math.round((k - 1) * d * 0.15), iy = 10 + Math.min(3, Math.floor(d / 2));
        art(ix, iy, ["WE.", "EED", ".D."]);
      }
    });
    // かご
    [[6, 14], [9, 15], [12, 14], [15, 15]].forEach((q, k) => {
      const j = (f + k * 12) % 48 < 3 ? -1 : 0;
      rect(q[0], q[1] + j, 3, 2, "E"); px(q[0], q[1] + j, "W"); px(q[0] + 2, q[1] + j + 1, "D");
    });
    rect(5, 16, 14, 1, "J");
    // ガラスの反射
    const sh = Math.floor(f / 2) % 24;
    if (sh < 12) { glint(6 + sh, 8, "W"); glint(5 + sh, 9, "E"); }
    // 操作部
    rect(5, 18, 14, 2, "7");
    ["i", "D", "o"].forEach((c, k) => px(6 + k * 2, 18, Math.floor(f / 8) % 3 === k ? c : "8"));
    rect(12, 18, 6, 2, "1");
    rect(12, 19, 1 + Math.floor(f / 10), 1, "4");
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return ice_maker_machine_8bit;
},
function(){
const box_stairs_8bit = (() => {
  // 箱階段　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 13, CY = 10;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    const cols = [[3, 14], [7, 10], [11, 6], [16, 2]];
    // 黒光りする階段型の箱
    cols.forEach((q, k) => {
      const w = k === 3 ? 5 : k === 2 ? 5 : 4;
      rect(q[0], q[1], w, 21 - q[1], "Q");
      rect(q[0], q[1], w, 1, "X"); px(q[0] + 1, q[1], "p");
      rect(q[0], q[1] + 1, 1, 19 - q[1], "P");
    });
    rect(2, 21, 20, 1, "P");
    // 引き出しと扉を順に開閉
    const cells = [[3, 16, 4, 4], [7, 12, 4, 4], [7, 16, 4, 4], [11, 8, 5, 4], [11, 13, 5, 7], [16, 4, 5, 4], [16, 9, 5, 4], [16, 14, 5, 6]];
    const order = [0, 2, 1, 4, 3, 7, 6, 5];
    cells.forEach((c, k) => {
      const x = c[0], y = c[1], w = c[2], h = c[3];
      const t = (f - order.indexOf(k) * 6 + N) % N;
      const open = t < 2 ? 1 : t < 10 ? 2 : t < 12 ? 1 : 0;
      rect(x, y, w, 1, "P");
      rect(x, y + 1, 1, h - 1, "P");
      rect(x + 1, y + 1, w - 1, h - 1, "R");
      if (h > 5) {
        if (open) {
          rect(x + 1, y + 1, w - 1, h - 1, "5");
          rect(x + 2, y + 2, 2, 2, "d"); if (h > 5) rect(x + 2, y + h - 2, 2, 2, "C");
          poly([[x + 1, y + 1], [x + w - open - 0.5, y + 2], [x + w - open - 0.5, y + h + 0.5], [x + 1, y + h]], "X");
          px(x + w - open - 1, y + 4, "o");
        } else px(x + w - 2, y + 3, "o");
      } else if (open) {
        rect(x + 1, y + 1, w - 1, open, "5");
        rect(x, y + 1 + open, w, h - open, "X");
        rect(x, y + h, w, 1, "Q");
        px(x + 2, y + 1 + open, "u");
        px(x + 2, y + 2 + open, "o");
      } else px(x + 2, y + 2, "o");
    });
    const t = f % 24;
    if (t < 10) spark(12, 3, t < 3 || t > 6 ? 0 : 1, "p");
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return box_stairs_8bit;
}
]);
