window.pixelBatch("4711-8bit",[
function(){
const turkish_coffee_8bit = (() => {
  // トルココーヒー　12fps・48コマ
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
    const bob = Math.round(Math.sin(ph) * 0.6);
    layer(() => { R(3, 19, 13, 1, "#eaf0fa"); R(5, 20, 9, 1, "#2c70c8"); });
    layer(() => { A(13, 15, ["ww.", "..w", ".ww"], { w: "#c8d2e4" }); });
    layer(() => {
      R(4, 14, 10, 4, "#eaf0fa");
      R(5, 18, 8, 1, "#c8d2e4");
      for (let x = 4; x < 14; x++) { put(x, 15, "#ffd954"); put(x, 16, x % 3 === 0 ? "#d0342c" : "#2c70c8"); }
    });
    layer(() => {
      R(4, 13, 10, 1, "#eaf0fa");
      R(5, 13, 8, 1, "#c4884c");
      put(5 + Math.floor(f / 4) % 8, 13, "#fff0d0");
      put(5 + Math.floor(f / 4 + 4) % 8, 13, "#8c4c20");
    });
    for (let y = 9 + bob; y < 13; y++) {
      const x = y < 10 + bob ? 11 : y < 11 ? 10 : 9;
      put(x, y, (y - Math.floor(f / 2) + 48) % 3 === 0 ? "#bc783c" : "#6c3014");
    }
    layer(() => {
      A(10, 3 + bob, [
        "..hh.......",
        "hhddh......",
        ".oddooh....",
        ".oooooo....",
        "..hooooo...",
        "...hoooo...",
        ".....oo...."
      ], { h: "#ffb070", d: "#5c1c0c", o: "#c85c2c" });
    });
    layer(() => { L(17, 6 + bob, 20, 4 + bob, "#e08848"); put(20, 4 + bob, "#ffd954"); });
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 4 + i * 2 + Math.round(Math.sin(u * 9 + i)), y = 11 - u * 7;
      Y(x, y, "#98a4c0"); if (u < 0.7) Y(x, y - 1, "#c8d2e4");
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
return turkish_coffee_8bit;
},
function(){
const monkey_bars_8bit = (() => {
  // 雲梯　12fps・48コマ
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
    const n = 4, act = Math.floor(f / 48 * n);
    layer(() => { R(3, 19, 18, 1, "#ecc884"); R(3, 20, 18, 1, "#c89c60"); });
    for (const x of [5, 17]) R(x, 5, 2, 13, "#a81830");
    R(5, 4, 14, 2, "#c01c38");
    for (let i = 0; i < n; i++) {
      const x = 6 + i * 3, lit = i === act;
      L(x + 2, 6, x, 10, lit ? "#ffffff" : "#ffd024");
      L(x + 3, 6, x + 1, 10, lit ? "#fff0a0" : "#c89008");
    }
    layer(() => { R(3, 11, 18, 1, "#ff7c70"); R(3, 12, 18, 1, "#e0343c"); });
    for (const x of [3, 19]) layer(() => {
      R(x, 11, 2, 9, "#e0343c");
      R(x, 11, 1, 9, "#ff7c70");
      R(x, 9, 2, 2, "#ffd024");
    });
    for (let y = 14; y < 19; y += 2) R(5, y, 2, 1, "#ffd024");
    R(7, 13, 1, 6, "#e0343c");
    for (let k = 0; k < 3; k++) {
      const i = act - k;
      if (i < 0) continue;
      const x = 7 + i * 3, c = ["#1c5cc0", "#48a0e8", "#98dcff"][k];
      Y(x, 14, c); Y(x + 1, 14, c); Y(x, 15, c); Y(x + 1, 15, c); Y(x - 1, 15, c);
    }
    spark(8 + act * 3, 3, f % 6 < 3 ? 1 : 0, "#ffd954");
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
return monkey_bars_8bit;
},
function(){
const medal_rosette_8bit = (() => {
  // 勲章のロゼット　12fps・48コマ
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
    const sw = Math.round(Math.sin(ph));
    for (const s of [-1, 1]) {
      const X = x => s < 0 ? x : 23 - x;
      layer(() => {
        P([[10, 12], [6, 12], [3 + sw * s * -1, 21], [5.5 - sw * s, 18.8], [8.5 - sw * s, 20.8]].map(q => [X(q[0]) + 0.1 * s * -1, q[1]]), s < 0 ? "#e0343c" : "#2c64d0");
        L(X(7), 14, X(5) + sw, 18, "#f4f0e8");
      });
    }
    layer(() => E(11.5, 9.5, 7.6, 7.6, (x, y) => {
      const u = Math.floor((Math.atan2(y - 9.5, x - 11.5) + Math.PI) / (Math.PI / 8) + 0.5);
      return u % 2 ? "#e0343c" : "#a81830";
    }));
    layer(() => E(11.5, 9.5, 5.8, 5.8, (x, y) => {
      const u = Math.floor((Math.atan2(y - 9.5, x - 11.5) + Math.PI) / (Math.PI / 6));
      return u % 2 ? "#3c78e0" : "#1c449c";
    }));
    layer(() => E(11.5, 9.5, 4.2, 4.2, "#ffd24a"));
    const turn = Math.floor(f / 6) % 2;
    A(9, 7, turn ? [
      "..y...",
      "..yy..",
      "yyyyyy",
      ".yyyy.",
      ".yyyy.",
      ".y..y."
    ] : [
      "...y..",
      "..yy..",
      "yyyyyy",
      ".yyyy.",
      "..yyyy",
      ".yy..."
    ], { y: "#b86808" });
    put(11, 9, "#fff4ac");
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      if ((i + Math.floor(f / 6)) % 2) continue;
      Y(11.5 + Math.cos(a) * 9.2, 9.5 + Math.sin(a) * 8.4, "#ffc020");
    }
    const sp = [[9, 6], [16, 12], [15, 5], [7, 13]][Math.floor(f / 12)];
    spark(sp[0], sp[1], [0, 0, 1, 1, 1, 1, 0, 0, -1, -1, -1, -1][f % 12], "#fff4ac");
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
return medal_rosette_8bit;
},
function(){
const baren_print_8bit = (() => {
  // 版画のばれんと版木　12fps・48コマ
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
    const u = (f + 36) % 48;
    const open = u < 24 ? 0 : u < 32 ? (u - 24) / 8 : u < 42 ? 1 : 1 - (u - 42) / 6;
    R(3, 9, 18, 12, "#8c4a1c");
    R(3, 20, 18, 1, "#5c2c10");
    R(5, 11, 14, 8, "#d4944c");
    for (const [x, y] of [[7, 13], [8, 12], [9, 13], [10, 14], [13, 16], [14, 15], [15, 16], [16, 17], [6, 16], [11, 17], [16, 12], [15, 12]]) put(x, y, "#5c2c10");
    const top = Math.round(11 - open * 8);
    layer(() => {
      R(5, top, 14, 9, "#fff6dc");
      if (open > 0.15) A(6, top + 1, [
        "........rr..",
        "....w...rr..",
        "...www......",
        "..bbwbb.....",
        ".bbbbbbb....",
        "bbbbbbbbbb..",
        "cccccccccccc"
      ], { r: "#e0343c", w: "#c8e4ff", b: "#2858a8", c: "#48a0e8" });
      else if (u > 8) for (let x = 7; x < 16; x += 2) put(x, top + 3 + (x % 4 === 1 ? 1 : 3), "#e4d4ac");
    });
    const a = ph * 4, rest = open > 0;
    const bx = rest ? 17 : Math.round(11.5 + Math.cos(a) * 4);
    const by = rest ? 17 : Math.round(14 + Math.sin(a) * 2);
    layer(() => A(bx - 3, by - 2, [
      "..hhh..",
      ".hyyyy.",
      "ddddddd",
      "yyoyoyy",
      ".ooooo."
    ], { h: "#f4e488", y: "#c8a838", o: "#8c7018", d: "#6c5010" }));
    if (!rest) for (let i = 2; i < 5; i++) Y(11.5 + Math.cos(a - i * 0.3) * 6, 14 + Math.sin(a - i * 0.3) * 4, "#e8c850");
    if (open > 0.9) spark(20, 3, f % 4 < 2 ? 0 : 1, "#ffd954");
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
return baren_print_8bit;
},
function(){
const dragon_treasure_lair_8bit = (() => {
  // 竜の財宝の間　12fps・48コマ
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
    R(3, 3, 18, 18, "#2c2044");
    for (let y = 3; y < 21; y++) for (let x = 3; x < 21; x++) {
      const n = (Math.floor(x / 3 + y / 5) * 5 + Math.floor(y / 3) * 3) % 4;
      if (n === 0) put(x, y, "#3c2c58");
      else if (n === 1) put(x, y, "#1c1430");
    }
    for (const [x, h] of [[3, 4], [4, 2], [8, 2], [17, 2], [19, 4], [20, 3]]) R(x, 3, 1, h, "#584478");
    const br = Math.round(Math.sin(ph) * 0.6);
    const k = (f + 30) % 48;
    const open = k >= 17 && k < 43;
    layer(() => {
      A(6, 4 + br, [
        "h..........h",
        "hh........hh",
        ".hh.rrrr.hh.",
        "..hrrrrrrh..",
        "..rrrrrrrr..",
        ".rddrrrrddr.",
        ".rrrrrrrrrr.",
        "..rrrrrrrr..",
        "..rkrrrrkr..",
        "..drrrrrrd.."
      ], { h: "#e8d4a8", r: "#c0302c", d: "#701018", k: "#1c040c" });
      R(8, 10 + br, 2, 1, "#380818");
      if (open) { R(14, 10 + br, 2, 1, "#ffd020"); put(15, 10 + br, "#1c040c"); }
      else R(14, 10 + br, 2, 1, "#380818");
    });
    if (f % 16 < 8) { const r = (f % 8) / 3; Y(8 - r, 11 - r, "#9a94bc"); Y(15 + r, 11 - r, "#9a94bc"); }
    A(3, 13, [
      "..............hh..",
      "..hh.........hyyh.",
      ".hyyo.......yyyyyo",
      "yyyyyoh.hh.hyoyyyy",
      "yoyyyyyhyyhyyyyoyy",
      "yyyoyyyyoyyyoyyyyy",
      "oyyyyoyyyyoyyyyoyo",
      "ooyoooooyooooyoooo"
    ], { h: "#fff4ac", y: "#f4b41e", o: "#b87410" });
    for (const [x, y, c, h] of [[5, 17, "#e01c3c", "#ff8c9c"], [17, 18, "#2c68e0", "#90c0ff"], [10, 19, "#168654", "#70e8a0"], [18, 15, "#9c34cc", "#e090ff"]]) {
      put(x, y, c); put(x + 1, y, c); put(x, y + 1, c); put(x, y, h);
    }
    [[6, 14], [18, 14], [12, 17], [8, 18], [15, 19]].forEach((p, i) => {
      const t = (f + i * 7) % 16;
      if (t < 6) spark(p[0], p[1], [0, 0, 1, 1, 0, 0][t], "#fff4ac");
    });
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
return dragon_treasure_lair_8bit;
},
function(){
const molkky_pins_8bit = (() => {
  // モルック　12fps・48コマ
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
    const u = (f + 6) % 48;
    const fall = u < 14 ? 0 : u < 24 ? Math.pow((u - 14) / 10, 1.6) : u < 36 ? 1 : u < 46 ? 1 - (u - 36) / 10 : 0;
    layer(() => E(12, 19, 8.8, 2, (x, y) => y < 19 ? "#7cc048" : "#48902c"));
    const pin = (x, y, h, c, a) => layer(() => {
      const dx = Math.sin(a), dy = -Math.cos(a);
      const q = [[x - 1.2 * Math.cos(a), y - 1.2 * Math.sin(a)], [x + dx * (h + 1) - 1.2 * Math.cos(a), y + dy * (h + 1) - 1.2 * Math.sin(a)], [x + dx * (h - 1) + 1.4 * Math.cos(a), y + dy * (h - 1) + 1.4 * Math.sin(a)], [x + 1.4 * Math.cos(a), y + 1.4 * Math.sin(a)]];
      P(q, (px, py) => {
        const along = (px - x) * dx + (py - y) * dy, side = (px - x) * Math.cos(a) + (py - y) * Math.sin(a);
        if (along > h - 1.2) return "#fce4b8";
        if (along > h - 3.4 && along < h - 2) return c;
        return side > 0.4 ? "#c89050" : "#f4cc88";
      });
    });
    pin(9, 15, 8, "#2c70c8", -fall * 0.6);
    pin(15, 15, 8, "#168654", fall * 0.8);
    pin(7, 19, 7, "#e0343c", -fall * 0.3);
    pin(12, 19, 7, "#8c2cc0", fall * 0.35);
    pin(17, 19, 6, "#f4a41e", fall * 0.95);
    let x, y, a;
    if (u < 14) { const t = u / 14; x = 5 + t; y = 5 + t * 5; a = t * 5; }
    else if (u < 36) { const t = Math.min(1, (u - 14) / 10); x = 6 - t; y = 10 + t * 8 - Math.sin(t * Math.PI) * 3; a = 5 - t * 4.9; }
    else { const t = (u - 36) / 12; x = 5; y = 18 - t * 13; a = 0.1 - t * 0.1; }
    layer(() => {
      const dx = Math.cos(a) * 2.2, dy = Math.sin(a) * 2.2;
      L(x - dx, y - dy, x + dx, y + dy, "#e0a860");
      L(x - dx, y - dy + 1, x + dx, y + dy + 1, "#a86c30");
      put(x - dx, y - dy, "#fce4b8");
    });
    if (u > 2 && u < 13) { Y(x - 2, y - 3, "#8894b0"); Y(x - 3, y - 2, "#8894b0"); }
    if (u >= 14 && u < 20) {
      spark(19, 7, u < 17 ? 1 : 0, "#f4a41e");
      spark(4, 9, u < 17 ? 0 : 1, "#f4a41e");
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
return molkky_pins_8bit;
},
function(){
const flame_jet_floor_8bit = (() => {
  // 火柱の噴き出し床　12fps・48コマ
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
    P([[4.8, 14], [18.2, 14], [20.2, 19], [2.8, 19]], "#4c445c");
    R(3, 19, 18, 2, "#2c2838");
    R(3, 19, 18, 1, "#6c6480");
    for (const x of [6, 12, 17]) put(x, 20, "#100c14");
    [5, 11.5, 18].forEach((x, i) => {
      const u = (f - i * 16 + 60) % 48;
      const k = u < 6 ? u / 6 : u < 22 ? 1 : u < 30 ? 1 - (u - 22) / 8 : 0;
      E(x, 16.5, 2.6, 1.5, k > 0 ? "#f07010" : "#100c14");
      if (k <= 0 && u < 40) { put(x - 0.5, 16.5, "#8c1c04"); put(x + 0.5, 16.5, "#8c1c04"); }
      if (k > 0) layer(() => {
        const h = Math.round(k * 12) + (f % 4 < 2 ? 0 : 1);
        for (let j = 0; j <= h; j++) {
          const t = j / (h + 1);
          const hw = (1 - t) * 2.2 + 0.4;
          const c = x + Math.round(Math.sin(j * 0.9 - f * 1.4) * t * 1.2);
          for (let px = Math.ceil(c - hw); px <= Math.floor(c + hw); px++) {
            const core = Math.abs(px - c) < hw - 1.2;
            put(px, 16 - j, core && t < 0.45 ? "#fff0a0" : core || t < 0.25 ? "#ffbc24" : t > 0.7 ? "#e83808" : "#ff7c0c");
          }
        }
      });
      if (k > 0.5) Y(x + Math.round(Math.sin(f + i)), 14 - ((f * 2 + i * 5) % 12), "#ffbc24");
      if (u >= 26 && u < 44) {
        const t = (u - 26) / 18;
        for (let j = 0; j < 2; j++) Y(x + Math.round(Math.sin(t * 7 + j * 2)) + j, 13 - t * 9 - j * 2, j ? "#8a8098" : "#625870");
      }
    });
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
return flame_jet_floor_8bit;
},
function(){
const musical_saw_8bit = (() => {
  // ミュージックソー　12fps・48コマ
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
    const bend = Math.cos(ph) * 1.1 + 1.1, vib = Math.sin(f * Math.PI / 1.5) * 0.4;
    for (let y = 3; y <= 17; y++) {
      const t = (17 - y) / 14;
      const m = 11 + Math.sin(t * Math.PI * 2) * bend + vib * Math.sin(t * Math.PI);
      const w = Math.round(4 + (1 - t) * 3);
      const x0 = Math.round(m - w / 2);
      for (let i = 0; i < w; i++) put(x0 + i, y, i === 0 ? "#f4f8ff" : i === 1 ? "#d8e0ec" : i === w - 1 ? "#6c7c98" : "#a8b8d0");
      if (y % 2) put(x0 + w, y, "#8494b0");
    }
    layer(() => {
      P([[6.8, 17], [16.2, 17], [18, 19], [16, 21], [10, 21], [5.8, 19]], "#b45c20");
      R(7, 17, 10, 1, "#e08838");
      R(11, 19, 4, 1, "#2c1004");
      put(8, 18, "#ffd954"); put(15, 18, "#ffd954");
    });
    const bx = Math.round(Math.sin(ph * 2) * 1.4);
    L(5 + bx, 14, 19 + bx, 11, "#fff0c8");
    L(5 + bx, 13, 9 + bx, 11, "#ac541c"); L(9 + bx, 11, 15 + bx, 10, "#ac541c"); L(15 + bx, 10, 19 + bx, 10, "#ac541c");
    R(4 + bx, 13, 2, 2, "#384058");
    for (const s of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const r = ((f + i * 24) % 48) / 48;
        const x = 11.5 + s * (5.5 + r * 3);
        const c = r < 0.5 ? "#2c70c8" : "#48a0e8";
        for (let k = 0; k < 5; k++) Y(x + ((k + Math.floor(f / 3)) % 2) * s, 2 + k + i, c);
      }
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
return musical_saw_8bit;
},
function(){
const windup_submarine_8bit = (() => {
  // ぜんまい潜水艦　12fps・48コマ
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
    const b = Math.round(Math.sin(ph));
    const YEL = "#ffc81c", HI = "#ffe878", LO = "#c88610";
    const blade = Math.abs(Math.cos(f * Math.PI / 6));
    const h = Math.round(1 + blade * 2);
    layer(() => {
      R(19, 14 + b - h, 2, h * 2 + 1, "#e03848");
      put(19, 14 + b - h, "#ff8c80");
      R(17, 14 + b, 3, 1, "#a8b8d0");
    });
    const kw = Math.abs(Math.cos(ph * 3));
    const hw = Math.round(1 + kw * 2);
    layer(() => {
      R(13, 7 + b, 2, 3, "#a8b8d0");
      R(14 - hw, 4 + b, hw * 2, 3, "#c0cce0");
      if (hw > 1) { put(14 - hw + 1, 5 + b, "#485468"); put(14 + hw - 2, 5 + b, "#485468"); }
    });
    layer(() => {
      R(7, 6 + b, 1, 4, "#a8b8d0");
      R(5, 6 + b, 2, 1, "#a8b8d0");
      put(5, 6 + b, "#48a0e8");
    });
    layer(() => { R(6, 9 + b, 6, 3, YEL); R(5, 8 + b, 8, 1, "#e03848"); });
    layer(() => E(10.5, 14.5 + b, 8, 4.8, (x, y, nx, ny) => y > 16 + b ? (ny > 0.75 ? "#8c1428" : "#e03848") : y === 16 + b ? "#fff6a8" : ny < -0.5 ? HI : nx > 0.6 ? LO : YEL));
    layer(() => {
      A(4, 11 + b, [".sss.", "shbbs", "sbbds", "sbdds", ".sss."], { s: "#c0cce0", h: "#e0fcff", b: "#38a8e4", d: "#1c60a8" });
    });
    layer(() => A(12, 12 + b, [".s.", "sbs", ".s."], { s: "#c0cce0", b: "#38a8e4" }));
    for (let i = 0; i < 3; i++) {
      const u = ((f * 2 + i * 16) % 48) / 48;
      Y(20 + (i % 2), 10 + b - u * 8, "#38a8e4");
      if (i === 0) Y(21, 9 + b - u * 8, "#98dcff");
    }
    for (let x = 3; x < 21; x++) if ((x + Math.floor(f / 4)) % 6 < 3) Y(x, 21, "#38a8e4");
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
return windup_submarine_8bit;
},
function(){
const racing_wheel_controller_8bit = (() => {
  // ハンドル型コントローラー　12fps・48コマ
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
    const a = Math.sin(ph) * 0.95;
    for (let i = 0; i < 3; i++) {
      const press = Math.sin(ph * 2 + i * 2) > 0.6 ? 1 : 0;
      R(5 + i * 4, 20 + press, 2, 2 - press, "#c0c8d8");
    }
    layer(() => {
      P([[6, 15], [14.5, 15], [17, 18], [4, 18]], "#6c7488");
      R(3, 17, 15, 3, "#484e60");
      R(3, 17, 15, 1, "#949cb0");
    });
    const gx = 19 + Math.round(Math.sin(ph * 2));
    layer(() => R(17, 17, 4, 3, "#484e60"));
    layer(() => { L(19, 17, gx, 13, "#c0c8d8"); R(gx - 1, 11, 3, 2, "#e0343c"); put(gx - 1, 11, "#ffb0a8"); });
    const cx = 10.5, cy = 10;
    layer(() => E(cx, cy, 7.8, 7.8, (x, y, nx, ny) => nx * nx + ny * ny < 0.5 ? "" : nx + ny < -0.5 ? "#a8a0c0" : "#645c7c"));
    for (const d of [-0.18, 0, 0.18]) {
      const t = a - Math.PI / 2 + d;
      put(cx + Math.cos(t) * 7, cy + Math.sin(t) * 7, "#ff3c48");
      put(cx + Math.cos(t) * 6, cy + Math.sin(t) * 6, "#ff3c48");
    }
    for (const t of [a, a + Math.PI, a + Math.PI / 2]) {
      L(cx, cy, cx + Math.cos(t) * 5.4, cy + Math.sin(t) * 5.4, "#c0c8d8");
    }
    layer(() => { R(9, 8, 4, 4, "#383244"); R(10, 9, 2, 2, "#e83c44"); });
    const k = Math.floor(f / 4) % 4;
    const lamps = ["#2cf064", "#ffe058", "#ff8c1c", "#ff2c3c"];
    for (let i = 0; i < 4; i++) put(6 + i * 2, 18, i <= k ? lamps[i] : "#14101c");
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
return racing_wheel_controller_8bit;
}
]);
