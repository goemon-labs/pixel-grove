window.pixelBatch("5941-8bit",[
function(){
const rhythm_lane_8bit = (() => {
  // 落ちる音符のレーン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#ffffff", "6": "#1c1c2c", "7": "#34354a", "8": "#4e536e", K: "#251728", b: "#a3162a", d: "#ec4a3c", e: "#ff7a62", n: "#cf8d1e", o: "#ffc234", q: "#fff6b8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff" };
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
    part(() => { R(2, 2, 18, 18, "7"); R(2, 3, 18, 16, "6"); });
    R(7, 4, 1, 15, "8"); R(14, 4, 1, 15, "8");
    const lanes = [4, 11, 17];
    const col = ["d", "o", "I"], hi = ["e", "q", "J"], lo = ["b", "n", "H"];
    for (let i = 0; i < 3; i++) {
      const x = lanes[i];
      const u = (t * 2 + i / 3) % 1;
      const hit = u >= 0.7;
      const k = (u - 0.7) / 0.3;
      R(x - 1, 2, 3, 1, col[i]);
      // 判定の輪
      const ring = hit && k < 0.5 ? "5" : lo[i];
      R(x - 1, 14, 3, 1, ring); R(x - 1, 18, 3, 1, ring); R(x - 2, 15, 1, 3, ring); R(x + 2, 15, 1, 3, ring);
      if (!hit) {
        const y = 4 + Math.round(u / 0.7 * 11);
        if (y > 6) D(x, y - 2, lo[i]);
        R(x - 1, y - 1, 3, 3, col[i]);
        D(x - 1, y - 1, "5"); D(x, y - 1, hi[i]); D(x + 1, y + 1, lo[i]);
      } else {
        if (k < 0.6) { R(x - 1, 15, 3, 3, col[i]); D(x, 16, "5"); }
        if (k < 0.8) {
          const r = 2 + k * 3;
          for (let p = 0; p < 6; p++) {
            const a = p / 6 * TAU + k * 2;
            G(x + Math.cos(a) * r, 16 + Math.sin(a) * r, k < 0.45 ? hi[i] : col[i]);
          }
        }
        if (k < 0.3) spark(x, 16, 2, hi[i], "5");
      }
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
return rhythm_lane_8bit;
},
function(){
const meteor_hammer_8bit = (() => {
  // 紐付きの流星錘　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#98a2bf", "4": "#e8eef7", "5": "#ffffff", "7": "#34354a", "8": "#4e536e", "9": "#6f7796", K: "#251728", a: "#6e0f1e", c: "#d02432", o: "#ffc234", p: "#ffe06a", u: "#ffd3ac", B: "#1f7a45", C: "#3aa855", D: "#74d06a", H: "#2f83d8", I: "#5cc0f2", y: "#f27c8e" };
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
    const an = ph + 0.6;
    const bx = Math.round(10.5 + Math.cos(an) * 7.2), by = Math.round(11.5 + Math.sin(an) * 5.5);
    const front = Math.sin(an) >= 0;
    const hx = 10 + Math.round(Math.cos(an) * 1.6), hy = 12 + Math.round(Math.sin(an) * 0.6);
    const weapon = () => {
      for (let k = 3; k <= 22; k++) {
        const a = an - k * 0.09;
        G(10.5 + Math.cos(a) * 7.8, 11.5 + Math.sin(a) * 6.2, k < 9 ? "5" : k < 16 ? "I" : "H");
      }
      part(() => L(hx, hy, bx, by, "c"));
      part(() => { M(bx - 1, by - 1, ["540", "409", "098"].map(r => r)); });
    };
    if (!front) weapon();
    part(() => {
      R(8, 15, 2, 4, "7"); R(12, 15, 2, 4, "8");
      R(7, 19, 3, 1, "9"); R(12, 19, 3, 1, "9");
    });
    part(() => {
      R(8, 11, 6, 4, "C"); R(8, 11, 1, 4, "D"); R(13, 11, 1, 4, "B");
      D(10, 11, "p"); D(11, 12, "p"); R(8, 14, 6, 1, "o");
    });
    part(() => M(7, 4, [
      ".888888.",
      "88888888",
      "8cccccc8",
      "8uuuuuu8",
      "8uKuuKu8",
      ".yuaauy.",
      "..uuuu.."
    ]));
    part(() => M(9, 2, [".99.", "9888"]));
    part(() => { L(12, 11, hx + 1, hy + 1, "C"); R(hx, hy, 2, 2, "u"); });
    part(() => { L(8, 11, 7, 12, "D"); R(6, 13, 2, 2, "u"); });
    if (front) weapon();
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
return meteor_hammer_8bit;
},
function(){
const boot_jack_8bit = (() => {
  // ブーツ脱ぎ台　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "4": "#e8eef7", "5": "#ffffff", K: "#251728", c: "#d02432", d: "#ec4a3c", f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470", o: "#ffc234", p: "#ffe06a", A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2" };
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
    const tug = t < 0.3 ? Math.round(Math.sin(t / 0.3 * Math.PI * 3)) : 0;
    const pull = t < 0.3 ? 0 : t < 0.48 ? ease((t - 0.3) / 0.18) : t < 0.8 ? 1 : 1 - ease((t - 0.8) / 0.2);
    const fall = t < 0.42 ? 0 : t < 0.6 ? Math.pow((t - 0.42) / 0.18, 2) : t < 0.8 ? 1 : 1 - ease((t - 0.8) / 0.14);
    // 二股の脱ぎ台
    part(() => {
      M(10, 16, ["ijjjjjjjj.", "..iijjjjjj", "ijjiiiiiih", "gggggggggg"]);
    });
    R(17, 19, 2, 1, "f");
    // 長靴
    part(() => {
      if (fall < 0.3) {
        M(2, 11, [
          "....AAAAAAA.",
          "....DCCCCCB.",
          "....pppppoo.",
          "....DCCCCCB.",
          "....DCCCCCB.",
          ".DDDDCCCCCB.",
          "DECCCCCCCBB.",
          "CCCCCCCCCBB.",
          "AAAAAAAAAAA."
        ]);
      } else if (fall < 0.8) {
        M(4, 10, [
          "..........AA",
          "........CCCA",
          "......ppDCB.",
          "....DDpCCB..",
          "...DCCCCB...",
          ".DDDCCCB....",
          "DECCCCBB....",
          "ACCCCBB.....",
          "AACBB.......",
          ".AA........."
        ]);
      } else {
        M(5, 12, [
          ".DDD..........",
          "DECC..........",
          "CCCCDDDDpDDDDA",
          "CCCCCCCCpCCCCA",
          "ACCCCCCCoCCCCA",
          "ABBBBBBBoBBBBA"
        ]);
      }
    });
    // 引き抜く足
    const fx = Math.round(-pull * 1.5) + tug, fy = Math.round(-pull * 6);
    part(() => {
      if (pull > 0.05) {
        const top = 12 + fy;
        for (let y = top; y <= top + 2; y++) R(8 + fx, y, 4, 1, y % 2 ? "4" : "d");
        R(5 + fx, top + 3, 7, 2, "4"); R(5 + fx, top + 3, 2, 2, "c");
      }
    });
    part(() => {
      const h = Math.max(1, 11 + fy - 2);
      R(8 + fx, 2, 4, h, "H"); R(8 + fx, 2, 1, h, "I"); R(11 + fx, 2, 1, h, "G");
      R(8 + fx, 1 + h, 4, 1, "I");
    });
    if (pull > 0.15 && pull < 0.95 && t < 0.6) for (let k = 0; k < 2; k++) { G(3, 6 + k, "o"); G(15, 3 + k, "o"); G(17, 5 + k, "o"); }
    if (t > 0.6 && t < 0.72) { spark(17, 9, 1, "p", "5"); spark(14, 6, 1, "p", "5"); }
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
return boot_jack_8bit;
},
function(){
const pixel_dissolve_8bit = (() => {
  // 粒になって消える分解　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#ffffff", K: "#251728", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    const amt = t < 0.15 ? 0 : t < 0.55 ? (t - 0.15) / 0.4 : t < 0.63 ? 1 : t < 0.95 ? 1 - (t - 0.63) / 0.32 : 0;
    const cube = [
      "......55......",
      "....55JJ55....",
      "..55JJIIJJ55..",
      "55JJIIJJIIJJ55",
      "I55JJIIIIJJ55G",
      "III55JJJJ55HHH",
      "IHHII5555HHGHH",
      "IHHHII55HGGGHH",
      "IHHHII55HGGGHH",
      "IIHHII55HHGHHH",
      "..IIII55HHHH..",
      "....II55HH....",
      "......55......"
    ];
    // 端から小さな四角い粒に分かれる
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        const noise = ((i * 37 + j * 91 + i * j * 13) % 17) / 17;
        const order = Math.max(0, Math.min(1, (4 - i + j) / 9 + noise * 0.3 - 0.05));
        const m = ease((amt - order * 0.55) / 0.45);
        const dx = Math.round(m * (Math.sin(noise * 19 + m * 4) * 2 + (i - 2) * 0.8));
        const dy = Math.round(-m * (3 + noise * 4) * Math.min(1, (j + 1) / 3));
        const size = m > 0.6 ? 2 : 3;
        for (let b = 0; b < size; b++) {
          for (let a = 0; a < size; a++) {
            const c = (cube[j * 3 + b] || "")[i * 3 + a];
            if (!c || c === ".") continue;
            const x = 4 + i * 3 + a + dx, y = 5 + j * 3 + b + dy;
            if (m > 0.2) G(x, y, c === "5" || c === "J" ? "I" : c);
            else D(x, y, c);
          }
        }
      }
    }
    for (let x = 5; x <= 15; x += 2) G(x + (f % 2), 20, x % 4 === 1 ? "H" : "I");
    for (let k = 0; k < 4; k++) {
      const u = (t * 2 + k / 4) % 1;
      spark([3, 18, 6, 16][k], 16 - u * 12, u < 0.5 ? 1 : 0, "I", "J");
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
return pixel_dissolve_8bit;
},
function(){
const burr_seeds_8bit = (() => {
  // 服につくひっつき虫　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "4": "#e8eef7", "5": "#ffffff", K: "#251728", g: "#74391f", h: "#a35a2c", p: "#ffe06a", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2" };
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
    const sway = Math.round(Math.sin(ph * 2) * 0.6);
    const hit = t > 0.36 ? Math.sin((t - 0.36) * 40) * Math.max(0, 1 - (t - 0.36) * 3.5) : 0;
    const cx = Math.round(hit);
    const burr = (x, y) => part(() => M(x - 2, y - 2, ["..h..", ".DEC.", "hDCCh", ".CCB.", "..h.."]));
    // 茎と葉
    part(() => { L(5, 19, 6, 12, "h"); L(6, 12, 5 + sway, 6, "h"); L(6, 13, 9 + sway, 10, "g"); L(6, 16, 9 + sway, 15, "g"); });
    part(() => M(2, 14, ["C..", "CD.", ".CD"]));
    part(() => M(6, 17, [".CCC", "BBB."]));
    burr(5 + sway, 5);
    burr(5, 11);
    burr(9 + sway, 15);
    // 布切れ
    part(() => {
      for (let y = 9; y <= 19; y++) {
        const off = y > 14 ? -cx : y > 11 ? 0 : cx;
        for (let x = 13; x <= 18; x++) {
          if (y === 19 && x % 2 === 0) continue;
          D(x + Math.min(1, Math.max(-1, off)), y, (x + y) % 3 === 0 ? "I" : x > 16 ? "G" : "H");
        }
      }
      R(13 + cx, 10, 6, 1, "4");
    });
    // 跳ぶ一粒
    const home = 9 + sway;
    if (t < 0.18) burr(home + (f % 2), 7);
    else if (t < 0.36) {
      const u = (t - 0.18) / 0.18;
      burr(Math.round(9 + u * 6), Math.round(7 + u * 7 - Math.sin(u * Math.PI) * 4));
      for (let k = 1; k < 4; k++) {
        const v = u - k * 0.14;
        if (v > 0) G(9 + v * 6, 7 + v * 7 - Math.sin(v * Math.PI) * 4, "5");
      }
    } else if (t < 0.78) {
      burr(15 + cx, 14);
      if (t < 0.46) { spark(12, 11, 1, "p", "5"); spark(19, 11, 1, "p", "5"); }
    } else if (t < 0.9) {
      const u = (t - 0.78) / 0.12;
      burr(15, Math.round(14 + u * u * 3));
    }
    if (t >= 0.8) {
      if (t < 0.9) part(() => R(home - 1, 6, 2, 2, "C"));
      else burr(home, 7);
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
return burr_seeds_8bit;
},
function(){
const cinnabar_8bit = (() => {
  // 朱色の辰砂結晶　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#6d7290", "2": "#9aa3bd", "3": "#c8d0e0", "4": "#e8eef7", "5": "#ffffff", K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62", y: "#f27c8e", z: "#ffb4bc" };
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
    // 白い母岩
    part(() => M(2, 14, [
      "...55......444....",
      "..55543..4444332..",
      "5555443344443322..",
      "3444433344433221..",
      ".2233322233322111.",
      "...222211122111..."
    ]));
    const active = Math.floor(f / 8) % 6;
    const crystal = (id, x, y, rows) => {
      const on = active === id;
      part(() => M(x, y, on ? rows.map(r => r.replace(/[edcb]/g, c => ({ e: "z", d: "y", c: "e", b: "d" })[c])) : rows));
      if (on) spark(x + 1, y + 1, f % 8 < 2 || f % 8 > 5 ? 1 : 2, "z", "5");
    };
    crystal(0, 3, 7, ["e..", "ed.", "dcb", "dcb", ".cba", ".cba", "..ba"]);
    crystal(1, 15, 6, ["..e.", ".edb", ".dcb", "edb.", "dcb.", "cba.", "cb..", "ba.."]);
    crystal(2, 9, 2, [".ee.", "eddb", "edcb", "edcb", "edcb", "edcb", "edcb", "edcb", "edcb", "edcb", "ddcb", "dcba", "cbaa"]);
    crystal(3, 6, 11, ["ed..", "edc.", "dcb.", ".cbb", ".bba"]);
    crystal(4, 13, 11, ["..ec", ".edb", "edcb", "dcb.", "cb.."]);
    crystal(5, 10, 12, ["ee.", "edc", "dcb", "cba", "cba"]);
    part(() => { M(4, 16, ["ec", "cb"]); M(16, 17, ["dc", "ba"]); });
    // 朱の粉
    for (let k = 0; k < 6; k++) {
      const u = (t * 2 + k * 0.37) % 1;
      const left = k % 2;
      const x = (left ? 2 : 19) + (left ? 1 : -1) * (k % 3 === 0 ? 1 : 0);
      G(x, 7 + u * 7 + (k % 3), k % 3 ? "d" : "c");
      if (u < 0.5) G(x, 6 + u * 7 + (k % 3), "e");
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
return cinnabar_8bit;
},
function(){
const donation_bus_8bit = (() => {
  // 献血の移動バス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "3": "#c8d0e0", "4": "#e8eef7", "5": "#ffffff", "7": "#34354a", "8": "#4e536e", K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62", g: "#74391f", o: "#ffc234", p: "#ffe06a", u: "#ffd3ac", I: "#5cc0f2", J: "#bdefff", Z: "#ffd07a" };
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
    const hop = Math.round(Math.max(0, Math.sin(ph * 2)) * 2);
    const door = ease(Math.sin(ph) * 1.6);
    const bounce = f % 8 < 4 ? 0 : 1;
    part(() => {
      R(3, 5, 16, 12, "4"); R(2, 6, 18, 11, "4"); R(3, 5, 16, 1, "5"); R(2, 6, 1, 10, "5");
      R(2, 15, 18, 1, "d"); R(2, 16, 18, 1, "3");
      R(18, 7, 2, 5, "I"); D(18, 7, "J");
    });
    R(7, 3, 8, 2, "3"); R(7, 3, 8, 1, "4");
    // 扉（開くと中に係の人）
    part(() => {
      R(12, 9, 5, 7, "7");
      if (door > 0) { R(12, 9, 5, 7, "Z"); M(13, 10, ["ggg", "uKu", "uuu", "555", "5c5"]); }
    });
    const w = Math.round(5 - door * 4);
    part(() => { R(12, 9, w, 7, "3"); if (w > 3) { R(13, 10, 3, 3, "I"); D(13, 10, "5"); } });
    // 張り出し日よけ
    part(() => {
      for (let x = 11; x <= 18; x++) { const red = Math.floor((x - 11) / 2) % 2 === 0; D(x, 7, red ? "d" : "4"); D(x, 8, red ? "c" : "3"); }
    });
    // 雫とハート
    M(3, 8 - hop, ["..d..", ".ddc.", "d5ccc", ".ccb."]);
    M(7, 11 + bounce, ["d.d", "ccc", ".c."]);
    if (hop > 1) { G(9, 7, "e"); G(10, 9, "e"); }
    D(19, 13, f % 12 < 6 ? "p" : "o");
    // 車輪
    for (const x of [4, 14]) {
      part(() => {
        M(x, 16, [".77.", "7337", "7337", ".77."]);
        const k = Math.floor(f / 3) % 4;
        D(x + [1, 2, 2, 1][k], 17 + [0, 0, 1, 1][k], "8");
      });
    }
    R(9, 18, 4, 1, "8");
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
return donation_bus_8bit;
},
function(){
const spherical_gas_tank_8bit = (() => {
  // 球形のガス貯蔵タンク　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#9aa3bd", "3": "#c8d0e0", "5": "#ffffff", "8": "#4e536e", "9": "#6f7796", K: "#251728", a: "#6e0f1e", d: "#ec4a3c", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffc234", Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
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
    R(2, 19, 18, 1, "9");
    R(6, 14, 2, 5, "8"); R(14, 14, 2, 5, "8");
    part(() => {
      E(10.5, 10, 6.9, 7.4, "QRSTTU");
      // 回る反射
      for (const off of [0, 0.5]) {
        const a = ((t + off) % 1) * Math.PI - Math.PI / 2;
        for (let y = -5; y <= 5; y++) {
          const w = Math.sqrt(47 - y * y);
          const x = Math.round(10.5 + Math.sin(a) * w);
          if (Math.abs(x - 10.5) < w - 1) D(x, 10 + y, y < 0 ? "U" : "T");
        }
      }
      R(6, 6, 2, 2, "U"); D(6, 6, "5");
    });
    // 脚
    part(() => { R(3, 12, 1, 7, "3"); R(18, 12, 1, 7, "2"); R(9, 17, 2, 2, "3"); R(12, 17, 1, 2, "2"); });
    D(4, 15, "8"); D(5, 16, "8"); D(17, 15, "8"); D(16, 16, "8"); D(6, 16, "8"); D(7, 17, "8"); D(15, 16, "8"); D(14, 17, "8");
    // 巻き階段
    part(() => {
      const stairs = [[4, 14], [5, 14], [6, 13], [7, 13], [8, 12], [9, 11], [10, 10], [11, 9], [12, 8], [13, 7], [14, 6], [14, 5], [13, 4], [12, 3]];
      stairs.forEach((p, k) => { D(p[0], p[1], "o"); D(p[0], p[1] + 1, k % 2 ? "n" : "m"); });
    });
    // 頂の灯
    const on = f % 16 < 8;
    part(() => { R(8, 3, 6, 1, "9"); R(10, 2, 2, 1, on ? "d" : "a"); });
    if (on) { G(8, 1, "e"); G(13, 1, "e"); G(10, 1, "d"); G(11, 1, "d"); }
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
return spherical_gas_tank_8bit;
},
function(){
const vanishing_message_8bit = (() => {
  // 消えるメッセージ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "3": "#c8d0e0", "5": "#ffffff", "7": "#34354a", K: "#251728", d: "#ec4a3c", F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff", X: "#f47a24" };
  let g = [], post = [];
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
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
    const gone = t < 0.2 ? 0 : t < 0.62 ? (t - 0.2) / 0.42 : t < 0.72 ? 1 : t < 0.94 ? 1 - (t - 0.72) / 0.22 : 0;
    const edge = 19 - gone * 19;
    const up = Math.floor((f % 24) / 4);
    const src = [
      "..HHHHHHHHHHH..",
      ".HIIIHHHHHHHHH.",
      "HIHHHHHHHHHHHHH",
      "HHH55HH55HH55HH",
      "HHH55HH55HH55HH",
      "HHHHHHHHHHHHHHH",
      "HH55555555555HH",
      "HHHHHHHHHHHHHHH",
      "HHJJJJJJJJHHHHH",
      "GHHHHHHHHHHHHHG",
      ".GGGGGGGGGGGGG.",
      "..HHH..........",
      "..HH...........",
      "..G............"
    ];
    // 端から点の粒になって消える吹き出し
    part(() => {
      src.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          let c = row[i];
          if (c === ".") continue;
          const x = 2 + i, y = 3 + j;
          if (x + ((y * 7) % 5) * 0.6 - 1 >= edge) continue;
          if (j === 3 && c === "5" && Math.floor((i - 3) / 4) === up) c = "J";
          D(x, y, c);
        }
      });
    });
    if (gone > 0) {
      for (let y = 4; y <= 14; y += 3) {
        for (let x = 3; x <= 16; x += 3) {
          if (x < edge) continue;
          const d = (x - edge) / 7;
          if (d >= 1) continue;
          G(x + d * 3, y - d * 3 + (x % 2), (x + y) % 2 ? "I" : "H");
        }
      }
    }
    // 時計の輪が減る
    const left = 1 - (t < 0.62 ? t / 0.62 : t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28);
    part(() => {
      const ring = [".XXXXX.", "X55555X", "X55555X", "X55555X", "X55555X", "X55555X", ".XXXXX."];
      ring.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          let c = row[i];
          if (c === ".") continue;
          if (c === "X") {
            const a = (Math.atan2(i - 3, 3 - j) + TAU) % TAU;
            c = a >= (1 - left) * TAU - 0.01 ? (left < 0.3 ? "d" : "X") : "3";
          }
          D(13 + i, 13 + j, c);
        }
      });
      const h = (1 - left) * TAU;
      R(16, 15, 1, 2, "F");
      L(16, 16, 16 + Math.sin(h) * 2, 16 - Math.cos(h) * 2, "7");
    });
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
return vanishing_message_8bit;
},
function(){
const ups_battery_8bit = (() => {
  // 無停電電源装置　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#98a2bf", "3": "#c8d0e0", "5": "#ffffff", "6": "#1c1c2c", "7": "#34354a", "8": "#4e536e", "9": "#6f7796", K: "#251728", k: "#120b18", o: "#ffc234", p: "#ffe06a", q: "#fff6b8", C: "#3aa855", D: "#74d06a", E: "#c2f29a", V: "#8c2f10", Y: "#ff9f3a" };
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
    const power = t >= 0.2 && t < 0.85 ? 1 : 0;
    const bars = !power ? 1 : Math.min(5, 1 + Math.floor((t - 0.2) / 0.1));
    // ケーブル
    L(3, 13, 2, 14, "7"); R(2, 14, 1, 5, "7");
    // 本体
    part(() => {
      R(5, 9, 15, 1, "0"); R(4, 10, 15, 1, "9"); R(3, 11, 15, 1, "9");
      R(18, 11, 1, 7, "6"); R(19, 10, 1, 7, "6");
      R(3, 12, 15, 6, "7"); R(3, 12, 15, 1, "9"); R(3, 13, 1, 5, "8");
    });
    R(4, 19, 3, 1, "8"); R(14, 19, 3, 1, "8");
    // 差込口
    for (const x of [6, 10, 14]) { R(x, 10, 3, 1, "3"); D(x + 1, 11, "3"); D(x + 1, 10, "K"); }
    // 電池の目盛り
    R(4, 13, 11, 4, "k"); D(15, 14, "0"); D(15, 15, "0");
    for (let k = 0; k < 5; k++) {
      const lit = k < bars;
      R(5 + k * 2, 14, 1, 2, lit ? (power ? "D" : "o") : "8");
      if (lit) D(5 + k * 2, 14, power ? "E" : "p");
    }
    // 橙の灯
    const blink = f % 10 < 5;
    R(16, 13, 2, 2, blink ? "Y" : "V"); if (blink) D(16, 13, "q");
    D(16, 16, power ? "D" : "9"); D(17, 16, power ? "C" : "8");
    // 稲妻の印
    if (power && !(t < 0.3 && f % 2)) {
      part(() => M(8, 2, ["...qp.", "..qp..", ".qppo.", "...po.", "..po..", "..o..."]));
      spark(5, 5, f % 8 < 4 ? 1 : 0, "p", "5");
      spark(16, 5, f % 8 < 4 ? 0 : 1, "p", "5");
    } else if (!power) {
      for (const p of [[11, 2], [10, 3], [9, 4], [12, 4], [11, 5], [10, 6]]) G(p[0], p[1], "9");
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
return ups_battery_8bit;
}
]);
