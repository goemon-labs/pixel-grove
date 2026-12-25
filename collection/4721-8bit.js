window.pixelBatch("4721-8bit",[
function(){
const raden_shell_8bit = (() => {
  // 螺鈿の貝片　12fps・48コマ
  const S = 24, N = 48, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭を付けない光や粒
  function Y(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    if (r < 0) return;
    Y(x, y, W);
    for (let k = 1; k <= r; k++) { Y(x - k, y, c); Y(x + k, y, c); Y(x, y - k, c); Y(x, y + k, c); }
  }
  function near(a, i) {
    const x = i % S;
    return (x > 0 && a[i - 1]) || (x < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f, ph) {
    E(11.5, 13, 9, 7.6, "#46344c");
    E(11.5, 12, 9, 7.6, "#80688c");
    E(11.5, 12, 7.8, 6.6, "#160e18");
    const C = ["#78f0b8", "#a8f8e0", "#98dcff", "#c8c0ff", "#ffb0e0", "#ff90c0", "#ffd0e8", "#b0f8b0"];
    const col = i => C[(i + Math.floor(f / 3)) % 8];
    const piece = (x, y, rows, i) => A(x, y, rows, { a: col(i), b: col(i + 2), w: "#e8fff4" });
    piece(10, 6, [".aa.", "awab", ".bb."], 0);
    piece(14, 8, [".aa.", "awbb", "abb."], 1);
    piece(14, 13, ["aab.", "awbb", ".bb."], 2);
    piece(10, 15, [".aa.", "bwaa", ".bb."], 3);
    piece(6, 13, [".baa", "bbwa", ".bb."], 4);
    piece(6, 8, [".aa.", "bbwa", ".bba"], 5);
    A(10, 11, [".bb.", "bwwa", ".aa."], { a: col(6), b: col(3), w: W });
    for (const [x, y, k] of [[5, 11, 0], [18, 12, 4], [8, 17, 6], [16, 6, 2]]) put(x, y, col(k));
    const sp = [[11, 7], [16, 9], [16, 14], [11, 16], [7, 14], [7, 9]][Math.floor(f / 8)];
    spark(sp[0], sp[1], [0, 0, 1, 2, 2, 1, 0, -1][f % 8], "#e8fff4");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return raden_shell_8bit;
},
function(){
const dish_rack_8bit = (() => {
  // 水切りかご　12fps・48コマ
  const S = 24, N = 48, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭を付けない光や粒
  function Y(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    if (r < 0) return;
    Y(x, y, W);
    for (let k = 1; k <= r; k++) { Y(x - k, y, c); Y(x + k, y, c); Y(x, y - k, c); Y(x, y + k, c); }
  }
  function near(a, i) {
    const x = i % S;
    return (x > 0 && a[i - 1]) || (x < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品の境目に濃い線を入れて重ねる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && near(top, i)) g[i] = K;
    }
  }

  function scene(f, ph) {
    layer(() => { R(3, 19, 18, 2, "#a8b8d0"); R(4, 19, 16, 1, "#60b0dc"); });
    R(3, 11, 15, 1, "#8494b0");
    for (let x = 3; x < 18; x += 4) R(x, 11, 1, 5, "#8494b0");
    [[5, "#3c88d8", "#98dcff"], [8, "#eaf0fa", "#c0cce0"], [11, "#ec6c84", "#ffb8c0"]].forEach(([x, c, h]) => {
      layer(() => A(x, 5, [
        ".cc.",
        "chcc",
        "chcc",
        "chhc",
        "chhc",
        "chcc",
        "chcc",
        "chcc",
        ".cc."
      ], { c, h }));
    });
    layer(() => A(14, 9, [".d.", "ooo", "ooo", "ddd"], { o: "#c8582c", d: "#94381c" }));
    layer(() => {
      L(18, 10, 17, 3, "#ac541c");
      L(20, 10, 20, 3, "#e83c44");
    });
    layer(() => {
      R(17, 10, 4, 6, "#48a894");
      R(17, 10, 4, 1, "#84d8c0");
      put(18, 12, "#1c5048"); put(19, 14, "#1c5048");
    });
    layer(() => {
      R(3, 14, 18, 1, "#d0dcec");
      R(3, 17, 18, 1, "#a8b8d0");
      for (let x = 3; x < 21; x += 4) R(x, 14, 1, 4, "#a8b8d0");
      put(20, 14, "#a8b8d0");
    });
    [[5, 0], [11, 16], [16, 32]].forEach(([x, off]) => {
      const u = (f + off) % 24;
      if (u < 12) { const y = 18 + Math.round(u / 12 * 2); Y(x, y, "#c0e4ff"); Y(x, y - 1, "#2c74d8"); }
      else { const r = 1 + Math.floor((u - 12) / 4); Y(x - r, 20, W); Y(x + r, 20, W); }
    });
    const sp = [[6, 7], [9, 8], [15, 10], [12, 7]][Math.floor(f / 12)];
    spark(sp[0], sp[1], [0, 0, 1, 1, 1, 0, 0, -1, -1, -1, -1, -1][f % 12], "#98dcff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return dish_rack_8bit;
},
function(){
const ice_flower_bloom_8bit = (() => {
  // 氷の花の開花　12fps・48コマ
  const S = 24, N = 48, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭を付けない光や粒
  function Y(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    if (r < 0) return;
    Y(x, y, W);
    for (let k = 1; k <= r; k++) { Y(x - k, y, c); Y(x + k, y, c); Y(x, y - k, c); Y(x, y + k, c); }
  }
  function near(a, i) {
    const x = i % S;
    return (x > 0 && a[i - 1]) || (x < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品の境目に濃い線を入れて重ねる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && near(top, i)) g[i] = K;
    }
  }

  function scene(f, ph) {
    const u = (f + 28) % 48;
    const D = "#1c84d8", M = "#54c0f4", H = "#b0e8ff", WH = "#f4fcff";
    const pal = { d: D, m: M, h: H, w: WH };
    layer(() => {
      E(11.5, 19, 8.6, 2, (x, y) => y < 19 ? WH : "#9cc4e8");
      for (const x of [5, 18]) put(x, 16, "#d0ecff");
    });
    R(11, 13, 2, 5, D);
    layer(() => A(6, 15, ["mm........dd", ".mhm....mdd.", "...mmm.ddd.."], pal));
    if (u < 8) layer(() => A(10, 10, [".hh.", "hwmd", "hmmd", ".dd."], pal));
    else if (u < 18) layer(() => A(7, 7, [
      "....hh....",
      ".d..hm..d.",
      "..mhhmhm..",
      "..hhwwhm..",
      "hhhwwwwmmm",
      "..hhwwhm..",
      "..mhmmmm..",
      ".d..md..d.",
      "....dd...."
    ], pal));
    else if (u < 38) {
      layer(() => A(5, 3, [
        "......hh......",
        "..d...hm...d..",
        ".dmm..hm..mmd.",
        "..mhm.hm.mhm..",
        "...mhhhmhhm...",
        "....hhwwhm....",
        "hhhhhwwwwhmmmm",
        ".mmmmwwwwmddd.",
        "....mmwwmm....",
        "...mhmmdmmd...",
        "..mhm.md.ddd..",
        ".dmm..md..ddd.",
        "......dd......"
      ], pal));
      if (f % 8 < 4) { Y(11, 9, "#ffffff"); Y(12, 10, "#ffffff"); }
    } else {
      const t = (u - 38) / 10, cx = 11.5, cy = 9.5;
      for (let i = 0; i < 9; i++) {
        const a = i * 2.39996, r = 2 + (i % 3) * 2 + t * 3;
        const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.8 + t * t * 4);
        layer(() => {
          if (t < 0.5) A(x - 1, y - 1, [".h.", "hmd", ".d."], pal);
          else { put(x, y, H); put(x, y + 1, D); }
        });
      }
    }
    for (let i = 0; i < 6; i++) {
      const k = (f + i * 11) % 24;
      if (k > 7) continue;
      spark(3 + (i * 11) % 18, 3 + (i * 7) % 12, [0, 0, 1, 1, 1, 1, 0, 0][k], "#54c0f4");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return ice_flower_bloom_8bit;
},
function(){
const elephant_howdah_8bit = (() => {
  // 象の輿　12fps・48コマ
  const S = 24, N = 48, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭を付けない光や粒
  function Y(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    if (r < 0) return;
    Y(x, y, W);
    for (let k = 1; k <= r; k++) { Y(x - k, y, c); Y(x + k, y, c); Y(x, y - k, c); Y(x, y + k, c); }
  }
  function near(a, i) {
    const x = i % S;
    return (x > 0 && a[i - 1]) || (x < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品の境目に濃い線を入れて重ねる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && near(top, i)) g[i] = K;
    }
  }

  function scene(f, ph) {
    const w = ph * 2, b = Math.round(Math.abs(Math.sin(w)) * 0.8);
    const ELE = "#9c98b0", HI = "#c4c0d8", LO = "#6c6884";
    const leg = (x, phase, c) => {
      const sw = Math.round(Math.sin(w + phase)), up = Math.cos(w + phase) > 0.5 ? 1 : 0;
      layer(() => {
        R(x, 16, 3, 2, c);
        R(x + sw, 18, 3, 3 - up, c);
        put(x + sw, 20 - up, "#f0e4d0"); put(x + sw + 2, 20 - up, "#f0e4d0");
      });
    };
    leg(12, Math.PI, LO);
    leg(17, 0, LO);
    layer(() => { L(19, 13, 20, 16 + Math.round(Math.sin(w)), ELE); });
    layer(() => E(14, 14 + b, 6, 4.2, ELE));
    leg(9, 0, ELE);
    leg(15, Math.PI, ELE);
    const t = Math.round(Math.sin(ph));
    const flap = Math.sin(w + 1) > 0;
    layer(() => {
      const rows = [
        "...hhhh....",
        "..hhhhhhEE.",
        ".hhggggEppE",
        ".gWKgggEppE",
        ".gKKgggEppE",
        "gggggggEppE",
        "ggg.ttgEEE.",
        "gg...tt....",
        "gg....t....",
        "gg.........",
        ".ggg......."
      ];
      rows.forEach((row, j) => A(3 + (j > 7 ? t : 0), 8 + b + (j > 8 && b ? -1 : 0) + j, [row], { h: HI, g: ELE, E: flap ? HI : "#b4b0c8", p: "#d890a8", t: "#ffffff", W: "#ffffff", K }));
    });
    layer(() => {
      R(13, 10 + b, 7, 6, "#dc2440");
      R(13, 15 + b, 7, 1, "#ffd954");
      A(15, 11 + b, [".y.", "ygy", ".y."], { y: "#ffd954", g: "#168654" });
    });
    layer(() => {
      R(12, 8 + b, 9, 2, "#f4b41e");
      R(14, 6 + b, 5, 2, "#8a1428"); R(13, 6 + b, 1, 2, "#ffd954"); R(19, 6 + b, 1, 2, "#ffd954");
    });
    layer(() => {
      R(15, 2 + b, 3, 1, "#e83c50");
      R(13, 3 + b, 7, 1, "#e83c50");
      R(12, 4 + b, 9, 1, "#dc2440");
      R(12, 5 + b, 9, 1, "#ffd24a");
    });
    put(16, 2 + b, "#ffd954");
    const k = f % 12;
    if (k < 6) {
      const p = [[16, 2], [13, 8], [16, 12], [20, 5]][Math.floor(f / 12)];
      spark(p[0], p[1] + b, [0, 0, 1, 1, 1, 0][k], "#fff4ac");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return elephant_howdah_8bit;
},
function(){
const daily_mission_board_8bit = (() => {
  // 日替わり任務の掲示札　12fps・48コマ
  const S = 24, N = 48, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭を付けない光や粒
  function Y(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    if (r < 0) return;
    Y(x, y, W);
    for (let k = 1; k <= r; k++) { Y(x - k, y, c); Y(x + k, y, c); Y(x, y - k, c); Y(x, y + k, c); }
  }
  function near(a, i) {
    const x = i % S;
    return (x > 0 && a[i - 1]) || (x < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品の境目に濃い線を入れて重ねる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && near(top, i)) g[i] = K;
    }
  }

  function scene(f, ph) {
    const u = (f + 30) % 48;
    R(3, 3, 18, 18, "#b4642c");
    R(3, 20, 18, 1, "#7c3410");
    R(4, 4, 16, 16, "#5c2408");
    for (const [x, y] of [[3, 3], [20, 3], [3, 20], [20, 20]]) put(x, y, "#ffd954");
    layer(() => {
      R(8, 3, 8, 2, "#d0243c");
      for (const x of [9, 11, 12, 14]) put(x, 4, "#ffd954");
    });
    [4, 14, 24].forEach((t, i) => {
      const y = 5 + i * 4;
      const done = u >= t && u < 46;
      const age = u - t;
      R(5, y, 14, 3, "#f4dcac");
      R(5, y + 2, 14, 1, "#c8a468");
      put(6, y + 1, "#e0343c");
      R(8, y + 1, 5 - i, 1, "#8c5c2c");
      R(15, y, 3, 3, "#fffaea");
      put(16, y + 1, "#c8a468");
      if (done) {
        const gr = age < 3 ? "#48e078" : "#168c48";
        for (const [x, j] of [[14, 0], [15, 1], [16, 2], [17, 1], [18, 0]]) put(x, y + j, gr);
        put(15, y + 2, "#0c5c30"); put(17, y + 2, "#0c5c30");
        if (age < 6) { Y(13, y - 1 + (age > 2 ? -1 : 0), "#78e898"); Y(20, y, "#78e898"); Y(13, y + 3, "#78e898"); }
      }
    });
    const glow = u >= 26 && u < 46;
    const hop = glow && u < 34 ? Math.round(Math.abs(Math.sin((u - 26) / 8 * Math.PI * 2))) : 0;
    layer(() => {
      A(8, 17 - hop, [
        ".hrrrrh.",
        "rrryyrrr",
        "yyyyyyyy",
        "rryddyrr",
        "rrryyrrr"
      ], { h: "#ff8c80", r: "#c01c30", y: "#ffd24a", d: "#4c1c08" });
    });
    if (glow) {
      const r = f % 6 < 3 ? 1 : 0;
      spark(6, 18, r, "#ffd954");
      spark(17, 18, 1 - r, "#ffd954");
      Y(7, 16 - r, "#fff4ac"); Y(16, 15 + r, "#fff4ac");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return daily_mission_board_8bit;
},
function(){
const windcatcher_tower_8bit = (() => {
  // 風採り塔の館　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const sand = ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"];
    group(() => {
      rect(3, 15, 15, 7, sand[2]);
      rect(18, 15, 3, 7, sand[0]);
      rect(3, 14, 18, 1, sand[4]);
    });
    group(() => {
      rect(7, 5, 8, 10, sand[3]);
      rect(15, 5, 2, 9, sand[1]);
      rect(6, 3, 12, 2, sand[4]);
      rect(16, 4, 2, 1, sand[1]);
    });
    for (const x of [8, 11, 13]) { rect(x, 6, 1, 6, "#251728"); put(x, 11, "#75401f"); }
    rect(9, 17, 3, 5, "#75401f"); put(10, 17, "#a5602a"); put(11, 19, "#ffcb3d");
    for (const x of [5, 14]) { rect(x, 17, 2, 2, "#1b6b6c"); put(x, 17, "#55c2a8"); rect(x, 19, 2, 1, sand[4]); }
    group(() => {
      for (let k = 0; k < 6; k++) {
        const dy = Math.round(Math.sin(ph * 2 - k * 0.9) * Math.min(1, k / 2));
        rect(15 + k, 9 + dy, 1, 3, k % 4 < 2 ? "#d4323a" : "#fcecd0");
      }
    });
    rect(15, 8, 1, 5, "#75401f");
    for (let i = 0; i < 4; i++) {
      const u = (t * 2 + i * 0.27) % 1;
      const right = i % 2 === 0;
      const y = [4, 8, 7, 11][i];
      for (let k = 0; k < 3; k++) {
        const x = right ? 22 - u * 6 - k + 2 : 2 + u * 5 + k - 2;
        if (right ? x >= 18 : x <= 5) fx(x, y, k === 1 ? "#ffffff" : "#5b95cc");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return windcatcher_tower_8bit;
},
function(){
const lenticular_cloud_8bit = (() => {
  // レンズ雲　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff");
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const ramp = ["#7a4a86", "#b86a98", "#e88ca6", "#ffb6b6", "#ffdcce", "#fff2e8", "#ffffff"];
    const bob = Math.round(Math.sin(ph) * 0.6);
    const disc = (cx, cy, rx, ry, off, shift) => group(() => {
      ell(cx, cy + bob, rx, ry, (x, y, nx, ny) => {
        const flow = 0.18 * Math.sin(nx * 3.4 - ph + off) + 0.07 * Math.sin(nx * 8 - ph * 2 + off * 2);
        let v = 0.6 - 0.36 * ny - 0.14 * nx + flow + shift;
        if (ny > 0.6) v = Math.min(v, 0.36);
        return ramp[Math.max(0, Math.min(6, Math.floor(v * 7)))];
      });
    }, "#7a4a86");
    disc(12, 19.5, 5, 1.2, 4.2, -0.16);
    disc(11.5, 16.5, 9.4, 2.3, 2.8, -0.05);
    disc(12.5, 13, 8, 2.2, 1.4, 0.03);
    disc(11.5, 9.5, 6.4, 2, 0, 0.1);
    disc(12, 6.2, 3.4, 1.4, 5, 0.18);
    for (let i = 0; i < 3; i++) {
      const u = (t + i / 3) % 1;
      const x = 2 + u * 17, y = [4, 21, 22][i];
      for (let k = 0; k < 3; k++) fx(x + k, y, k ? "#ffb6b6" : "#e88ca6");
    }
    if (f % 24 < 10) spark(19, 6, "#ffd27a");
    if ((f + 12) % 24 < 10) spark(4, 8, "#ffd27a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return lenticular_cloud_8bit;
},
function(){
const macuahuitl_8bit = (() => {
  // 黒曜石刃の木剣　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const sw = u => {
      if (u < 0.55) return -0.24 * (1 - Math.cos(Math.PI * u / 0.55)) / 2;
      if (u < 0.7) return -0.24 + 0.46 * (u - 0.55) / 0.15;
      return 0.22 * (1 + Math.cos(Math.PI * (u - 0.7) / 0.3)) / 2;
    };
    const a = -Math.PI / 4 + sw(t), ca = Math.cos(a), sa = Math.sin(a);
    if (t > 0.56 && t < 0.84) {
      for (const r of [10, 7]) {
        for (let k = 3; k < 12; k++) {
          const b = a - k * 0.07;
          fx(12 + Math.cos(b) * r + Math.sin(b) * 4, 12 + Math.sin(b) * r - Math.cos(b) * 4, k < 7 ? "#221a30" : "#766c8c");
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = (x - 12) * ca + (y - 12) * sa, v = -(x - 12) * sa + (y - 12) * ca;
        const av = Math.abs(v), m = ((u + 3.5) % 3.6 + 3.6) % 3.6;
        let c = "";
        if (u >= -4.5 && u <= 10.6 && av <= 2) {
          c = v < -0.9 ? "#efb468" : v > 0.9 ? "#75401f" : "#a5602a";
          if (av < 0.8 && m < 2) c = Math.floor((u + 3.5) / 3.6) % 2 ? "#3a8f45" : "#d4323a";
        } else if (u >= -3.5 && u <= 10 && av <= 3.9 && m < 2.6) {
          c = av > 2.7 && m > 0.7 && m < 1.8 && v < 0 ? "#c8c4f0" : "#362c48";
        } else if (u >= -10.4 && u < -4.5 && av <= 1.1) {
          c = ((u + 20) % 2.4) < 1.2 ? "#d4323a" : "#75401f";
        }
        put(x, y, c);
      }
    }
    ell(12 - ca * 10.5, 12 - sa * 10.5, 1.5, 1.5, "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return macuahuitl_8bit;
},
function(){
const octopus_pot_8bit = (() => {
  // 蛸壺　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - u * dx, ey = y - y0 - u * dy;
        if (ex * ex + ey * ey <= r * r) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const clay = ["#5e2418", "#8a3a20", "#b4562c", "#d4763c", "#ee9c58", "#ffc486"];
    const shade = (x, y, nx, ny) => clay[Math.max(0, Math.min(5, Math.floor((0.62 - 0.35 * nx - 0.4 * ny) * 6)))];
    group(() => {
      ell(12, 17, 8, 5, shade);
      rect(8, 11, 9, 3, clay[2]);
      rect(8, 11, 2, 3, clay[4]);
    });
    group(() => { ell(12, 11.5, 5.4, 1.6, clay[3]); });
    rect(9, 11, 7, 1, "#2a0e14");
    for (let x = 4; x <= 20; x++) {
      const y = 15 + Math.round(Math.sin((x - 4) / 16 * Math.PI));
      put(x, y, x % 3 ? "#eac68a" : "#8a5c3c");
      put(x, y + 1, x % 3 === 1 ? "#8a5c3c" : "#d2a46a");
    }
    rect(16, 16, 2, 2, "#fae4b0"); line(16, 18, 15, 19, "#d2a46a"); line(18, 18, 18, 19, "#d2a46a");
    group(() => { rect(6, 18, 3, 2, "#fcecd0"); put(7, 20, "#d4b494"); });
    put(7, 18, "#d4b494");
    group(() => { rect(13, 20, 2, 2, "#ecd6b4"); });
    const out = 0.5 - 0.5 * Math.cos(ph);
    const len = 6 + 8 * out;
    let x = 11, y = 11;
    const pts = [[x, y]];
    for (let i = 1; i <= 8; i++) {
      const u = i / 8;
      const ang = -1.75 + u * u * 3.4 * out + Math.sin(ph * 2 - u * 4) * 0.35 * u;
      x += Math.cos(ang) * len / 8; y += Math.sin(ang) * len / 8 * 0.85;
      pts.push([x, y]);
    }
    group(() => {
      for (let i = 0; i < 8; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], i < 5 ? 1.1 : 0.7, "#d4323a");
      rect(10, 11, 4, 1, "#d4323a");
    });
    put(pts[2][0], pts[2][1], "#ffb2b8"); put(pts[5][0], pts[5][1], "#ffb2b8"); put(pts[1][0] - 1, pts[1][1], "#ff8a6a");
    for (let i = 0; i < 4; i++) {
      const u = (t * 2 + i * 0.25) % 1;
      const bx = [3, 20, 5, 19][i] + Math.round(Math.sin(u * 7 + i) * 0.6), by = 13 - u * 10;
      if (i % 2) { fx(bx, by, "#ffffff"); fx(bx + 1, by, "#4f93e6"); fx(bx, by + 1, "#4f93e6"); fx(bx + 1, by + 1, "#82bce8"); }
      else fx(bx, by, "#4f93e6");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return octopus_pot_8bit;
},
function(){
const swipe_to_delete_8bit = (() => {
  // スワイプで削除　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc = K) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭の後に載せる効果用の点
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f, t, ph) {
    const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
    let slide = ease((t - 0.12) / 0.26);
    let gap = 1 - ease((t - 0.52) / 0.14);
    if (t > 0.78) { gap = ease((t - 0.78) / 0.08); slide = 1 - ease((t - 0.86) / 0.11); }
    rect(3, 3, 18, 18, "#c3cbe0");
    rect(3, 3, 18, 3, "#5d6cae");
    put(4, 4, "#ff8a6a"); put(6, 4, "#ffcb3d"); put(8, 4, "#a6e070");
    rect(11, 4, 7, 1, "#aeb8ee");
    const row = (y, h, dx, av) => {
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < 16; i++) {
          let c = "#ffffff";
          if (j < 2 && i >= 1 && i <= 2) c = av;
          else if (j === 0 && i >= 4 && i <= 10) c = "#585874";
          else if (j === 2 && i >= 4 && i <= 13) c = "#a7abc0";
          else if (j === 0 && i >= 13 && i <= 14) c = av;
          if (i + dx >= 0) put(4 + i + dx, y + j, c);
        }
      }
    };
    const off = -Math.round(slide * 16);
    const h = Math.round(4 * gap);
    if (h > 0) {
      rect(4, 12, 16, h, "#d4323a");
      if (h >= 3 && slide > 0.25) {
        const lid = slide > 0.9 && t < 0.52 && h === 4 ? 1 : 0;
        rect(14, 13 - lid, 5, 1, "#ffffff");
        put(16, 12 - lid, "#ffffff");
        rect(15, 14, 3, h - 2, "#ffffff");
        put(16, 14, "#d4323a");
      }
    }
    row(7, 4, 0, "#3465c4");
    if (h > 0 && slide < 1) row(12, h, off, "#e87d1e");
    row(12 + Math.round(5 * gap), 3, 0, "#3a8f45");
    if (t > 0.04 && t < 0.46) {
      const x = 15 + Math.round(off * 0.6);
      group(() => {
        rect(x, 14, 2, 3, "#ffc9a0");
        rect(x, 16, 5, 3, "#ffc9a0");
        rect(x + 1, 19, 4, 3, "#3465c4");
      });
      if (t > 0.14 && t < 0.36) for (const y of [13, 15]) fxLine(x + 4, y, x + 5, y, "#4f93e6");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, K);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
    return canvas;
  };
})();
return swipe_to_delete_8bit;
}
]);
