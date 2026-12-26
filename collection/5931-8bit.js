window.pixelBatch("5931-8bit",[
function(){
const ship_chest_8bit = (() => {
  // 船乗りの鉄金具箪笥　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#98a2bf", "5": "#ffffff", "7": "#34354a", "8": "#4e536e", "9": "#6f7796", K: "#251728", k: "#120b18", f: "#4a2418", h: "#a35a2c", i: "#cd8446", j: "#efb470", m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  // 文字で描いたドット絵を置く
  function M(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D(x + i, y + j, row[i]); });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  const ease = (v) => { const c = v < 0 ? 0 : v > 1 ? 1 : v; return c * c * (3 - 2 * c); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    const open = t < 0.35 ? 0 : t < 0.55 ? ease((t - 0.35) / 0.2) : t < 0.82 ? 1 : 1 - ease((t - 0.82) / 0.16);
    const spin = Math.floor(ease(t / 0.33) * 8) % 4;
    R(3, 18, 4, 2, "7"); R(15, 18, 4, 2, "7");
    part(() => {
      R(2, 3, 18, 15, "h"); R(2, 3, 18, 1, "j");
      R(2, 7, 18, 1, "f"); R(2, 8, 18, 1, "i");
      // 鉄の角金具と帯
      for (const c of [[2, 3], [16, 3], [2, 15], [16, 15]]) { R(c[0], c[1], 4, 3, "8"); D(c[0] + 1, c[1] + 1, "0"); D(c[0] + 2, c[1] + 1, "7"); }
      R(8, 3, 6, 2, "8"); D(10, 3, "0"); D(12, 4, "0");
    });
    R(5, 5, 3, 1, "0"); R(14, 5, 3, 1, "0");
    // 丸い錠前
    part(() => {
      M(3, 9, [
        "..999..",
        ".98889.",
        "9888889",
        "9888889",
        "9888889",
        ".98889.",
        "..777.."
      ]);
      const dir = [[1, 0], [1, 1], [0, 1], [-1, 1]][spin];
      L(6 - dir[0] * 2, 12 - dir[1] * 2, 6 + dir[0] * 2, 12 + dir[1] * 2, "p");
      R(6, 12, 1, 1, "o");
    });
    // 小扉の中の金色
    part(() => {
      R(11, 9, 8, 7, "k");
      if (open > 0) { R(12, 10, 6, 5, "m"); M(12, 11, ["..pp..", ".oqpo.", "npopqn", "nonono"]); }
    });
    const dw = Math.round(8 - open * 6);
    part(() => {
      const x0 = 19 - dw, skew = Math.round(open);
      R(x0, 9 - skew, dw, 7 + skew * 2, "i");
      R(x0, 9 - skew, 1, 7 + skew * 2, "j");
      R(x0, 10, dw, 1, "7"); R(x0, 14, dw, 1, "7");
      D(x0 + 1, 12, "0");
    });
    if (open > 0.6) spark(13, 10, f % 8 < 4 ? 1 : 2, "p", "5");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ship_chest_8bit;
},
function(){
const jelly_pouch_8bit = (() => {
  // 飲むゼリーのパウチ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#6d7290", "2": "#9aa3bd", "3": "#c8d0e0", "4": "#e8eef7", "5": "#ffffff", K: "#251728", q: "#fff6b8", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a", H: "#2f83d8", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  // 文字で描いたドット絵を置く
  function M(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D(x + i, y + j, row[i]); });
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  const ease = (v) => { const c = v < 0 ? 0 : v > 1 ? 1 : v; return c * c * (3 - 2 * c); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    const sq = ease(Math.sin(ph) * 1.4);
    const lip = Math.round(sq * 2);
    // 柔らかい袋（握るとへこむ）
    part(() => {
      const w = [3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5];
      w.forEach((base, k) => {
        const pinch = Math.round(sq * 2 * Math.max(0, 1 - Math.abs(k - 6) / 4));
        const hw = base - pinch, y = 7 + k, green = y >= 10 && y <= 16;
        R(11 - hw, y, hw * 2, 1, green ? "C" : "3");
        D(11 - hw, y, green ? "B" : "2");
        D(12 - hw, y, green ? "E" : "5");
        D(10 + hw, y, green ? "B" : "1");
      });
      R(7, 18, 8, 1, "1");
    });
    part(() => M(9, 11, ["..BD", "YYY.", "ZYXX", "YXXw", ".Xw."].map(r => r)));
    // 白いねじ口
    part(() => {
      R(8, 4, 6, 3, "4"); R(9, 4, 1, 3, "5"); R(12, 4, 1, 3, "2"); R(8, 5, 6, 1, "3");
    });
    if (lip > 0) part(() => { R(10, 4 - lip, 2, lip, "X"); if (lip > 1) { R(9, 2, 4, 1, "Y"); D(10, 2, "q"); } });
    if (sq > 0.5) {
      for (const y of [10, 13, 16]) { G(2, y, "H"); G(3, y, "H"); G(18, y, "H"); G(19, y, "H"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jelly_pouch_8bit;
},
function(){
const sand_mill_toy_8bit = (() => {
  // 砂で回る水車玩具　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62", h: "#a35a2c", i: "#cd8446", j: "#efb470", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  // 文字で描いたドット絵を置く
  function M(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D(x + i, y + j, row[i]); });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    R(2, 3, 2, 15, "i"); R(18, 3, 2, 15, "h");
    R(4, 5, 14, 1, "j");
    part(() => M(5, 2, [
      "opppqpppppn",
      ".eddddddcb.",
      "..eddddcb..",
      "...edccb...",
      "....dcb....",
      ".....c....."
    ]));
    // 青い羽根車
    const cx = 12, cy = 12;
    part(() => {
      L(cx, cy, 17, cy, "h");
      for (let k = 0; k < 6; k++) {
        const a = t * TAU + k * TAU / 6;
        const x = cx + Math.cos(a) * 3.6, y = cy + Math.sin(a) * 3.6;
        L(cx, cy, x, y, "G");
        R(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, k % 2 ? "I" : "H");
      }
      R(cx - 1, cy - 1, 3, 3, "H"); D(cx, cy, "p");
    });
    // 落ちる砂
    for (let y = 8; y <= 11; y++) D(10, y, (y + 48 - f) % 4 < 2 ? "q" : "o");
    for (let k = 0; k < 4; k++) {
      const u = ((f * 2 + k * 6) % 24) / 24;
      G(9 - u * 3 + (k % 2), 10 + u * u * 6, k % 2 ? "o" : "p");
    }
    part(() => M(4, 14, [
      "....p....",
      "...qpo...",
      "..ppoon..",
      ".ppqooon.",
      "ppoooqonn"
    ]));
    part(() => { R(2, 19, 18, 1, "i"); R(3, 18, 2, 1, "j"); R(17, 18, 2, 1, "j"); R(5, 19, 6, 1, "j"); });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return sand_mill_toy_8bit;
},
function(){
const drone_race_gate_8bit = (() => {
  // ドローン競走の光る門　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#98a2bf", "4": "#e8eef7", "5": "#ffffff", "7": "#34354a", "9": "#6f7796", K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62", o: "#ffc234", p: "#ffe06a", q: "#fff6b8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  // 文字で描いたドット絵を置く
  function M(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D(x + i, y + j, row[i]); });
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    const blink = Math.floor(f / 6) % 2;
    const dx = Math.round(10.5 - 4 * Math.cos(ph));
    const front = Math.sin(ph) >= 0;
    const dy = Math.round(10 - Math.sin(ph) + Math.sin(ph * 2) * 0.7);
    const drone = () => {
      const blade = f % 2 ? 1 : 0;
      part(() => {
        if (front) {
          R(dx - 4 - blade, dy - 3, 3 + blade * 2, 1, "4"); R(dx + 2 - blade, dy - 3, 3 + blade * 2, 1, "4");
          D(dx - 3, dy - 2, "0"); D(dx + 3, dy - 2, "0");
          M(dx - 3, dy - 1, ["0eJIc0.", ".ddccb.", "..9.9.."]);
        } else {
          R(dx - 2 - blade, dy - 2, 2 + blade, 1, "4"); R(dx + 1, dy - 2, 2 + blade, 1, "4");
          M(dx - 2, dy - 1, ["0dJc0", ".dcb."]);
        }
      });
    };
    const trail = () => {
      for (let k = 2; k <= 9; k++) {
        const a = ph - k * 0.16;
        if (Math.sin(a) >= 0 !== front) continue;
        G(10.5 - 4 * Math.cos(a) * 1.15, 10 - Math.sin(a) + Math.sin(a * 2) * 0.7 + (front ? k % 2 : 0), k < 4 ? "5" : k < 7 ? "I" : "H");
      }
    };
    if (!front) { trail(); drone(); }
    // 光る四角い門
    part(() => {
      R(2, 3, 2, 15, "7"); R(18, 3, 2, 15, "7"); R(2, 2, 18, 3, "7");
      R(3, 4, 1, 14, blink ? "I" : "p"); R(18, 4, 1, 14, blink ? "H" : "o");
      R(4, 3, 14, 1, blink ? "J" : "q");
    });
    part(() => { R(2, 2, 3, 3, blink ? "I" : "o"); R(17, 2, 3, 3, blink ? "I" : "o"); D(3, 3, "5"); D(18, 3, "5"); });
    part(() => { R(2, 17, 4, 3, "9"); R(16, 17, 4, 3, "9"); });
    D(3, 18, blink ? "o" : "I"); D(18, 18, blink ? "I" : "o");
    if (front) { trail(); drone(); }
    for (let x = 7; x <= 13; x += 3) G(x + blink, 19, blink ? "I" : "p");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return drone_race_gate_8bit;
},
function(){
const black_forest_cake_8bit = (() => {
  // 黒い森のさくらんぼケーキ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#9aa3bd", "3": "#c8d0e0", "4": "#e8eef7", "5": "#ffffff", K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", f: "#4a2418", g: "#74391f", h: "#a35a2c", B: "#1f7a45", C: "#3aa855", z: "#ffb4bc" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  // 文字で描いたドット絵を置く
  function M(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D(x + i, y + j, row[i]); });
  }
  // 楕円（色が複数文字なら暗→明の球面陰影）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        D(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v * 0.85 + 0.12) * n)))]);
      }
    }
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    part(() => { E(10.5, 17, 8.8, 2.8, "3"); R(5, 19, 12, 1, "2"); R(4, 16, 3, 1, "5"); });
    // ココア生地と白いクリームの層
    part(() => {
      R(4, 9, 14, 8, "g"); R(5, 17, 12, 1, "g");
      R(4, 9, 2, 8, "h"); R(16, 9, 2, 8, "f");
      R(4, 12, 14, 1, "4"); R(4, 15, 14, 1, "4"); D(5, 12, "5"); D(5, 15, "5");
      for (const p of [[7, 11], [12, 14], [15, 11], [9, 14], [8, 17], [13, 17]]) D(p[0], p[1], "f");
    });
    part(() => {
      R(4, 8, 14, 2, "4"); R(5, 7, 12, 1, "4"); R(5, 8, 5, 1, "5");
      for (const x of [5, 8, 11, 14]) D(x, 10, "4");
    });
    // さくらんぼ
    const cherry = (x, y) => part(() => { M(x, y, ["zdc", "dcb", ".a."]); D(x, y, "5"); });
    cherry(4, 6); cherry(15, 6); cherry(9, 4);
    D(11, 3, "B"); D(12, 2, "C"); D(6, 5, "B"); D(15, 5, "B");
    R(7, 8, 2, 1, "g"); D(13, 8, "h"); D(14, 9, "g");
    // はらりと降る削りチョコ
    for (let k = 0; k < 5; k++) {
      const u = (t + k / 5) % 1;
      const x = [2, 6, 15, 19, 17][k] + Math.round(Math.sin(u * TAU * 2 + k) * 0.8);
      const y = 1 + u * 7;
      G(x, y, "g"); G(x + 1, y + (Math.floor(f / 4 + k) % 2), "h");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return black_forest_cake_8bit;
},
function(){
const bacteriophage_8bit = (() => {
  // 細菌に降りるファージ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#ffffff", K: "#251728", p: "#ffe06a", q: "#fff6b8", A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0", y: "#f27c8e" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  // 文字で描いたドット絵を置く
  function M(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D(x + i, y + j, row[i]); });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  const ease = (v) => { const c = v < 0 ? 0 : v > 1 ? 1 : v; return c * c * (3 - 2 * c); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    const down = t < 0.4 ? ease(t / 0.4) : t < 0.75 ? 1 : 1 - ease((t - 0.75) / 0.25);
    const squeeze = t > 0.45 && t < 0.72 ? ease((t - 0.45) / 0.1) * (1 - ease((t - 0.62) / 0.1)) : 0;
    const oy = Math.round((down - 1) * 2);
    const sink = Math.round(squeeze * 2);
    // 細菌
    part(() => {
      R(3, 17, 16, 3, "C"); R(2, 18, 18, 1, "C"); R(4, 16, 14, 1, "D");
      R(3, 17, 16, 1, "D"); R(5, 16, 3, 1, "E"); R(4, 19, 14, 1, "B");
      D(6, 18, "B"); D(14, 18, "B"); D(11, 19, "A");
    });
    // クモ状の脚
    const sp = Math.round(down * 2);
    const base = 14 + oy + sink;
    for (const s of [-1, 1]) {
      const cx = 10.5;
      const X = (v) => Math.round(cx + s * v);
      part(() => {
        L(X(1.5), base, X(4 + sp), base - 4 + sp, "N");
        L(X(4 + sp), base - 4 + sp, X(5.5 + sp), 15 + oy + Math.round(down * 1), "O");
        L(X(1.5), base + 1, X(3 + sp * 0.5), 15 + oy + Math.round(down), "M");
      });
    }
    // 尾の筒
    const top = 11 + oy + sink;
    part(() => {
      const w = sink > 0 ? 6 : 4;
      R(11 - w / 2, top, w, 15 + oy - top, "I");
      R(11 - w / 2, top + 1, w, 1, "G");
      if (sink === 0) R(11 - w / 2, top + 3, w, 1, "H");
      R(11 - w / 2, top, 1, 15 + oy - top, "J");
    });
    part(() => R(8, 15 + oy, 6, 1, "O"));
    // 多面体の頭
    part(() => M(6, top - 8, [
      "....PP....",
      "..PPPOOO..",
      "PPPOOONNNM",
      "PKKOOONKKM",
      "OKKOOONKKM",
      "OOyOKKNyMM",
      "..ONNNMM..",
      "....pp...."
    ]));
    if (t > 0.4 && t < 0.52) { spark(3, 14, 1, "q", "5"); spark(18, 14, 1, "q", "5"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return bacteriophage_8bit;
},
function(){
const pith_helmet_8bit = (() => {
  // 探検家のつば広ヘルメット　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470", m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8", B: "#1f7a45", C: "#3aa855", D: "#74d06a", Z: "#ffd07a" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 文字で描いたドット絵を置く
  function M(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D(x + i, y + j, row[i]); });
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    const tilt = Math.sin(ph);
    const rows = [
      "........pp........",
      ".......ponm.......",
      "......qqZjj.......",
      "....qqqZZijjj.....",
      "...qqqZZZiZjjj....",
      "...qqZZZZiZjjj....",
      "...qZZZZZiZjjh....",
      "...hhhhoopoogg....",
      "...gggoqqnoggf....",
      "..jqqZZooopZZjjj..",
      "jqqqqZZZZZZjjjjjih",
      ".iiqqZZZZZjjjjhhh.",
      "....hhiiiiihhh...."
    ];
    const dy = (x) => Math.round(tilt * (x - 10.5) / 7);
    const leaf = { q: "j", Z: "i", j: "h", i: "h" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (c === ".") continue;
        const x = 2 + i, y = 5 + j;
        // 葉の影が表面を流れる
        const u = ((x + y - Math.floor(f / 2)) % 12 + 12) % 12;
        if (u < 3 && j !== 7 && j !== 8 && !(u === 0 && j % 3 === 0)) c = leaf[c] || c;
        D(x, y + dy(x), c);
      }
    });
    // ひらりと舞う葉
    const lx = 15 + Math.round(Math.sin(ph)), ly = 3 + Math.round(Math.sin(ph * 2) * 0.6);
    part(() => M(lx, ly - 1, tilt > 0 ? ["..DD", "DDCB", "B..."] : [".DDD", "DCCB", "B..."]));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return pith_helmet_8bit;
},
function(){
const phototherapy_crib_8bit = (() => {
  // 新生児の光線療法ベッド　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#6d7290", "2": "#9aa3bd", "3": "#c8d0e0", "4": "#e8eef7", "5": "#ffffff", "7": "#34354a", "8": "#4e536e", K: "#251728", a: "#6e0f1e", g: "#74391f", t: "#f2b48c", u: "#ffd3ac", B: "#1f7a45", D: "#74d06a", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff", y: "#f27c8e" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  // 文字で描いたドット絵を置く
  function M(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D(x + i, y + j, row[i]); });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    const k1 = Math.round(Math.sin(ph * 2)), k2 = Math.round(Math.sin(ph * 2 + 2));
    // 支柱と脚
    R(18, 4, 2, 14, "2"); R(18, 4, 1, 14, "4");
    R(4, 17, 1, 2, "2"); R(14, 17, 1, 2, "2"); R(3, 17, 17, 1, "1");
    R(3, 18, 3, 2, "8"); R(13, 18, 3, 2, "8"); R(18, 18, 2, 2, "8");
    // ベッド
    part(() => { R(2, 12, 17, 3, "J"); R(3, 15, 15, 2, "4"); R(3, 16, 15, 1, "3"); });
    // 赤ちゃん
    part(() => {
      R(8, 13, 5, 3, "t"); R(8, 13, 5, 1, "u");
      R(11, 13, 2, 3, "4");
      L(10, 13, 11 + k1, 10 + Math.abs(k1), "u");
      L(13, 14, 15, 12 + k2, "t"); D(16, 13 + k2, "u");
    });
    part(() => M(3, 10, [
      ".gg..",
      ".uuu.",
      "88888",
      "u77u7",
      "uyaau"
    ]));
    if (f % 24 >= 6) D(6, 14, "t");
    // 透明な側板
    part(() => { R(2, 16, 17, 1, "I"); R(2, 11, 1, 6, "I"); R(17, 11, 1, 6, "H"); });
    G(15, 15, "5"); G(16, 14, "5");
    // 揺れる青い光
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 3;
      for (let y = 7; y <= 9; y++) if ((y + i * 2 - Math.floor(f / 3) + 48) % 4 < 2) G(x + (y > 8 ? (i % 2 ? k1 : -k1) : 0), y, (i + Math.floor(f / 6)) % 2 ? "I" : "H");
    }
    // 光の天板
    part(() => { R(2, 2, 18, 3, "4"); R(2, 2, 18, 1, "5"); R(19, 2, 1, 3, "3"); });
    for (let x = 4; x <= 16; x++) D(x, 5, Math.floor((x + 96 - f) / 3) % 2 ? "I" : "J");
    D(3, 3, "H"); D(16, 3, f % 16 < 8 ? "D" : "B"); D(17, 3, f % 16 < 8 ? "D" : "B");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return phototherapy_crib_8bit;
},
function(){
const honey_dipper_8bit = (() => {
  // 蜂蜜すくい棒　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "4": "#e8eef7", "5": "#ffffff", K: "#251728", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470", m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  // 文字で描いたドット絵を置く
  function M(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D(x + i, y + j, row[i]); });
  }
  // 楕円（色が複数文字なら暗→明の球面陰影）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        D(x, y, ramp[Math.max(0, Math.min(n - 1, Math.floor((v * 0.85 + 0.12) * n)))]);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    const lift = Math.round(Math.sin(ph));
    // 壺
    part(() => {
      E(9.5, 15, 7.6, 5, "mnoop");
      R(5, 18, 10, 2, "n"); R(5, 18, 3, 1, "o");
    });
    part(() => { R(4, 10, 12, 3, "i"); R(3, 11, 14, 1, "i"); R(5, 11, 10, 2, "n"); R(6, 11, 6, 1, "o"); });
    part(() => M(6, 15, [".555555.", "55KpKp55", ".444444."]));
    // 蜜の糸
    const sway = Math.round(Math.sin(ph * 2) * 0.6);
    part(() => { R(9 + sway, 8 + lift, 2, 3 - lift, "o"); D(9 + sway, 9 + lift, "p"); R(8 + sway, 11, 4, 1, "p"); });
    // 柄
    part(() => { L(12, 5 + lift, 19, 2, "j"); L(13, 5 + lift, 19, 3, "h"); });
    // 溝つきの丸い木の頭
    part(() => {
      const rows = ["..jjj..", ".jiiih.", "jiiiiih", ".jiiih.", "..hhh.."];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          const groove = (i * 1 + j * 2 + Math.floor(f / 2)) % 4 === 0;
          D(6 + i, 3 + j + lift, groove ? "g" : row[i]);
        }
      });
    });
    // 頭を覆う蜜
    part(() => { R(7, 7 + lift, 5, 2, "o"); R(7, 7 + lift, 2, 1, "q"); D(6, 6 + lift, "o"); D(6, 7 + lift, "p"); D(10, 8 + lift, "n"); });
    const drip = (f % 16) / 16;
    G(6, 9 + lift + Math.round(drip * drip * (2 - lift)), "o");
    spark(3, 6, f % 24 < 12 ? 1 : 0, "p", "5");
    spark(17, 9, f % 24 < 12 ? 0 : 1, "p", "5");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return honey_dipper_8bit;
},
function(){
const atlas_moth_8bit = (() => {
  // 蛇の頭模様のヨナグニサン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", k: "#120b18", a: "#6e0f1e", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470", o: "#ffc234", J: "#bdefff", w: "#c9501a", X: "#f47a24", Z: "#ffd07a" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  // 重なる部分の境目に輪郭を入れるレイヤー
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, t, ph) {
    const s = 0.8 + 0.2 * Math.cos(ph);
    const cut = s > 0.9 ? 0 : s > 0.72 ? 1 : 2;
    const half = [
      "ooo......",
      "oKooh....",
      "oZohhhh..",
      ".gahhXXh.",
      ".ghXXwwXi",
      "..gXKKwXi",
      "..ghKJKhi",
      "...ggKhhi",
      "..ghhhggi",
      ".ghJJXhg.",
      ".ghhJhhg.",
      ".gZhhhZg.",
      "..ggZgg..",
      "........."
    ];
    const lift = [0, 1, 2][cut];
    const skip = [[], [3], [3, 6]][cut];
    half.forEach((row, j) => {
      const kept = row.split("").filter((c, i) => !skip.includes(i));
      kept.forEach((c, i) => {
        const x = 2 + cut + i;
        const dy = j < 7 && i < 4 ? -0 + Math.round(lift * (i === 0 ? 0.6 : 0.3)) * -1 : 0;
        const y = Math.max(2, 4 + j + dy);
        D(x, y, c); D(21 - x, y, c);
      });
    });
    // 胴体と触角
    part(() => {
      R(10, 8, 2, 3, "i"); R(10, 11, 2, 4, "j"); R(10, 15, 2, 3, "i");
      R(10, 13, 2, 1, "h"); R(10, 15, 2, 1, "Z");
    });
    D(10, 8, "k"); D(11, 8, "k");
    const an = Math.round(Math.sin(ph * 2));
    for (const m of [-1, 1]) {
      const x = (v) => Math.round(10.5 + m * v);
      D(x(0.5), 7, "i"); D(x(1.5), 6, "i"); D(x(1.5), 5, "j"); D(x(2.5 + an * m * 0), 4 - Math.max(0, an), "j"); D(x(2.5), 4, "j");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return atlas_moth_8bit;
}
]);
