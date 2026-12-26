window.pixelBatch("5111-8bit",[
function(){
const bernoulli_ball_8bit = (() => {
  // 気流に浮かぶ球　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "3": "#a9b2cc", "5": "#ffffff", K: "#251728", n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff", G: "#1f6b40", I: "#78cc50", V: "#17121f", X: "#423b55", Z: "#8b85a2" };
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
  const bx = Math.round(11 + 2 * Math.sin(ph)), by = Math.round(7 + Math.sin(ph * 3));
  // 送風口
  rect(4, 19, 15, 3, "X");
  rect(4, 19, 15, 1, "Z");
  poly([[7.5, 15], [14.5, 15], [17.2, 19], [4.8, 19]], (x) => x < 9 ? "D" : x > 13 ? "B" : "C");
  rect(7, 15, 9, 1, "3");
  rect(9, 15, 5, 1, "V");
  put(16, 20, f % 24 < 18 ? "I" : "G");
  // 風の筋
  for (const s of [-1, 1]) {
    for (let y = 2; y <= 13; y++) {
      const near = Math.max(0, 1 - Math.abs(y - by) / 6);
      const x = 11 + (bx - 11) * near + s * (4 + near * 2);
      if ((y + Math.floor(f / 2)) % 6 < 3) dot(x, y, (y + Math.floor(f / 2)) % 6 < 1 ? "E" : "C");
    }
    if ((f >> 1) % 2) dot(11 + s * 7, 11, "D");
    else dot(11 + s * 7, 8, "D");
  }
  for (let y = by + 5; y <= 13; y++) {
    if ((y + Math.floor(f / 2)) % 4 < 2) { dot(10, y, "D"); dot(12, y, "D"); }
  }
  // 黄色い球
  ell(bx, by, 3.7, 3.7, (x, y, nx, ny) => nx + ny > 0.55 ? "n" : nx + ny > -0.2 ? "o" : "p");
  put(bx - 2, by - 2, "5"); put(bx - 1, by - 2, "q");
  const band = Math.floor(f / 4) % 7 - 3;
  put(bx + band, by + 1, "q");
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
return bernoulli_ball_8bit;
},
function(){
const micropipette_8bit = (() => {
  // マイクロピペット　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", o: "#f8b62c", p: "#ffdf55", t: "#d98e6c", u: "#f5bc92", v: "#ffdfc0", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", P: "#e552b0", Q: "#ff9ed8" };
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

  function scene(f) {
  const press = f < 6 ? f / 6 : f < 26 ? 1 : f < 34 ? 1 - (f - 26) / 8 : 0;
  const py = Math.round(press * 1.4);
  // 予備の色つき小管
  for (const [x, c, hi] of [[12, "H", "J"], [17, "C", "E"]]) {
    rect(x, 14, 4, 1, "4");
    rect(x, 15, 3, 5, "E");
    rect(x, 17, 3, 3, c);
    put(x + 1, 20, c);
    put(x, 17, hi); put(x + 1, 17, hi);
  }
  // 受ける小管
  rect(2, 16, 8, 1, "4");
  rect(3, 17, 6, 3, "E");
  rect(4, 20, 4, 1, "D");
  put(3, 18, "5");
  if (f >= 22 && f <= 40) rect(4, 18, 4, 2, "P");
  else rect(4, 19, 4, 1, "P");
  // 使い捨ての先端
  line(9, 11, 6, 14, "o");
  line(10, 11, 7, 14, "p");
  line(9, 12, 7, 14, "p");
  if (press < 0.5 || f < 8) put(7, 13, "P");
  // 本体
  for (let k = 0; k < 3; k++) line(10 + k, 9 + k, 15 + k, 4 + k, ["5", "4", "3"][k]);
  line(11, 9, 16, 4, "5"); line(12, 10, 17, 5, "3");
  put(13, 8, "I"); put(14, 7, "I");
  line(15, 3, 18, 6, "C");
  // 押しボタン
  line(17, 3 + py, 18 - py, 2 + py, "3");
  rect(18 - py, 1 + py, 3, 2, "C");
  put(18 - py, 1 + py, "E");
  // 指と親指
  rect(17, 7, 4, 5, "u");
  rect(19, 4 + py, 2, 4, "u");
  rect(19, 3 + py, 2, 2, "v");
  rect(17, 9, 3, 1, "t");
  rect(20, 11, 1, 1, "t");
  // 落ちる雫
  if (f >= 8 && f < 22) {
    const y = Math.min(18, 15 + Math.floor((f - 8) / 4));
    put(6, y, "P"); put(6, y - 1, "Q");
  }
  if (f >= 22 && f < 28) { dot(2, 14, "Q"); dot(6, 15, "Q"); dot(9, 14, "Q"); }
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
return micropipette_8bit;
},
function(){
const diatom_8bit = (() => {
  // ケイソウの殻　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#ffffff", K: "#251728", p: "#ffdf55", q: "#fff5b4", A: "#1d2a64", D: "#6ab9f0", E: "#baeaff", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", Y: "#615a78", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2" };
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
  const ph = f / 48 * Math.PI * 2;
  const rot = f / 48 * Math.PI / 3;
  // 円い視野
  ell(11, 11, 9.6, 9.6, "Y");
  ell(11, 11, 8.6, 8.6, "A");
  // 回転する殻
  ell(11, 11, 6.6, 6.6, (x, y) => {
    const dx = x - 11, dy = y - 11, d = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx) - rot;
    const u = ((a / (Math.PI / 3)) % 1 + 1) % 1;
    const glint = Math.cos(Math.atan2(dy, dx) - ph * 2) > 0.75;
    if (d > 5.4) return glint ? "5" : "z";
    if (d > 2) {
      if (u < 0.2 || u > 0.8) return glint ? "5" : "J";
      return d > 3.8 ? (glint ? "I" : "H") : (glint ? "z" : "x");
    }
    return d > 0.5 ? (u < 0.5 ? "p" : "J") : "q";
  });
  // 小さな舟形の仲間
  const b = Math.round(Math.sin(ph) * 0.8);
  line(14, 18 + b, 17, 15 + b, "y");
  line(15, 18 + b, 18, 15 + b, "z");
  put(16, 16 + b, "5");
  // 縁の光
  for (const p of [[4, 8], [5, 6], [6, 5], [8, 4]]) put(p[0], p[1], "D");
  put(4, 13 + Math.round(Math.sin(ph)), "z");
  if (f % 24 < 10) { dot(5, 5, "5"); dot(4, 5, "E"); dot(6, 5, "E"); dot(5, 4, "E"); dot(5, 6, "E"); }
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
return diatom_8bit;
},
function(){
const limbo_dance_8bit = (() => {
  // リンボーダンスの棒　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "3": "#a9b2cc", K: "#251728", a: "#5e0c22", c: "#c9263a", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", g: "#743a24", h: "#a45b2d", j: "#ecba74", t: "#d98e6c", u: "#f5bc92", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", P: "#e552b0", X: "#423b55", w: "#fff6e2" };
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

  function scene(f) {
  const ph = f / 48 * Math.PI * 2;
  const bar = 6 + Math.round(0.5 + 0.5 * Math.sin(ph * 2));
  // 支柱
  for (const x of [2, 19]) {
    for (let y = 5; y <= 19; y++) rect(x, y, 2, 1, (y >> 1) % 2 ? "c" : "w");
    rect(x, 3, 2, 2, "o");
    put(x, 3, "q");
    rect(x - (x < 11 ? 0 : 1), 20, 3, 2, "h");
  }
  // 横棒と花飾り
  rect(4, bar, 15, 1, "j");
  [["P", 6], ["p", 11], ["D", 16]].forEach(([c, x], i) => {
    const sw = Math.round(0.8 * Math.sin(ph * 3 + i * 2));
    rect(x + sw, bar + 1, 2, 2, c);
    put(x + sw, bar + 1, "q");
  });
  // 反り返ってくぐる人
  const m = Math.round(Math.sin(ph));
  const b = Math.abs(Math.sin(ph * 4)) > 0.7 ? 1 : 0;
  // 奥の脚
  line(12 + m, 16, 13 + m, 20, "t");
  rect(12 + m + b, 21, 3, 1, "X");
  // 弓なりの胴と腰
  line(8 + m, 15, 11 + m, 13, "C");
  line(8 + m, 16, 11 + m, 14, "C");
  line(9 + m, 16, 11 + m, 15, "B");
  rect(11 + m, 13, 3, 3, "o");
  // 曲げた手前の脚
  line(14 + m, 13, 17 + m, 14 - b, "u");
  line(14 + m, 14, 16 + m, 15 - b, "u");
  line(17 + m, 14 - b, 17 + m, 20, "u");
  rect(16 + m, 21, 3, 1, "c");
  // 上へ伸ばす腕
  line(9 + m, 13, 11 + m, 10, "u");
  // 後ろへ反らせた頭
  rect(4 + m, 13, 4, 4, "u");
  rect(3 + m, 15, 1, 4, "g");
  rect(4 + m, 17, 3, 2, "g");
  put(5 + m, 14, "K"); put(6 + m, 15, "a");
  dot(3 + m, 20, "3"); dot(4 + m, 20, "3"); dot(6 + m, 21, "3"); dot(7 + m, 21, "3");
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
return limbo_dance_8bit;
},
function(){
const three_legged_race_8bit = (() => {
  // 二人三脚　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#ffffff", K: "#251728", a: "#5e0c22", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", g: "#743a24", u: "#f5bc92", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", G: "#1f6b40", H: "#37a04a", V: "#17121f", W: "#2b2538", X: "#423b55", r: "#a2826c", k: "#cfb494", S: "#f68b9c" };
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

  function scene(f) {
  const ph = f / 48 * Math.PI * 8;
  const s = Math.sin(ph);
  const bob = Math.abs(Math.cos(ph)) > 0.6 ? -1 : 0;
  const out = s > 0.4 ? 1 : 0, inn = s < -0.4 ? 1 : 0;
  const leg = (x, lift) => {
    rect(x, 17 + bob, 2, 3 - lift - bob, "u");
    rect(x - (x < 11 ? 1 : 0), 20 - lift, 3, 1, "X");
  };
  leg(4, out); leg(17, out); leg(8, inn); leg(13, inn);
  const kid = (x, shirt, dark, hair) => {
    rect(x, 15 + bob, 7, 2, "A");
    rect(x, 11 + bob, 7, 4, shirt);
    rect(x + 6, 11 + bob, 1, 4, dark);
    rect(x + 2, 12 + bob, 3, 2, "5");
    rect(x, 3 + bob, 7, 8, "u");
    rect(x + 1, 2 + bob, 5, 1, hair);
    rect(x, 3 + bob, 7, 2, hair);
    rect(x, 5 + bob, 7, 1, "d");
    put(x, 6 + bob, hair); put(x + 6, 6 + bob, hair);
    rect(x + 1, 7 + bob, 1, 2, "V"); rect(x + 5, 7 + bob, 1, 2, "V");
    put(x + 1, 9 + bob, "S"); put(x + 5, 9 + bob, "S");
    put(x + 3, 9 + bob, "a");
  };
  kid(3, "C", "B", "g");
  kid(13, "H", "G", "W");
  // 肩を組む腕と外の手
  rect(8, 11 + bob, 7, 2, "D");
  put(15, 11 + bob, "u");
  const sw = s > 0 ? 1 : 0;
  rect(2, 12 + bob - sw, 1, 2, "u");
  rect(20, 11 + bob + sw, 1, 2, "u");
  // 結んだ鉢巻
  const ty = 18 - inn;
  rect(8, ty, 7, 2, "c");
  rect(8, ty, 7, 1, "d");
  put(11, ty, "e"); put(11 - (f % 8 < 4 ? 1 : 0), ty + 2, "c");
  // 土煙
  const p = Math.floor((f % 6) / 3);
  for (const sd of [-1, 1]) {
    dot(11 + sd * (9 + p), 20 - p, "k");
    dot(11 + sd * (10 - p), 21 - p, "r");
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
return three_legged_race_8bit;
},
function(){
const checkers_board_8bit = (() => {
  // ドラフツの盤　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#ffffff", K: "#251728", b: "#931732", d: "#ee4b45", e: "#ff8d72", n: "#c57c1e", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24", h: "#a45b2d", j: "#ecba74", V: "#17121f", X: "#423b55", Z: "#8b85a2", l: "#eedcba" };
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
  const t = (f + 14) % 48;
  // 盤
  rect(2, 5, 18, 14, "h");
  rect(2, 5, 18, 1, "j");
  rect(2, 18, 18, 2, "g");
  rect(2, 20, 18, 1, "f");
  for (let j = 0; j < 6; j++) {
    for (let i = 0; i < 6; i++) rect(2 + i * 3, 6 + j * 2, 3, 2, (i + j) % 2 ? "g" : "l");
  }
  const at = (i, j) => [2 + i * 3, 6 + j * 2];
  const piece = (x, y, top1, side) => {
    x = Math.round(x); y = Math.round(y);
    rect(x, y - 1, 3, 2, top1);
    rect(x, y + 1, 3, 1, side);
    put(x + 1, y - 1, top1 === "d" ? "e" : "Z");
  };
  for (const q of [[1, 0], [5, 0], [0, 1]]) { const p = at(q[0], q[1]); piece(p[0], p[1], "X", "V"); }
  const mid = at(2, 3);
  if (t < 20 || t >= 42) piece(mid[0], mid[1], "X", "V");
  for (const q of [[0, 5], [4, 5], [5, 4]]) { const p = at(q[0], q[1]); piece(p[0], p[1], "d", "b"); }
  // 斜めに跳び越える駒
  const a = at(1, 4), b = at(3, 2);
  let k = 0, crown = false;
  if (t >= 8 && t < 20) k = (t - 8) / 12;
  else if (t >= 20 && t < 42) { k = 1; crown = true; }
  const x = a[0] + (b[0] - a[0]) * k;
  const y = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 6;
  piece(x, y, "d", "b");
  if (crown) {
    const cx = b[0], cy = b[1];
    art(["p.p.p", "ppppp", "nnnnn"], cx - 1, cy - 4);
    if ((t >> 2) % 2) { dot(cx - 3, cy - 3, "5"); dot(cx + 5, cy, "q"); dot(cx + 1, cy - 6, "p"); }
    else { dot(cx - 3, cy, "q"); dot(cx + 5, cy - 3, "5"); }
  }
  if (t >= 20 && t < 27) {
    const d = 1 + Math.floor((t - 20) / 3);
    for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(mid[0] + 1 + q[0] * d, mid[1] + q[1] * d, "5");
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
return checkers_board_8bit;
},
function(){
const smartball_8bit = (() => {
  // 昭和のスマートボール台　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", d: "#ee4b45", n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", g: "#743a24", h: "#a45b2d", i: "#cd8a46", j: "#ecba74", G: "#1f6b40", V: "#17121f" };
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
  // 脚と外枠
  rect(3, 20, 3, 1, "g");
  rect(17, 20, 3, 1, "g");
  poly([[3.6, 2], [18.4, 2], [20.4, 20], [1.6, 20]], (x, y) => y < 3 ? "j" : x < 11 ? "i" : "h");
  rect(2, 19, 19, 1, "g");
  poly([[5, 3], [17.2, 3], [19, 18], [3, 18]], "G");
  // 上部の灯
  const hit = f % 16 >= 11;
  for (let k = 0; k < 4; k++) put(7 + k * 3, 4, hit || (k + (f >> 2)) % 3 === 0 ? "p" : "n");
  // 釘
  for (const p of [[7, 8], [15, 8], [11, 10], [6, 11], [15, 12], [8, 16], [14, 13]]) put(p[0], p[1], "j");
  // 穴
  const holes = [[6, 14], [11, 17], [16, 15]];
  const active = Math.floor(f / 16) % 3;
  holes.forEach((h, i) => {
    rect(h[0] - 1, h[1] - 1, 3, 1, "V");
    rect(h[0] - 1, h[1], 3, 1, hit && i === active ? "p" : "o");
  });
  // 打ち出し棒
  const pull = f % 16 < 4 ? 1 : 0;
  rect(19, 18 + pull, 2, 2, "d");
  // 転がる白玉
  const paths = [
    [[13, 6], [10, 9], [12, 11], [8, 12], [8, 13], [6, 14]],
    [[8, 6], [11, 8], [8, 11], [12, 11], [10, 14], [11, 17]],
    [[11, 6], [15, 9], [12, 11], [15, 12], [17, 13], [16, 15]]
  ];
  const ball = (p, u) => {
    const n = p.length - 1, q = Math.min(n - 0.001, u * n), i = Math.floor(q), w = q - i;
    const x = Math.round(p[i][0] + (p[i + 1][0] - p[i][0]) * w);
    const y = Math.round(p[i][1] + (p[i + 1][1] - p[i][1]) * w);
    rect(x - 1, y - 1, 3, 3, "5");
    put(x - 1, y - 1, "4"); put(x + 1, y - 1, "4"); put(x - 1, y + 1, "3"); put(x + 1, y + 1, "2"); put(x, y + 1, "3");
  };
  const local = f % 16;
  if (local < 13) ball(paths[active], local / 12.5);
  ball(paths[(active + 1) % 3], 0.05 + local / 80);
  if (hit) {
    const h = holes[active];
    dot(h[0], h[1] - 3, "5"); dot(h[0] - 2, h[1] - 2, "p"); dot(h[0] + 2, h[1] - 2, "p");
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
return smartball_8bit;
},
function(){
const deep_fryer_8bit = (() => {
  // 卓上電気フライヤー　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", b: "#931732", d: "#ee4b45", e: "#ff8d72", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", h: "#a45b2d", i: "#cd8a46", I: "#78cc50", W: "#2b2538", X: "#423b55" };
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
  const t = (f + 20) % 48;
  let up = 0;
  if (t >= 10 && t < 18) up = (t - 10) / 8;
  else if (t >= 18 && t < 40) up = 1;
  else if (t >= 40) up = 1 - (t - 40) / 8;
  const dy = Math.round(-6 * up);
  // 本体と油
  rect(2, 13, 18, 7, "3");
  rect(2, 13, 18, 1, "5");
  rect(19, 14, 1, 6, "2");
  rect(3, 20, 3, 1, "X"); rect(16, 20, 3, 1, "X");
  rect(5, 15, 12, 4, "W");
  rect(7, 16, 2, 2, "d");
  put(7, 16, "e");
  put(12, 17, f % 16 < 8 ? "e" : "b"); put(14, 17, "I");
  rect(3, 11, 16, 2, "o");
  rect(4, 11, 14, 1, "p");
  for (let k = 0; k < 5; k++) {
    const ph = (f + k * 5) % 12;
    if (ph < 7) put(4 + k * 3, 11 + (k % 2), ph < 4 ? "q" : "5");
  }
  // 揚がった具と網かご
  if (up > 0.2) {
    ell(7, 9 + dy, 2, 1.6, "o");
    ell(12, 8.5 + dy, 2.2, 2, "i");
    ell(15, 9 + dy, 1.4, 1.5, "o");
    put(6, 8 + dy, "q"); put(11, 7 + dy, "p"); put(13, 9 + dy, "h");
  } else {
    put(8, 9 + dy, "o"); put(9, 9 + dy, "i"); put(12, 9 + dy, "o"); put(13, 9 + dy, "o");
  }
  rect(4, 10 + dy, 14, 1, "4");
  const depth = up > 0.3 ? 4 : 1;
  for (let j = 1; j <= depth; j++) {
    for (let x = 5; x <= 16; x++) put(x, 10 + dy + j, j === depth && depth > 1 ? "2" : (x + j) % 2 ? "3" : "1");
  }
  line(17, 10 + dy, 18, 9 + dy, "2");
  rect(18, 8 + dy, 3, 2, "W");
  // しずくと湯気
  if (up > 0.5) {
    put(7, 10 + Math.floor((f % 8) / 4), "p");
    for (const x0 of [8, 14]) {
      const s = Math.floor(f / 3) % 2;
      dot(x0 + s, 2, "3"); dot(x0 + 1 - s, 1, "4");
    }
  } else {
    for (const x0 of [6, 11, 16]) {
      for (let k = 0; k < 4; k++) dot(x0 + ((k + Math.floor(f / 3)) % 4 < 2 ? 0 : 1), 7 - k - (x0 === 11 ? 2 : 0), k < 2 ? "3" : "4");
    }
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
return deep_fryer_8bit;
},
function(){
const chest_freezer_8bit = (() => {
  // 業務用の冷凍庫　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", d: "#ee4b45", p: "#ffdf55", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff", I: "#78cc50", P: "#e552b0", X: "#423b55" };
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
  let o = 1;
  if (f >= 20 && f < 28) o = 1 - (f - 19) / 8;
  else if (f >= 28 && f < 36) o = 0;
  else if (f >= 36 && f < 44) o = (f - 35) / 8;
  const lift = Math.round(7 * o);
  if (o > 0) {
    // 開いたふた
    const y = 10 - lift;
    rect(3, y, 17, lift + 1, "4");
    if (lift > 2) {
      rect(4, y + 1, 15, lift - 2, "E");
      line(6, y + lift - 2, 6 + lift - 3, y + 1, "5");
    }
    rect(8, y - 1, 7, 1, "2");
    // 庫内と氷菓子
    rect(3, 11, 17, 2, "A");
    if (o > 0.15) {
      ["d", "p", "P", "I", "D"].forEach((c, i) => {
        const py = 9 + (i % 2) + (o < 0.7 ? 1 : 0);
        rect(4 + i * 3, py, 2, 13 - py, c);
        put(4 + i * 3, py, "5");
      });
    }
  }
  // 本体
  rect(2, 13, 19, 7, "4");
  rect(2, 13, 19, 1, "5");
  rect(20, 14, 1, 6, "3");
  rect(2, 15, 19, 1, "C");
  rect(3, 20, 3, 1, "X"); rect(17, 20, 3, 1, "X");
  rect(4, 17, 5, 2, "2");
  put(5, 17, "I"); put(7, 17, f % 12 < 6 ? "E" : "B");
  for (let k = 0; k < 2; k++) rect(13, 17 + k * 2, 6, 1, "2");
  if (o === 0) {
    rect(2, 10, 19, 3, "4");
    rect(3, 10, 17, 1, "5");
    rect(2, 12, 19, 1, "3");
    rect(8, 9, 7, 1, "2");
  }
  // 冷気
  if (o > 0.4) {
    const p = Math.floor((f % 12) / 4);
    ell(3, 13 + p * 2, 1.6, 1.2, "E");
    ell(19, 12 + p * 2, 1.6, 1.2, "5");
    ell(11, 13 + p, 1.6, 1, "5");
    dot(1, 8 - p, "D"); dot(21, 7 - p, "D");
    if ((f >> 3) % 2) { dot(21, 2, "D"); dot(1, 3, "E"); }
    else { dot(2, 2, "D"); dot(21, 3, "E"); }
  } else {
    ell(2.5, 11, 1.2, 1, "E");
    ell(19.5, 11 - Math.floor((f % 8) / 4), 1.2, 1, "E");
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
return chest_freezer_8bit;
},
function(){
const mosquito_racket_8bit = (() => {
  // 電撃ラケット蚊取り　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", c: "#c9263a", d: "#ee4b45", n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", D: "#6ab9f0", E: "#baeaff", V: "#17121f", W: "#2b2538", X: "#423b55", Y: "#615a78", Z: "#8b85a2" };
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
  const t = (f + 24) % 48;
  const zap = t >= 24 && t < 34;
  const kx = zap && t % 2 === 0 ? 1 : 0;
  // 持ち手
  for (let k = 0; k < 3; k++) line(12 + k + kx, 15 - k, 16 + k + kx, 19 - k, ["n", "o", "p"][k]);
  put(14 + kx, 15, "d"); put(15 + kx, 16, "c");
  line(16 + kx, 20, 19 + kx, 17, "X");
  // 網の枠
  ell(9 + kx, 9, 7, 7.5, "o");
  ell(9 + kx, 9, 5.6, 6.1, (x, y) => (x - kx) % 3 === 0 || y % 3 === 0 ? "2" : "W");
  put(4 + kx, 5, "q"); put(5 + kx, 4, "q"); put(6 + kx, 3, "q");
  // 蚊
  const mosquito = (x, y, wing) => {
    x = Math.round(x); y = Math.round(y);
    put(x - 1, y - 1 - wing, "E"); put(x - 2, y - 1 - wing, "E");
    put(x + 1, y - 1 - wing, "4"); put(x + 2, y - 1 - wing, "4");
    rect(x - 1, y, 3, 2, "Y");
    put(x - 2, y, "V"); put(x - 2, y - 1, "d");
    put(x + 2, y + 1, "Z");
    dot(x - 2, y + 2, "V"); dot(x, y + 2, "V"); dot(x + 2, y + 2, "V");
  };
  if (t < 24) {
    const k = t / 24;
    mosquito(17 - 7 * k + Math.sin(k * 14) * 0.8, 3 + 5 * k + Math.cos(k * 17) * 0.8, t % 2);
  } else if (zap) {
    const x = 10, y = 8, n = t % 2;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const diag = d[0] && d[1];
      const len = (diag ? 3 : 4) + (n === (diag ? 1 : 0) ? 2 : 0);
      for (let k = 2; k <= len; k++) dot(x + d[0] * k, y + d[1] * k, k < 3 ? "E" : "D");
    }
    rect(x - 1, y - 1, 3, 3, "5");
    dot(x + 7, y - 5, "D"); dot(x + 8, y - 6, "E"); dot(x - 7, y + 6, "D");
  } else {
    const k = (t - 34) / 14;
    if (k < 0.7) ell(10 + k * 2, 8 - k * 4, 1.6 - k, 1.4 - k, "3");
    mosquito(18 - k, 4 - k, t % 2);
  }
  if (f % 16 < 8) { dot(20, 10, "p"); dot(19, 10, "o"); dot(21, 10, "o"); dot(20, 9, "o"); dot(20, 11, "o"); }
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
return mosquito_racket_8bit;
}
]);
