window.pixelBatch("5901-8bit",[
function(){
const egg_spoon_race_8bit = (() => {
  // スプーン卵運び競走　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", K: "#251728", b: "#a3162a", c: "#d02432",
    d: "#ec3d3c", g: "#733828", h: "#9c5630", o: "#ffcb3d", t: "#d8cbc6", v: "#fffaf0",
    W: "#ffffff", C: "#939db5", D: "#c3ccdc", H: "#f2a877", I: "#ffcda0", R: "#ff94b4"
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
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const step = Math.floor(f / 3) % 4;
    const bob = step % 2;
    const tip = ease(f, 14, 22) - ease(f, 27, 34);
    const save = ease(f, 19, 25) - ease(f, 30, 38);
    const sx = Math.round(save), sy = Math.round(save);
    // 脚（4コマで一歩）
    const legs = [
      [[8, 15, 11, 18], [7, 15, 4, 17]],
      [[8, 15, 9, 18], [7, 15, 6, 16]],
      [[8, 15, 5, 18], [7, 15, 10, 17]],
      [[8, 15, 7, 18], [7, 15, 9, 16]]
    ][step];
    legs.slice().reverse().forEach(([x0, y0, x1, y1], n) => {
      part(() => { line(x0, y0, x1, y1, n ? "I" : "H"); rect(x1, y1, 2, 1, "d"); });
    });
    part(() => { rect(5, 11 + bob, 6, 3, "v"); rect(7, 12 + bob, 2, 2, "o"); rect(5, 14 + bob, 6, 2, "7"); });
    part(() => art(3, 2 + bob, [
      "..hhhh..",
      ".hhhhhh.",
      "cccccccc",
      "hhhIIIII",
      "hhIIKIIK",
      "hhIIKIIK",
      ".gIRIIIR",
      "..IIIII."
    ]));
    put(2, 4 + bob + (step < 2 ? 0 : 1), "d"); put(2, 5 + bob - (step < 2 ? 0 : 1), "b");
    if (tip > 0.5) put(10, 8 + bob, "b");
    // 腕とスプーン
    const hx = 12 + sx, hy = 13 + bob + sy;
    part(() => { line(9, 11 + bob, 10, 13 + bob, "v"); line(10, 13 + bob, hx, hy, "I"); });
    part(() => { line(hx + 1, hy, hx + 2, hy, "C"); rect(hx + 2, hy, 4, 1, "D"); put(hx + 3, hy + 1, "C"); put(hx + 4, hy + 1, "C"); });
    // ぐらつく卵
    const jit = f > 14 && f < 34 ? f % 2 : 0;
    part(() => art(14 + Math.round(tip) + sx - jit, hy - 5 + Math.round(tip * 0.6), tip > 0.5
      ? [".vvv.", "vvWvv", "vvvvv", "ttvv.", ".tt.."]
      : [".vv.", "vWvv", "vvvv", "tvvt", ".tt."]));
    over(() => {
      if (tip > 0.25) { put(13, 3, "8"); put(13, 4, "9"); put(17, 4, "8"); }
      if (step < 2) { put(2, 12, "C"); put(3, 12, "C"); }
      else { put(2, 15, "C"); }
    });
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
return egg_spoon_race_8bit;
},
function(){
const recliner_sofa_8bit = (() => {
  // 足乗せ付きリクライニング椅子　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "8": "#3d86d6", K: "#251728", d: "#ec3d3c", f: "#4a2418", g: "#733828", h: "#9c5630",
    i: "#c67c42", j: "#e8ab68", o: "#ffcb3d", W: "#ffffff", B: "#636b85", D: "#c3ccdc"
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
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const o = ease(f, 8, 18) - ease(f, 32, 43);
    // 足置き（下向き → 前へせり出す）
    const a = o * 1.5;
    const ex = 15 + Math.sin(a) * 4, ey = 13 + Math.cos(a) * 4;
    if (o > 0.4) part(() => line(14, 17, (15 + ex) / 2, (13 + ey) / 2 + 1, "B"));
    part(() => { line(15, 13, ex, ey, "i"); line(14, 14, ex - 1, ey + 1, "g"); });
    // 背もたれ
    part(() => {
      for (let y = 3; y <= 13; y++) {
        const dx = -Math.round(o * (13 - y) * 0.3);
        const narrow = y === 3 ? 1 : 0;
        rect(4 + dx + narrow, y, 6 - narrow * 2, 1, "h");
        put(4 + dx + narrow, y, "i");
        put(9 + dx - narrow, y, "g");
      }
      const d = -Math.round(o * 2.4);
      rect(5 + d, 4, 3, 2, "i"); put(5 + d, 4, "j"); put(6 + d, 4, "j");
    });
    // 座面と台
    part(() => { rect(5, 13, 11, 5, "g"); rect(6, 18, 2, 1, "f"); rect(12, 18, 2, 1, "f"); });
    part(() => { rect(7, 12, 8, 1, "i"); });
    // 手前の肘掛け
    part(() => {
      rect(6, 11, 9, 2, "i"); rect(7, 11, 7, 1, "j");
      rect(6, 13, 8, 4, "h");
      rect(14, 10, 2, 3, "i"); put(14, 10, "j"); put(15, 12, "g");
    });
    // レバー
    const la = -0.6 + o * 1.5;
    const lx = 11 + Math.sin(la) * 3, ly = 16 - Math.cos(la) * 3;
    part(() => { line(11, 16, lx, ly, "D"); rect(Math.round(lx) - 1, Math.round(ly) - 1, 2, 2, "d"); });
    if (f > 8 && f < 15) spark(13, 7, 1, "o");
    if (f > 19 && f < 32) {
      const z = Math.floor((f - 19) / 4) % 2;
      over(() => art(14, 4 - z, ["888", "..8", ".8.", "888"]));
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
return recliner_sofa_8bit;
},
function(){
const cheese_foam_tea_8bit = (() => {
  // 塩チーズ泡のお茶　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "9": "#72bdf2", K: "#251728", c: "#d02432", h: "#9c5630", i: "#c67c42",
    n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0",
    W: "#ffffff", D: "#c3ccdc"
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
    const ph = f * Math.PI * 2 / 48;
    const sink = Math.round(Math.sin(ph));
    // ストロー
    part(() => {
      for (let k = 0; k < 5; k++) rect(13 + Math.floor(k * 0.7), 6 - k, 2, 1, k % 2 ? "v" : "c");
    });
    // グラス
    part(() => { rect(5, 6, 11, 11, "D"); rect(6, 17, 9, 2, "D"); });
    // お茶
    rect(6, 10, 9, 7, "n");
    rect(6, 10, 2, 7, "o");
    rect(13, 10, 2, 7, "h");
    rect(8, 15, 5, 2, "i");
    rect(7, 17, 7, 1, "h");
    // 氷
    const i1 = Math.round(Math.sin(ph + 1) * 0.7), i2 = Math.round(Math.sin(ph + 3) * 0.7);
    art(7, 12 + i1, ["pp.", "poo", ".oo"]);
    art(11, 13 + i2, [".p", "oo", "oo"]);
    // 泡の層と沈む筋
    const foam = 10 + sink;
    rect(6, 6, 9, foam - 6, "u");
    rect(6, foam - 1, 9, 1, "p");
    [[7, 0], [10, 16], [13, 30]].forEach(([x, off]) => {
      const k = (f + off) % 48;
      const len = Math.round(3 * (k < 36 ? k / 36 : (48 - k) / 12));
      rect(x, foam, 1, len, "p");
    });
    part(() => {
      rect(5, 5 + Math.max(0, sink), 11, 2, "u");
      rect(6, 4 + Math.max(0, sink), 8, 1, "v");
      rect(7, 5 + Math.max(0, sink), 4, 1, "W");
    }, "t");
    rect(6, 8, 1, 8, "W");
    put(14, 15, "0");
    [[7, 4], [11, 5], [14, 4]].forEach(([x, y], n) => {
      const k = (f + n * 8) % 24;
      if (k < 8) spark(x, y + Math.max(0, sink), k > 1 && k < 6 ? 1 : 0, "9");
    });
    put(5, 9 + Math.floor((f % 48) / 7), "9");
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
return cheese_foam_tea_8bit;
},
function(){
const whirligig_8bit = (() => {
  // 風で働く木の風車人形　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "3": "#379a52", "4": "#6cc656", "7": "#2a52a0", "8": "#3d86d6", K: "#251728", b: "#a3162a",
    c: "#d02432", d: "#ec3d3c", f: "#4a2418", h: "#9c5630", i: "#c67c42", j: "#e8ab68",
    n: "#cf8d1e", o: "#ffcb3d", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", C: "#939db5",
    E: "#e9eff8", I: "#ffcda0"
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

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 12));
    // 台座と柱
    part(() => { rect(9, 16, 2, 3, "h"); put(9, 16, "i"); put(9, 17, "i"); rect(7, 19, 7, 1, "i"); });
    // 風見の尾
    part(() => {
      line(5, 14, 4, 12, "h");
      poly([[5.5, 10], [1.5, 8 + sway], [3, 11], [1.5, 14 + sway], [5.5, 13]], (x, y) => (y < 11 ? "d" : "b"));
    });
    part(() => { rect(4, 15, 15, 1, "j"); rect(4, 16, 15, 1, "h"); });
    part(() => rect(5, 9, 1, 6, "h"));
    // 羽根（2コマごとに30度）
    const rot = (Math.floor(f / 2) % 3) * Math.PI / 6 + 0.25;
    part(() => {
      for (let k = 0; k < 4; k++) {
        const a = rot + k * Math.PI / 2;
        const ex = 5 + Math.cos(a) * 3.6, ey = 7 + Math.sin(a) * 3.6;
        line(5, 7, ex, ey, "h");
        rect(Math.round(ex - 0.5), Math.round(ey - 0.5), 2, 2, k % 2 ? "d" : "v");
      }
    });
    put(5, 7, "o");
    // 丸太
    part(() => { rect(17, 12, 3, 3, "h"); rect(17, 12, 3, 1, "j"); put(17, 13, "i"); });
    // 木こり（12コマで一振り）
    const c = f % 12;
    const lean = c >= 7 && c < 11 ? 1 : 0;
    part(() => {
      put(11, 14, "8"); put(11, 13, "7"); put(13, 14, "8"); put(13, 13, "8");
      rect(11 + lean, 10, 3, 3, "c"); put(11 + lean, 10, "b"); put(11 + lean, 11, "b");
    });
    part(() => art(10 + lean, 4, [".33..", "3333.", "44444", ".IKI.", ".Ihh.", "..h.."]));
    const pose = c < 6 ? 0 : c < 7 || c >= 11 ? 1 : 2;
    part(() => {
      if (pose === 0) {
        line(13, 10, 15, 8, "j"); line(15, 8, 16, 6, "j");
        art(15, 4, ["CC.", "ECC", ".E."]);
      } else if (pose === 1) {
        line(14, 10, 17, 9, "j");
        art(17, 8, ["CC", "CC", ".E"]);
      } else {
        line(14, 11, 17, 11, "j");
        art(16, 10, ["CC", "EE"]);
      }
    });
    part(() => { put(13 + lean, 11, "d"); put(14 + lean, pose === 0 ? 9 : pose === 1 ? 10 : 11, "I"); });
    if (c >= 8 && c < 11) {
      const d = c - 8;
      over(() => { put(15 - d, 8 - d, "j"); put(18, 8 - d, "i"); put(17 + (d > 1 ? 1 : 0), 7 - d, "o"); });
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
return whirligig_8bit;
},
function(){
const uneven_bars_8bit = (() => {
  // 段違い平行棒の回転　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "7": "#2a52a0", "8": "#3d86d6", K: "#251728", h: "#9c5630", n: "#cf8d1e", o: "#ffcb3d",
    p: "#fff09a", v: "#fffaf0", C: "#939db5", D: "#c3ccdc", H: "#f2a877", I: "#ffcda0",
    Q: "#df5c8c", R: "#ff94b4"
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
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const HX = 9, HY = 9, LX = 15, LY = 13, A0 = -1.75;
    // 支柱とマット
    line(HX, HY + 1, HX, 17, "C"); line(LX, LY + 1, LX, 17, "C");
    rect(2, 18, 18, 1, "8"); rect(2, 19, 18, 1, "7");
    // 大車輪 → 低い棒へ → 高い棒へ
    let gx, gy, a, bend = 0;
    if (f < 24) {
      gx = HX; gy = HY;
      a = A0 + Math.PI * 2 * ease(f, 0, 26);
      bend = 0.25 * Math.sin(a);
    } else if (f < 34) {
      const t = (f - 24) / 10;
      const a0 = A0 + Math.PI * 2 * ease(24, 0, 26);
      gx = HX + (LX - HX) * t; gy = HY + (LY - HY) * t - 5 * Math.sin(t * Math.PI);
      a = a0 + (Math.PI * 2 + 2.6 - a0) * t;
      bend = 1.4 * Math.sin(t * Math.PI);
    } else if (f < 38) {
      gx = LX; gy = LY;
      a = 2.6 + 0.3 * ease(f, 34, 38);
    } else {
      const t = (f - 38) / 10;
      gx = LX + (HX - LX) * t; gy = LY + (HY - LY) * t - 4 * Math.sin(t * Math.PI);
      a = 2.9 + (A0 + Math.PI * 2 - 2.9) * t;
      bend = -0.6 * Math.sin(t * Math.PI);
    }
    const sx = gx + Math.sin(a) * 2, sy = gy + Math.cos(a) * 2;
    const px = gx + Math.sin(a) * 4.8, py = gy + Math.cos(a) * 4.8;
    const ex = px + Math.sin(a + bend) * 3, ey = py + Math.cos(a + bend) * 3;
    const thick = (x0, y0, x1, y1, c) => {
      line(x0, y0, x1, y1, c);
      const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0);
      line(x0 + (steep ? 1 : 0), y0 + (steep ? 0 : 1), x1 + (steep ? 1 : 0), y1 + (steep ? 0 : 1), c);
    };
    part(() => {
      thick(px, py, ex, ey, "I"); put(ex, ey, "v");
      thick(sx, sy, px, py, "Q"); put(sx, sy, "R");
    });
    const hx = sx - Math.cos(a) * 2.8, hy = sy + Math.sin(a) * 2.8;
    part(() => art(Math.round(hx) - 1, Math.round(hy) - 1, [".hh.", "hhII", "hIKI", ".II."]));
    part(() => { line(gx, gy, sx, sy, "H"); });
    // 握っている棒
    part(() => { art(HX, HY, ["po", "on"]); art(LX, LY, ["po", "on"]); });
    const puff = (x, y, k) => {
      if (k < 0 || k > 6) return;
      over(() => {
        const r = 2 + k * 0.6;
        for (let n = 0; n < 6; n++) put(x + Math.cos(n * 1.05) * r, y + Math.sin(n * 1.05) * r * 0.7 + k * 0.3, n % 2 ? "C" : "D");
      });
    };
    puff(HX, HY, f - 24); puff(LX, LY, f - 34); puff(HX, HY, f < 6 ? f : -1);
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
return uneven_bars_8bit;
},
function(){
const princess_cake_8bit = (() => {
  // 緑の丸いプリンセスケーキ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72", K: "#251728", c: "#d02432",
    d: "#ec3d3c", j: "#e8ab68", o: "#ffcb3d", s: "#a99aa8", u: "#f3e9da", v: "#fffaf0",
    W: "#ffffff", C: "#939db5", E: "#e9eff8", P: "#a63468", Q: "#df5c8c", R: "#ff94b4"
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
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const o = ease(f, 8, 18) - ease(f, 34, 44);
    part(() => { rect(3, 16, 16, 1, "W"); rect(2, 17, 18, 1, "E"); rect(4, 18, 14, 1, "C"); });
    const cx = 9, cut = 11;
    const topY = (x) => Math.round(15 - 8.5 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x - cx) / 6.6, 2.4))));
    const green = (x, y) => {
      const v = -0.45 * (x - cx) / 6.5 - 0.6 * (y - 15) / 8.5;
      return v > 0.6 ? "5" : v > 0.05 ? "4" : v > -0.2 ? "3" : "2";
    };
    // 断面：マジパン・クリーム・赤い層・スポンジ
    const inside = (x, y) => (y - topY(x) < 1 ? "4" : y < 10 ? "v" : y === 10 ? "d" : y === 11 ? "j" : y === 12 ? "v" : y === 13 ? "c" : "j");
    const dome = (x0, x1, fill, dx, dy) => {
      for (let x = x0; x <= x1; x++) for (let y = topY(x); y <= 15; y++) put(x + dx, y + dy, fill(x, y));
    };
    part(() => {
      dome(3, cut - 1, green, 0, 0);
      if (o > 0.05) dome(cut - 3, cut - 1, inside, 0, 0);
      else dome(cut, 15, green, 0, 0);
    });
    if (o > 0.05) {
      const dx = Math.round(o * 3), dy = Math.round(o);
      part(() => { dome(cut, cut + 1, inside, dx, dy); dome(cut + 2, 15, green, dx, dy); });
    } else {
      rect(cut, topY(cut) + 1, 1, 15 - topY(cut), "3");
    }
    // 薔薇と葉
    part(() => { art(5, 6, ["33.", ".3."]); art(11, 6, [".33", ".3."]); });
    part(() => art(7, 3, [".RRR.", "RQPRR", "RPRQR", ".QQQ."]));
    put(8, 3, "v");
    // 生クリーム飾り
    for (let x = 4; x <= 13; x += 3) part(() => { put(x, 15, "W"); put(x + 1, 15, "u"); put(x, 14, "v"); }, "s");
    const k = f % 24;
    if (k < 8) spark(4, 6, k < 4 ? 1 : 0, "o");
    if (o > 0.9) spark(17, 6, f % 4 < 2 ? 1 : 0, "o");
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
return princess_cake_8bit;
},
function(){
const detection_eye_8bit = (() => {
  // 発見される度合いの目　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", y: "#453049", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", f: "#4a2418",
    i: "#c67c42", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", t: "#d8cbc6", u: "#f3e9da",
    v: "#fffaf0", W: "#ffffff", B: "#636b85", D: "#c3ccdc", E: "#e9eff8", w: "#ffa62e"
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
    const p = ease(f, 4, 30) - ease(f, 43, 47);
    const full = f >= 30 && f < 43;
    const sh = full ? (f % 2 ? 1 : -1) : 0;
    const cx = 10.5 + sh, cy = 10.5;
    // 外周ゲージ（上から時計回りに黄→橙→赤）
    part(() => {
      ell(cx, cy, 8.4, 8.4, (nx, ny) => {
        let a = (Math.atan2(ny, nx) + Math.PI / 2) / (Math.PI * 2);
        if (a < 0) a += 1;
        if (a <= p && p > 0.02) {
          if (full && f % 4 < 2) return "e";
          return p < 0.4 ? "o" : p < 0.7 ? "w" : "d";
        }
        return "B";
      });
    });
    part(() => ell(cx, cy, 5.8, 5.8, "y"));
    const open = ease(f, 6, 30) - ease(f, 42, 47);
    const h = 3.6 * open;
    const x0 = Math.round(cx - 4.5);
    if (h < 0.9) {
      art(x0, 10, ["E........E", ".EE....EE.", "...EEEE...", ".D..D...D."]);
    } else {
      for (let k = 0; k < 10; k++) {
        const u = (k - 4.5) / 5.2;
        const l = h * (1 - u * u);
        for (let y = Math.round(cy - l); y <= Math.floor(cy + l); y++) put(x0 + k, y, "v");
        put(x0 + k, Math.round(cy - l) - 1, "D");
      }
      const col = full ? "d" : p > 0.7 ? "c" : p > 0.4 ? "w" : "n";
      const ix = Math.round(cx - 1.5);
      for (let j = -2; j < 2; j++) {
        for (let i = 0; i < 4; i++) {
          const y = 11 + j;
          if (Math.abs(j + 0.5) < h) put(ix + i, y, (i === 1 || i === 2) && (j === -1 || j === 0) ? (full ? "p" : "K") : col);
        }
      }
      put(ix, 10, "W");
    }
    if (full) {
      spark(Math.round(cx - 2), 9, f % 4 < 2 ? 1 : 0, "o");
      over(() => {
        const c = f % 4 < 2 ? "d" : "o";
        for (const [x, y, dx, dy] of [[3, 3, 1, 1], [18, 3, -1, 1], [3, 18, 1, -1], [18, 18, -1, -1]]) {
          put(x + sh, y, c);
          if (f % 2) put(x + sh - dx, y - dy, c); else put(x + sh + dx, y + dy, c);
        }
      });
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
return detection_eye_8bit;
},
function(){
const monk_spade_8bit = (() => {
  // 武僧の月牙鏟　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "9": "#72bdf2", K: "#251728", c: "#d02432", h: "#9c5630", n: "#cf8d1e",
    o: "#ffcb3d", p: "#fff09a", W: "#ffffff", C: "#939db5", D: "#c3ccdc", E: "#e9eff8"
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
    const spin = Math.PI * 2 * ease(f, 14, 38);
    const a = -0.8 + spin;
    const jing = f < 14 || f >= 38 ? (Math.floor(f / 3) % 2 ? 1 : 0) : 0;
    const C = Math.cos(a), N2 = Math.sin(a);
    const local = (fn) => {
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const dx = x - 10.5, dy = y - 10.5;
          const c = fn(dx * C + dy * N2, -dx * N2 + dy * C);
          if (c) put(x, y, c);
        }
      }
    };
    // 柄
    part(() => local((u, v) => {
      if (Math.abs(u) > 6.2 || Math.abs(v) > 0.8) return "";
      if (Math.abs(u) > 3 && Math.abs(u) < 4.6) return "o";
      return Math.abs(u) < 1.8 ? "c" : "h";
    }));
    // 扇形の平刃
    part(() => local((u, v) => {
      if (u < 4.8 || u > 9 || Math.abs(v) > 0.8 + (u - 4.8) * 0.8) return "";
      return u > 7.6 ? "E" : v < 0 ? "D" : "C";
    }));
    // 三日月の刃
    part(() => local((u, v) => {
      const d1 = Math.hypot(u + 5.8, v), d2 = Math.hypot(u + 8.4, v);
      if (d1 > 3.9 || d2 < 3.3) return "";
      return v < 0 ? "E" : "C";
    }));
    // 金の輪
    const ring = (u, side) => {
      const x = Math.round(10.5 + u * C - side * 2.2 * N2 - 0.5);
      const y = Math.round(10.5 + u * N2 + side * 2.2 * C - 0.5) + jing * (side > 0 ? 1 : 0);
      part(() => art(x, y, ["pp", "on"]));
    };
    ring(3.8, 1); ring(-3.4, -1);
    if (spin > 0.3 && spin < 6) {
      over(() => {
        for (let k = 0; k < 7; k++) {
          const q = a - 0.4 - k * 0.14;
          const c = k < 3 ? "9" : "0";
          put(10.5 + Math.cos(q) * 8.8, 10.5 + Math.sin(q) * 8.8, c);
          put(10.5 - Math.cos(q) * 8.8, 10.5 - Math.sin(q) * 8.8, c);
        }
      });
    } else if (f % 12 < 5) {
      spark(17, 8, f % 12 < 3 ? 1 : 0, "o");
      over(() => { put(15, 16, "o"); put(17, 14, "o"); });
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
return monk_spade_8bit;
},
function(){
const chloroplast_8bit = (() => {
  // 光合成する葉緑体　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "8": "#3d86d6",
    K: "#251728", c: "#d02432", f: "#4a2418", i: "#c67c42", n: "#cf8d1e", o: "#ffcb3d",
    p: "#fff09a", t: "#d8cbc6", u: "#f3e9da", W: "#ffffff", r: "#eaff7c"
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
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    const b = Math.round(Math.sin(f * Math.PI / 24));
    part(() => ell(10.5, 13 + b, 8.6, 5.8, (nx, ny) => (nx + ny < -0.4 ? "4" : nx + ny > 0.6 ? "2" : "3")));
    ell(10.5, 13 + b, 7, 4.3, "2");
    // 円盤を重ねた柱
    [[4, 3], [8, 4], [12, 4], [16, 3]].forEach(([x, n], s) => {
      const lit = (f + 48 - s * 12) % 48 < 12;
      const bottom = (n === 4 ? 17 : 15) + b;
      for (let k = 0; k < n; k++) {
        rect(x - 1, bottom - k * 2, 3, 1, lit ? "r" : "4");
        rect(x - 1, bottom - k * 2 - 1, 3, 1, lit ? "4" : "1");
      }
      if (lit) spark(x + 1, bottom - n * 2 + 1, (f + 48 - s * 12) % 48 < 6 ? 1 : 0, "o");
      // 太陽の粒
      const q = (f + 58 - s * 12) % 48;
      if (q < 12) {
        const t = q / 11;
        over(() => {
          const px = 4 + (x - 4) * t, py = 5 + (bottom - n * 2 - 4) * t;
          put(px, py, "o"); put(px, py - 1, "p");
        });
      }
    });
    // 泡
    for (let n = 0; n < 3; n++) {
      const k = (f + n * 16) % 48;
      const x = 15 + n + Math.round(Math.sin(k / 5 + n)), y = 9 - k / 7;
      over(() => {
        if (k < 20) put(x, y, "8");
        else art(Math.round(x) - 1, Math.round(y), [".8.", "808", ".8."]);
      });
    }
    // 太陽
    part(() => art(3, 3, [".oo.", "opoo", "oonn", ".nn."]));
    over(() => {
      const k = Math.floor(f / 6) % 2;
      const rays = k ? [[2, 2], [7, 2], [2, 7]] : [[4, 1], [1, 4], [8, 4], [4, 8]];
      for (const [x, y] of rays) put(x, y, "n");
    });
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
return chloroplast_8bit;
},
function(){
const chef_toque_8bit = (() => {
  // 背高のコック帽　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", c: "#d02432", f: "#4a2418", i: "#c67c42", n: "#cf8d1e", o: "#ffcb3d",
    p: "#fff09a", s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    C: "#939db5", D: "#c3ccdc"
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
  // 輪郭を付けずに背面へ
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const s = Math.round(Math.sin(ph * 2)), q = Math.round(Math.sin(ph * 2 + 1.6) * 0.6);
    part(() => {
      ell(7 + s, 7.5 + q, 3.4, 3.4, (nx, ny) => (nx + ny > 0.6 ? "t" : "v"));
      ell(14 + s, 7.5 - q, 3.4, 3.4, (nx, ny) => (nx + ny > 0.3 ? "t" : "u"));
    });
    part(() => ell(10.5 + s, 6 - q * 0.5, 4.2, 3.9, (nx, ny) => (nx + ny > 0.7 ? "t" : nx + ny < -0.5 ? "W" : "v")), "s");
    // ひだのある胴
    part(() => {
      for (let y = 9; y <= 14; y++) {
        const dx = y < 12 ? s : 0;
        for (let x = 6; x <= 15; x++) put(x + dx, y, y > 9 && (x === 8 || x === 11 || x === 13) ? "t" : x < 9 ? "W" : x > 13 ? "u" : "v");
      }
    }, "s");
    // 帯
    part(() => { rect(6, 15, 10, 4, "W"); rect(6, 15, 10, 1, "t"); rect(13, 16, 3, 3, "u"); rect(15, 16, 1, 3, "t"); });
    // 湯気
    under(() => {
      for (const [x0, off] of [[3, 0], [18, 24]]) {
        const k = (f + off) % 48;
        const y = 17 - k / 4;
        for (let n = 0; n < 4; n++) put(x0 + Math.round(Math.sin((n * 2 + k) / 4)), y - n, n < 2 ? "C" : "D");
      }
    });
    [[3, 4, 0], [18, 3, 16], [18, 13, 32]].forEach(([x, y, off]) => {
      const k = (f + off) % 48;
      spark(x, y, k < 16 && k > 3 ? 1 : 0, "o", k < 20 ? "p" : "n");
    });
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
return chef_toque_8bit;
}
]);
