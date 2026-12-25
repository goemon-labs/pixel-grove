window.pixelBatch("4441-8bit",[
function(){
const autoclave_8bit = (() => {
  // 高圧蒸気滅菌器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "7": "#2c2438", "8": "#463c56", "9": "#665a78", K: "#251728", W: "#ffffff", r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa", m: "#7a4312", o: "#e8a52a", p: "#ffd04a", Z: "#fffaf0", d: "#ec3d3c", J: "#62c45a", F: "#b8e6ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  // 手前に浮かぶ小物を輪郭つきで重ねる
  function pop(rows, x, y) {
    const px = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px.push([x + i, y + j, row[i]]);
    });
    for (const q of px) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + d[0], q[1] + d[1], "K");
    for (const q of px) dot(q[0], q[1], q[2]);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const press = f < 30 ? f / 30 : f < 40 ? 1 : 1 - (f - 40) / 8;
    const venting = f >= 24 && f < 46;
    const shake = f >= 30 && f < 40 ? f % 2 : 0;
    // 脚と本体
    rect(4, 18, 2, 2, "8"); rect(14, 18, 2, 2, "8");
    rect(3, 11, 14, 7, "t");
    rect(4, 11, 2, 7, "v"); rect(6, 11, 3, 7, "u"); rect(15, 11, 2, 7, "s");
    span(18, 4, 15, "s");
    // 重い丸蓋
    span(8, 4, 15, "v"); span(9, 2, 17, "u"); span(10, 2, 17, "s"); span(7, 6, 13, "u");
    rect(2, 9, 1, 3, "9"); rect(17, 9, 1, 3, "9");
    // ハンドル
    span(3, 7, 12, "9"); span(5, 7, 12, "8"); put(6, 4, "8"); put(13, 4, "8");
    rect(9, 4, 2, 3, "t");
    // 蒸気弁
    rect(15, 5 + shake, 2, 3, "o"); span(5 + shake, 14, 17, "p"); put(16, 7 + shake, "m");
    // 圧力計
    ell(9.5, 14, 3.6, 3.6, "o");
    ell(9.5, 14, 2.6, 2.6, "Z");
    const na = Math.PI * (0.78 + press * 1.3);
    line(9.5, 14, 9.5 + Math.cos(na) * 2.4, 14 + Math.sin(na) * 2.4, "d");
    put(10, 14, "K");
    rect(14, 13, 2, 2, venting ? "d" : "J");
    // 噴き出す蒸気
    if (venting) {
      for (const off of [0, 6]) {
        const s = ((f - 24 + off) % 12) / 12;
        const x = Math.round(15 + s * 3), y = Math.round(3 - s * 2);
        pop(s > 0.4 ? [".vW", "vWW"] : ["vW"], x, y);
      }
    } else {
      const s = (f % 12) / 12;
      dot(16 + s * 2, 3 - s * 2, "v"); dot(17 + s * 2, 3 - s * 2, "u");
    }
    if (f % 24 < 8) spark(5, 13, "F");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return autoclave_8bit;
},
function(){
const cooling_gel_sheet_8bit = (() => {
  // 冷却ジェルシート　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", A: "#ffd6ae", M: "#f4b48a", l: "#d8886a", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff", Z: "#fffaf0", d: "#ec3d3c", S: "#ff9dba", a: "#6e0f1e" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  // 手前に浮かぶ小物を輪郭つきで重ねる
  function pop(rows, x, y) {
    const px = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px.push([x + i, y + j, row[i]]);
    });
    for (const q of px) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + d[0], q[1] + d[1], "K");
    for (const q of px) dot(q[0], q[1], q[2]);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const cool = f < 30 ? Math.min(1, f / 24) : f < 40 ? 1 : 1 - (f - 40) / 8;
    const calm = cool > 0.6;
    const b = Math.round(Math.sin(ph * 2) * 0.6);
    // 肩
    span(18, 6, 15, "D"); span(19, 4, 17, "D"); span(18, 9, 12, "Z");
    // 髪と顔
    ell(10.5, 9.5 + b, 7, 7.4, "h");
    put(4, 11 + b, "M"); put(17, 11 + b, "M"); put(4, 12 + b, "M"); put(17, 12 + b, "M");
    ell(10.5, 11.5 + b, 5.8, 6, cool < 0.3 ? "M" : "A");
    span(5 + b, 6, 15, "h"); put(5, 7 + b, "h"); put(16, 7 + b, "h");
    span(3 + b, 8, 12, "i");
    // 冷却ジェルシート
    rect(6, 6 + b, 10, 4, "F");
    span(9 + b, 6, 15, "E");
    for (let y = 6; y <= 8; y++) {
      for (let x = 6; x <= 15; x++) if ((x + y - Math.floor(f * 0.75) + 48) % 12 < 2) put(x, y + b, "W");
    }
    // 目
    if (calm) art([".K....K.", "K.K..K.K"], 7, 11 + b);
    else art(["K......K", ".KK..KK.", "K......K"], 7, 10 + b);
    // 赤い頬
    const cheek = cool < 0.35 ? "d" : cool < 0.7 ? "l" : "S";
    for (const x of [6, 14]) {
      span(14 + b, x, x + 1, cheek);
      if (cool < 0.5) span(13 + b, x, x + 1, cheek);
    }
    // 口
    if (calm) art(["a..a", ".aa."], 9, 14 + b);
    else art(["aa", "aa"], 10, 14 + b);
    if (cool < 0.5) pop([".F", "FE"], 16, 9 + Math.floor((f % 16) / 6));
    // 冷気の結晶
    const flake = (x, y) => {
      for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [1, -1], [-1, 1]]) dot(x + ox, y + oy, Math.abs(ox) + Math.abs(oy) > 1 && ox * oy ? "F" : "E");
      dot(x, y, "W"); dot(x - 1, y, "E"); dot(x + 1, y, "E"); dot(x, y - 1, "E"); dot(x, y + 1, "E");
    };
    const k = Math.round(Math.sin(ph));
    flake(3, 4 + k); flake(18, 3 - k);
    spark(19, 16 + k, "E"); spark(2, 16 - k, "E");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cooling_gel_sheet_8bit;
},
function(){
const squirrel_tail_8bit = (() => {
  // ふさふさリスの尾　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868", z: "#fbf0d8", y: "#ead9bd", S: "#ff9dba", p: "#ffd04a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const puff = Math.sin(ph * 2) * 0.25;
    const sw = Math.sin(ph) * 0.9;
    // 体より大きく巻いた尾
    const spine = [[10, 17, 1.6], [14, 16.5, 2.2], [16, 13, 2.7], [16.5, 9, 2.9], [15, 5.8, 2.8], [11.5, 4.5, 2.6], [8, 5.2, 2.3], [7.2, 7.5, 1.6], [9.5, 8.6, 1.1]];
    const pts = spine.map((q, k) => [q[0] + sw * Math.min(1, k / 5), q[1], q[2] + (k > 1 && k < 7 ? puff : 0)]);
    const fine = [];
    for (let k = 1; k < pts.length; k++) {
      for (let s = 0; s < 4; s++) fine.push([0, 1, 2].map(n => pts[k - 1][n] + (pts[k][n] - pts[k - 1][n]) * s / 4));
    }
    for (const q of fine) ell(q[0], q[1], q[2], q[2], "h");
    // 縞模様
    for (const q of fine) ell(q[0], q[1], q[2] * 0.55, q[2] * 0.55, "j");
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], "g");
    // 小さなリス
    ell(7.5, 16, 3.2, 3, "h");
    rect(5, 15, 3, 4, "z");
    ell(6.5, 12.5, 4.5, 3.8, "f");
    ell(6.5, 12.5, 3.5, 2.8, "i");
    put(5, 8, "h"); put(5, 9, "S"); put(6, 9, "h"); put(9, 8, "h"); put(9, 9, "S"); put(8, 9, "h");
    span(13, 3, 5, "y"); span(14, 4, 6, "z");
    if (f >= 36 && f < 39) span(12, 5, 6, "K");
    else { put(5, 11, "W"); put(6, 11, "K"); put(5, 12, "K"); put(6, 12, "K"); }
    put(3, 12, "K"); put(7, 13, "S");
    rect(4, 16, 2, 2, "i");
    span(19, 4, 7, "g"); span(19, 9, 11, "g");
    const k = Math.floor(f / 16);
    if (f % 16 < 8) spark([19, 3, 10][k], [3, 4, 2][k], "p");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return squirrel_tail_8bit;
},
function(){
const braided_hair_8bit = (() => {
  // 三つ編み　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868", A: "#ffd6ae", M: "#f4b48a", Z: "#fffaf0", E: "#62b4ee", D: "#3a7bd5", C: "#2b4aa6", b: "#a3162a", c: "#d02432", d: "#ec3d3c", p: "#ffd04a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const sw = Math.sin(ph) * 2.2;
    // 肩と服（後ろ姿）
    span(14, 6, 15, "D"); span(15, 4, 17, "D"); span(16, 3, 18, "D");
    for (let y = 17; y <= 19; y++) span(y, 2, 19, "D");
    rect(2, 17, 2, 3, "E"); rect(17, 16, 2, 4, "C");
    rect(9, 11, 4, 4, "M"); span(14, 9, 12, "Z");
    // 耳と頭
    rect(4, 7, 1, 3, "M"); rect(17, 7, 1, 3, "M");
    ell(10.5, 7, 6, 5.6, "h");
    line(6, 6, 10, 11, "g"); line(15, 6, 11, 11, "g");
    // 光の輪
    const shift = Math.round(Math.sin(ph) * 1.4);
    for (const [x, y, c] of [[6, 5, "i"], [7, 4, "i"], [8, 4, "j"], [9, 3, "j"], [10, 3, "j"], [11, 3, "j"], [12, 3, "i"], [13, 4, "i"], [14, 4, "i"]]) put(x + shift, y, c);
    // 太い三つ編み
    for (let n = 0; n < 6; n++) {
      const u = n / 6;
      const x = Math.round(9 + u * 1.5 + sw * u * u);
      const y = 10 + n;
      const shine = Math.floor(f / 4) % 6 === n;
      const row = n % 2 ? "fgijjf" : "fjjigf";
      art([shine ? row.replace("j", "A") : row], x - 1, y);
    }
    // 赤いリボンと毛先
    const ex = Math.round(10.5 + sw);
    art(["dd..dd", "dcddcd", "bc.cbc"], ex - 2, 15);
    art([".c..c.", ".hiih.", "..hh.."], ex - 2 + Math.round(Math.sin(ph) * 0.6), 17);
    art(["dd"], ex, 16);
    const k = Math.floor(f / 16);
    if (f % 16 < 8) spark([4, 18, 2][k], [3, 3, 11][k], "p");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return braided_hair_8bit;
},
function(){
const spinning_dizzy_eyes_8bit = (() => {
  // ぐるぐる回る目　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868", A: "#ffd6ae", M: "#f4b48a", S: "#ff9dba", X: "#7f60c8", D: "#3a7bd5", E: "#62b4ee", p: "#ffd04a", o: "#e8a52a", q: "#fff29a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 手前に浮かぶ小物を輪郭つきで重ねる
  function pop(rows, x, y) {
    const px = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px.push([x + i, y + j, row[i]]);
    });
    for (const q of px) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + d[0], q[1] + d[1], "K");
    for (const q of px) dot(q[0], q[1], q[2]);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const wob = Math.round(Math.sin(ph * 2) * 0.8);
    // 顔の上半分
    const rows = [[7, 14], [5, 16], [4, 17], [3, 18]];
    for (let y = 7; y <= 19; y++) {
      const r = rows[y - 7] || [2, 19];
      span(y, r[0] + wob * (y < 11 ? 1 : 0), r[1] + wob * (y < 11 ? 1 : 0), "A");
    }
    span(19, 2, 19, "M");
    // 髪
    for (let y = 7; y <= 11; y++) {
      const r = rows[y - 7] || [2, 19];
      for (let x = r[0]; x <= r[1]; x++) {
        const edge = 10 + ((x + 1) % 4 < 2 ? 0 : -1);
        if (y <= edge || x < 4 || x > 17) put(x + wob, y, x + y < 16 ? "j" : x + y < 22 ? "i" : x + y < 27 ? "h" : "g");
      }
    }
    // 青ざめ線
    for (const x of [9, 11]) rect(x + wob, 10, 1, 2, "X");
    // 渦巻きの目
    const spiral = [
      "KKKKKKK",
      "K.....K",
      "K.KKK.K",
      "K.K.K.K",
      "K.K...K",
      "K.KKKKK",
      "K......"
    ];
    const turn = Math.floor(f / 4) % 4;
    for (const side of [0, 1]) {
      const ox = (side ? 12 : 3) + wob, oy = 12;
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          if ((x === 0 || x === 6) && (y === 0 || y === 6)) continue;
          let a = side ? 6 - x : x, b = y;
          for (let t = 0; t < (side ? (4 - turn) % 4 : turn); t++) { const c = a; a = b; b = 6 - c; }
          put(ox + x, oy + y, spiral[b][a] === "K" ? "K" : "W");
        }
      }
    }
    put(2 + wob, 18, "S"); put(19 + wob, 18, "S");
    // 汗
    const d = Math.floor((f % 24) / 8);
    pop([".E", "EW", "DE"], 18, 7 + d);
    // 頭の上を巡る星
    for (let k = 0; k < 3; k++) {
      const a = ph + k * TAU / 3;
      const x = Math.round(9.5 + Math.cos(a) * 7.5), y = Math.round(2.5 + Math.sin(a) * 1.4);
      pop(Math.sin(a) > 0 ? [".q.", "qpp", ".o."] : [".p.", "ppo", ".o."], x - 1, y - 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return spinning_dizzy_eyes_8bit;
},
function(){
const lemon_battery_8bit = (() => {
  // レモン電池　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "8": "#463c56", K: "#251728", W: "#ffffff", h: "#955530", i: "#bd7a44", j: "#e0a868", g: "#6e3a22", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a", t: "#949db8", u: "#c6cee0", s: "#646c8c", d: "#ec3d3c", c: "#d02432", b: "#a3162a", e: "#ff7a62" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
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
    const glow = Math.floor(f / 6) % 2 === 0;
    // 机の板
    span(18, 2, 19, "j"); span(19, 2, 19, "h");
    // レモン
    for (const x of [2, 8, 14]) {
      art([".qppp.", "qWpppo", "pppppo", ".oooo."], x, 14);
      put(x - 1 > 1 ? x - 1 : x, 15, "o");
    }
    // 電極板
    for (const x of [3, 9, 15]) {
      for (let y = 11; y <= 13; y++) { dot(x, y, "n"); dot(x + 3, y, "t"); }
    }
    // 導線
    const wires = [
      [[3, 11], [2, 8], [4, 6], [8, 7]],
      [[6, 11], [6, 9], [9, 9], [9, 11]],
      [[12, 11], [12, 9], [15, 9], [15, 11]],
      [[18, 11], [19, 8], [17, 6], [13, 7]]
    ];
    wires.forEach((w, n) => {
      for (let k = 1; k < w.length; k++) {
        const m = Math.max(Math.abs(w[k][0] - w[k - 1][0]), Math.abs(w[k][1] - w[k - 1][1]));
        for (let s = 0; s <= m; s++) dot(w[k - 1][0] + (w[k][0] - w[k - 1][0]) * s / m, w[k - 1][1] + (w[k][1] - w[k - 1][1]) * s / m, n % 2 ? "8" : "d");
      }
    });
    // 流れる電気の粒
    wires.forEach((w, n) => {
      const path = [];
      for (let k = 1; k < w.length; k++) {
        const m = Math.max(Math.abs(w[k][0] - w[k - 1][0]), Math.abs(w[k][1] - w[k - 1][1]));
        for (let s = 0; s < m; s++) path.push([w[k - 1][0] + (w[k][0] - w[k - 1][0]) * s / m, w[k - 1][1] + (w[k][1] - w[k - 1][1]) * s / m]);
      }
      const u = 1 - ((f / 24 + n * 0.13) % 1);
      const q = path[Math.floor(u * (path.length - 1))];
      dot(q[0], q[1], "q"); dot(q[0], q[1] - 1, "p");
    });
    // 赤い灯
    rect(9, 7, 4, 2, "t"); put(9, 7, "u"); put(12, 8, "s");
    art([".dddd.", "dddddd", "dddddd", "dddddd"], 8, 3);
    if (glow) { rect(9, 4, 2, 2, "e"); put(9, 4, "W"); }
    else { art([".cccc.", "cccccb", "cccccb", "ccccbb"], 8, 3); put(9, 4, "e"); }
    if (glow) for (const [x, y] of [[6, 4], [5, 4], [15, 4], [16, 4], [7, 2], [6, 1], [14, 2], [15, 1], [10, 1], [11, 1]]) dot(x, y, "q");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return lemon_battery_8bit;
},
function(){
const periscope_8bit = (() => {
  // 潜望鏡　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "7": "#2c2438", K: "#251728", W: "#ffffff", G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a", F: "#b8e6ff", E: "#62b4ee", D: "#3a7bd5", o: "#e8a52a", p: "#ffd04a", q: "#fff29a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const cloud = Math.round(Math.sin(ph));
    // 緑の紙筒
    rect(6, 2, 9, 7, "I"); rect(8, 2, 7, 18, "I"); rect(8, 13, 9, 7, "I");
    rect(8, 9, 1, 11, "L"); rect(9, 9, 1, 11, "J"); rect(14, 2, 1, 18, "H");
    span(2, 6, 14, "J"); span(19, 8, 16, "H");
    span(8, 8, 14, "p"); span(13, 8, 14, "p");
    // 内部の切り口
    rect(10, 4, 3, 15, "7"); rect(6, 4, 5, 4, "7"); rect(11, 15, 5, 4, "7");
    // 二枚の鏡
    const sh = Math.floor(f / 4) % 4;
    for (let k = 0; k < 5; k++) {
      put(13 - k, 3 + k, k === sh ? "W" : "F");
      put(13 - k, 14 + k, k === sh ? "W" : "F");
    }
    // 光の道
    line(6, 5, 11, 5, "o"); line(11, 5, 11, 17, "o"); line(11, 17, 16, 17, "o");
    const path = [];
    for (let x = 6; x < 11; x++) path.push([x, 5]);
    for (let y = 5; y < 17; y++) path.push([11, y]);
    for (let x = 11; x <= 16; x++) path.push([x, 17]);
    for (const off of [0, 24]) {
      const q = path[Math.floor(((f + off) % 48) / 48 * path.length)];
      spark(q[0], q[1], "p");
    }
    // 景色が映る窓
    for (const [x, y] of [[2, 2], [15, 13]]) {
      art([".ppp.", "pDDDp", "pEEEp", "pEEEp", "pJEEp", "pJJIp", ".ppp."], x, y);
      put(x + 3, y + 1, "q");
      const cx = x + 1 + Math.max(0, cloud + 1);
      put(cx, y + 2, "W"); if (cx < x + 3) put(cx + 1, y + 2, "W");
    }
    if (f % 24 < 8) spark(17, 3, "F");
    if ((f + 12) % 24 < 8) spark(4, 16, "F");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return periscope_8bit;
},
function(){
const chromosome_8bit = (() => {
  // 染色体　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#137a7e", "4": "#5fe0c4", K: "#251728", W: "#ffffff", U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff", S: "#ff9dba", Q: "#c4487c", p: "#ffd04a", E: "#62b4ee" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const rock = Math.round(Math.sin(ph) * 1.2);
    // 二重らせんの糸
    for (let y = 2; y <= 17; y++) {
      const a = y * 0.65 - ph * 2;
      const x0 = Math.round(16.5 + Math.sin(a) * 2.5), x1 = Math.round(16.5 - Math.sin(a) * 2.5);
      if (y % 3 === 0 && Math.abs(x0 - x1) > 1) {
        for (let x = Math.min(x0, x1) + 1; x < Math.max(x0, x1); x++) put(x, y, x < 17 ? "p" : "E");
      }
      const front = Math.cos(a) > 0;
      put(front ? x1 : x0, y, front ? "2" : "Q");
      put(front ? x0 : x1, y, front ? "S" : "4");
    }
    // X字の染色体
    const cx = 7.5, cy = 11;
    for (const [ex, ey] of [[-4, -7], [4, -7], [-4, 7], [4, 7]]) {
      const tx = cx + ex + (ey < 0 ? rock : -rock), ty = cy + ey;
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        const x = cx + (tx - cx) * u, y = cy + (ty - cy) * u;
        const w = k < 2 ? 2 : 3;
        for (let n = 0; n < w; n++) {
          put(x - 1 + n, y, n === 0 ? "Y" : n === w - 1 ? "V" : "X");
          put(x - 1 + n, y + (ey < 0 ? 1 : -1), n === w - 1 ? "V" : "X");
        }
      }
      put(tx - 1, ty, "O");
      put(cx + (tx - cx) * 0.65, cy + (ty - cy) * 0.65, "U");
      put(cx + (tx - cx) * 0.65 + 1, cy + (ty - cy) * 0.65, "U");
    }
    rect(6, 10, 4, 3, "X"); rect(7, 10, 2, 2, "V"); put(7, 10, "Y");
    // 巻き付く糸
    const w = Math.round(Math.sin(ph * 2));
    line(16, 18, 13, 19, "4");
    line(13, 19, 10, 17 + w, "4");
    line(10, 17 + w, 8, 15, "4");
    put(7, 14 - w, "4");
    const k = Math.floor(f / 16);
    if (f % 16 < 8) spark([2, 12, 2][k], [11, 2, 19][k], "O");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return chromosome_8bit;
},
function(){
const mineral_specimen_case_8bit = (() => {
  // 鉱物標本箱　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#137a7e", "4": "#5fe0c4", "8": "#463c56", "9": "#665a78", K: "#251728", W: "#ffffff", f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868", y: "#ead9bd", E: "#62b4ee", F: "#b8e6ff", p: "#ffd04a", c: "#d02432", S: "#ff9dba", C: "#2b4aa6", D: "#3a7bd5", I: "#2f9a52", L: "#b5e87a", o: "#e8a52a", q: "#fff29a", V: "#553a94", Y: "#ab8ee8", t: "#949db8", v: "#eef2fa" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const act = Math.floor(f * 9 / 48);
    const u = (f * 9 % 48) / 48;
    // ガラス蓋
    for (let y = 2; y <= 7; y++) {
      const e = y < 4 ? 1 : 0;
      span(y, 2 + e, 19 - e, "i");
      if (y > 2 && y < 7) {
        for (let x = 4; x <= 17; x++) {
          const s = (x + y - Math.floor(f / 2) + 48) % 24;
          put(x, y, s < 3 ? "W" : y < 4 ? "F" : "E");
        }
      }
    }
    // 木箱
    for (let y = 8; y <= 19; y++) span(y, 2, 19, y === 8 ? "j" : y === 19 ? "g" : "h");
    put(4, 8, "p"); put(17, 8, "p");
    // 九つの小石
    const stones = [["c", "S"], ["C", "D"], ["I", "L"], ["o", "q"], ["V", "Y"], ["2", "4"], ["8", "9"], ["t", "v"], ["g", "j"]];
    for (let k = 0; k < 9; k++) {
      const x = 3 + (k % 3) * 6, y = 9 + Math.floor(k / 3) * 3 + (k >= 3 ? Math.floor(k / 3) : 0) * 0;
      const top = 9 + Math.floor(k / 3) * 3;
      rect(x, top, 4, 3, "f");
      const a = stones[k][0], b = stones[k][1];
      const rise = k === act && u > 0.2 && u < 0.85 ? 1 : 0;
      const form = [[".ba.", "baaa"], ["b.a.", "abaa"], [".ba.", "aaaa"]][k % 3];
      art(form.map(r => r.replace(/a/g, "").replace(/b/g, b).replace(//g, a)), x, top + 1 - rise);
      if (k === act) spark(x + 1, top - rise, "p");
    }
    span(18, 2, 19, "i");
    span(19, 9, 12, "p");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mineral_specimen_case_8bit;
},
function(){
const dirndl_dress_8bit = (() => {
  // ディアンドル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", u: "#c6cee0", v: "#eef2fa", z: "#fbf0d8", y: "#ead9bd", G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", p: "#ffd04a", R: "#ec6e9c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const sw = Math.sin(ph) * 1.3;
    // 膨らみ袖
    for (const x of [4.5, 16.5]) {
      ell(x, 5.5, 2.8, 2.6, "v");
      put(x - 1.5, 4, "W"); put(x, 4, "W"); put(x, 6, "u"); put(x, 7, "u");
    }
    rect(3, 8, 3, 1, "d"); rect(16, 8, 3, 1, "d");
    rect(3, 9, 3, 1, "v"); rect(16, 9, 3, 1, "v");
    // 白い上衣と緑の胴着
    span(3, 8, 13, "v"); span(4, 7, 14, "W"); span(5, 7, 14, "v");
    for (let y = 4; y <= 10; y++) {
      const e = y > 8 ? 1 : 0;
      span(y, 7 + e, 9, "J"); span(y, 12, 14 - e, "H");
      if (y > 6) span(y, 10, 11, "I");
    }
    put(10, 2, "y"); put(11, 2, "y"); put(10, 6, "p"); put(11, 6, "p");
    for (const y of [7, 9]) { put(10, y, "z"); put(11, y + 1, "z"); put(9, y, "p"); put(12, y, "p"); }
    span(11, 7, 14, "z");
    // 赤いスカート
    for (let y = 12; y <= 18; y++) {
      const k = y - 12;
      const off = Math.round(sw * k / 6);
      const w = Math.min(8, 4 + k);
      for (let x = 11 - w; x <= 10 + w; x++) {
        const fold = (x - off + 20) % 4;
        put(x + off, y, y === 17 ? "p" : fold === 0 ? "b" : fold === 2 ? "d" : "c");
      }
    }
    const hem = Math.round(sw);
    for (let x = 3; x <= 18; x++) if ((x + Math.floor(f / 6)) % 4 < 2) put(x + hem, 19, "b");
    // 白い前掛け
    for (let y = 12; y <= 16; y++) {
      const off = Math.round(sw * (y - 12) / 5);
      const e = y > 13 ? 1 : 0;
      span(y, 8 - e + off, 13 + e + off, "z");
      put(8 - e + off, y, "W"); put(13 + e + off, y, "y");
    }
    for (let x = 8; x <= 13; x += 2) put(x + Math.round(sw * 0.8), 15, "R");
    // 腰のリボン
    art(["W.W", "vWv"], 12, 10);
    line(13, 12, 14 + Math.round(sw * 0.6), 14, "v");
    const k = Math.floor(f / 16);
    if (f % 16 < 8) spark([2, 19, 2][k], [13, 12, 3][k], "p");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return dirndl_dress_8bit;
}
]);
