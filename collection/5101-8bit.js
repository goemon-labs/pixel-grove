window.pixelBatch("5101-8bit",[
function(){
const laryngoscope_8bit = (() => {
  // 喉頭鏡　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }

  function scene(f) {
  let a = 0;
  if (f >= 24 && f < 30) a = (f - 23) / 6;
  else if (f >= 30 && f < 39) a = 1;
  else if (f === 39) a = 0.7;
  else if (f === 40) a = 0.25;
  else if (f === 41) a = -0.08;
  const lit = f < 24 || f >= 42;
  const ca = Math.cos(a * 0.95), sa = Math.sin(a * 0.95);
  const R = (x, y) => [6 + (x - 6) * ca - (y - 5) * sa, 5 + (x - 6) * sa + (y - 5) * ca];
  // 持ち手
  rect(3, 8, 6, 12, "3");
  rect(4, 8, 2, 12, "4");
  rect(8, 8, 1, 12, "2");
  for (let y = 11; y <= 17; y += 3) rect(3, y, 6, 1, "2");
  rect(2, 19, 8, 2, "3");
  rect(2, 20, 8, 1, "2");
  // 湾曲した平たい刃
  poly([[5, 2.5], [13, 2.5], [18, 5], [20.6, 9], [20.6, 11], [18, 11], [15, 8], [11, 7], [5, 7.5]].map((q) => R(q[0], q[1])), "4");
  [[[7, 3], [13, 3]], [[13, 3], [17, 5]], [[17, 5], [20, 9]]].forEach((s) => {
    const p = R(s[0][0], s[0][1]), q = R(s[1][0], s[1][1]);
    line(p[0], p[1], q[0], q[1], "5");
  });
  const h0 = R(8, 6), h1 = R(14, 6), h2 = R(19, 10);
  line(h0[0], h0[1], h1[0], h1[1], "2");
  line(h1[0], h1[1], h2[0], h2[1], "2");
  // 関節
  rect(3, 3, 5, 5, "3");
  rect(3, 3, 5, 1, "4");
  put(5, 5, "1"); put(4, 4, "5");
  // 先端の灯
  const t = R(15, 9);
  put(t[0], t[1], lit ? "p" : "2");
  put(t[0] + 1, t[1], lit ? "q" : "1");
  if (lit) {
    const r = (f >> 2) % 2;
    for (const d of [[-1, 1], [0, 1], [1, 1]]) {
      dot(t[0] + d[0] * (2 + r), t[1] + d[1] * (2 + r), "o");
      dot(t[0] + d[0] * (3 + r), t[1] + d[1] * (3 + r), "p");
    }
  }
  if (f >= 41 && f < 45) { dot(12, 11, "o"); dot(11, 12, "p"); dot(13, 10, "p"); }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return laryngoscope_8bit;
},
function(){
const ambu_bag_8bit = (() => {
  // 手押し蘇生バッグ　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#767c9c", "3": "#a9b2cc", "5": "#ffffff", K: "#251728", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff", y: "#2aa3a2", z: "#80ded2" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }

  function scene(f) {
  const sq = Math.max(0, Math.sin(f / 48 * Math.PI * 4));
  const ry = Math.round(5.4 - 2.2 * sq), rx = 5.6 + sq * 0.6;
  // 尾部の接続口
  rect(19, 7, 2, 4, "y");
  // 袋
  ell(14, 9, rx, ry, (x, y, nx, ny) => ny > 0.45 || nx > 0.7 ? "D" : "E");
  put(11, 9 - ry + 1, "5"); put(12, 9 - ry + 1, "5"); put(11, 9 - ry + 2, "5");
  line(14, 9 - ry + 1, 15, 9, "D"); line(15, 9, 14, 9 + ry - 1, "D");
  // 弁
  rect(5, 7, 4, 5, "3");
  rect(6, 7, 1, 5, "5");
  rect(8, 8, 2, 3, "y");
  rect(6, 5, 2, 2, "z");
  // 三角の口当て
  rect(4, 12, 5, 2, "y");
  poly([[5, 13.5], [8, 13.5], [11.6, 19], [1.6, 19]], "D");
  line(6, 14, 4, 18, "E");
  rect(2, 19, 10, 1, "C");
  rect(3, 20, 8, 1, "B");
  // 空気の流れ
  if (sq > 0.15) {
    const d = Math.floor((f % 8) / 4);
    dot(13, 19 + d, "D"); dot(14, 20 + d, "C");
    dot(15, 17 + d, "D"); dot(17, 18 + d, "C"); dot(18, 19 + d, "D");
  }
  if (sq > 0.6) { dot(11, 1, "2"); dot(14, 2, "2"); dot(17, 1, "2"); }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ambu_bag_8bit;
},
function(){
const insulin_pump_8bit = (() => {
  // 携帯インスリンポンプ　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", o: "#f8b62c", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff", G: "#1f6b40", I: "#78cc50", l: "#eedcba" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }

  function scene(f) {
  // 管と液の粒
  const P = [[8, 7], [8, 4], [10, 2], [15, 2], [18, 4], [19, 8], [18, 14]];
  for (let k = 0; k < P.length - 1; k++) line(P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], "E");
  for (let k = 0; k < 2; k++) {
    const t = (((f % 16) / 16 + k) / 2) * (P.length - 1);
    const i = Math.min(P.length - 2, Math.floor(t)), u = t - i;
    const x = P[i][0] + (P[i + 1][0] - P[i][0]) * u, y = P[i][1] + (P[i + 1][1] - P[i][1]) * u;
    put(x, y, "C");
  }
  // 貼り付け部
  ell(17, 17, 3.6, 3.4, "4");
  ell(17, 17, 2.2, 2, "l");
  rect(16, 15, 3, 3, "C");
  put(16, 15, "E");
  // 本体
  rect(4, 7, 6, 2, "3");
  rect(2, 9, 11, 12, "B");
  rect(3, 9, 9, 1, "C");
  put(2, 9, "."); put(12, 9, "."); put(2, 20, "."); put(12, 20, ".");
  rect(3, 10, 9, 7, "A");
  const on = f % 16 < 10;
  art([".D.", ".D.", "DDD", "DDD", ".D."], 5, 11);
  if (!on) { rect(5, 11, 3, 5, "A"); art([".B.", ".B.", "BBB", "BBB", ".B."], 5, 11); }
  else put(5, 13, "5");
  for (let k = 0; k < 3; k++) rect(9, 15 - k * 2, 2, 1, k <= (f >> 3) % 3 ? "I" : "G");
  put(4, 18, "4"); put(7, 18, "o"); put(10, 18, "4");
  if (f % 24 < 6) { dot(12, 8, "5"); dot(11, 7, "D"); dot(13, 7, "D"); }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return insulin_pump_8bit;
},
function(){
const blood_pack_8bit = (() => {
  // 輸血用の血液パック　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", E: "#baeaff", w: "#fff6e2" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }

  function scene(f) {
  const sw = Math.round(0.8 * Math.sin(f / 48 * Math.PI * 2));
  // 下の管
  line(11 - sw, 19, 12, 20, "d");
  line(12, 20, 17, 20, "d");
  line(17, 20, 19, 18, "d");
  rect(18, 16, 3, 2, "3");
  // つり輪と袋
  art([".33.", "3..3", ".33."], 10 + sw, 1);
  rect(5 + sw, 4, 13, 11, "4");
  put(5 + sw, 4, "."); put(17 + sw, 4, "."); put(5 + sw, 14, "."); put(17 + sw, 14, ".");
  rect(6 + sw, 6, 11, 8, "c");
  rect(6 + sw, 13, 11, 1, "b");
  rect(16 + sw, 7, 1, 7, "b");
  for (let x = 6; x <= 16; x++) put(x + sw, 6 + (Math.sin(x * 0.9 + f / 48 * Math.PI * 6) > 0 ? 0 : 1), "e");
  // 札
  rect(8 + sw, 8, 8, 5, "w");
  art([".c.", "ccc", ".c."], 9 + sw, 9);
  put(10 + sw, 9, "c");
  rect(13 + sw, 9, 2, 1, "2"); rect(13 + sw, 11, 2, 1, "2");
  // 点滴の筒
  rect(10 + sw, 15, 3, 1, "3");
  rect(9 + sw, 16, 5, 3, "E");
  rect(9 + sw, 18, 5, 1, "c");
  const d = f % 16;
  if (d < 10) put(11 + sw, 16 + Math.floor(d / 5), "d");
  else { put(10 + sw, 17, "e"); put(12 + sw, 17, "e"); }
  if ((f >> 3) % 2) { dot(2, 7, "5"); dot(1, 7, "E"); dot(3, 7, "E"); dot(2, 6, "E"); dot(2, 8, "E"); }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return blood_pack_8bit;
},
function(){
const pelvis_bone_8bit = (() => {
  // 骨盤の骨　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#ffffff", K: "#251728", o: "#f8b62c", p: "#ffdf55", h: "#a45b2d", i: "#cd8a46", j: "#ecba74", D: "#6ab9f0", r: "#a2826c", k: "#cfb494", l: "#eedcba", w: "#fff6e2" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }

  function scene(f) {
  const L = [
    "..www....",
    ".wllllw..",
    "wlkkkllw.",
    "wlkkkklll",
    ".lkkkllll",
    ".llkklllj",
    "..lllll.j",
    "...llll..",
    "....lll..",
    "...llkll.",
    "..ll..kll",
    "..l...lll",
    "..ll.llkl",
    "...lll..."
  ];
  art(L, 2, 4);
  art(L, 12, 4, true);
  // 仙骨
  rect(9, 6, 5, 3, "j");
  rect(10, 9, 3, 3, "j");
  put(11, 12, "i"); put(11, 13, "i");
  rect(9, 6, 5, 1, "l");
  for (const y of [8, 10]) { put(10, y, "h"); put(12, y, "h"); }
  // 股関節の灯
  const on = Math.sin(f / 48 * Math.PI * 4) >= 0;
  for (const side of [0, 1]) {
    const x = side ? 16 : 6, lit = side ? !on : on;
    rect(x - 1, 11, 3, 3, lit ? "o" : "k");
    put(x, 12, lit ? "5" : "r");
    if (lit) { dot(x, 10, "p"); dot(x, 14, "p"); }
  }
  // 輪郭を巡る光
  const ring = [[11, 4], [15, 4], [18, 4], [21, 7], [20, 10], [17, 13], [19, 17], [14, 19], [11, 17], [8, 19], [3, 17], [5, 13], [2, 10], [1, 7], [4, 4], [7, 4]];
  for (let s = 0; s < 2; s++) {
    const i = (Math.floor(f / 3) + s * 8) % 16;
    const p = ring[i], q = ring[(i + 15) % 16];
    dot(p[0], p[1], "5");
    dot((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, "D");
  }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pelvis_bone_8bit;
},
function(){
const mohawk_hair_8bit = (() => {
  // 逆立つモヒカン　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#ffffff", K: "#251728", a: "#5e0c22", s: "#a85a48", t: "#d98e6c", u: "#f5bc92", M: "#4a1052", N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", X: "#423b55", S: "#f68b9c" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }

  function scene(f) {
  // 首と肩
  rect(6, 20, 11, 1, "X");
  rect(9, 19, 5, 2, "t");
  // 耳と頭
  rect(4, 13, 2, 3, "u");
  rect(17, 13, 2, 3, "t");
  ell(11, 13.5, 6, 6, (x, y, nx, ny) => nx + ny > 0.65 ? "t" : "u");
  // 刈り込み
  for (let y = 7; y <= 11; y++) {
    for (let x = 5; x <= 17; x++) {
      const nx = (x - 11) / 6, ny = (y - 13.5) / 6;
      if (nx * nx + ny * ny <= 1.05 && Math.abs(x - 11) > 2 && y < 9 + Math.abs(x - 11) * 0.5) put(x, y, (x + y) % 2 ? "s" : "t");
    }
  }
  // 顔
  rect(8, 13, 2, 3, "V"); rect(13, 13, 2, 3, "V");
  put(8, 13, "5"); put(13, 13, "5");
  rect(7, 11, 3, 1, "M"); rect(13, 11, 3, 1, "M");
  put(6, 16, "S"); put(16, 16, "S");
  rect(9, 17, 5, 1, "5");
  rect(10, 18, 3, 1, "a");
  // 扇状の髪（毛先が順にはねる）
  for (const i of [0, 6, 1, 5, 2, 4, 3]) {
    const d = i - 3;
    const t = (f - i * 4 + 48) % 48;
    const hop = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
    const a = d * 0.35;
    const len = 6.4 - Math.abs(d) * 0.4 + hop * 1.3;
    const bx = 11 + d, by = 8.5 + Math.abs(d) * 0.5;
    const tx = bx + Math.sin(a) * len, ty = by - Math.cos(a) * len;
    line(bx - 1, by, tx, ty, i % 2 ? "N" : "O");
    line(bx + 1, by, tx, ty, i % 2 ? "N" : "O");
    line(bx, by, tx, ty, i % 2 ? "O" : "P");
    if (hop > 0.5) put(tx, ty, "Q");
    if (hop > 0.85) dot(tx, ty - 1, "5");
  }
  rect(8, 8, 7, 2, "N");
  rect(9, 8, 4, 1, "O");
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mohawk_hair_8bit;
},
function(){
const yawn_mouth_8bit = (() => {
  // 大あくびの口　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "4": "#dae2f2", "5": "#ffffff", K: "#251728", a: "#5e0c22", d: "#ee4b45", g: "#743a24", t: "#d98e6c", u: "#f5bc92", v: "#ffdfc0", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff", V: "#17121f", R: "#d85a78", S: "#f68b9c" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }

  function scene(f) {
  let o = 1;
  if (f >= 14 && f < 22) o = 1 - (f - 13) / 9 * 0.85;
  else if (f >= 22 && f < 36) o = 0.15;
  else if (f >= 36) o = 0.15 + (f - 35) / 13 * 0.85;
  ell(11, 11, 9, 9, (x, y, nx, ny) => nx + ny > 0.8 ? "t" : nx + ny < -0.8 ? "v" : "u");
  // 閉じた目と眉
  for (const s of [-1, 1]) {
    const cx = 11 + s * 4;
    put(cx - 1, 7, "K"); put(cx, 8, "K"); put(cx + 1, 7, "K");
    const by = o > 0.6 ? 4 : 5;
    rect(cx - 1, by, 3, 1, "g");
    put(cx + s * 2, 11, "S"); put(cx + s * 3, 11, "S");
  }
  // 口
  const rx = 2.4 + 2.6 * o, ry = 0.8 + 3.7 * o, cy = Math.round(12 + ry * 0.7);
  ell(11, cy, rx + 0.8, ry + 0.8, "R");
  ell(11, cy, rx, ry, "a");
  if (o > 0.35) {
    ell(11, cy - 0.5, rx * 0.55, ry * 0.45, "V");
    put(11, cy - 2, "d"); put(11, cy - 1, "d");
    ell(11, cy + ry * 0.7, rx * 0.6, ry * 0.3, "S");
    const ty = Math.ceil(cy - ry + 0.3), half = Math.max(1, Math.floor(rx * 0.65));
    rect(11 - half, ty, half * 2 + 1, 1, "5");
  } else {
    rect(9, cy - 1, 5, 1, "5");
  }
  // 涙
  if (o > 0.4) {
    const d = Math.floor((f % 12) / 6);
    for (const x of [3, 19]) {
      put(x, 8 + d, "D"); put(x, 9 + d, "C"); put(x + (x < 11 ? 1 : -1), 9 + d, "E");
    }
  }
  // 息の雲
  if (f >= 18 && f < 36) {
    const t = (f - 18) / 18;
    const x = 16 + t * 2.5, y = 17 - t * 3;
    ell(x, y, 1.6, 1.3, "5");
    ell(x + 1, y - 1, 1, 1, "4");
  }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return yawn_mouth_8bit;
},
function(){
const pinched_fingers_8bit = (() => {
  // 指先をすぼめた手　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", K: "#251728", o: "#f8b62c", s: "#a85a48", t: "#d98e6c", u: "#f5bc92", v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", T: "#ffc2c4" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }

  function scene(f) {
  const s = Math.sin(f / 48 * Math.PI * 8);
  const dy = Math.round(-1.4 * s);
  // 袖
  rect(7, 18, 10, 4, "B");
  rect(7, 18, 2, 4, "C");
  rect(15, 18, 2, 4, "A");
  rect(7, 17 + (dy > 0 ? 1 : 0), 10, 1, "4");
  art([
    ".....TTT.....",
    "....vsTsv....",
    "....usvsu....",
    "...uusvsuu...",
    "...usuvusu...",
    "..uusuvusuu..",
    "..usuuvuusu..",
    ".ussuuvuusu..",
    ".uvvsuuuusu..",
    ".uuvvsuuusu..",
    "..uuvvssutt..",
    "...uuuuuut...",
    "....tuuut...."
  ], 5, 4 + dy);
  // 動きの線
  const off = s > 0 ? 1 : -1;
  for (const x of [3, 19]) {
    line(x, 9 + off, x, 12 + off, "2", dot);
    dot(x + (x < 11 ? 1 : -1), 8 + off, "2");
    if (Math.abs(s) > 0.4) line(x + (x < 11 ? -2 : 2), 9 + off, x + (x < 11 ? -2 : 2), 11 + off, "3", dot);
  }
  dot(5, 3 - dy, "o"); dot(6, 4 - dy, "o");
  dot(18, 3 - dy, "o"); dot(17, 4 - dy, "o");
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pinched_fingers_8bit;
},
function(){
const wimshurst_machine_8bit = (() => {
  // ウィムズハースト起電機　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", o: "#f8b62c", q: "#fff5b4", g: "#743a24", h: "#a45b2d", j: "#ecba74", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff", y: "#2aa3a2" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }

  function scene(f) {
  // 台
  rect(2, 19, 19, 2, "h");
  rect(2, 19, 19, 1, "j");
  rect(6, 16, 2, 3, "g"); rect(15, 16, 2, 3, "g");
  // 集電子
  line(4, 6, 3, 13, "2"); line(3, 13, 5, 13, "2");
  line(18, 6, 19, 13, "2"); line(19, 13, 17, 13, "2");
  // 逆回りする二枚の円盤
  const spin = f / 48 * Math.PI * 2;
  const disc = (cx, cy, r, dir, base, foil) => {
    ell(cx, cy, r, r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      const a = Math.atan2(y - cy, x - cx) + dir * spin * 0.5;
      const u = (a / (Math.PI / 4) % 1 + 1) % 1;
      return d > 2 && d < r - 0.5 && u < 0.4 ? foil : base;
    });
  };
  disc(13, 11, 5.5, -1, "B", "o");
  disc(10, 13, 5.5, 1, "y", "E");
  rect(9, 12, 3, 3, "o");
  put(10, 13, "1"); put(9, 12, "q");
  // 金属球
  for (const x of [4, 18]) {
    ell(x, 4, 2, 2, (px, py, nx, ny) => nx + ny > 0.4 ? "3" : "4");
    put(x - 1, 3, "5");
  }
  // 青い稲妻
  if (f % 8 < 6) {
    const s = (f >> 1) % 2 ? 1 : -1;
    const pts = [[7, 4], [9, 4 - s], [11, 4 + s], [13, 4 - s], [15, 4]];
    for (let k = 0; k < 4; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], k % 2 ? "D" : "C", dot);
    dot(11, 4 + s, "E"); dot(11, 5 + s, "D");
  }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return wimshurst_machine_8bit;
},
function(){
const bell_jar_vacuum_8bit = (() => {
  // 真空ベル鐘の実験　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", b: "#931732", c: "#c9263a", d: "#ee4b45", o: "#f8b62c", i: "#cd8a46", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff", Y: "#615a78", r: "#a2826c" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }

  function scene(f) {
  const ph = f / 48 * Math.PI * 2;
  const k = 0.5 - 0.5 * Math.cos(ph + 1.9);
  // ポンプ
  const hy = 9 + Math.round(1.5 * Math.sin(ph * 4));
  rect(18, hy, 3, 1, "i");
  rect(19, hy + 1, 1, 13 - hy, "3");
  rect(18, 13, 3, 6, "c");
  rect(18, 13, 1, 6, "d");
  rect(17, 19, 4, 2, "2");
  // ガラスの釣鐘
  rect(8, 2, 3, 2, "D");
  poly([[2.5, 18], [2.5, 8], [4, 5], [7, 3.5], [11, 3.5], [14, 5], [15.5, 8], [15.5, 18]], "E");
  line(3, 9, 3, 17, "D"); line(15, 9, 15, 17, "C");
  line(3, 8, 5, 5, "D"); line(5, 5, 8, 4, "D"); line(10, 4, 13, 5, "D"); line(13, 5, 15, 8, "C");
  // 風船
  const r = 2 + 2.7 * k;
  const by = 15 - r;
  ell(9, by, r, r, (x, y, nx, ny) => nx + ny > 0.5 ? "b" : "d");
  put(9 - r * 0.45, by - r * 0.45, "5");
  put(9, Math.round(by + r) + 1, "c");
  line(9, Math.round(by + r) + 1, 9, 17, "r");
  put(4, 9, "5"); put(4, 10, "5"); put(4, 11, "5"); put(5, 7, "5");
  // 台
  rect(1, 18, 17, 2, "3");
  rect(1, 18, 17, 1, "4");
  rect(3, 20, 13, 1, "Y");
  if (Math.cos(ph * 4) > 0) { put(12 + (f % 6 >> 1), 17, "D"); }
  if (k > 0.85) { dot(1, 4, "o"); dot(2, 5, "o"); dot(17, 4, "o"); dot(16, 5, "o"); }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return bell_jar_vacuum_8bit;
}
]);
