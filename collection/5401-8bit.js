window.pixelBatch("5401-8bit",[
function(){
const rakugan_8bit = (() => {
  // 四季の落雁　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, P[row[i]]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const P = { y: "#f2c95c", L: "#fff3b8", o: "#e09a30", m: "#ff9a5a", M: "#ffc08a", s: "#c95a2c", p: "#ffb4c8", P: "#ffdce4", g: "#b8e8b4", G: "#e4fadc", d: "#5c9a6e" };

  function scene(f) {
    // 朱の塗り盆
    for (let y = 2; y <= 19; y++) {
      const w = y < 8 ? 1 : 0;
      rect(2 + w, y, 18 - w * 2, 1, y > 17 ? "#6e1522" : "#b42c30");
    }
    rect(4, 3, 14, 1, "#e8605a");
    // 菊・紅葉・梅
    art([".yLLy.", "yLyyLy", "LyooyL", "LyooyL", "yLyyLy", ".yyyy."], 4, 4);
    art(["..mm..", "m.Mm.m", "mmMmmm", ".mmmm.", "mmssmm", "m.ss.m"], 12, 4);
    art(["..PP..", "ppPPpp", "pPyypp", ".pyyp.", ".pppp.", ".pp.pp"], 4, 11);
    // 緑の一つがほろりと割れる
    const open = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : f < 44 ? 1 - (f - 36) / 8 : 0;
    const gap = Math.round(open);
    art([".gG", "ggG", "gGy", "dgy", "dgg", ".dd"], 12 - gap, 11);
    art(["Gg.", "Ggg", "yGg", "ygd", "ggd", "d.."], 15 + gap, 11 + gap);
    // 粉
    if (f >= 10 && f < 40) {
      for (let k = 0; k < 4; k++) {
        const q = Math.min(1, (f - 10 - k * 3) / 10);
        if (q >= 0) dot(14 + (k % 2) + (k > 1 ? 1 : 0), 14 + q * (3 + k % 3), k % 2 ? "#e4fadc" : "#ffffff");
      }
    }
    const s = f % 16;
    const spots = [[6, 5], [15, 5], [6, 12]];
    if (s < 6) spark(spots[Math.floor(f / 16)][0], spots[Math.floor(f / 16)][1], [0, 1, 2, 2, 1, 0][s]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return rakugan_8bit;
},
function(){
const sawachi_platter_8bit = (() => {
  // 豪快な皿鉢料理　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, P[row[i]]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const P = { d: "#14522c", v: "#58b858", o: "#ee9e30", O: "#ffc456", b: "#9a5214", r: "#e8402c", R: "#ff9a80", w: "#fffdf0", a: "#ff7a3c", t: "#c4243c", y: "#ffcc30", k: "#d8404c", K: "#5a1c20", n: "#1c3424" };

  function scene(f, t, ph) {
    // 藍の大皿
    disc(10.5, 14, 8.6, 5.6, "#2a449a");
    disc(10.5, 13.4, 8, 4.8, "#3e62c4");
    disc(10.5, 13.2, 6.4, 3.8, "#f4f8ff");
    for (const q of [[3, 13], [4, 16], [8, 18], [13, 18], [17, 16], [18, 13]]) put(q[0], q[1], "#e8f0ff");
    // 大葉・海老・揚げ物・果物
    art(["dvv.", "vvvd", ".vd."], 4, 9);
    art(["rr..", ".rO.", "..oO", "...o"], 4, 4);
    art([".OOo.OOo.", "OoooOooob", "ooobooobb", ".bb...bb."], 7, 7);
    art([".OOo", "Oooo", "oobb"], 9, 5);
    art([".ooo.", "owOwo", "oOwOo", "owOwo", ".ooo."], 13, 6);
    art(["Rr", "rr"], 16, 11);
    // 鰹のたたき
    for (let k = 0; k < 3; k++) art(["Kk.", "kRk", ".kK"], 4 + k * 3, 12 + k);
    // 寿司
    art(["aaa", "www"], 12, 12);
    art(["ttt", "www"], 15, 14);
    art(["yny", "wnw"], 13, 16);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const q = (t * 2 + k / 3) % 1;
      const y = 6 - q * 4;
      const x = [8, 13, 17][k] + Math.round(Math.sin(ph * 2 + k));
      dot(x, y, "#ffffff"); dot(x, y + 1, "#c8d4ea");
    }
    const s = f % 12;
    const spots = [[6, 13], [15, 7], [13, 12], [10, 6]];
    if (s < 6) spark(spots[Math.floor(f / 12)][0], spots[Math.floor(f / 12)][1], [0, 1, 2, 2, 1, 0][s]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return sawachi_platter_8bit;
},
function(){
const traction_frame_8bit = (() => {
  // 脚の牽引装置　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f, t, ph) {
    const sw = Math.round(Math.sin(ph * 2));
    const bob = Math.round(Math.sin(ph * 2 + 1) * 0.6);
    // 支柱と上枠
    part(() => {
      rect(2, 2, 18, 2, "#8fa0bc"); rect(2, 2, 18, 1, "#d8e4f4");
      rect(2, 4, 2, 16, "#8fa0bc"); rect(2, 4, 1, 16, "#d8e4f4");
    });
    // ベッドと枕
    part(() => {
      rect(5, 16, 14, 2, "#d4e4f8"); rect(5, 16, 14, 1, "#ffffff"); rect(5, 18, 14, 1, "#6c80a6");
      put(6, 19, "#6c80a6"); put(17, 19, "#6c80a6");
      rect(5, 14, 3, 2, "#9ab4d8");
    });
    // 吊り紐と滑車
    for (let y = 6; y < 10 + bob; y++) dot(10, y, "#c89a5c");
    for (let y = 6; y < 7 + bob; y++) dot(15, y, "#c89a5c");
    for (const x of [10, 15]) {
      rect(x - 1, 4, 3, 2, "#46567a"); put(x, 4, "#d8e4f4");
      dot(x + (f % 8 < 4 ? -1 : 1), 5, "#ffffff");
    }
    // 包帯の脚
    part(() => {
      const leg = [[7, 13], [8, 12], [9, 11], [10, 11], [11, 10], [12, 10], [13, 9], [14, 8]];
      leg.forEach((p, i) => {
        const b = i < 2 ? 0 : bob;
        rect(p[0], p[1] + b, 2, 3, "#fff6e4");
        put(p[0], p[1] + 2 + b, "#d8c8b0");
        if (i === 2 || i === 5) put(p[0] + 1, p[1] + 1 + b, "#d8c8b0");
      });
      rect(15, 7 + bob, 2, 4, "#ffcda4"); put(16, 7 + bob, "#eaa87c"); put(16, 9 + bob, "#eaa87c");
    });
    rect(10, 11 + bob, 2, 2, "#3a7cc4"); put(10, 11 + bob, "#74b4ee");
    // 重り
    for (let y = 4; y < 11 - bob; y++) dot(18 + (y > 7 ? sw : 0), y, "#c89a5c");
    const wy = 11 - bob;
    part(() => {
      rect(17 + sw, wy, 3, 3, "#ffd45a"); rect(17 + sw, wy + 2, 3, 1, "#c89022");
    });
    if (f % 24 < 5) spark(17 + sw, wy, [0, 1, 1, 1, 0][f % 24]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return traction_frame_8bit;
},
function(){
const infrared_lamp_8bit = (() => {
  // 赤外線治療灯　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, P[row[i]]);
    });
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const P = { d: "#a3162a", r: "#d02432", R: "#ec3d3c", h: "#ff7a62", s: "#7c8aaa", S: "#b8c6de", w: "#eef4ff", o: "#f75218", y: "#ffd45a", Y: "#fff6c0", k: "#f8b890", K: "#ffd8b4", n: "#de9270" };

  function scene(f, t, ph) {
    // 台座と曲がる支柱
    art([".wSSs.", "SSSsss"], 2, 18);
    line(4, 8, 4, 17, "#b8c6de"); line(5, 9, 5, 17, "#7c8aaa");
    art([".SSS", "Ss..", "S..."], 4, 5);
    // 赤い丸灯
    part(() => {
      art(["..RRRr..", ".RhhRRr.", "RhRRRRrr", "RRRRRrrr", "SwRRrrrd", ".SwSrrdd", "...SwSdd"], 6, 2);
      const hot = f % 12 < 6;
      art(["....oo", "..oyyo", ".oyYyo", "ooyyo.", ".oo..."], 9, 5);
      if (hot) { put(12, 7, "#ffffff"); put(11, 8, "#fff6c0"); }
    });
    // 肩
    part(() => {
      art([".....kkk", "....Kkkk", "....Kkkn", "..KKkkkn", ".Kkkkknn", "KKkkkknn"], 12, 12);
      rect(11, 18, 9, 2, "#e8eefc"); rect(11, 19, 9, 1, "#a8b8dc");
    });
    // 暖かな光の波
    for (let k = 0; k < 3; k++) {
      const q = (t * 3 + k / 3) % 1;
      const r = 1 + q * 5;
      const c = q < 0.35 ? "#ff5a1e" : q < 0.7 ? "#ff8a2a" : "#ffb45a";
      for (let a = 0.35; a <= 1.25; a += 0.22) dot(11.5 + Math.cos(a) * r * 1.2, 7.5 + Math.sin(a) * r * 1.2, c);
    }
    if (f % 24 < 5) spark(8, 4, [0, 1, 1, 1, 0][f % 24]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return infrared_lamp_8bit;
},
function(){
const medicine_handbook_8bit = (() => {
  // お薬手帳と処方袋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, P[row[i]]);
    });
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const P = { g: "#1e7a48", G: "#5ac47c", w: "#fffcf0", c: "#f4ecd8", b: "#90b8c8", s: "#c8b890", p: "#f0609a", q: "#ff9ac0" };

  function scene(f) {
    // 処方袋
    part(() => {
      rect(10, 2, 8, 2, "#d4c098");
      rect(10, 4, 8, 8, "#fff6e0");
      put(12, 8, "#e8444c"); put(13, 8, "#e8444c"); put(13, 7, "#e8444c"); put(14, 7, "#4a9ae0"); put(14, 6, "#4a9ae0"); put(15, 6, "#4a9ae0");
      rect(15, 8, 2, 2, "#ffc83c"); put(15, 8, "#fff09a");
      put(13, 3, "#8a7a5c");
    });
    // 開いた緑の手帳
    part(() => {
      art([
        "GGGGGGGG..GGGGGGGG",
        "gwwwwwwwggccccccg.",
        "gwbbbwwwwsccbbbcgg",
        "gwwwwwwwwsccccccgg",
        "gwbbbbwwwsccbbbcgg",
        "gwwwwwwwwsccccccgg",
        "gwbbbwwwwsccbbbcgg",
        "gwwwwwwwwsccccccgg",
        "ggggggggggggggggg."
      ], 2, 11);
    });
    // 頁がめくれる
    if (f < 14) {
      const a = (f / 14) * Math.PI;
      const ex = 11 + Math.cos(a) * 6, lift = Math.round(Math.sin(a) * 3);
      part(() => {
        for (let i = 0; i <= 12; i++) {
          const x = 11 + (ex - 11) * i / 12, y = 13 - lift * i / 12;
          line(x, y, x, y + 5, Math.cos(a) > 0 ? "#ffffff" : "#e8dcc0");
        }
        line(11 + (ex - 11) * 0.3, 15 - lift * 0.3, ex - (ex - 11) * 0.2, 15 - lift * 0.8, "#90b8c8");
      });
    }
    // 丸いシールがぺたり
    if (f >= 16) {
      const q = Math.min(1, (f - 16) / 8);
      const y = 5 + Math.round(q * q * 9);
      const flat = f >= 24 && f < 28;
      if (f < 45) part(() => {
        if (flat) art([".ppp.", "pqwpp", ".ppp."], 3, y);
        else art([".pp.", "pqqp", "pqpp", ".pp."], 4, y - 1);
      });
      if (f >= 27 && f < 40) {
        spark(3, 12, f % 6 < 3 ? 2 : 1);
        spark(9, 18, f % 6 < 3 ? 0 : 1);
      }
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return medicine_handbook_8bit;
},
function(){
const fundus_camera_8bit = (() => {
  // 眼底検査カメラ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, P[row[i]]);
    });
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const P = { o: "#f47a24", O: "#ff9c32", d: "#b4381a", v: "#a3201a", y: "#ffe08a", S: "#b4c2dc" };

  function scene(f, t, ph) {
    // 台
    rect(2, 18, 18, 1, "#a8bcd8"); rect(2, 19, 18, 1, "#6c80a6");
    // 顎乗せ台
    rect(2, 6, 1, 12, "#e4eefc"); rect(3, 6, 1, 12, "#5c6a86");
    rect(2, 4, 5, 1, "#8090b4"); rect(2, 5, 5, 1, "#4a5878");
    rect(4, 14, 2, 1, "#b4ecf4"); rect(4, 15, 3, 1, "#58b4c8");
    // 本体
    part(() => {
      rect(12, 15, 5, 3, "#dce6f6"); put(14, 16, "#6c80a6");
      rect(10, 10, 9, 5, "#dce6f6"); rect(11, 9, 8, 1, "#ffffff"); rect(10, 10, 9, 1, "#ffffff");
      rect(11, 13, 7, 1, "#98a8c8"); rect(19, 11, 1, 3, "#98a8c8");
      rect(17, 11, 2, 1, f % 16 < 8 ? "#58e878" : "#2a9a4c");
    });
    // 対物レンズと緑の灯
    rect(8, 10, 2, 5, "#4a5878"); rect(8, 10, 2, 1, "#8090b4");
    const lit = 0.5 + 0.5 * Math.sin(ph * 3);
    rect(7, 11, 1, 3, lit > 0.5 ? "#a0ffb0" : "#3cc864");
    if (lit > 0.3) dot(6, 12, "#58e878");
    if (lit > 0.6) { dot(5, 11, "#58e878"); dot(5, 13, "#58e878"); }
    // 網膜像の丸窓
    part(() => {
      art([
        "..SSSS..",
        ".SddddS.",
        "SdovooOS",
        "SdoovoyS",
        "SdooovyS",
        "SdovvoOS",
        ".SddddS.",
        "..SSSS.."
      ], 10, 2);
    });
    const scan = 3 + Math.floor((f % 24) / 4);
    if (scan <= 8) for (let x = 12; x <= 15; x += 2) dot(x + (scan % 2), scan, "#ffd470");
    if (f % 24 < 5) spark(12, 3, [0, 1, 2, 1, 0][f % 24]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return fundus_camera_8bit;
},
function(){
const gallbladder_8bit = (() => {
  // 胆のう　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const squeeze = f >= 12 && f < 32 ? Math.sin((f - 12) / 20 * Math.PI) : 0;
    // 腸の一部
    part(() => {
      rect(2, 18, 9, 2, "#e8907c"); rect(3, 17, 6, 1, "#ffb8a0"); rect(3, 18, 7, 1, "#ffb8a0");
    });
    // 胆管
    const duct = [[9, 8], [8, 12], [6, 14], [5, 17]];
    part(() => {
      for (let i = 0; i < 3; i++) {
        line(duct[i][0], duct[i][1], duct[i + 1][0], duct[i + 1][1], "#b4dc78");
        line(duct[i][0] + 1, duct[i][1], duct[i + 1][0] + 1, duct[i + 1][1], "#5c9a3c");
      }
      line(13, 10, 9, 12, "#5c9a3c");
    });
    // 肝臓
    part(() => {
      const rows = [[5, 13], [3, 17], [2, 19], [2, 19], [2, 18], [3, 15], [3, 11], [5, 8]];
      rows.forEach((r, j) => {
        for (let x = r[0]; x <= r[1]; x++) {
          const v = (x - 9) * 0.5 + (j - 3) * 1.6;
          put(x, 2 + j, v < -4 ? "#d8685a" : v < 0 ? "#b4443c" : v < 5 ? "#923030" : "#6e1e28");
        }
      });
      line(5, 4, 8, 3, "#f4a08c"); line(11, 3, 10, 8, "#6e1e28");
    });
    // 洋梨形の胆のう
    const rx = 4.3 - squeeze * 1.3, ry = 4.6 - squeeze * 0.9;
    part(() => {
      line(13, 9, 14, 11, "#2e7e40"); line(12, 9, 13, 11, "#48a44c");
      disc(14.5, 19 - ry, rx, ry, (x, y, nx, ny) => {
        const v = -nx - ny;
        return v > 0.7 ? "#7cc860" : v > -0.1 ? "#2e7e40" : v > -0.9 ? "#1c5c34" : "#0e3a24";
      });
      put(13, 18 - ry, "#e4ffc8");
    });
    if (squeeze > 0.5) {
      for (const x of [9, 19]) { dot(x, 13, "#7cc860"); dot(x, 16, "#2e7e40"); }
    }
    // 緑の雫
    if (f >= 16 && f < 40) {
      const pts = [[13, 10], [9, 12], [8, 13], [6, 15], [5, 17]];
      const s = (f - 16) / 24 * 4, i = Math.floor(s), u = s - i;
      const x = Math.round(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u);
      const y = Math.round(pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u);
      part(() => { rect(x, y, 2, 2, "#8ce040"); put(x, y, "#f0ffc0"); });
    }
    if (f >= 40) spark(6, 17, [1, 2, 2, 1, 1, 0, 0, 0][f - 40], "#8ce040");
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return gallbladder_8bit;
},
function(){
const ear_ossicles_8bit = (() => {
  // 鼓膜と耳小骨　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f, t, ph) {
    const wave = (lag) => Math.round(Math.sin(ph * 4 - lag) * 0.8);
    const m = wave(0), a = wave(0.8), b = wave(1.6), c = wave(2.4);
    // 鼓膜
    part(() => {
      disc(4.5, 11, 2.4, 8.4, "#b45a68");
      disc(4.5 + m, 11, 1.4, 6.8, "#ffb4b0");
      line(4 + m, 6, 4 + m, 9, "#ffe8e0");
    });
    // 内耳の渦
    part(() => {
      disc(16.5, 16.5, 3.2, 3, "#d8749a");
      for (const q of [[16, 15], [17, 15], [18, 16], [18, 17], [17, 18], [16, 17]]) put(q[0], q[1], "#ffd4e0");
    });
    // 槌骨（頭と柄）
    part(() => {
      rect(9 + a, 2, 3, 4, "#fff2d0"); rect(8 + a, 3, 5, 2, "#fff2d0"); put(9 + a, 3, "#ffffff");
      line(10 + a, 6, 7 + m, 12, "#fff2d0"); line(11 + a, 6, 8 + m, 12, "#d4b484");
    });
    // 砧骨
    part(() => {
      rect(14 + b, 4, 3, 4, "#f0c878"); rect(17 + b, 4, 2, 2, "#f0c878"); put(14 + b, 4, "#fff2d0");
      line(14 + b, 8, 14 + b, 13, "#f0c878"); line(15 + b, 8, 15 + b, 12, "#c8944c");
    });
    // 鐙骨（穴のある輪）
    part(() => {
      const x = 9 + c;
      rect(x + 2, 13, 3, 1, "#ffffff"); rect(x + 1, 14, 2, 1, "#ffffff"); rect(x + 4, 14, 1, 4, "#d8e4f4");
      rect(x, 15, 2, 2, "#ffffff"); rect(x + 1, 17, 2, 1, "#ffffff"); rect(x + 2, 18, 3, 1, "#d8e4f4");
    });
    // 音の波
    for (let k = 0; k < 2; k++) {
      const q = (t * 4 + k / 2) % 1;
      const col = q < 0.5 ? "#3a8ae8" : "#6cc0ff";
      const x = 1 + Math.floor(q * 2);
      dot(x, 8, col); dot(x - 1, 9, col); dot(x - 1, 10, col); dot(x - 1, 11, col); dot(x - 1, 12, col); dot(x - 1, 13, col); dot(x, 14, col);
    }
    const s = f % 12;
    if (s < 6) spark([10, 15, 17, 10][Math.floor(f / 12)], [3, 5, 16, 3][Math.floor(f / 12)], [0, 1, 1, 1, 0, 0][s]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return ear_ossicles_8bit;
},
function(){
const sneeze_face_8bit = (() => {
  // 盛大なくしゃみの鼻　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    let dy = 0, open = 0, burst = -1;
    if (f < 18) { dy = -Math.round(f / 18); open = f / 18; }
    else if (f < 24) { dy = -1; open = 1; }
    else if (f < 36) { dy = f < 30 ? 1 : 0; open = f < 31 ? 2 : 1; burst = (f - 24) / 12; }
    else { open = f < 42 ? 0.6 : 0; }
    const Y = 10 + dy, tight = f >= 14 && f < 40;
    // 耳と顔
    part(() => { rect(2, Y, 2, 3, "#f4ac84"); rect(18, Y, 2, 3, "#d88a68"); });
    part(() => {
      disc(10.5, Y + 0.5, 7.6, 7.8, (x, y, nx, ny) => (nx + ny > 0.7 ? "#d88a68" : nx + ny < -0.5 ? "#ffe0c0" : "#ffc8a0"));
    });
    // 髪
    [[6, 9], [4, 11], [3, 12]].forEach((r, j) => rect(r[0] + 1, Y - 7 + j, r[1], 1, "#6e3820"));
    rect(3, Y - 4, 16, 1, "#6e3820"); rect(3, Y - 3, 2, 2, "#6e3820"); rect(17, Y - 3, 2, 2, "#6e3820");
    rect(9, Y - 4, 2, 1, "#ffc8a0"); rect(14, Y - 4, 2, 1, "#ffc8a0");
    rect(6, Y - 6, 4, 1, "#a86038");
    // 目（固く閉じる）
    if (tight) {
      for (const q of [[5, -2], [6, -1], [7, -1], [5, 0], [16, -2], [15, -1], [14, -1], [16, 0]]) put(q[0], Y + q[1], K);
    } else {
      for (const q of [[5, -1], [6, 0], [7, -1], [14, -1], [15, 0], [16, -1]]) put(q[0], Y + q[1], K);
    }
    // ほお
    rect(4, Y + 2, 2, 1, "#ff9488"); rect(16, Y + 2, 2, 1, "#ff9488");
    // 赤い鼻
    part(() => {
      rect(9, Y, 4, 3, "#f87868"); rect(9, Y, 2, 1, "#ffaa94"); rect(9, Y + 2, 4, 1, "#dc4c48");
      put(9, Y + 2, "#6e0f1e"); put(12, Y + 2, "#6e0f1e");
    });
    // 口
    if (open < 0.3) rect(9, Y + 5, 4, 1, "#6e1424");
    else if (open < 1) rect(9, Y + 4, 4, 3, "#6e1424");
    else {
      rect(8, Y + 4, 6, 4, "#6e1424");
      rect(9, Y + 4, 4, 1, "#ffffff");
      rect(9, Y + 7, 4, 1, "#ff7080");
      if (open > 1.5) { rect(7, Y + 5, 1, 2, "#6e1424"); rect(14, Y + 5, 1, 2, "#6e1424"); }
    }
    // 吸い込み線
    if (f >= 4 && f < 18) {
      const q = Math.floor(((f - 4) % 7) / 3);
      for (const s of [-1, 1]) {
        const x = 10.5 + s * (9.5 - q);
        dot(x, 16 - q, "#8ab8e8"); dot(x - s, 16 - q, "#8ab8e8"); dot(x, 19 - q, "#8ab8e8");
      }
    }
    // しぶきが扇に飛ぶ
    if (burst >= 0) {
      for (let k = 0; k < 11; k++) {
        const a = 0.1 + (k / 10) * (Math.PI - 0.2);
        const r = 2 + burst * (6 + (k % 3) * 2);
        const x = Math.max(1, Math.min(20, 10.5 + Math.cos(a) * r * 1.3));
        const y = Math.min(20, Y + 6 + Math.sin(a) * r * 0.7);
        dot(x, y, k % 2 ? "#6cc0ff" : "#b8e8ff");
        if (burst < 0.6) dot(x, y - 1, "#ffffff");
      }
    }
    if (burst >= 0 && burst < 0.5) { spark(2, 16, 1, "#ffb020"); spark(19, 16, 1, "#ffb020"); }
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return sneeze_face_8bit;
},
function(){
const salute_hand_8bit = (() => {
  // 敬礼の手　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    let q;
    if (f < 8) q = 0;
    else if (f < 14) { const u = (f - 8) / 6; q = 1 - (1 - u) * (1 - u); }
    else if (f < 38) q = 1;
    else q = 1 - (f - 38) / 10;
    // 肩と首
    part(() => {
      rect(5, 15, 4, 2, "#e89c78");
      rect(3, 17, 9, 3, "#2c4478"); rect(2, 18, 12, 2, "#2c4478");
      rect(5, 17, 4, 1, "#f4f8ff"); rect(6, 18, 2, 1, "#f4f8ff");
      put(4, 18, "#ffcb3d"); put(3, 18, "#ffcb3d");
    });
    // 顔
    part(() => {
      rect(3, 8, 8, 7, "#f8bc94"); rect(4, 15, 6, 1, "#e89c78"); rect(3, 8, 3, 2, "#ffd8b8");
      rect(5, 10, 1, 2, K); rect(8, 10, 1, 2, K);
      rect(6, 14, 2, 1, "#8a3a30");
      put(4, 12, "#ff9488"); put(9, 12, "#ff9488");
    });
    // 制帽
    part(() => {
      rect(4, 2, 6, 1, "#5c7cc0"); rect(3, 3, 8, 2, "#2c4478"); rect(2, 4, 10, 1, "#2c4478");
      rect(6, 3, 2, 2, "#ffcb3d"); put(6, 3, "#ffe070");
      rect(3, 5, 8, 1, "#c8202c"); rect(2, 6, 10, 2, "#1c1c30"); rect(4, 6, 4, 1, "#5c6890");
    });
    // 腕と白手袋
    const hx = 11 + Math.round((1 - q) * 3), hy = 7 + Math.round((1 - q) * 8);
    part(() => {
      for (let i = 0; i < 3; i++) line(12 + i, 19, 16 + i, 16, "#2c4478");
      for (let i = 0; i < 3; i++) line(16 + i, 16, hx + 5 + i, hy + 4, "#2c4478");
      line(hx + 5, hy + 4, hx + 7, hy + 4, "#ffcb3d");
    });
    part(() => {
      rect(hx, hy, 3, 2, "#ffffff"); rect(hx + 2, hy + 1, 4, 2, "#ffffff"); rect(hx + 4, hy + 2, 4, 2, "#f4f8ff");
      put(hx + 2, hy + 2, "#a8b8d8"); put(hx + 3, hy + 2, "#a8b8d8");
    });
    if (f >= 14 && f < 30) {
      const s = (f - 14) % 8;
      spark(15, 3, [1, 2, 2, 2, 1, 0, 0, 1][s]);
      spark(19, 6, [0, 0, 0, 1, 1, 1, 0, 0][s]);
    }
    if (f >= 10 && f < 16) { dot(19, 11, "#8ab8e8"); dot(20, 10, "#8ab8e8"); dot(18, 9, "#8ab8e8"); }
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return salute_hand_8bit;
}
]);
