window.pixelBatch("4701-8bit",[
function(){
const tarantula_8bit = (() => {
  // タランチュラ　12fps・48コマ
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
    const FUR = "#66331f", HI = "#8a4a2a", BAND = "#ec7a16";
    for (const s of [-1, 1]) {
      const X = x => s < 0 ? x : 23 - x;
      const w = i => Math.round(Math.sin(ph * 2 + i * 2.4 + (s > 0 ? Math.PI : 0)));
      const lift = Math.max(0, Math.sin(ph) * s);
      const leg = (a, k, t) => {
        L(X(a[0]), a[1], X(k[0]), k[1], FUR);
        L(X(k[0]), k[1], X(t[0]), t[1], HI);
        put(X(k[0]), k[1], BAND);
      };
      leg([9, 10], [5, 4 + w(0)], [3, 8 + w(0)]);
      leg([9, 11], [5, 9 + w(1)], [3, 13 + w(1)]);
      leg([9, 13], [5, 13 + w(2)], [4, 18 + w(2)]);
      leg([9, 15], [7 - lift, 17 - lift * 2], [8 - lift * 4, 20 - lift * 4]);
    }
    const b = Math.round(Math.sin(ph * 2) * 0.6);
    layer(() => {
      E(11.5, 7.5 + b, 4, 4.6, (x, y, nx, ny) => ny < -0.35 ? HI : FUR);
      R(11, 4 + b, 2, 6, BAND);
    });
    layer(() => E(11.5, 14.5, 3.8, 3.2, HI));
    for (const x of [10, 13]) { put(x, 15, K); put(x, 14, W); }
    put(11, 18, FUR); put(12, 18, FUR);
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
return tarantula_8bit;
},
function(){
const thunderbird_8bit = (() => {
  // 雷鳥の巨霊サンダーバード　12fps・48コマ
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
  function P(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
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
    const flap = Math.sin(ph * 2), dy = Math.round(flap * 2), b = Math.round(-flap * 0.7);
    for (const x of [5.5, 17.5]) layer(() => E(x, 19, 3.2, 1.6, (i, y) => y < 19 ? "#9a94bc" : "#514a74"));
    for (const s of [-1, 1]) {
      const X = x => s < 0 ? x : 23 - x;
      layer(() => {
        const p = [[10, 10], [6, 7 + dy * 0.5], [3, 4 + dy], [4, 9 + dy], [3, 11 + dy], [5, 12 + dy], [4, 15 + dy * 0.6], [7, 14], [10, 16]];
        P(p.map(q => [X(q[0]) + (s < 0 ? -0.2 : 0.2), q[1] + 0.2]), "#28449c");
        L(X(3), 6 + dy, X(5), 9 + dy * 0.6, "#ffd024");
        L(X(5), 9 + dy * 0.6, X(7), 9 + dy * 0.3, "#ffd024");
        L(X(7), 9 + dy * 0.3, X(9), 12, "#ffd024");
        L(X(4), 11 + dy, X(8), 13, "#2fc8c0");
      });
    }
    layer(() => {
      R(10, 17 + b, 4, 3, "#28449c");
      put(9, 19 + b, "#ffd024"); put(14, 19 + b, "#ffd024");
    });
    layer(() => {
      E(11.5, 13.5 + b, 2.6, 3.8, "#28449c");
      R(10, 12 + b, 4, 1, "#ffd024");
      R(10, 13 + b, 4, 1, "#d0342c");
      R(11, 14 + b, 2, 2, "#ffd024");
    });
    layer(() => {
      A(9, 4 + b, [
        "..yy..",
        "n.yy.n",
        "nnnnnn",
        "neKKen",
        "nnyynn",
        "..yy.."
      ], { y: "#ffd024", n: "#3a66c4", e: "#ffe878", K });
    });
    const k = f % 12;
    if (k < 6) {
      const X = x => (Math.floor(f / 12) % 2 === (k < 3 ? 1 : 0)) ? x : 23 - x;
      [[5, 14], [4, 15], [3, 16], [4, 16], [5, 16], [4, 17], [3, 18]].forEach(q => Y(X(q[0]), q[1], k % 3 ? "#ffe060" : "#fff6b0"));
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
return thunderbird_8bit;
},
function(){
const thai_dancer_8bit = (() => {
  // タイ古典舞踊家　12fps・48コマ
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
  function P(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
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
    const sw = Math.round(Math.sin(ph) * 0.8), w = Math.sin(ph * 2);
    const GOLD = "#f4b41e", HI = "#fff4ac", GRN = "#1f9a5c", SKIN = "#ffc690";
    layer(() => {
      P([[9, 15], [14.5, 15], [17.2, 19.2], [5.8, 19.2]], x => x === 11 || x === 12 ? GOLD : x < 11 ? "#2cbc72" : GRN);
      R(7, 19, 10, 1, GOLD);
      put(9, 20, SKIN); put(14, 20, SKIN);
    });
    layer(() => {
      R(9 + sw, 12, 6, 3, GRN);
      R(9 + sw, 12, 6, 1, GOLD);
      put(11 + sw, 13, GOLD); put(12 + sw, 14, GOLD);
      R(9, 15, 6, 1, GOLD);
    });
    for (const s of [-1, 1]) {
      const X = x => s < 0 ? x : 23 - x;
      const m = Math.round(w * s * 1.6);
      layer(() => {
        L(X(8) + sw, 13, X(5), 15 + Math.round(m / 2), SKIN);
        L(X(5), 15 + Math.round(m / 2), X(4), 12 + m, SKIN);
        put(X(5), 14 + Math.round(m / 2), GOLD);
        put(X(3), 11 + m, SKIN); put(X(3), 10 + m, SKIN); put(X(5), 11 + m, SKIN);
      });
    }
    layer(() => {
      A(9 + sw, 7, [
        "ssssss",
        "sKssKs",
        "psssSp",
        ".srrs."
      ], { s: SKIN, S: SKIN, K, p: "#ff8c78", r: "#c8283c" });
    });
    layer(() => {
      A(8 + sw, 2, [
        "...hy...",
        "...hy...",
        "..hyyo..",
        ".hgyrgo.",
        "hyyyyyyo"
      ], { h: HI, y: GOLD, o: "#c88610", g: "#2cae6a", r: "#d0342c" });
      put(8 + sw, 7, GOLD); put(15 + sw, 7, GOLD);
    });
    spark([11, 4, 19, 8][Math.floor(f / 12)] + (f < 12 ? sw : 0), [3, 18, 6, 19][Math.floor(f / 12)], [0, 0, 1, 1, 1, 0, -1, -1][f % 8], "#ffd954");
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
return thai_dancer_8bit;
},
function(){
const turban_jewel_8bit = (() => {
  // 宝石飾りのターバン　12fps・48コマ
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
    const sw = Math.sin(ph) * 1.4;
    const PUR = "#7a2cb4", HI = "#a860e0", LO = "#4c1478";
    layer(() => {
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, x = 12 + sw * u * u + u * u * 4, y = 11 - u * 8;
        const wd = i > 1 && i < 7 ? 2 : 1;
        R(Math.round(x) - wd, Math.round(y), wd, 1, i === 4 ? "#c8c8e8" : W);
        put(x, y, "#e0a020");
        if (i > 2 && i < 8) put(x + 1, y + 1, "#c8c8e8");
      }
    });
    layer(() => E(11.5, 14, 8.5, 5.8, (x, y) => {
      const s = (y + Math.floor((x < 12 ? 23 - x : x) / 2)) % 4;
      return s === 0 ? LO : s === 1 ? HI : PUR;
    }));
    layer(() => R(5, 18, 14, 2, (0, PUR)));
    for (let x = 5; x < 19; x += 3) put(x, 18, HI);
    layer(() => {
      E(11.5, 13, 3, 3.8, "#ffd24a");
      E(11.5, 13, 1.6, 2.6, "#d41838");
      put(11, 12, "#ff98a0");
    });
    put(5, 16, "#ffd24a"); put(18, 16, "#ffd24a");
    const sp = [[11, 11], [18, 15], [13, 14], [5, 15]][Math.floor(f / 12)];
    spark(sp[0], sp[1], [0, 1, 1, 2, 2, 1, 1, 0, -1, -1, -1, -1][f % 12], "#fff4ac");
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
return turban_jewel_8bit;
},
function(){
const volvox_8bit = (() => {
  // ボルボックス　12fps・48コマ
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
    const cy = 11.5 + Math.round(Math.sin(ph)), R0 = 8;
    E(11.5, cy, R0, R0, (x, y, nx, ny) => {
      if (nx * nx + ny * ny > 0.68) return nx + ny > 0.2 ? "#3c9c78" : "#7cd0a0";
      return nx + ny < -0.4 ? "#eefff0" : "#c8f2d6";
    });
    for (let i = 0; i < 22; i++) {
      const y = 1 - 2 * (i + 0.5) / 22, r = Math.sqrt(1 - y * y), a = i * 2.39996 + ph;
      if (Math.sin(a) * r > 0) put(11.5 + Math.cos(a) * r * 7, cy + y * 7, "#48bc50");
    }
    const kids = [[0, 4.2, -2], [2.2, 4.4, 1], [4.2, 4, 2.6], [1.2, 1, -3.6]].map(([a, r, y]) => [Math.cos(a + ph) * r, y, Math.sin(a + ph) * r]).sort((p, q) => p[2] - q[2]);
    for (const [x, y, z] of kids) {
      const X = Math.round(11 + x), Yy = Math.round(cy - 0.5 + y);
      layer(() => {
        if (z > -1) A(X - 1, Yy - 1, [".hg.", "hggd", "gggd", ".dd."], { h: "#98e870", g: "#28a040", d: "#106830" });
        else A(X, Yy, ["gg", "gd"], { g: "#28a040", d: "#106830" });
      });
    }
    Y(7, cy - 5, W); Y(8, cy - 6, W); Y(6, cy - 4, W);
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
return volvox_8bit;
},
function(){
const breath_trainer_8bit = (() => {
  // 呼吸訓練ボール器　12fps・48コマ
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
    const balls = [["#f04048", "#ff9c90", "#a81830"], ["#fcbc18", "#fff090", "#b87800"], ["#2cc064", "#98f0b0", "#108040"]];
    balls.forEach((c, i) => {
      const x = 3 + i * 5;
      R(x, 4, 4, 12, "#c8e8f8");
      R(x, 4, 1, 12, "#f0fcff");
      R(x + 3, 4, 1, 12, "#88b8dc");
      R(x, 3, 4, 1, "#8894b0");
      const u = (f - i * 6 + 36) % 48;
      const h = u < 12 ? Math.sin(u / 12 * Math.PI / 2) : u < 26 ? 1 : u < 38 ? 1 - Math.pow((u - 26) / 12, 2) : 0;
      const y = Math.round(12 - h * 7);
      A(x, y, [".hb.", "hbbd", "bbbd", ".dd."], { b: c[0], h: c[1], d: c[2] });
    });
    layer(() => {
      R(3, 16, 14, 5, "#eaf0fa");
      R(4, 18, 12, 1, "#2c70c8");
      R(3, 20, 14, 1, "#98a4c0");
    });
    const tube = "#2c80d8";
    L(17, 19, 19, 19, tube); L(19, 19, 20, 16, tube); L(20, 16, 19, 12, tube); L(19, 12, 19, 7, tube);
    for (let y = 8; y < 19; y += 3) put(y > 14 ? 20 : 19, y, "#183c80");
    layer(() => { R(18, 5, 2, 2, "#eaf0fa"); R(19, 4, 2, 1, "#48a0e8"); });
    if (f % 16 < 10) { Y(21 - (f % 16 > 4 ? 1 : 0), 2, "#48a0e8"); Y(18, 2, "#98dcff"); }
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
return breath_trainer_8bit;
},
function(){
const blowing_kiss_8bit = (() => {
  // 投げキッス　12fps・48コマ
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
    const m = f % 16, p = m < 8 ? Math.sin(m / 8 * Math.PI) : 0;
    const pal = { r: "#e01c48", h: "#ff5c7c", d: "#a80c38", k: "#4c0020", w: "#ffc8d0" };
    layer(() => {
      if (p > 0.5) A(4, 9, [
        "..hh..hh..",
        ".hrrhhrrh.",
        "hrrrrrrrrh",
        "rrrkkkkrrr",
        ".rrkkkkrr.",
        ".drwwrrrd.",
        "..drrrrd..",
        "...dddd..."
      ], pal);
      else A(3, 10, [
        "...hh..hh...",
        ".hrrrhhrrrh.",
        "hrrrrrrrrrrh",
        "kkkkkkkkkkkk",
        ".rwwrrrrrrd.",
        "..drrrrrrd..",
        "....dddd...."
      ], pal);
    });
    const t = Math.round(p);
    layer(() => {
      for (const d of [0, 1]) L(3 + d, 20, 7 + t + d, 17 - t, d ? "#f0a878" : "#ffcca0");
      R(7 + t, 16 - t, 2, 2, "#e8385c"); put(7 + t, 16 - t, "#ffc8d0");
    });
    layer(() => {
      for (const d of [0, 1]) L(9 + d, 20, 13 + t + d, 17 - t, d ? "#f0a878" : "#ffcca0");
      R(13 + t, 16 - t, 2, 2, "#e8385c"); put(13 + t, 16 - t, "#ffc8d0");
    });
    const pink = { h: "#ffb0c8", r: "#ff5c8c" };
    const up = Math.round(p * 1.4), bob = Math.round(Math.sin(ph * 3));
    A(17, 10 - up, ["h.r", "rrr", ".r."], pink);
    A(12 + bob, 3, [".h.r.", "hrrrr", ".rrr.", "..r.."], pink);
    const u = (f % 24) / 24;
    Y(19 + Math.round(Math.sin(u * 6)), 7 - u * 5, "#ff5c8c");
    if (p > 0.6) { spark(4, 6, 1, "#ff6c9c"); spark(20, 14, 1, "#ff6c9c"); }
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
return blowing_kiss_8bit;
},
function(){
const scratch_lottery_8bit = (() => {
  // スクラッチくじ　12fps・48コマ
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
    const prog = u < 28 ? u / 28 : u < 44 ? 1 : 0;
    R(4, 3, 15, 18, "#168a94");
    R(4, 20, 15, 1, "#0c5c68");
    R(5, 4, 13, 3, "#f04c78");
    for (let x = 6; x < 18; x += 3) put(x, 5, "#fff4ac");
    R(5, 8, 13, 11, "#fff0c4");
    A(7, 9, [
      "....y....",
      "...yyy...",
      "yyyyyyyyy",
      ".yyyyyyy.",
      "..yyyyy..",
      "..yyyyy..",
      ".yyy.yyy.",
      ".y.....y."
    ], { y: "#f4a81c" });
    const edge = 8 + prog * 13;
    for (let y = 8; y < 19; y++) for (let x = 5; x < 18; x++) {
      if (u < 44 && y < edge + ((x % 4) < 2 ? 0 : -2)) continue;
      put(x, y, (x + y) % 6 === 0 ? "#f0f4fc" : "#a8b0c4");
    }
    const cx = u < 28 ? 11 + Math.sin(u * 1.15) * 4 : 17;
    const cy = u < 28 ? Math.min(18, edge + 1) : u < 44 ? 18 : 18 - (u - 44) * 2.5;
    layer(() => {
      A(Math.round(cx) - 2, Math.round(cy) - 2, [
        ".hhy.",
        "hyooy",
        "hyoyy",
        "yyyyd",
        ".ydd."
      ], { h: "#fff4ac", y: "#ffd24a", o: "#c88610", d: "#c88610" });
    });
    if (u < 28) for (let i = 0; i < 3; i++) Y(7 + i * 4 + (f % 2), Math.min(19, edge + 2 + (f + i) % 3), "#6c7488");
    if (prog === 1) {
      const cols = ["#ff4468", "#ffd954", "#48a0e8", "#2cc064", "#c470f0"];
      const k = u - 28;
      for (let i = 0; i < 9; i++) {
        const x = [2, 21, 3, 20, 7, 15, 2, 21, 11][i], y = 2 + (i * 5 + k) % 16;
        Y(x, y, cols[i % 5]);
      }
      spark(k % 8 < 4 ? 7 : 16, k % 8 < 4 ? 9 : 14, 1, "#ffd954");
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
return scratch_lottery_8bit;
},
function(){
const vacuum_sealer_8bit = (() => {
  // 真空パック機　12fps・48コマ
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
  function P(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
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
    const u = (f + 30) % 48;
    const v = u < 6 ? 0 : u < 26 ? (u - 6) / 20 : u < 42 ? 1 : 1 - (u - 42) / 6;
    const in1 = v > 0.5 ? 1 : 0;
    const jit = u >= 6 && u < 26 ? f % 2 : 0;
    layer(() => {
      P([[4.8, 9], [18.2, 9], [18.2 - in1, 14], [19 - in1 - jit, 20.2], [4 + in1 + jit, 20.2], [4.8 + in1, 14]], (x) => x < 7 ? "#f0fcff" : x > 16 ? "#88b8d8" : "#c4e4f4");
    });
    A(6 + in1, 12, [
      ".ggg.",
      "gGgGg",
      "ggggg",
      ".glg.",
      "..l.."
    ], { g: "#28983c", G: "#70d058", l: "#a0d860" });
    A(11, 11, [
      "g.g",
      ".g.",
      "ooo",
      "oho",
      ".o.",
      ".o.",
      ".o."
    ], { g: "#28983c", o: "#f07810", h: "#ffc058" });
    for (const y of [11, 16]) A(14 - in1, y, [".g.", "rhr", "rrr", ".r."].slice(0, 4), { g: "#28983c", r: "#e03040", h: "#ffb0a8" });
    if (in1) { L(6, 10, 7, 11, W); L(17, 10, 16, 11, W); L(7, 19, 8, 18, W); put(13, 19, W); }
    layer(() => {
      R(3, 3, 18, 6, "#eaf0fa");
      R(3, 7, 18, 1, "#8894b0");
      R(3, 8, 18, 1, "#c8d2e4");
      R(5, 4, 8, 2, "#384058");
    });
    for (let i = 0; i < 4; i++) put(5 + i * 2, 5, i / 4 < v ? "#58f088" : "#58627c");
    const on = u >= 6 && u < 42 && (u >= 26 || f % 6 < 3);
    R(15, 4, 2, 2, on ? "#ff2c3c" : "#8c2434");
    if (on) put(15, 4, "#ffd0c4");
    R(18, 4, 2, 2, "#2c80d8");
    if (jit) Y(9 + (f % 6), 1, "#48a0e8");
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
return vacuum_sealer_8bit;
},
function(){
const office_chair_8bit = (() => {
  // キャスター付き事務椅子　12fps・48コマ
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
    const a = ph + 0.45, lift = Math.round(Math.sin(ph));
    const c = Math.cos(a), s = Math.sin(a);
    const feet = [];
    for (let i = 0; i < 5; i++) {
      const t = a + i * Math.PI * 2 / 5;
      feet.push([11.5 + Math.sin(t) * 6.5, 18 + Math.cos(t) * 1.4]);
    }
    feet.sort((p, q) => p[1] - q[1]);
    for (const [x, y] of feet) {
      L(11.5, 17, x, y, "#949cb0");
      R(Math.round(x - 0.5), Math.round(y) + 1, 2, 1, "#484e60");
    }
    R(11, 13 + lift, 2, 5 - lift, "#6c7488");
    const back = () => layer(() => {
      const hw = Math.round(3 + Math.abs(c) * 2), x = Math.round(12 + s * 3), y = 3 + lift;
      R(x - 1, y + 7, 2, 4, "#484e60");
      R(x - hw, y, hw * 2, 8, "#2c3040");
      for (let j = 1; j < 7; j++) for (let i = -hw + 1; i < hw - 1; i++) if ((i + j + 20) % 2) put(x + i, y + j, "#6c7488");
    });
    const arm = side => {
      const t = a + side * Math.PI / 2;
      const x = Math.round(11.5 + Math.sin(t) * 7), z = Math.round(Math.cos(t));
      layer(() => {
        L(x, 11 + lift + z, x, 13 + lift + z, "#949cb0");
        R(x - 1, 10 + lift + z, 3, 1, "#384058");
      });
    };
    const arms = [-1, 1].sort((p, q) => Math.cos(a + p * Math.PI / 2) - Math.cos(a + q * Math.PI / 2));
    if (c > -0.2) back();
    arm(arms[0]);
    layer(() => {
      R(6, 12 + lift, 12, 1, "#c0c8d8");
      R(5, 13 + lift, 14, 1, "#949cb0");
      R(6, 14 + lift, 12, 1, "#484e60");
    });
    arm(arms[1]);
    if (c <= -0.2) back();
    if (f % 12 < 6) { Y(3, 8, "#48a0e8"); Y(3, 9, "#98dcff"); Y(20, 7, "#48a0e8"); Y(20, 8, "#98dcff"); }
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
return office_chair_8bit;
}
]);
