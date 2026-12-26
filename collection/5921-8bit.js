window.pixelBatch("5921-8bit",[
function(){
const bubble_platform_8bit = (() => {
  // ぷかぷか浮かぶ泡の足場　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "8": "#3d86d6", "9": "#72bdf2", K: "#251728", n: "#cf8d1e", o: "#ffcb3d",
    p: "#fff09a", W: "#ffffff", Q: "#df5c8c", V: "#7d52b8", Y: "#35c0b4", k: "#f4761c"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  // 輪郭を付けずに背面へ
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const bubble = (x, y, rx, ry) => {
      const inside = (px, py) => ((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 <= 1;
      for (let py = 0; py < S; py++) {
        for (let px = 0; px < S; px++) {
          if (!inside(px, py)) continue;
          if (inside(px - 1, py) && inside(px + 1, py) && inside(px, py - 1) && inside(px, py + 1)) {
            under(() => put(px, py, "0"));
          } else {
            const k = Math.floor((Math.atan2(py - y, px - x) / (Math.PI * 2) + 1 + f / 48) * 8) % 8;
            over(() => put(px, py, ["8", "8", "Y", "8", "V", "Q", "8", "V"][k]));
          }
        }
      }
      over(() => {
        put(x - rx * 0.5, y - ry * 0.15, "W"); put(x - rx * 0.45, y - ry * 0.45, "W"); put(x - rx * 0.15, y - ry * 0.55, "W");
        put(x + rx * 0.4, y + ry * 0.45, "9");
      });
    };
    // 乗ると沈んで弾む泡
    const j = (f % 24) / 24;
    const air = j < 0.25 ? 0 : Math.sin((j - 0.25) / 0.75 * Math.PI);
    const press = j < 0.25 ? Math.sin(j / 0.25 * Math.PI) : 0;
    const by = 14 + press;
    bubble(6, by, 4.5 + press * 0.6, 5 - press);
    bubble(16, Math.round(12 + Math.sin(ph + 2)), 3.7, 3.7);
    // 割れて生まれる泡
    if (f < 26) bubble(14, 4, 3, 3);
    else if (f < 32) {
      const d = f - 26;
      over(() => {
        for (let n = 0; n < 8; n++) {
          const a = n * Math.PI / 4;
          put(14 + Math.cos(a) * (3 + d * 0.5), 4 + Math.sin(a) * (2.8 + d * 0.3), n % 2 ? "8" : "Q");
        }
      });
      if (d < 3) spark(14, 4, 1, "9");
    } else if (f >= 36) {
      const s = 0.4 + 0.6 * ease(f, 36, 47);
      bubble(14, 4, 3 * s, 3 * s);
    } else spark(14, 4, f % 2, "9");
    // ぴょんぴょん跳ねる小鳥
    const y = Math.round(by - (5 - press) - 4 - air * 3);
    part(() => art(3, y, [".ooo..", "opoKo.", "noookk", "nnoo..", "..k.k."]));
    // 小さな泡
    for (let n = 0; n < 2; n++) {
      const k = (f + n * 24) % 48;
      over(() => put([13, 19][n] + Math.sin(k / 6), 19 - k / 8, k < 30 ? "8" : "9"));
    }
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bubble_platform_8bit;
},
function(){
const ship_figurehead_8bit = (() => {
  // 船首の女神像　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", K: "#251728",
    c: "#d02432", f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42", m: "#8a5412",
    n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", t: "#d8cbc6", u: "#f3e9da", W: "#ffffff",
    H: "#f2a877", I: "#ffcda0", R: "#ff94b4"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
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
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const wind = Math.round(Math.sin(ph * 2));
    // 舳先
    part(() => poly([[1.5, 9.5], [7, 11.5], [13, 12.5], [9, 19.5], [1.5, 19.5]], (x, y) => (y % 3 === 0 ? "g" : y < 14 ? "i" : "h")));
    line(2, 10, 7, 12, "o"); line(7, 12, 12, 13, "o");
    art(3, 14, ["on", "n6"]);
    part(() => line(11, 13, 19, 10, "g"));
    part(() => art(10, 14, [".oo", "o.n", ".n."]));
    // 金髪
    part(() => {
      line(12, 4, 9, 4 + wind, "o"); line(12, 5, 8, 5 + wind, "o"); line(12, 6, 9, 7, "n");
      line(8, 5 + wind, 6, 4 - wind, "n"); put(10, 8 + wind, "n"); put(9, 9 + wind, "n");
      put(10, 4 + wind, "p"); put(11, 5, "p");
    }, "m");
    // 青い衣
    part(() => {
      poly([[11.5, 8], [15.5, 8], [15.5, 10], [13, 14.5], [8.5, 13.5], [10.5, 11]], (x, y) => (x - y * 0.5 > 8 ? "9" : x - y * 0.5 > 5 ? "8" : "7"));
      line(9, 13, 12, 15, "o"); put(13, 14, "o"); put(14, 8, "o");
    });
    // 腕
    part(() => { line(13, 9, 11, 11, "I"); put(10, 11, "H"); });
    // 顔
    part(() => art(12, 2, ["pppo.", "ooIIo", "oIIKI", "oIIRI", ".oII."]), "m");
    // 波しぶき
    part(() => {
      for (let x = 2; x <= 19; x++) {
        const top = Math.round(17.4 + Math.sin(x / 1.6 - ph * 3) * 0.9);
        for (let y = top; y <= 19; y++) put(x, y, y === top ? "0" : y === top + 1 ? "9" : "8");
      }
    }, "6");
    for (let n = 0; n < 5; n++) {
      const k = (f + n * 5) % 16;
      const x = 12 + (n % 2 ? 1 : -0.4) * k * 0.45 + n % 3;
      const y = 17 - k * 0.6 + k * k * 0.035;
      over(() => put(x, y, k < 9 ? "9" : "8"));
    }
    if (f % 24 < 8) spark(11, 15, f % 24 < 4 ? 1 : 0, "o");
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ship_figurehead_8bit;
},
function(){
const darbuka_8bit = (() => {
  // 杯形太鼓ダラブッカ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", K: "#251728", b: "#a3162a", c: "#d02432",
    f: "#4a2418", g: "#733828", i: "#c67c42", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    p: "#fff09a", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff", B: "#636b85",
    C: "#939db5", D: "#c3ccdc", E: "#e9eff8", H: "#f2a877", I: "#ffcda0", Q: "#df5c8c",
    V: "#7d52b8", X: "#147c80", Z: "#a2f4dc"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }

  function scene(f) {
    const lit = Math.floor(f / 4) % 3;
    // 胴
    part(() => {
      const spans = [[9, 3, 17], [10, 3, 17], [11, 3, 17], [12, 3, 17], [13, 4, 16], [14, 6, 14], [15, 8, 12], [16, 8, 12], [17, 7, 13], [18, 5, 15], [19, 5, 15]];
      for (const [y, a, b] of spans) {
        for (let x = a; x <= b; x++) {
          const u = (x - a) / (b - a);
          put(x, y, u < 0.12 ? "C" : u < 0.3 ? "E" : u < 0.62 ? "D" : u < 0.85 ? "C" : "B");
        }
      }
    });
    for (const [y, a, b] of [[10, 3, 17], [14, 6, 14], [17, 7, 13]]) {
      rect(a, y, b - a + 1, 1, "o"); put(a, y, "p"); put(b, y, "m");
    }
    // 象嵌が順に光る
    [4, 7, 10, 13, 16].forEach((x, n) => {
      const on = n % 3 === lit;
      put(x, 11, on ? "Z" : "X"); put(x, 13, on ? "Z" : "X");
      put(x - 1, 12, on ? "Z" : "X"); put(x, 12, on ? "W" : "6"); put(x + 1, 12, on ? "Z" : "X");
    });
    for (let n = 0; n < 3; n++) put(8 + n * 2, 16, n === lit ? "p" : "b");
    // 皮
    part(() => ell(10, 7.5, 7.6, 2.6, "n"));
    ell(10, 7.3, 6.4, 1.7, "v");
    rect(8, 7, 4, 1, "u");
    // 打つ手
    part(() => { rect(17, 2, 2, 3, "7"); put(19, 2, "7"); put(19, 3, "6"); put(17, 4, "8"); });
    const tap = (n) => { const k = (f - n * 2 + 48) % 8; return k < 2 ? 2 : k === 2 || k === 7 ? 1 : 0; };
    part(() => {
      rect(13, 3, 4, 2, "I");
      for (let n = 0; n < 3; n++) line(13 + n, 3 + Math.floor(n / 2), 8 + n * 2, 4 + tap(n), n % 2 ? "H" : "I");
      put(15, 5, "H");
    }, "g");
    for (let n = 0; n < 3; n++) if ((f - n * 2 + 48) % 8 < 2) over(() => { put(6 + n * 2, 7, "o"); put(9 + n * 2, 7, "o"); });
    // 音符
    const note = (x, y, c) => over(() => art(x, y, ["." + c + c, "." + c + ".", c + c + "."]));
    note(2, Math.round(4 - (f % 24) / 12), "V");
    note(17, Math.round(17 - ((f + 12) % 24) / 6), "Q");
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return darbuka_8bit;
},
function(){
const sushi_rice_robot_8bit = (() => {
  // シャリ玉の成形ロボ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "3": "#379a52", "4": "#6cc656", "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6",
    "9": "#72bdf2", K: "#251728", b: "#a3162a", d: "#ec3d3c", h: "#9c5630", o: "#ffcb3d",
    t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff", B: "#636b85", C: "#939db5",
    D: "#c3ccdc", E: "#e9eff8", X: "#147c80", Z: "#a2f4dc"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    const c = f % 16;
    part(() => { rect(3, 9, 9, 10, "E"); rect(3, 9, 1, 10, "W"); rect(10, 10, 2, 9, "D"); rect(4, 19, 2, 1, "B"); rect(9, 19, 2, 1, "B"); });
    // 透明な米びつ
    part(() => { rect(4, 4, 7, 4, "0"); rect(5, 6, 5, 2, "v"); put(6, 5, "v"); put(8, 5, "v"); put(5, 7, "t"); put(8, 7, "t"); put(4, 4, "W"); put(4, 5, "W"); }, "7");
    part(() => { rect(3, 2, 9, 1, "9"); rect(3, 3, 9, 1, "7"); });
    part(() => rect(4, 8, 7, 1, "C"));
    // 操作部
    rect(4, 10, 6, 3, "6");
    for (let n = 0; n < 3; n++) put(4 + n * 2 + (n ? 0 : 1), 11, Math.floor(f / 8) % 3 === n ? "Z" : "X");
    put(5, 14, "d"); put(5, 15, "b"); put(8, 14, "4"); put(8, 15, "3");
    // 取り出し口
    part(() => { rect(12, 9, 5, 2, "E"); rect(13, 11, 4, 1, "D"); rect(14, 12, 2, 1, "B"); });
    // 回る皿
    part(() => { rect(10, 17, 10, 1, "W"); rect(9, 18, 11, 1, "E"); rect(11, 19, 8, 1, "C"); });
    for (let n = 0; n < 3; n++) put(10 + (Math.floor(f / 3) + n * 3) % 9, 18, "8");
    // シャリ玉
    const rice = (x, y) => part(() => art(x, y, [".vv.", "vWvu", "tvvt"]), "h");
    if (c < 9) { rice(10, 15); rice(16, 15); }
    else if (c < 12) { rice(11, 15); rice(16, 14); }
    else { rice(10, 15); rice(16, 15); }
    if (c < 7) rice(13, 13 + Math.max(0, c - 4));
    else rice(13, c < 9 ? 16 : 15);
    // 湯気
    over(() => {
      for (const [x0, off] of [[18, 0], [19, 12]]) {
        const k = (f + off) % 24;
        for (let n = 0; n < 3; n++) put(x0 + Math.sin((n * 2 + k) / 3) * 0.8, 12 - k / 4 - n, n < 2 ? "C" : "D");
      }
    });
    if (c >= 7 && c < 11) spark(18, 14, c < 9 ? 1 : 0, "o");
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sushi_rice_robot_8bit;
},
function(){
const light_box_8bit = (() => {
  // 絵を写すトレース台　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "8": "#3d86d6", "9": "#72bdf2", K: "#251728", y: "#453049", c: "#d02432",
    f: "#4a2418", i: "#c67c42", j: "#e8ab68", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    t: "#d8cbc6", u: "#f3e9da", W: "#ffffff", A: "#3b3f55", B: "#636b85", C: "#939db5",
    D: "#c3ccdc", E: "#e9eff8", R: "#ff94b4"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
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
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  // 輪郭を付けずに背面へ
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const prog = ease(f, 2, 38);
    const pulse = f % 24 < 12;
    // 台
    part(() => { rect(2, 18, 18, 1, "B"); rect(3, 19, 16, 1, "A"); });
    part(() => poly([[4.5, 4.5], [16.5, 4.5], [20, 18], [2, 18]], "D"));
    poly([[5.5, 5.5], [15.5, 5.5], [18.6, 17], [3.4, 17]], (x, y) => (pulse || (x + y) % 2 ? "0" : "E"));
    put(10, 18, "9"); put(11, 18, "9");
    // 紙
    poly([[5.8, 6.5], [15.2, 6.5], [17, 16.8], [4, 16.8]], "W");
    // 下絵（ねこ）
    const path = [];
    const stroke = (pts) => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 1; k <= n; k++) path.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
    };
    stroke([[7, 15], [6, 14], [6, 9], [8, 11], [12, 11], [14, 9], [14, 14], [12, 16], [8, 16], [7, 15]]);
    path.push([8, 13], [12, 13], [10, 14], [9, 15], [11, 15]);
    const done = Math.floor(prog * path.length);
    const fade = f >= 44;
    path.forEach(([x, y], i) => {
      if (i < done) put(x, y, fade && (x + y) % 2 ? "C" : "y");
      else if (i % 2) put(x, y, "9");
    });
    // 鉛筆
    const tip = done > 0 ? path[Math.min(path.length - 1, done - 1)] : path[0];
    const back = ease(f, 38, 47);
    const px = Math.round(tip[0] + (path[0][0] - tip[0]) * back + Math.sin(back * Math.PI) * 2);
    const py = Math.round(tip[1] + (path[0][1] - tip[1]) * back - Math.sin(back * Math.PI) * 2);
    part(() => {
      put(px, py, "y"); put(px + 1, py - 1, "j");
      for (let k = 2; k <= 3; k++) { put(px + k, py - k, "o"); put(px + k, py - k - 1, "p"); put(px + k + 1, py - k, "n"); }
      put(px + 4, py - 4, "C"); put(px + 4, py - 5, "R"); put(px + 5, py - 4, "R"); put(px + 5, py - 5, "R");
    });
    // 光の目盛り
    const blink = Math.floor(f / 4) % 2;
    under(() => {
      for (let k = 0; k < 4; k++) if ((k + blink) % 2) put(6 + k * 3, 2, "9");
      if (blink) { put(2, 9, "9"); put(19, 9, "9"); put(1, 13, "9"); put(20, 13, "9"); }
    });
    if (f >= 36 && f < 44) spark(5, 7, f < 40 ? 1 : 0, "9");
    if (f % 12 < 6) spark(17, 14, f % 12 < 3 ? 1 : 0, "8");
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return light_box_8bit;
},
function(){
const hydrogen_station_8bit = (() => {
  // 水素の充てんスタンド　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#98a2bf", "1": "#6d7290", "2": "#9aa3bd", "3": "#c8d0e0", "4": "#e8eef7", "5": "#ffffff", "7": "#34354a", "8": "#4e536e", "9": "#6f7796", K: "#251728", o: "#ffc234", B: "#1f7a45", D: "#74d06a", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff" };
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
    R(2, 18, 18, 2, "8");
    // 丸い貯蔵筒
    part(() => {
      M(12, 3, ["..455...", ".45543..", "45544332"]);
      R(12, 6, 8, 11, "3"); R(13, 6, 2, 11, "5"); R(18, 6, 2, 11, "2");
      R(12, 8, 8, 1, "H"); R(13, 8, 2, 1, "I");
      R(12, 15, 8, 1, "H"); R(13, 15, 2, 1, "I");
      M(14, 10, [".II.", "I5JI", "IJIH", ".HH."]);
      R(13, 17, 6, 1, "1");
    });
    R(15, 2, 2, 1, "0");
    // 給気機
    part(() => {
      R(2, 4, 8, 2, "I"); R(2, 4, 5, 1, "J");
      R(3, 6, 6, 12, "H"); R(3, 6, 1, 12, "I");
      R(4, 7, 4, 8, "7");
      R(4, 16, 2, 1, Math.floor(t * 6) >= 4 ? "D" : "B"); D(7, 16, "o");
    });
    const level = Math.min(4, Math.floor(t * 6));
    [[4, 13], [6, 11], [4, 9], [6, 7]].forEach((s, k) => {
      const on = k < level;
      R(s[0], s[1], 2, 2, on ? "I" : "8");
      if (on) D(s[0], s[1], "5");
    });
    // 脈打つ太いホース
    const hose = [[9, 11], [10, 12], [10, 13], [10, 14], [10, 15], [11, 16], [12, 15], [12, 14]];
    const pos = Math.floor((t * 2 % 1) * 10);
    part(() => {
      hose.forEach((q, k) => R(q[0], q[1], 1, 2, "9"));
      if (pos < hose.length) { const q = hose[pos]; R(q[0] - 1, q[1], 3, 2, "I"); D(q[0], q[1], "J"); }
    });
    if (level >= 4) { spark(19, 2, 1, "J", "5"); spark(11, 3, 1, "I", "5"); }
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
return hydrogen_station_8bit;
},
function(){
const ammit_8bit = (() => {
  // 魂を量る冥界獣アメミット　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#98a2bf", "3": "#c8d0e0", "5": "#ffffff", "8": "#4e536e", "9": "#6f7796", K: "#251728", a: "#6e0f1e", d: "#ec4a3c", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470", m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a", V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a" };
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
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const snap = f % 24;
    const open = snap < 10 ? Math.round(ease(snap / 8) * 2) : snap < 12 ? 2 : 0;
    // 尾と河馬の尻
    M(2, 9, ["hi.", "hg.", ".8.", ".8."]);
    part(() => {
      E(6, 15, 3.6, 4, "89900");
      R(3, 18, 3, 2, "8"); R(7, 18, 2, 2, "9"); D(4, 19, "3"); D(8, 19, "3");
    });
    // 獅子の胸とたてがみ
    part(() => {
      R(8, 14, 6, 4, "i"); R(8, 14, 1, 4, "h");
      R(8, 16, 2, 4, "h"); R(12, 16, 2, 4, "i"); R(10, 16, 2, 3, "g"); R(12, 19, 3, 1, "j"); R(8, 19, 3, 1, "j");
    });
    part(() => {
      E(10, 10.5 + bob, 4.3, 5, "Vww");
      E(10.5, 10.5 + bob, 2.8, 3.6, "XXY");
      for (const q of [[6, 8], [5, 11], [6, 14], [10, 16], [13, 14]]) D(q[0], q[1] + bob, "V");
    });
    // 鰐の頭
    if (open > 0) part(() => { R(12, 8 + bob, 7, open + 1, "a"); R(12, 9 + bob + open, 7, 1, "E"); D(18, 8 + bob, "5"); D(14, 8 + bob, "5"); });
    part(() => M(8, 2 + bob, [
      ".DD..........",
      "DpKD.........",
      "DDDDDDDDDDDD.",
      "CCCCCCCCCCKCC",
      "CCCCCCCCCCCC.",
      ".BBB5B5B5B5.."
    ].map(r => r.slice(0, 12))));
    if (open === 0) part(() => R(12, 8 + bob, 7, 1, "E"));
    // 天秤
    const tilt = Math.round(Math.sin(ph));
    part(() => { R(17, 13, 1, 6, "o"); R(15, 19, 5, 1, "n"); });
    L(15, 13 + tilt, 19, 13 - tilt, "p");
    D(17, 12, "q");
    R(14, 16 + tilt, 3, 1, "n"); D(15, 14 + tilt, "m"); D(15, 15 + tilt, "d");
    R(18, 16 - tilt, 2, 1, "n"); D(19, 14 - tilt, "m"); D(19, 15 - tilt, "5");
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
return ammit_8bit;
},
function(){
const bellhop_8bit = (() => {
  // ホテルのベルボーイ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#ffffff", "7": "#34354a", "8": "#4e536e", "9": "#6f7796", K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", f: "#4a2418", g: "#74391f", h: "#a35a2c", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", r: "#a85a48", u: "#ffd3ac", S: "#64a89a", T: "#9ad2bd", y: "#f27c8e" };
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
    const bow = ease(Math.sin(ph) * 1.3);
    const roll = Math.round(Math.sin(ph) * 0.8);
    // 真鍮の台車
    R(12 + roll, 6, 1, 11, "o"); R(18 + roll, 6, 1, 11, "n");
    M(12 + roll, 3, ["...p...", ".ppppp.", "p.....n"]);
    part(() => { R(13 + roll, 9, 5, 3, "S"); R(13 + roll, 9, 5, 1, "T"); R(14 + roll, 8, 3, 1, "8"); });
    part(() => { R(13 + roll, 13, 5, 4, "h"); R(14 + roll, 13, 1, 4, "f"); R(16 + roll, 13, 1, 4, "f"); D(15 + roll, 14, "p"); });
    part(() => R(12 + roll, 17, 7, 1, "o"));
    R(12 + roll, 18, 2, 2, "7"); R(17 + roll, 18, 2, 2, "7");
    // 脚と靴
    R(4, 16, 2, 3, "a"); R(7, 16, 2, 3, "b");
    R(3, 19, 3, 1, "8"); R(7, 19, 3, 1, "9");
    // お辞儀する上体
    const lean = Math.round(bow * 2), dip = Math.round(bow);
    part(() => {
      R(3 + dip, 11 + dip, 6, 5 - dip, "c"); R(3 + dip, 11 + dip, 1, 5 - dip, "b");
      D(5 + dip, 12 + dip, "p"); D(5 + dip, 14, "p"); R(3, 15, 6, 1, "o");
    });
    part(() => {
      M(3 + lean, 5 + dip, [
        "gggggg",
        "gguuuu",
        "guuKuK",
        "guyuuu",
        ".uuaa."
      ]);
      if (bow > 0.8) { D(6 + lean, 7 + dip, "r"); D(8 + lean, 7 + dip, "r"); }
    });
    part(() => M(3 + lean, 2 + dip, [".cccc.", ".dccc.", ".oopo."]));
    // 台車を押す腕
    part(() => { L(7 + dip, 12 + dip, 10 + roll, 12, "d"); D(11 + roll, 12, "5"); });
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
return bellhop_8bit;
},
function(){
const finger_frame_8bit = (() => {
  // 指で作る四角いフレーム　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "4": "#e8eef7", "5": "#ffffff", K: "#251728", b: "#a3162a", c: "#d02432", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff" };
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
    const b1 = Math.round(Math.max(0, Math.sin(ph * 2)));
    const b2 = Math.round(Math.max(0, Math.sin(ph * 2 - 1.2)));
    // 左手：人差し指が上、親指が右
    part(() => {
      R(3, 5 - b1, 3, 12 + b1, "t"); R(3, 5 - b1, 1, 12 + b1, "u");
      R(5, 15, 8 + b1, 3, "t"); R(5, 15, 8 + b1, 1, "u");
      R(3, 13, 5, 5, "t"); D(3, 13, "u"); D(4, 13, "u"); R(6, 13, 2, 1, "s"); R(6, 14, 3, 1, "u");
      R(4, 5 - b1, 1, 2, "v"); D(11 + b1, 16, "v"); D(12 + b1, 16, "v");
    });
    part(() => { M(2, 17, ["H4..", "HH4.", "GHH."]); });
    // 右手：人差し指が下、親指が左
    part(() => {
      R(16, 5, 3, 12 + b2, "t"); R(18, 5, 1, 12 + b2, "s");
      R(9 - b2, 4, 8 + b2, 3, "t"); R(9 - b2, 4, 8 + b2, 1, "u");
      R(14, 4, 5, 5, "t"); R(14, 8, 2, 1, "s"); R(13, 7, 3, 1, "u");
      R(17, 15 + b2, 1, 2, "v"); D(9 - b2, 5, "v"); D(10 - b2, 5, "v");
    });
    part(() => { M(16, 2, [".ccb", ".4cc", "..4c"]); });
    // 枠の中の白い光
    const sweep = Math.round(15 + ease(t * 1.6) * 14);
    if (t < 0.65) for (let y = 9; y <= 12; y++) { const x = sweep - y; if (x >= 8 && x <= 14) G(x, y, "J"); }
    const r = Math.round(Math.max(0, Math.sin(ph * 2 + 0.5)) * 2);
    spark(11, 11, r, "I", "5");
    if (r > 1) { G(8, 8, "J"); G(14, 13, "J"); }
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
return finger_frame_8bit;
},
function(){
const apple_bobbing_8bit = (() => {
  // りんごくわえ遊び　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "9": "#6f7796", K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62", f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470", t: "#f2b48c", u: "#ffd3ac", D: "#74d06a", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff", y: "#f27c8e", z: "#ffb4bc" };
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
    const dip = ease(Math.sin(ph) * 1.2);
    const slide = ease((dip - 0.35) / 0.5);
    const bob = (k) => Math.round(Math.sin(ph * 2 + k) * 0.7);
    part(() => { E(10.5, 14, 8.5, 2.6, "h"); R(3, 13, 16, 3, "H"); R(4, 12, 14, 1, "H"); });
    R(6, 13, 2, 1, "J"); R(13, 14, 2, 1, "J");
    const apple = (x, y) => { M(x, y, [".Df", "edc", "dcc", "ccb"]); D(x, y + 1, "z"); };
    apple(3, 11 + bob(1));
    apple(15, 11 + bob(3));
    apple(9 + Math.round(slide * 3), 11 + bob(0) - Math.round(Math.sin(slide * Math.PI)));
    // 顔が近づく
    const fy = Math.round(dip * 4);
    part(() => {
      M(6, 2 + fy, [
        "..hhhhhh..",
        ".hhjjhhhh.",
        ".hhhhhhhh.",
        ".huuhhuuh.",
        "tuuuuuuuut",
        ".uKuuuuKu.",
        ".yuuaauuy.",
        "..uuyyuu.."
      ]);
      if (slide > 0.5) { D(8, 6 + fy, "K"); D(13, 6 + fy, "K"); }
    });
    // 桶の胴
    part(() => {
      for (let y = 15; y <= 19; y++) {
        const inset = y < 17 ? 2 : y < 19 ? 3 : 4;
        for (let x = inset; x <= 21 - inset; x++) D(x, y, x % 4 === 1 ? "g" : x < 10 ? "j" : "i");
      }
      R(2, 15, 2, 1, "j"); R(18, 15, 2, 1, "i");
      R(3, 17, 16, 1, "9");
    });
    if (slide > 0.05 && dip > 0.35) {
      for (const d of [[5, -1, 5], [8, -0.3, 3], [15, 0.6, 4], [17, 1, 3]]) {
        const x = d[0] + d[1] * slide * 2, y = 12 - Math.sin(slide * 2.4) * d[2];
        G(x, y, "J"); G(x, y + 1, "I");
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
return apple_bobbing_8bit;
}
]);
