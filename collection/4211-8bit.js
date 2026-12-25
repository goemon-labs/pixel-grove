window.pixelBatch("4211-8bit",[
function(){
const nightjar_bird_8bit = (() => {
  // ヨタカ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#33241f", b: "#6a4e3a", c: "#a5876a", d: "#d8bc94", e: "#f2e4c4", t: "#5c3a22", T: "#ab7a46", G: "#4e8a32", y: "#ffb21e", m: "#8a2038", M: "#ff7a8a", p: "#d99a7a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    line(3, 20, 20, 17, "T"); line(3, 21, 20, 18, "t");
    
    put(3, 18, "G"); put(4, 18, "G");
    const br = Math.round(Math.sin(ph * 2) * 0.6 + 0.4);
    const speck = (x, y, base) => {
      const v = (x * 5 + y * 11 + (x >> 1) * 3) % 13;
      return v === 0 ? "a" : v === 4 ? "e" : v === 8 ? "b" : base;
    };
    part(() => poly([[2.5, 18.5], [6, 12], [10, 16], [4, 19.5]], "b"));
    line(3, 17, 7, 14, "d");
    part(() => ell(9, 14 - br / 2, 6.4, 4 + br / 2, (x, y) => speck(x, y, y < 13 ? "c" : "b")));
    line(5, 15, 10, 12, "a"); line(7, 16, 13, 13, "d");
    part(() => ell(14, 10, 5.4, 4.6, (x, y) => y < 8 ? speck(x, y, "c") : "d"));
    map(["a..", "ca.", "ccc"], 9, 4);
    put(9, 18, "p"); put(10, 18, "p"); put(13, 17, "p");
    const open = Math.max(0, Math.min(1, (f - 6) / 3, (42 - f) / 3));
    const m = Math.max(0, Math.min(1, (f - 16) / 5, (36 - f) / 5));
    // 目
    if (open < 0.3) {
      map(["a...a", ".aaa.", ".eee."], 12, 8);
    } else if (open < 0.8) {
      map([".aaa.", "ayaya", ".aaa."], 12, 8);
    } else {
      map([".aaa.", "ayWya", "ayKya", ".aaa."], 12, 7);
    }
    // 大きな口
    const up = Math.round(m * 2), dn = Math.round(m * 3);
    if (m > 0.2) {
      part(() => {
        poly([[14.5, 12], [20.6, 11 - up], [20.6, 13 + dn]], "m");
        line(17, 12, 20, 12, "M"); line(18, 13, 19, 13, "M");
        line(15, 11, 20, 10 - up, "c");
        line(15, 13, 20, 13 + dn, "d");
      });
    } else {
      line(16, 12, 20, 12, "a");
      line(17, 11, 19, 11, "c");
      line(17, 13, 19, 13, "d");
    }
    put(20, 11 - up, "a");
    line(18, 9, 20, 7, "a");
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return nightjar_bird_8bit;
},
function(){
const serval_cat_8bit = (() => {
  // サーバル　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8a4c14", b: "#e6a438", c: "#f9c65a", s: "#3a2016", w: "#fff3da", p: "#f09a92", n: "#d85a6a", E: "#c8e040" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    // 尾（先がぴくり）
    const tw = f < 32 ? Math.max(0, Math.sin(ph * 3)) : 0;
    const tx = 19 + Math.round(tw), ty = 13 - Math.round(tw * 2);
    part(() => {
      line(14, 20, 18, 20, "b"); line(15, 19, 18, 19, "c");
      line(18, 19, 19, 17, "b"); line(19, 19, 19, 18, "b");
      line(19, 17, tx, ty, "b");
      put(19, 19, "s"); put(19, 16, "s");
      put(tx, ty, "s"); put(tx, ty - 1, "s");
    });
    // 胴と脚
    part(() => map([
      "...cccccc...",
      "..bcwwwwcb..",
      ".bbcwwwwcbb.",
      ".bscbwwbcsb.",
      ".bbcb..bcbb.",
      ".sbcb..bcbs.",
      ".bbcb..bcbb.",
      ".wwww..wwww."
    ], 5, 13));
    // 耳
    const rot = Math.round(Math.max(-1, Math.min(1, Math.sin(ph) * 1.8)));
    const ear = (x, lean, mirror) => {
      const rows = ["ss...", "scs..", "cpcc.", "cppc.", "cppcc", "ccpcc"];
      rows.forEach((r, j) => map([mirror ? [...r].reverse().join("") : r], x + (j < 3 ? lean : 0), 2 + j));
    };
    part(() => ear(4, 0, false));
    part(() => ear(13, rot, true));
    part(() => map([
      "...ccccccc...",
      ".bccsccscccb.",
      "bcccsccsccccb",
      "ccEsccccsEccc",
      "bcEsccccsEccb",
      "bsccwwnwwccsb",
      ".bwwwwswwwwb.",
      "...wwswsww..."
    ], 4, 7));
    if (f > 44) {
      for (const x of [6, 12]) { put(x, 10, "c"); put(x + 1, 10, "c"); put(x, 11, "s"); put(x + 1, 11, "s"); }
    }
    put(3, 12, "W"); put(17, 12, "W");
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return serval_cat_8bit;
},
function(){
const fossa_animal_8bit = (() => {
  // フォッサ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#5a2414", b: "#86391c", c: "#ab5222", d: "#d87a38", e: "#f6c896", p: "#f2a48a", t: "#5c3a22", T: "#ab7a46", G: "#4e8a32", y: "#ffc22e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    line(2, 19, 20, 19, "T"); line(2, 20, 20, 20, "t");
    
    put(20, 18, "G"); put(20, 19, "G");
    const bob = Math.round(Math.sin(ph * 4) * 0.6);
    const sway = Math.sin(ph * 2);
    // 長い尾
    part(() => {
      const x1 = 5 + Math.round(sway), y1 = 3 - Math.round(sway * 0.6);
      line(6, 12 + bob, 3, 10, "c"); line(6, 13 + bob, 3, 11, "b");
      line(3, 10, 3 + Math.round(sway * 0.5), 7, "c"); line(3, 11, 4 + Math.round(sway * 0.5), 7, "d");
      line(3 + Math.round(sway * 0.5), 7, x1, y1, "c"); line(4 + Math.round(sway * 0.5), 7, x1 + 1, y1, "d");
    });
    const leg = (x, off, col) => {
      const s = Math.round(Math.sin(ph * 4 + off)), lift = Math.cos(ph * 4 + off) > 0.5 ? 1 : 0;
      part(() => {
        line(x, 14, x + s, 18 - lift, col); line(x + 1, 14, x + s + 1, 18 - lift, col);
        put(x + s + 2, 18 - lift, col);
      });
    };
    leg(8, Math.PI, "a");
    leg(15, 0, "a");
    part(() => {
      ell(10.5, 12.5 + bob, 5.6, 2.9, (x, y, nx, ny) => ny < -0.3 ? "d" : ny > 0.45 ? "d" : "c");
      line(13, 11 + bob, 16, 9 + bob, "c"); line(14, 12 + bob, 16, 11 + bob, "c");
    });
    line(8, 14 + bob, 13, 14 + bob, "d");
    leg(6, 0, "b");
    leg(13, Math.PI, "c");
    part(() => map([
      ".cc...cc.",
      ".cpc.cpc.",
      ".dddccc..",
      "ddcccccc.",
      "dccyKccc.",
      "ccccccceK",
      ".cccceeee",
      "..ccceee."
    ], 12, 4 + bob));
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return fossa_animal_8bit;
},
function(){
const emperor_tamarin_8bit = (() => {
  // コウテイタマリン　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#34323e", b: "#6c6a7c", c: "#9a98ac", d: "#c4c2d2", f: "#584450", w: "#ffffff", v: "#cfd4ea", r: "#983416", o: "#d8621f", O: "#ffa152", t: "#5c3a22", T: "#ab7a46", G: "#4e8a32", p: "#d8a0a0", e: "#4a2410" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    line(3, 19, 18, 18, "T"); line(3, 20, 18, 19, "t");
    put(3, 17, "G"); put(4, 17, "G");
    const sw = Math.sin(ph);
    const tilt = Math.max(-1, Math.min(1, sw * 1.7));
    const s = Math.round(sw);
    part(() => map([".bbbbbbb.", "bbbcccbbb", "bbbcccbbb", "bbbcccbbb", "bbbbcbbbb", ".aa...aa."], 7, 13));
    // 長い赤茶の尾
    part(() => {
      line(15, 17, 18, 16, "o"); line(18, 16, 19, 18, "o"); line(18, 15, 20, 17, "O");
      line(20, 17, 19 + s, 21, "o"); line(19, 18, 18 + s, 21, "r");
      line(18 + s, 21, 16 + s, 21, "r");
    });
    // 傾く頭
    const rows = [
      "...aaaaa...",
      ".aabbbbbaa.",
      "apabbbbbapa",
      "aabbccbccaa",
      ".bWKbbbWKb.",
      ".bKKfffKKb.",
      "..bffKffb..",
      "...fffff..."
    ];
    part(() => {
      rows.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) put(6 + i + Math.round(tilt * (7 - j) / 5), 3 + j + Math.round(tilt * (i - 5) / 5), r[i]);
      });
    });
    // 左右に垂れる白い口ひげ
    const lag = Math.round(Math.sin(ph - 0.8));
    part(() => {
      const must = [
        "....wwww.wwww....",
        "..wwwwwwwwwwwww..",
        ".wwwv.......vwww.",
        ".ww...........ww.",
        "ww.............ww",
        "wv.............vw",
        "v...............v"
      ];
      must.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) {
          const x = 3 + i + (j > 2 ? lag : 0);
          put(Math.max(3, Math.min(19, x)), 10 + j + (j < 3 ? Math.round(tilt * (i - 8) / 8) : 0), r[i]);
        }
      });
    }, "a");
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return emperor_tamarin_8bit;
},
function(){
const thorny_devil_8bit = (() => {
  // モロクトカゲ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#6a2416", b: "#b04a24", c: "#e27c3e", s: "#bd8034", S: "#e2ac54", y: "#f5d07e", Y: "#fff2c4", g: "#a8783c", h: "#ecc97e", o: "#ffcc30" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    ell(11.5, 19.6, 9, 1.4, (x, y) => (x * 3 + y) % 7 === 0 ? "g" : "h");
    const dx = [0, 1, 1, 0, 0, -1, -1, 0][(f >> 1) % 8];
    const step = Math.sin(ph) > 0.3 ? 1 : 0;
    const leg = (x, y, fxx, lift, col) => part(() => {
      line(x + dx, y, fxx, 18 - lift, col); line(x + dx + 1, y, fxx + 1, 18 - lift, col);
      put(fxx - 1, 19 - lift, col); put(fxx + 1, 19 - lift, col); put(fxx + 2, 19 - lift, col);
    });
    leg(7, 13, 7, 1 - step, "a");
    leg(13, 13, 15, step, "a");
    // とげだらけの体
    part(() => map([
      "....Y...Y........",
      "....c...c........",
      ".Y.bcb.bcb..Y.Y..",
      ".cbbbbbbbbb.c.c..",
      "..bbSyybbbSSyyS..",
      "Y.SyyybbSyyyyKyyY",
      ".cSSbbSyybbSyyyyy",
      ".SyybbyyySSyySSS.",
      "..SSSSbbSSSSs...."
    ], 3 + dx, 7));
    for (const p of [[6, 12], [10, 13], [13, 11]]) put(p[0] + dx, p[1], "Y");
    leg(5, 14, 4, step, "S");
    leg(11, 14, 11, 1 - step, "S");
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return thorny_devil_8bit;
},
function(){
const soft_shell_turtle_8bit = (() => {
  // スッポン　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#3c4a1c", b: "#5e702c", c: "#859a3e", d: "#aebc58", e: "#d8da88", q: "#f2e2a0", p: "#b09850", y: "#ffd84a", w: "#bfe8ff", v: "#4aa8f0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const ex = Math.max(0, Math.min(1, 0.5 - 0.8 * Math.cos(ph)));
    const flip = (x, col) => part(() => {
      line(x, 16, x - 1, 19, col); line(x + 1, 16, x, 19, col);
      map(["cccc"].map(r => r.replace(/c/g, col)), x - 2, 20);
      put(x - 2, 21, "q");
    });
    flip(6, "b");
    flip(15, "b");
    put(2, 16, "c"); put(2, 15, "c");
    const hx = 15 + Math.round(ex), hy = 11 - Math.round(ex * 4);
    part(() => ell(8.5, 16, 7, 2.6, "q"));
    part(() => ell(8.5, 14, 6.6, 4.4, (x, y, nx, ny) => ny < -0.45 ? "d" : ny > 0.4 ? "b" : "c"));
    line(5, 11, 8, 10, "e");
    for (const p of [[7, 13], [11, 12], [13, 14], [5, 14], [9, 15]]) put(p[0], p[1], "b");
    line(4, 17, 13, 17, "d");
    part(() => {
      line(12, 15, hx - 1, hy + 1, "c"); line(13, 15, hx, hy + 2, "c"); line(12, 14, hx - 2, hy + 1, "d");
    });
    part(() => {
      map([".ddd.", "ddyKd", "cccdd", ".ccc."], hx - 2, hy - 2);
      put(hx + 3, hy, "d"); put(hx + 4, hy, "d");
    });
    flip(4, "c");
    flip(12, "c");
    // 水しぶき
    for (const [x, y, h, o] of [[18, 18, 4, 0], [19, 20, 6, 0.3], [17, 20, 3, 0.6], [20, 14, 3, 0.75]]) {
      const t = (f / 24 + o) % 1;
      const px = x + Math.round((t - 0.5) * 2), py = y - Math.round(Math.sin(t * Math.PI) * h);
      fx(px, py, "v"); fx(px, py - 1, "w");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return soft_shell_turtle_8bit;
},
function(){
const frogfish_8bit = (() => {
  // カエルアンコウ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#b8600a", b: "#e08a10", c: "#f6b812", d: "#ffd832", e: "#fff086", m: "#8a2a1a", M: "#e8606a", p: "#c03060", P: "#ff6a9a", h: "#ead092", g: "#a88850", r: "#e0506a", w: "#bfeaff", v: "#3a80c8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    ell(11.5, 19.8, 9, 1.1, (x, y) => (x * 5 + y) % 7 === 0 ? "g" : "h");
    line(19, 19, 20, 15, "r"); put(18, 17, "r");
    const bob = Math.round(Math.sin(ph * 4) * 0.7);
    const s = Math.round(Math.sin(ph * 2));
    const hand = (x, off) => {
      const dx = Math.round(Math.sin(ph * 2 + off)), lift = Math.cos(ph * 2 + off) > 0.5 ? 1 : 0;
      part(() => {
        line(x, 16 + bob, x + dx, 18 - lift, "b"); line(x + 1, 16 + bob, x + dx + 1, 18 - lift, "b");
        map(["cbcb"], x + dx - 1, 19 - lift);
      });
    };
    hand(13, Math.PI);
    part(() => poly([[2.5, 9 + bob + s], [5, 12 + bob], [5, 15 + bob], [2.5, 17 + bob - s]], "b"));
    part(() => map(["b..b.", "bbcbb", "bbbbb"], 5, 5 + bob));
    part(() => ell(10.5, 12.5 + bob, 6.8, 5.8, (x, y, nx, ny) => ny > 0.6 ? "c" : nx + ny < -0.7 ? "e" : "d"));
    map(["bc", "cb"], 6, 10 + bob);
    map(["b."], 6, 15 + bob);
    put(9, 9 + bob, "e"); put(8, 13 + bob, "b"); put(10, 17 + bob, "b");
    // 口と目
    part(() => map(["...mmm", ".mmmmm", "mmMMMm", ".mMMm."], 12, 13 + bob), "a");
    put(15, 13 + bob, "W"); put(17, 13 + bob, "W");
    part(() => map([".WW.", "WKKW", "WKWW", ".WW."], 12, 8 + bob), "a");
    hand(7, 0);
    part(() => map(["bbb", "cbc"], 9, 14 + bob), "a");
    // 疑似餌
    const sw = Math.sin(ph * 2) * 2;
    const ex = Math.round(17 + sw), ey = Math.round(4 - Math.abs(sw) * 0.3);
    line(12, 7 + bob, 13, 3, "a"); line(13, 3, 15, 2, "a"); line(15, 2, ex, ey, "a");
    part(() => map(["PP.", "PWp", "pPp"], ex - 1, ey), "p");
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1;
      const bx = 20 + Math.round(Math.sin(t * 12 + k) * 0.7), by = 13 - Math.floor(t * 10);
      fx(bx, by, "v"); fx(bx, by - 1, "w");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return frogfish_8bit;
},
function(){
const chambered_nautilus_8bit = (() => {
  // オウムガイ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#b09a94", b: "#e2d2c4", w: "#fffaf0", o: "#dc621c", O: "#f68a32", r: "#8a2a0c", f: "#d08066", F: "#ffc0a0", y: "#fff09a", h: "#8a3414", H: "#c8682c", v: "#3a80c8", q: "#bfeaff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const dy = Math.round(Math.sin(ph) * 1.4);
    const tent = (i) => {
      const y0 = 13 + Math.round(i * 1.5) + dy, w = Math.round(Math.sin(ph * 2 + i * 1.7));
      part(() => {
        line(13, y0, 17, y0 + (i - 1), "F"); line(17, y0 + (i - 1), 20 - (i === 1 ? 0 : 1), y0 + (i - 1) * 2 + w, "f");
      }, "r");
    };
    part(() => ell(9, 10.5 + dy, 7, 7.4, (x, y, nx, ny) => {
      const a = Math.atan2(y - 12 - dy, x - 10), d = Math.hypot(x - 10, y - 12 - dy);
      if (Math.sin(a * 7 + d * 0.25) > -0.1 && (a < 0.9 || a > 2.6) && d > 3) return nx + ny < -0.3 ? "O" : "o";
      return nx + ny < -0.5 ? "w" : nx + ny > 0.7 ? "a" : "b";
    }));
    for (const p of [[10, 12], [11, 12], [11, 13], [10, 14], [9, 13], [8, 12], [8, 11], [9, 10], [11, 9], [13, 10]]) put(p[0], p[1] + dy, "a");
    put(10, 13 + dy, "o");
    part(() => ell(14, 14.5 + dy, 2.8, 3.4, "F"), "f");
    tent(0); tent(1); tent(2);
    part(() => map(["..hhh..", ".hHWHh.", "hHHHHWh", "hhhhHHH"], 12, 8 + dy));
    part(() => map([".yy.", "yKWy", "yKKy", ".yy."], 13, 12 + dy), "h");
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1;
      const x = 19 + Math.round(Math.sin(t * 10 + k * 2)), y = 9 - Math.floor(t * 7);
      fx(x, y, "v"); fx(x, y - 1, "q");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return chambered_nautilus_8bit;
},
function(){
const stick_insect_8bit = (() => {
  // ナナフシ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#3a4a14", b: "#5a7020", c: "#809a2e", d: "#aac244", e: "#d6e476", t: "#5c3a22", T: "#ab7a46", g: "#318838", G: "#96d860", Z: "#d6f09a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    fx(x, y, "W");
    if (t >= 2 && t < 7) { fx(x - 1, y, "Z"); fx(x + 1, y, "Z"); fx(x, y - 1, "Z"); fx(x, y + 1, "Z"); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    line(2, 20, 20, 15, "T"); line(3, 20, 20, 16, "t");
    line(7, 19, 5, 16, "t");
    part(() => map([".Gg", "GGg", "gg."], 2, 13));
    part(() => map(["g..", "gGG", ".gG"], 18, 18));
    part(() => map([".G", "Gg", "g."], 19, 11));
    const sx = Math.round(Math.sin(ph) * 1.4);
    const up = Math.round(Math.max(0, Math.sin(ph * 2)) * 2);
    const leg = (x0, y0, kx, ky, x1, y1, col) => {
      line(x0 + sx, y0, kx + sx, ky, col);
      line(kx + sx, ky, x1, y1, col);
    };
    leg(8, 11, 8, 7, 11, 17, "b");
    leg(12, 9, 13, 5, 16, 15, "b");
    leg(16, 7, 19, 5 - up, 20, 12, "b");
    part(() => {
      line(3 + Math.round(sx * 0.3), 16, 8 + sx, 12, "c");
      line(8 + sx, 11, 17 + sx, 6, "d");
      line(8 + sx, 12, 17 + sx, 7, "c");
      line(9 + sx, 12, 13 + sx, 10, "b");
    });
    for (const p of [[5, 15], [10, 11], [14, 9]]) put(p[0] + sx, p[1], "a");
    part(() => map(["ded", "dKW", ".c."], 17 + sx, 4));
    const aw = Math.round(Math.sin(ph * 2));
    line(18 + sx, 3, 17 + sx + aw, 2, "b");
    line(19 + sx, 3, 19, 3 - Math.max(0, aw), "c");
    leg(8, 12, 4, 10, 4, 20, "c");
    leg(11, 11, 9, 15, 11, 18, "d");
    leg(16, 8, 16, 12, 17, 16, "c");
    sparkle(8, 4, f, 5);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return stick_insect_8bit;
},
function(){
const longhorn_beetle_8bit = (() => {
  // カミキリムシ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#14327a", b: "#1f58b0", c: "#2f86d8", d: "#62bcf0", e: "#c4ecff", k: "#14101c", m: "#40385a", n: "#6a6290", Z: "#ffd83a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    fx(x, y, "W");
    if (t >= 2 && t < 7) { fx(x - 1, y, "Z"); fx(x + 1, y, "Z"); fx(x, y - 1, "Z"); fx(x, y + 1, "Z"); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    const gap = f % 8 < 4 ? 1 : 0;
    // 脚
    for (const d of [-1, 1]) {
      const m = x => d < 0 ? 11 - x : 12 + x;
      line(m(3), 12, m(6), 11, "m"); line(m(6), 11, m(7), 13, "c");
      line(m(3), 15, m(6), 16, "m"); line(m(6), 16, m(7), 18, "c");
      line(m(3), 18, m(5), 19, "m"); line(m(5), 19, m(5), 20, "c");
    }
    // 節のある長い触角
    for (const d of [-1, 1]) {
      const w = Math.round(sw * d * 1.4 + sw * 0.6);
      const p = [[2, 6], [3, 5], [4, 4], [5, 3], [6, 2], [7, 2], [8, 2], [9, 3], [9, 4], [10, 5], [10, 6], [10, 7], [9, 8]];
      p.forEach(([x, y], i) => {
        const px = (d < 0 ? 11 - x : 12 + x) + (i > 2 ? w : 0);
        put(Math.max(3, Math.min(20, px)), y - (i > 8 ? Math.round(w * d) : 0), i % 4 < 2 ? "k" : "c");
      });
    }
    part(() => ell(11.5, 15.4, 4.2, 5.2, (x, y, nx) => nx < -0.5 ? "d" : nx > 0.5 ? "b" : "c"));
    line(11, 11, 11, 20, "a"); line(12, 11, 12, 20, "d");
    for (const p of [[9, 13], [14, 13], [8, 16], [9, 16], [14, 16], [15, 16], [10, 19], [13, 19]]) put(p[0], p[1], "k");
    put(8, 14, "e");
    part(() => map([".dccb.", "ckccke"], 9, 9));
    part(() => map([".mmmm.", "mWmmWm", "mKmmKm", ".mmmm."], 9, 5));
    put(9, 4 - 0, gap ? "." : "k");
    map(gap ? ["k....k", ".k..k."] : [".k..k.", "..kk.."], 9, 3);
    sparkle(10, 13, f, 3);
    sparkle(14, 18, f, 15);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return longhorn_beetle_8bit;
}
]);
