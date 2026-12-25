window.pixelBatch("4311-8bit",[
function(){
const musk_ox_8bit = (() => {
  // ジャコウウシ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 3: "#85809a", 4: "#b4b0c4", K: "#251728", W: "#ffffff", s: "#b9a5a8", t: "#d9c9bf",
    u: "#f3e6d2", v: "#fff6e6", j: "#ffc25a", A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const wind = k => Math.round(0.8 * wob(f, 3, k));
    const nod = Math.round(0.6 * wob(f, 1));
    // 脚
    for (const [x, c] of [[10, "t"], [13, "u"], [17, "t"], [19, "u"]]) {
      part(() => { rect(x, 17, 2, 3, c); rect(x, 20, 2, 1, "1"); });
    }
    // 胴と地面まで垂れる毛
    part(() => {
      ell(13, 11, 7.4, 6.5, "ABCD");
      for (let x = 8; x <= 19; x++) {
        const len = 16 + (x * 7) % 3;
        for (let y = 12; y <= len; y++) put(x + (y > 14 ? wind(x * 0.4) : 0), y, x % 3 === 0 ? "A" : x % 3 === 1 ? "B" : "C");
      }
      put(12, 7, "D"); put(13, 7, "j"); put(14, 7, "D"); put(17, 9, "D"); put(18, 10, "D");
    });
    // 顔と左右に曲がった角
    part(() => map(2, 9 + nod, [
      "...tvvvt...",
      ".ttvvsvvtt.",
      "vtBBBBBBBtv",
      "vtBKWBKWBtv",
      "v.ABBBBBA.v",
      "..A34443A..",
      "..A4K4K4A..",
      "..AB333BA..",
      "...A.A.A..."
    ]));
    // 白い息
    const t = f % 24;
    if (t < 16) {
      const x = 4 - Math.round(t / 8), y = 17 + nod + Math.round(t / 6);
      dot(x, y, "3"); dot(x - 1, y, "4");
      if (t > 4) { dot(x, y + 1, "4"); dot(x - 1, y - 1, "3"); }
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return musk_ox_8bit;
},
function(){
const japanese_pika_8bit = (() => {
  // エゾナキウサギ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6", 6: "#a85c48", 7: "#d98c68",
    K: "#251728", W: "#ffffff", u: "#f3e6d2", a: "#6e0f1e", j: "#ffc25a", A: "#3a1c1e", B: "#5e2f22",
    C: "#8a4a2a", D: "#b86e38", E: "#e09c5a", H: "#3a9a3e", I: "#6cc24a", N: "#3468c8", O: "#52a0ea",
    Y: "#ff96b4"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    // 岩
    map(2, 16, [
      "...444444444444.....",
      ".44455444444455443..",
      "4HI3333333333333HI3.",
      "3333333323333333322.",
      ".222222221222222221."
    ]);
    const t = f % 24;
    const hop = t < 12 ? Math.round(2 * Math.sin(t / 12 * Math.PI)) : 0;
    const call = t >= 2 && t < 11;
    const y0 = 6 - hop;
    part(() => map(3, y0, [
      ".DDD....DDD.....",
      "D676D..D676D....",
      "D67DDDDDD76D....",
      ".DjjEEEEEDDD....",
      "DjEEEEEEEEDDCC..",
      "DEKWEEEKWEEDDDC.",
      "DEKKEEEKKEEDDDC.",
      "DYuuuAuuuYDDDDC.",
      ".uuuuuuuuEDDDCB.",
      "..uuuuuuEEDDCB..",
      "..DuuDuuDDEEB..."
    ]));
    if (call) {
      // ぴいっと鳴く
      map(7, y0 + 8, ["aaa", "aYa"]);
      const r = t % 4 < 2 ? 0 : 1;
      dot(2 - r + 1, y0, "N"); dot(2 - r, y0 - 1, "N");
      dot(1, y0 + 4, "N"); dot(2, y0 + 4, "O");
      part(() => map(18, 2, [".NO", ".N.", "NN.", "NN."]));
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return japanese_pika_8bit;
},
function(){
const horned_frog_8bit = (() => {
  // ベルツノガエル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6", a: "#6e0f1e", n: "#cf8d1e",
    p: "#ffe870", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", G: "#236b38", H: "#3a9a3e", I: "#6cc24a",
    Y: "#ff96b4"
  };
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const t = f % 48;
    const open = t >= 20 && t < 36 ? Math.round(5 * Math.sin((t - 20) / 16 * Math.PI)) : 0;
    const puff = t < 20 && Math.abs(wob(f, 4)) > 0.7 ? 1 : 0;
    const up = Math.round(open * 0.5);
    // 後ろ足
    for (const x of [5, 18]) part(() => { ell(x, 16, 2.6, 3, "GHI"); rect(x - 2, 19, 5, 1, "H"); });
    // 丸い体
    part(() => ell(11.5, 14, 8.4, 6, "GHHI"));
    // 角と目
    part(() => map(3, 4 - up, [
      "D................D",
      "DD..............DD",
      ".DHIIH......HIIHD.",
      ".HnppnH....HnppnH.",
      ".HnKWnHHHHHHnKWnH.",
      ".HnKKnHIIIIHnKKnH.",
      "..HHHHICBBCIHHHH..",
      "......ICCCCI......"
    ]));
    put(4, 14 - up, "C"); put(4, 15 - up, "B"); put(5, 15 - up, "C");
    put(19, 14 - up, "C"); put(19, 15 - up, "B"); put(18, 15 - up, "C");
    // 喉と腹
    part(() => ell(11.5, 17, 5.5 + puff, 2.4 + puff, "tuvv"));
    // 大きな口
    if (open > 1) {
      part(() => {
        ell(11.5, 13.5, 7.2, open * 0.8 + 0.6, "a");
        ell(11.5, 14 + open * 0.35, 3.6, open * 0.3, "Y");
        put(7, 14 - open * 0.7, "v"); put(16, 14 - open * 0.7, "v");
      });
    } else {
      line(6, 14, 17, 14, "K");
      put(5, 13, "K"); put(18, 13, "K");
    }
    // 前足
    for (const x of [6, 16]) part(() => { rect(x, 17, 2, 3, "H"); rect(x - 1, 20, 4, 1, "I"); });
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    return canvas;
  };
})();
return horned_frog_8bit;
},
function(){
const blue_footed_booby_8bit = (() => {
  // アオアシカツオドリ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", K: "#251728", W: "#ffffff", s: "#b9a5a8", t: "#d9c9bf",
    v: "#fff6e6", p: "#ffe870", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", O: "#52a0ea", P: "#a4daff",
    R: "#14808a", S: "#22b8b4", T: "#6ce4d4"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const s = wob(f, 3);
    const lL = Math.round(Math.max(0, s) * 3), lR = Math.round(Math.max(0, -s) * 3);
    const sway = Math.round(s * 0.7);
    const flap = Math.abs(s) > 0.6 ? 1 : 0;
    // 尾
    part(() => map(15, 13, ["CB..", "CCB.", ".CCB", "..BB"]));
    const leg = (x, lift, rows) => {
      part(() => rect(x === 4 ? 9 : 13, 15, 2, 4 - lift, "R"));
      part(() => map(x, 18 - lift, rows));
    };
    leg(4, lL, ["....SSS.", "..STSTS.", "SSTSSTS.", "S.SS.SS."]);
    leg(12, lR, [".SSS....", ".STSTS..", ".STSSTSS", ".SS.SS.S"]);
    // 体
    part(() => ell(11.5 + sway, 11.5, 4.6, 5.4, "stvvW"));
    // 茶色の翼
    part(() => map(5 + sway - flap, 10, [".CC", "CCC", "CDC", "CCC", "CCC", "CB.", "B..", "B.."]));
    part(() => map(16 + sway + flap, 10, ["CC.", "CCC", "CDC", "CCC", "CCC", ".BC", "..B", "..B"]));
    // 顔と長いくちばし
    part(() => map(8 + sway * 2, 3, [
      "..vvvv..",
      ".vDvDvv.",
      "vvDvDvvv",
      "vpK33Kpv",
      "vpp34ppv",
      ".vv34vv.",
      "...34...",
      "...32..."
    ]));
    if (f % 16 < 8) star(3, 5, "O", "P");
    else star(20, 7, "O", "P");
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return blue_footed_booby_8bit;
},
function(){
const oriental_stork_8bit = (() => {
  // コウノトリ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 2: "#5a5468", K: "#251728", W: "#ffffff", s: "#b9a5a8", t: "#d9c9bf", v: "#fff6e6",
    d: "#ec3d3c", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a", N: "#3468c8", O: "#52a0ea"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const t = f % 48;
    const ease = v => v * v * (3 - 2 * v);
    const bend = t < 10 ? 0 : t < 20 ? ease((t - 10) / 10) : t < 36 ? 1 : t < 46 ? 1 - ease((t - 36) / 10) : 0;
    const clack = (t >= 20 && t < 36 && t % 4 < 2) || (t < 8 && t % 4 < 2);
    const mix = (a, b) => a + (b - a) * bend;
    // 長い赤い脚
    for (const x of [11, 15]) part(() => { line(x, 14, x - 1, 16, "d"); line(x - 1, 16, x, 18, "d"); });
    // 黒い風切り羽と白い体
    part(() => map(14, 10, ["1111...", "121211.", "1111121", ".11.11."]));
    part(() => ell(12.5, 11.5, 5, 3.2, "stvvW"));
    const mx = Math.round(mix(8, 10)), my = Math.round(mix(8, 6));
    const hx = Math.round(mix(8, 11)), hy = Math.round(mix(5, 4));
    part(() => {
      line(10, 11, mx, my, "v"); line(9, 11, mx - 1, my, "v");
      line(mx, my, hx, hy, "v"); line(mx - 1, my, hx - 1, hy, "v");
      ell(hx - 0.5, hy, 2, 1.8, "vvW");
    });
    // 長いくちばし
    const ang = mix(Math.PI * 0.86, -Math.PI * 0.14);
    const bx = hx - 0.5 + Math.cos(ang) * 2, by = hy + Math.sin(ang) * 2;
    const low = ang - (bend > 0.5 ? 0.3 : -0.3);
    const beak = (x0, y0, a, len) => {
      for (let k = 0; k <= 6; k++) {
        const u = k / 6;
        dot(x0 + (hx + Math.cos(a) * len - x0) * u, y0 + (hy + Math.sin(a) * len - y0) * u, "1");
      }
    };
    beak(bx, by, ang, 7);
    if (clack) beak(bx, by + 1, low, 6);
    put(hx - 1, hy, "K"); put(hx, hy, "d"); put(hx - 1, hy - 1, "d");
    // 巣
    part(() => map(3, 18, [
      ".DCEDCDBECDCEDC.D.",
      "CDBCEBCDCBDCEBCBC.",
      "..BBCBBBCBBCBBBB.."
    ]));
    for (const x of [10, 14]) put(x, 17, "d");
    if (clack) {
      const x = hx + Math.cos(ang) * 8, y = hy + Math.sin(ang) * 8;
      if (bend > 0.5) { dot(x + 1, y - 1, "O"); dot(x + 1, y + 2, "O"); dot(x + 2, y + 3, "N"); }
      else { dot(x, y - 2, "O"); dot(x + 1, y - 3, "N"); dot(x, y + 2, "O"); }
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return oriental_stork_8bit;
},
function(){
const japanese_bell_cricket_8bit = (() => {
  // スズムシ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", K: "#251728", W: "#ffffff", u: "#f3e6d2", v: "#fff6e6", j: "#ffc25a", A: "#3a1c1e",
    B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a", N: "#3468c8", O: "#52a0ea"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const chirp = f % 24 < 18;
    const q = chirp ? f % 2 : 0;
    const raise = chirp ? 0 : 1;
    // 奥の脚
    part(() => { line(13, 17, 18, 12, "A"); line(18, 12, 20, 19, "A"); });
    // 扇のように立てた翅
    part(() => {
      ell(13.5 + q, 9 + raise, 6.2, 6, "CDEj");
      line(10, 14, 11 + q, 6 + raise, "C"); line(11, 14, 15 + q, 5 + raise, "C"); line(12, 14, 19 + q, 8 + raise, "C");
      ell(15 + q, 9 + raise, 2, 1.8, "C"); put(15 + q, 9 + raise, "j");
    });
    // 平たい体と頭
    part(() => map(7, 14, [
      ".BBBBBBBBB....",
      "BCCBCCBCCBBBB.",
      "BBKBBKBBKBA.BB",
      ".AAAAAAAAA...."
    ]));
    part(() => map(3, 12, [
      ".1BBB.",
      "1BWKBB",
      "1BKKBA",
      ".BBBA.",
      ".u...."
    ]));
    put(3, 17, "v");
    // 脚
    part(() => { line(8, 18, 5, 20, "B"); line(5, 20, 3, 20, "B"); });
    part(() => { line(11, 18, 12, 20, "B"); line(12, 20, 14, 20, "B"); });
    // 白い触角（明るい背景でも見えるよう縁取り）
    const sw = Math.round(wob(f, 2));
    line(4, 11, 3, 7, "W"); line(3, 7, 3 + sw, 3, "W");
    line(6, 11, 7, 7, "W"); line(7, 7, 9 + sw, 3, "W");
    // 音の線
    if (chirp) {
      const r = Math.floor((f % 6) / 2);
      dot(17, 2 + (r === 0 ? 1 : 0), "O"); dot(18, 3, "N");
      if (r > 0) { dot(19, 1, "O"); dot(20, 2, "N"); dot(20, 3, "N"); }
      if (r > 1) { dot(13, 1, "N"); dot(12, 2, "O"); dot(12, 3, "O"); }
      const y = 18 - Math.floor((f % 12) / 4);
      dot(19, y - 1, "N"); dot(19, y - 2, "N"); dot(20, y - 2, "O"), dot(18, y, "N"); dot(19, y, "N");
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return japanese_bell_cricket_8bit;
},
function(){
const weevil_8bit = (() => {
  // ゾウムシ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", K: "#251728", W: "#ffffff", j: "#ffc25a", q: "#fff8c0", A: "#3a1c1e", B: "#5e2f22",
    C: "#8a4a2a", D: "#b86e38", E: "#e09c5a", Q: "#0e4a58", R: "#14808a", S: "#22b8b4", T: "#6ce4d4",
    U: "#d0fff4"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const nose = wob(f, 3);
    const step = Math.round(wob(f, 6));
    const bob = Math.round(Math.abs(wob(f, 6)));
    // どんぐり
    part(() => map(4, 17, [
      ".DEjjEEEEDDD",
      "DEqEEEEEEDDC",
      "CDEEEEEDDDCC",
      ".CCDDDDCCCB."
    ]));
    part(() => map(15, 16, [
      ".CBCB.",
      "BCACAB",
      "CACACA",
      "BCACAB",
      ".BBBB."
    ]));
    // 脚
    part(() => { line(10, 13, 8 + step, 16, "R"); });
    part(() => { line(14, 14, 14 - step, 16, "R"); });
    part(() => { line(17, 13, 19 + step, 15, "R"); });
    // 青緑に輝く丸い腹
    part(() => {
      ell(14.5, 10 - bob, 6, 5.4, "QRSTU");
      line(14, 6 - bob, 13, 14 - bob, "R"); line(18, 7 - bob, 18, 13 - bob, "R");
      put(12, 7 - bob, "W"); put(12, 8 - bob, "U");
    });
    // 象の鼻のような長い口先
    const tx = 3, ty = 15 + Math.round(nose * 2), my = 11 + Math.round(nose);
    part(() => {
      line(8, 10 - bob, 4, my, "S"); line(8, 11 - bob, 4, my + 1, "R");
      line(4, my, tx - 1, ty, "S"); line(4, my + 1, tx, ty, "R");
    });
    part(() => map(7, 8 - bob, [".TTS.", "TKWSS", "SKKSR", ".SRR."]));
    // 折れた触角
    const a = Math.round(nose * 0.7);
    line(5, 10 - bob, 3, 8, "1"); line(3, 8, 4 + a, 5, "1"); rect(3 + a, 4, 2, 2, "S");
    line(9, 7 - bob, 8, 5, "1"); line(8, 5, 10 + a, 3, "1"); rect(10 + a, 2, 2, 2, "S");
    if (f % 16 < 6) star(20, 4, "T", "U");
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return weevil_8bit;
},
function(){
const sea_pen_8bit = (() => {
  // ウミエラ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    4: "#b4b0c4", K: "#251728", v: "#fff6e6", h: "#ea7424", i: "#ff9c32", j: "#ffc25a", p: "#ffe870",
    q: "#fff8c0", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a", O: "#52a0ea", T: "#6ce4d4", X: "#e0608c"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const bend = y => 11.5 + wob(f, 2, -(19 - y) / 17 * 2.2) * 1.4 * (19 - y) / 17;
    // 羽状の枝
    [[5, 3], [8, 5], [11, 7], [14, 7], [17, 5]].forEach(([y, len], k) => {
      const glow = (Math.floor(f / 3) + k) % 8;
      for (const d of [-1, 1]) {
        const x = Math.round(bend(y) + d * 0.5);
        const wave = Math.round(wob(f, 3, -k * 0.6 + (d > 0 ? 1.2 : 0)) * 0.7);
        const mx = x + d * Math.ceil(len * 0.6), ex = x + d * len;
        const ey = y - Math.round(len * 0.45) + wave;
        line(x, y, mx, y - 1, "i"); line(mx, y - 1, ex, ey, glow < 2 ? "q" : "j");
        line(x, y + 1, mx, y, "h");
        if (glow === 0) dot(ex + d, ey - 1, "p");
      }
    });
    // 軸
    for (let y = 3; y <= 19; y++) {
      put(bend(y), y, y % 3 === 0 ? "p" : "j");
      if (y > 4) put(bend(y) + 1, y, "h");
    }
    // 砂地
    part(() => map(3, 19, [
      "..DEjvvjjEEDD...",
      "DEjE4EjvjEEXXDDC",
      ".CDDDDEEDDDDDC.."
    ]));
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 13) % 48;
      const x = [3, 20, 5, 19][k], y = [12, 11, 6, 5][k] - Math.floor(t / 10);
      if (t < 30) dot(x, y, t % 10 < 5 ? "O" : "T");
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return sea_pen_8bit;
},
function(){
const glyptodon_8bit = (() => {
  // グリプトドン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", t: "#d9c9bf", u: "#f3e6d2", j: "#ffc25a", p: "#ffe870", A: "#3a1c1e",
    B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const tail = wob(f, 2);
    const out = Math.round(1 + wob(f, 1, -Math.PI / 2));
    for (const x of [8, 14]) part(() => { rect(x, 17, 3, 3, "B"); rect(x, 20, 3, 1, "u"); });
    // 甲羅
    part(() => map(7, 5, [
      "...EEEEE...",
      ".EEjBEEBDD.",
      ".BjEBDEBDB.",
      "EEBDDBDDBDC",
      "BBDEBBDEBBC",
      "DDBDDBDDBCB",
      "DDBDDBDDBCB",
      "DBDCBBDCBDB",
      "CBDDBDDBCCB",
      ".CBCCBCCBB.",
      ".uEuEuEuEu."
    ]));
    // とげ付きの尾
    const ey = 11 + Math.round(tail * 2);
    part(() => { line(16, 16, 18, ey + 1, "D"); line(17, 17, 19, ey + 2, "C"); });
    part(() => {
      map(17, ey - 1, ["DED", "CDD", "BCC"]);
      put(18, ey - 2, "u"); put(20, ey, "u"); put(16, ey - 1, "u"); put(20, ey - 2, "u");
    });
    for (const x of [6, 12]) part(() => { rect(x, 17, 3, 3, "D"); rect(x, 20, 3, 1, "u"); put(x + 1, 20, "t"); });
    // 出し入れする頭
    part(() => map(4 - out, 11, [
      "..DDD..",
      ".DjEED.",
      "DEKWED.",
      "DEKKEDD",
      "DEEEEDD",
      ".AAAD..",
      "..CC..."
    ]));
    if (f % 24 < 8) star(18, 4, "p", "W");
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return glyptodon_8bit;
},
function(){
const iguanodon_8bit = (() => {
  // イグアノドン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", t: "#d9c9bf", u: "#f3e6d2", v: "#fff6e6", o: "#ffcb3d", p: "#ffe870",
    F: "#17402c", G: "#236b38", H: "#3a9a3e", I: "#6cc24a"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const tail = wob(f, 2);
    const wave = Math.round(wob(f, 4));
    const b = Math.round(wob(f, 2, 1) * 0.6);
    // 尾
    part(() => {
      const ey = 10 + Math.round(tail * 2);
      line(13, 15, 18, 17, "H"); line(13, 16, 18, 18, "H"); line(13, 17, 18, 19, "G");
      line(18, 17, 20, 15, "H"); line(18, 18, 20, 16, "G");
      line(20, 15, 20 + Math.min(0, Math.round(tail * 0.7)), ey, "H");
    });
    // 奥の脚
    part(() => map(12, 16, ["HHG.", "HGG.", ".GG.", "uGG."]));
    // 胴と首
    part(() => {
      ell(12, 13.5 + b * 0.5, 4.4, 5, "GHI");
      line(10, 11, 8, 7, "H"); line(11, 11, 10, 6, "H"); line(12, 11, 11, 7, "I");
      line(9, 10, 9, 16, "o"); line(10, 11, 10, 17, "o"); line(8, 11, 8, 14, "p");
      put(14, 11, "F"); put(15, 13, "F"); put(13, 9, "F");
    });
    // 頭
    part(() => map(3, 3, [
      "....HIIH..",
      "..HIIpKIH.",
      "tuHIIpKIHH",
      "uuHHHHHHHG",
      "tFFFFHHHG.",
      ".GGGHHG..."
    ]));
    // 手前の脚
    part(() => map(7, 16, [".HIIH", "HIHHG", ".HHG.", ".HG..", "uHHG."]));
    // 親指の突起を立てて振る腕
    part(() => { line(11, 11, 8, 15, "I"); line(8, 15, 4, 13 + wave, "I"); line(11, 12, 8, 16, "H"); });
    part(() => map(2, 12 + wave, ["III", "IIH", "HH."]));
    part(() => map(2, 9 + wave, ["v.", "vv", "vu"]));
    if (f % 12 < 6) star(4, 19, "p", "W");
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return iguanodon_8bit;
}
]);
