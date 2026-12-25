window.pixelBatch("4221-8bit",[
function(){
const calligrapher_8bit = (() => {
  // 書道家　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", s: "#ffc99c", S: "#eaa47a", p: "#ff8c82", h: "#2a2038", H: "#6c5e88", n: "#1f2e64", N: "#4a66b4", w: "#f2f3fb", v: "#c4c8e0", r: "#e0342c", t: "#a8601c", T: "#f0b860", b: "#e8ddc4", i: "#17121f" };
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
    const u = (f + 20) % 48;
    const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    const sw = u < 34 ? ease((u - 10) / 10) : 1 - ease((u - 34) / 14);
    const deg = a => a * Math.PI / 180;
    const a = deg(12 + sw * 100);
    const px = 10 + Math.round(sw), py = 14;
    const P = d => [px + Math.sin(a) * d, py - Math.cos(a) * d];
    // ポニーテール
    const tail = Math.round(Math.sin(ph * 2) * 0.6);
    part(() => { line(4, 5, 3, 7, "h"); line(3, 7, 3 + Math.max(0, tail), 12, "h"); line(4, 6, 4, 9, "h"); });
    // 袴と足
    part(() => map([".nnnnnn.", ".nNnnNn.", "nnNnnNnn", "nNnnnnNn", "nNnnnnNn"], 4, 15));
    map(["ww....ww"], 4, 20);
    part(() => map([".wwwwww.", "wrwwwwrw", "vwrwwrwv", ".wwrrww."], 4, 11));
    // 頭
    part(() => map([
      "..hhhhh..",
      ".hHHhhhh.",
      "hHhhhhhhh",
      "hhhhshshs",
      "hhssKssKs",
      "hhspsssps",
      ".hsssSSs.",
      "..sssss.."
    ], 3, 3));
    put(3, 5, "r"); put(3, 4, "r");
    // 墨の弧
    if (u >= 12 && u < 40) {
      const from = deg(12 + 100 * ease((u - 24) / 16));
      for (let t = from; t <= a; t += 0.04) {
        const k = (t - from) / (a - from + 0.01);
        const x = px + Math.sin(t) * 9.8, y = py - Math.cos(t) * 9.8;
        fx(x, y, "i");
        if (k > 0.45) fx(x - Math.sin(t), y + Math.cos(t), "i");
      }
    }
    // 大筆
    const s0 = P(-3), s1 = P(7);
    part(() => {
      line(s0[0], s0[1], s1[0], s1[1], "T");
      line(s0[0], s0[1] + 1, s1[0], s1[1] + 1, "t");
      put(s0[0], s0[1], "r");
    });
    const b0 = P(7.5), b1 = P(8.5), tip = P(10);
    part(() => {
      ell(b0[0], b0[1], 1.8, 1.8, "b");
      line(b1[0], b1[1], tip[0], tip[1], "i");
      put(b1[0] + 1, b1[1], "i");
    });
    const h1 = P(-2), h2 = P(2);
    part(() => map(["ss", "sS"], Math.round(h1[0]), Math.round(h1[1])));
    part(() => map(["ss", "sS"], Math.round(h2[0]), Math.round(h2[1])));
    if (u >= 17 && u < 34) {
      const t = (u - 17) / 17;
      for (const d of [[18, 17, 3, 2], [16, 19, 1, 2], [20, 13, 1, -2], [19, 19, 2, 1]]) {
        fx(Math.min(20, d[0] + d[2] * t), Math.min(21, d[1] + d[3] * t + t * t), "i");
      }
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
return calligrapher_8bit;
},
function(){
const gyoji_referee_8bit = (() => {
  // 相撲の行司　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", s: "#ffc99c", S: "#eaa47a", p: "#ff8c82", h: "#221a30", H: "#665884", P: "#4c2278", q: "#8a48bc", y: "#f0b81e", Y: "#ffe86a", w: "#ffffff", r: "#d8302c", R: "#ff7a60", t: "#8a4a14", m: "#8a2a2a", Z: "#ffd83a" };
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
    const lift = Math.max(0, Math.min(1, 0.5 - 0.85 * Math.cos(ph)));
    const L = Math.round(lift * 4);
    part(() => map([
      "..qqqqqqPP..",
      ".qYqqPqqYPP.",
      ".qqqPPPYqPP.",
      "qqYqPqPqqPPP",
      "qqqqPPPqYqPP"
    ], 3, 16));
    put(4, 20, "w"); put(5, 20, "w"); put(11, 20, "w"); put(12, 20, "w");
    part(() => map([
      ".qqywwyqqP.",
      "qqqqywyqqqP",
      "qYqqqyqqYqP",
      "yyyyyyyyyyy"
    ], 3, 12));
    // 左の袖と手
    part(() => map(["..q", ".qq", "qYq", "qqq", "yyy"], 2, 12));
    put(3, 17, "s"); put(4, 17, "s");
    // 頭と烏帽子
    part(() => map([
      ".sssssss.",
      "hsKsssKsh",
      "hpsssssph",
      ".sssmsss.",
      "..sssss.."
    ], 4, 8));
    if (f % 24 >= 12) { put(8, 11, "s"); put(7, 11, "m"); put(8, 11, "m"); put(9, 11, "m"); }
    else { put(8, 12, "m"); }
    part(() => map([
      "...hhhh..",
      "..hHHhhh.",
      "..hHhhhh.",
      ".hhhhhhhh",
      "hhhhhhhhh",
      "hyyyyyyyh"
    ], 4, 2));
    // 軍配を持つ腕
    const hy = 15 - L;
    part(() => {
      line(13, 13, 16, hy + 1, "y"); line(13, 14, 16, hy + 2, "y");
      line(13, 15, 15, hy + 3, "q");
    });
    part(() => { line(16, hy + 2, 17, hy - 3, "t"); });
    part(() => map([
      ".yyyy.",
      "yhhhhy",
      "yhrRhy",
      "yhrrhy",
      ".yhhy.",
      "yhhhhy",
      ".yyyy."
    ], 15, hy - 9));
    part(() => map(["ss", "sS"], 16, hy), "S");
    // 房
    const t = Math.round(Math.sin(ph - 1));
    part(() => {
      put(17, hy + 2, "y");
      line(17, hy + 3, 16 + t, hy + 4, "r"); line(18, hy + 3, 19 + t, hy + 4, "r");
      put(16 + t, hy + 5, "R"); put(19 + t, hy + 5, "R");
    });
    sparkle(20, 7, f, 4);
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
return gyoji_referee_8bit;
},
function(){
const yamabushi_8bit = (() => {
  // 山伏　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", s: "#f8ba8c", S: "#dc946a", p: "#ff8c82", h: "#221a30", H: "#665884", w: "#ffffff", v: "#c8cde4", V: "#9ca2c4", o: "#ff9428", O: "#ffd078", y: "#f0b81e", Y: "#ffe86a", t: "#8a5a24", c: "#f2c692", C: "#fff2dc", d: "#c8825a", m: "#c86048", q: "#e8961a" };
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
    // 錫杖
    line(4, 7, 4, 20, "t");
    part(() => map([".Y.", "Y.y", "Y.y", "Y.y", ".y."], 3, 2), "t");
    put(4, 4, "y");
    const j = Math.round(Math.sin(ph * 4));
    put(3 + (j > 0 ? -1 : 0), 7, "Y"); put(5 + (j < 0 ? 1 : 0), 7, "Y");
    // 脚と胴
    part(() => map(["ww..ww", "tt..tt"], 7, 19));
    part(() => map([".wwwwww.", "wwwwwwvv", "wwwwwwvv", ".wv..wv."], 6, 16));
    part(() => map([".wwwwww.", "wywwwwyv", "wwywwyvv", "wwwyywvv", "hhhhhhhh"], 6, 12));
    part(() => map(["oO", "oo"], 7, 13), "t");
    part(() => map(["oO", "oo"], 11, 14), "t");
    part(() => map(["..ww", ".wwv", "ss.."], 3, 13));
    // 頭と頭巾
    part(() => map([
      "..hhhh..",
      ".hhhhhh.",
      "hhhsssss",
      "hhsKssKs",
      "hhssssss",
      "hhsppsSS",
      ".hssssS."
    ], 4, 5));
    part(() => map([".hHh.", "hhhhh"], 8, 3));
    put(12, 5, "y"); put(7, 7, "y");
    if (f % 24 < 16) put(9, 11, "p");
    // 法螺貝
    part(() => map([
      "...cc..",
      "..cCcC.",
      ".cCdcCm",
      "ccCcdCm",
      "..ccdcm",
      "....ccm"
    ], 11, 7));
    put(11, 10, "y");
    part(() => map(["..ss", ".wsS", "wwv."], 11, 12));
    // 音の輪
    for (let k = 0; k < 2; k++) {
      const t = (f / 24 + k / 2) % 1, r = 2 + Math.round(t * 2);
      const x = 18 + Math.floor(t * 4);
      const col = t < 0.5 ? "y" : "q";
      for (let dy = -r; dy <= r; dy++) fx(x - (Math.abs(dy) > r / 2 ? 1 : 0), 10 + dy, col);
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
return yamabushi_8bit;
},
function(){
const chocolatier_8bit = (() => {
  // ショコラティエ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", s: "#ffc99c", S: "#eaa47a", p: "#ff8c82", h: "#86431c", H: "#c87834", w: "#ffffff", v: "#d2d6ea", V: "#a9aecb", b: "#844428", B: "#aa603a", c: "#4a2012", C: "#8a4422", l: "#d08850", g: "#949cba", G: "#dce2f2", t: "#c08030", T: "#ffd890", r: "#d8302c", m: "#8a3a30", Z: "#ffd83a" };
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
    const s = Math.sin(ph * 2);
    const sx = 11 + Math.round(s * 4);
    part(() => map([".wwwwwwww.", "wwwwwwwwvv", "wwwwwwwwvv"], 7, 12));
    part(() => map(["b....b", "bbbbbb", "bBBBBb"], 9, 13));
    map(["rr", ".r"], 11, 12);
    part(() => map([
      ".hHHhhhh.",
      "hHsssssHh",
      "hsKsssKsh",
      "hpsssssph",
      ".sssmsss.",
      "..sssss.."
    ], 7, 6));
    if (f > 44) { put(9, 8, "s"); put(13, 8, "s"); put(9, 8, "m"); put(13, 8, "m"); }
    part(() => map([
      "..ww.ww..",
      ".wwwwwww.",
      ".wwwwwwv.",
      "..vwwwv..",
      "..VVVVV.."
    ], 7, 2), "K");
    // 銀の台
    part(() => map(["g"], 5, 20));
    part(() => map(["g"], 18, 20));
    part(() => {
      rect(3, 16, 18, 1, "v");
      rect(3, 17, 18, 1, "G");
      rect(3, 18, 18, 1, "G");
      rect(3, 19, 18, 1, "g");
    });
    // チョコの波
    part(() => {
      rect(5, 17, 14, 2, "C");
      line(6, 18, 17, 18, "c");
    }, "c");
    for (let x = 6; x <= 17; x++) if ((x + Math.floor(f / 3)) % 5 < 2) put(x, 17, "l");
    const dir = Math.cos(ph * 2) > 0 ? 1 : -1;
    part(() => map([".CC", "Cl."], Math.max(4, Math.min(17, sx - dir * 5 - 1)), 15), "c");
    // へらと両手
    part(() => { line(sx, 16, sx - dir, 14, "t"); put(sx - dir, 14, "T"); });
    part(() => map([".GGG.", "GGwGg"], sx - 2, 16), "c");
    const hx = sx - dir;
    line(6, 13, 6, 14, "w"); line(17, 13, 17, 14, "v");
    part(() => {
      line(6, 14, hx - 2, 14, "w");
      line(17, 14, hx + 2, 14, "v");
    });
    part(() => map(["sss", ".sS"], hx - 1, 13), "S");
    sparkle(4, 17, f, 0);
    sparkle(19, 17, f, 12);
    sparkle(19, 5, f, 7);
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
return chocolatier_8bit;
},
function(){
const tengu_yokai_8bit = (() => {
  // 大天狗　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#7a1014", r: "#d83428", R: "#ff7a58", k: "#1c1628", m: "#3a3254", n: "#6c5e96", w: "#ffffff", v: "#c8cde4", p: "#4c2278", q: "#7a44ac", o: "#ff9428", t: "#a8601c", T: "#e0a040", g: "#2c7a2c", G: "#80cc48", l: "#c4ee78", y: "#ffd830", c: "#a8ecff", C: "#2a7ab8" };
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
    const flap = Math.sin(ph * 2);
    const b = Math.round(-Math.cos(ph * 2) * 0.8);
    const lift = Math.round(flap * 2);
    // 黒い翼
    for (const d of [-1, 1]) {
      const X = x => d < 0 ? 11 - x : 11 + x;
      part(() => {
        const pts = [[2, 11], [5, 6 - lift * 0.6], [9, 5 - lift], [9, 9 - lift * 0.7], [8, 11 - lift * 0.5], [9, 14 - lift * 0.4], [6, 14 - lift * 0.3], [6, 17 - lift * 0.2], [3, 15]];
        poly(pts.map(([x, y]) => [X(x), y + b]), "m");
        line(X(2), 11 + b, X(5), 6 - Math.round(lift * 0.6) + b, "n");
        line(X(5), 6 - Math.round(lift * 0.6) + b, X(8), 5 - lift + b, "n");
        line(X(4), 11 + b, X(7), 10 - Math.round(lift * 0.6) + b, "k");
        line(X(4), 13 + b, X(6), 13 - Math.round(lift * 0.4) + b, "k");
      });
    }
    // 脚と下駄
    part(() => map(["ww...ww", "TTT.TTT"], 7, 18 + b));
    part(() => map([".pppppp.", "ppqppqpp", "pqp..pqp"], 6, 16 + b));
    part(() => map([".wwwwww.", "wwywwywv", "wwowwowv", "kkkkkkkk"], 6, 13 + b));
    // 白髪と赤い顔
    part(() => map([
      "..wwwww..",
      ".wwrrrrw.",
      "wwrrrrrrr",
      "wwrwwrwwr",
      "wwrKyrKyr",
      "wvrrrrrrr",
      "vvvrwwwww",
      ".vv.wwww."
    ], 5, 6 + b));
    part(() => map(["rRRRRr", "aarrrr"], 13, 10 + b), "a");
    part(() => map([".kk.", "kmkk", "kkkk"], 9, 3 + b));
    // 腕
    part(() => map([".ww", "wwv", "rr."], 4, 14 + b));
    // 葉団扇
    const wave = Math.round(Math.sin(ph * 4) * 0.8);
    part(() => {
      map(["G.G.G", "GlGlG", ".GlG.", "gGlGg", "..t.."], 16, 13 + b);
      put(18 + wave, 12 + b, "G");
    }, "g");
    
    part(() => { line(14, 15 + b, 16, 16 + b, "w"); line(14, 16 + b, 16, 17 + b, "v"); map(["rr", "ra"], 17, 17 + b); });
    // 風の渦
    for (let k = 0; k < 2; k++) {
      const t = (f / 24 + k * 0.5) % 1;
      const cx = 18 - k * 14 + Math.round(t), cy = 19 - k + Math.round(t * 0.5);
      for (let i = 0; i < 9; i++) {
        const an = i / 9 * 5.4 - f * 0.52 + k * 3, rad = 0.6 + i / 9 * (1.2 + t * 0.6);
        fx(cx + Math.cos(an) * rad, cy + Math.sin(an) * rad * 0.8, i > 5 ? "c" : "C");
      }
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
return tengu_yokai_8bit;
},
function(){
const yukionna_8bit = (() => {
  // 雪女　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", h: "#1c1a3a", i: "#35356b", j: "#5b64a8", t: "#d5e2f4", u: "#eef6ff", W: "#ffffff", c: "#c3d2ee", a: "#8fa3cc", q: "#8a78d0", p: "#5a4aa0", e: "#2a6ec8", f: "#7fd6ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const sw = Math.round(Math.sin(t)), sw2 = Math.round(Math.sin(t * 2 - 1));
    // 風になびく後ろ髪
    for (let y = 6; y <= 17; y++) {
      const d = Math.round(Math.sin(t - (y - 6) * 0.2) * (y - 6) / 9);
      const r = (y < 10 ? 17 : y < 14 ? 18 : 19) + d;
      rect(14, y, r - 13, 1, y < 13 ? "i" : "h");
    }
    put(20 + sw, 18, "h");
    // 着物と帯
    part(() => {
      for (let y = 12; y <= 20; y++) {
        const l = y < 15 ? 9 : y < 18 ? 8 : 7, r = y < 15 ? 15 : y < 18 ? 16 : 17 + sw;
        for (let x = l; x <= r; x++) put(x, y, x > r - 3 ? "c" : "u");
      }
      rect(8, 15, 9, 1, "q"); rect(8, 16, 9, 1, "p");
      line(12, 17, 11, 20, "a");
      put(9, 18, "f"); put(15, 19, "f");
    });
    part(() => {
      for (let y = 12; y <= 17; y++) rect(y < 14 ? 6 : 5 + (y > 14 ? sw2 : 0), y, 3, 1, y === 17 ? "f" : "c");
    });
    // 顔と前髪
    part(() => {
      paint([
        "...iiiii....",
        ".iijjiiiii..",
        ".ijiiiiiifi.",
        "iiittittiiii",
        "iittttttttii",
        "iitettttetii",
        "iitettttetii",
        "ii.tttttt.ii"
      ], 6, 3);
    });
    if (f % 24 === 20 || f % 24 === 21) {
      put(9, 8, "t"); put(14, 8, "t"); put(9, 9, "h"); put(14, 9, "h");
    }
    // 口元を隠す袖
    part(() => {
      rect(8, 11, 4, 1, "W"); rect(8, 12, 8, 1, "u"); rect(11, 13, 6, 1, "u");
      rect(13, 14, 5 + (sw > 0 ? 1 : 0), 1, "c"); rect(14, 15, 4 + sw2, 1, "c"); rect(15, 16, 3 + sw2, 1, "f");
    });
    // 吐息の雪の結晶
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const x = 6 - u * 3.4, y = 11 - u * 7 + (k % 2) * u * 5;
      if (u > 0.15 && u < 0.8) spark(x, y, 1, "W", "f");
      else glint(x, y, "f");
    }
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return yukionna_8bit;
},
function(){
const salamander_spirit_8bit = (() => {
  // サラマンダー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#7d1a1e", b: "#b92a1d", c: "#e2481f", d: "#fa6f24", e: "#ff9a3c", y: "#ffd23c", Y: "#fff08a", W: "#ffffff", i: "#ffd9a0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t) {
    const sw = Math.round(Math.sin(t * 2)), br = Math.round(Math.sin(t * 2) * 0.6);
    const flame = (x, y, h, lean) => {
      const hh = h + Math.round(Math.sin(t * 4 + x * 0.7));
      for (let j = 0; j < hh; j++) {
        const cx = x + Math.round(lean * j / hh);
        const w = j < hh * 0.4 ? 3 : j < hh * 0.75 ? 2 : 1;
        rect(cx - (w > 2 ? 1 : 0), y - j, w, 1, "c");
        if (j < hh * 0.45) put(cx, y - j, "y");
      }
    };
    // 尾と尾先の炎
    part(() => {
      line(16, 17, 19, 17, "c"); line(16, 18, 19, 18, "a");
      line(19, 16, 19 + sw, 11, "d"); line(20, 17, 20 + sw, 11, "c");
    });
    part(() => flame(19 + sw, 10, 5, 0));
    // 背の炎のたてがみ
    part(() => {
      flame(10, 11 + br, 6, 1);
      flame(13, 12 + br, 7, 2);
      flame(15, 14 + br, 5, 2);
    });
    // 胴と脚
    part(() => {
      ell(12, 15 + br, 5.4, 3.3, "c");
      rect(9, 17 + br, 7, 1, "y");
      put(12, 13 + br, "y"); put(15, 15 + br, "y");
    });
    for (const x of [7, 14]) part(() => { rect(x, 17, 3, 3, "b"); rect(x - 1, 20, 4, 1, "i"); });
    // 頭
    part(() => {
      paint([
        "..ddddd..",
        ".deeeydd.",
        "dyyydddyd",
        "dyKWddddd",
        "dyKKddddd",
        "ddyddddd.",
        "daaaaddd.",
        ".yyyydd.."
      ], 3, 9 + br);
    });
    if (f > 43 && f < 46) { rect(4, 12 + br, 3, 1, "d"); rect(4, 13 + br, 3, 1, "a"); }
    // 火の粉
    for (let k = 0; k < 5; k++) {
      const u = ((f * 2 + k * 10) % 48) / 48;
      glint(5 + (k * 7) % 15 + Math.sin(u * 7 + k), 8 - u * 6 + (k % 2), u < 0.4 ? "y" : u < 0.7 ? "d" : "b");
    }
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return salamander_spirit_8bit;
},
function(){
const hippogriff_8bit = (() => {
  // ヒッポグリフ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4a2418", b: "#73391f", c: "#a0582a", d: "#c97c3a", e: "#e6a55c", s: "#a89aa8", t: "#d6ccd2", u: "#f6f0ea", W: "#ffffff", m: "#b06a10", y: "#f2a81e", Y: "#ffda55" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }

  function scene(f, t) {
    const fl = Math.sin(t * 2), lift = Math.round(Math.sin(t * 2 - 1)), claw = Math.round(Math.sin(t * 2 + 0.6));
    // 尾
    part(() => { line(17, 13, 19, 14, "c"); line(19, 14, 20, 18, "b"); line(18, 15, 19, 18, "b"); });
    // 後脚
    part(() => { rect(11, 16, 2, 4, "b"); rect(10, 20, 3, 1, "s"); });
    part(() => {
      ell(14.5, 14, 5, 3.6, "c");
      rect(15, 16, 3, 2, "c"); line(17, 17, 16, 19, "c"); line(16, 17, 15, 19, "c"); rect(14, 20, 3, 1, "s");
      line(14, 12, 17, 12, "d"); line(12, 16, 15, 17, "b");
    });
    // 白い胸と首
    part(() => {
      rect(8, 7 + lift, 5, 3, "u"); rect(8, 10 + lift, 6, 3, "u"); rect(9, 13, 5, 3, "u");
      line(13, 11 + lift, 13, 15, "t"); put(10, 14, "t"); put(11, 12 + lift, "t");
    });
    // はばたく翼
    part(() => {
      if (fl > 0.35) {
        paint([
          "......ddd",
          "....dddde",
          "...dddcc.",
          "..dddccee",
          ".dddccbb.",
          ".ddccbee.",
          "ddccbb...",
          "dccbb....",
          "ccb......"
        ], 12, 3);
      } else if (fl > -0.35) {
        paint([
          ".....ddde",
          "...ddddcc",
          ".dddddcee",
          "ddddcccc.",
          "ddccbbbee",
          "dcbb.....",
          "cc......."
        ], 12, 6);
      } else {
        paint([
          "..ddd....",
          ".dddddd..",
          "ddccccdde",
          "cbbccccee",
          "....bbbbe"
        ], 12, 9);
      }
    });
    // 鷲の頭とくちばし
    part(() => {
      paint([".uuuu...", "uuuuuuu.", "uuuuuutt", "uuuuut.."], 6, 4 + lift);
    });
    part(() => { paint([".YYY", "yyyy", "ym..", "m..."], 3, 5 + lift); });
    put(8, 5 + lift, "K"); put(8, 4 + lift, "t");
    // 上げた前の鉤爪
    part(() => {
      line(10, 14, 6, 13 + claw, "y"); line(10, 15, 6, 14 + claw, "m");
      put(5, 12 + claw, "Y"); put(4, 12 + claw, "Y"); put(4, 14 + claw, "Y"); put(3, 15 + claw, "Y"); put(6, 15 + claw, "Y");
      put(5, 13 + claw, "y");
    });
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hippogriff_8bit;
},
function(){
const golden_pagoda_8bit = (() => {
  // 黄金の仏塔　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#b07414", c: "#dc9c1c", d: "#f8c22c", e: "#ffe25a", y: "#fff6b0", s: "#9a96b0", t: "#c9c6da", u: "#ecebf4", W: "#ffffff", r: "#c8362a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const sweep = (f / 48) * 42 - 8;
    const gold = (y, half) => {
      for (let x = 12 - half; x <= 11 + half; x++) {
        const k = x - (12 - half), n = half * 2 - 1;
        const d = x + y * 0.6 - sweep;
        put(x, y, d >= 0 && d < 2 ? "y" : k === 0 ? "d" : k === 1 && half > 1 ? "e" : k >= n ? "b" : k >= n - 1 ? "c" : "d");
      }
    };
    // 相輪と鐘形の塔身
    put(11, 2, "r"); put(12, 2, "r");
    [1, 1, 2, 1, 2, 1].forEach((h, i) => gold(3 + i, h));
    gold(9, 3); gold(10, 2); gold(11, 3); gold(12, 4); gold(13, 4); gold(14, 5); gold(15, 6);
    rect(9, 11, 6, 1, "b");
    // 白い基壇
    part(() => { rect(5, 16, 14, 1, "W"); rect(5, 17, 14, 1, "t"); });
    part(() => { rect(3, 19, 18, 1, "u"); rect(3, 20, 18, 1, "s"); rect(4, 18, 16, 1, "u"); });
    // 両脇の小塔
    for (const x of [3, 18]) {
      part(() => { put(x + 1, 11, "e"); put(x + 1, 12, "d"); rect(x, 13, 3, 1, "e"); rect(x, 14, 3, 1, "d"); rect(x, 15, 3, 1, "c"); });
      put(x + 1, 10, "r");
    }
    // 揺れる鈴飾り
    [[8, 7], [15, 7]].forEach(([x, y], i) => {
      const s = Math.round(Math.sin(t * 3 + i * 1.7));
      put(x, y, "b"); put(x + s, y + 1, "e"); put(x + s, y + 2, "r");
    });
    [[9, 12], [14, 15], [12, 3], [19, 13], [5, 18]].forEach(([x, y], i) => {
      const p = (f + i * 10) % 24;
      if (p < 6) spark(x, y, p < 2 || p > 3 ? 0 : 1, "W", "y");
    });
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return golden_pagoda_8bit;
},
function(){
const yaoya_greengrocer_8bit = (() => {
  // 町の八百屋　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5a2e1a", b: "#86491f", c: "#b56c2c", d: "#d9964a", e: "#f2c178", g: "#1f6a3a", h: "#2f9648", i: "#5cc456", u: "#fff7e4", t: "#d8ccc0", r: "#c4252c", q: "#f04a36", o: "#f47c18", y: "#ffcc28", m: "#4a2670", n: "#7a44a8", w: "#40282e" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }

  function scene(f, t) {
    // 看板と大根
    part(() => { rect(6, 2, 12, 1, "e"); rect(6, 3, 12, 2, "c"); rect(10, 3, 4, 1, "u"); put(14, 3, "h"); put(15, 2, "i"); });
    // 店の奥と柱
    part(() => {
      rect(4, 8, 16, 12, "w");
      rect(4, 8, 1, 12, "c"); rect(19, 8, 1, 12, "b");
    });
    // 奥の棚
    for (const x of [5, 7]) { rect(x, 11, 2, 2, "h"); put(x, 11, "i"); }
    for (const x of [15, 17]) { rect(x, 11, 2, 2, "r"); put(x, 11, "q"); }
    rect(5, 13, 14, 1, "d");
    // 揺れる吊り籠
    const s = Math.round(Math.sin(t));
    put(12 + s, 9, "e");
    paint([".oyo.", "ddddd", ".ccc."], 10 + s, 10);
    // 縞の庇
    part(() => {
      for (let x = 3; x <= 20; x++) {
        const band = Math.floor((x - 3) / 3);
        const green = band % 2 === 0;
        const bottom = 8 + (Math.sin(t * 2 - band * 0.9) > 0.3 ? 1 : 0);
        for (let y = x === 3 || x === 20 ? 6 : 5; y <= bottom; y++) {
          put(x, y, green ? (y < 6 ? "i" : y < 8 ? "h" : "g") : (y < 8 ? "u" : "t"));
        }
      }
    });
    // 品物と木箱
    part(() => { paint([".qq.q", "qrqqr", "rrrrr"], 3, 14); });
    part(() => { paint([".ii.i.", "ihhiih", "hhghhg"], 9, 14); });
    part(() => { paint([".h.h.", "mnmnm", "mmmmm"], 16, 14); });
    for (const x of [3, 9, 15]) {
      part(() => { rect(x, 17, 6, 1, "e"); rect(x, 18, 6, 1, "d"); rect(x, 19, 6, 1, "a"); rect(x, 20, 6, 1, "c"); });
    }
    put(5, 18, "o"); put(11, 18, "y"); put(12, 18, "y"); put(17, 18, "o");
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return yaoya_greengrocer_8bit;
}
]);
