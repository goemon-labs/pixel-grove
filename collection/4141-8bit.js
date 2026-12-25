window.pixelBatch("4141-8bit",[
function(){
const moxa_cupping_8bit = (() => {
  // お灸　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", Q: "#a3aac6", V: "#6f6f92", r: "#d02432", o: "#ffcb3d", g: "#ff9c32", h: "#5a3220", i: "#8a5230", j: "#b8743c", k: "#d89a5a", l: "#f4c886", s: "#d99c7e", u: "#f8c8a4", v: "#ffe6cc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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

  function scene(f, ph) {
  // 肌色の台
  ell(10.5, 17, 9, 2.6, "s");
  part(() => ell(10.5, 16, 9, 2.6, "u"));
  for (let x = 6; x <= 15; x++) put(x, 14, "v");
  const moxa = (x, y, k) => {
    const glow = (Math.sin(ph * 3 + k * 2.1) + 1) / 2;
    part(() => {
      rect(x, y, 4, 2, "l");
      rect(x, y + 1, 4, 1, "r");
      rect(x, y - 2, 4, 2, "i");
      rect(x + 1, y - 4, 2, 4, "j");
      put(x + 1, y - 4, "k"); put(x + 1, y - 3, "k"); put(x, y - 1, "j"); put(x + 2, y - 1, "h");
    });
    rect(x + 1, y - 5, 2, 1, glow > 0.5 ? "g" : "r");
    if (glow > 0.6) put(x + 1, y - 5, "o");
    // くねる白煙
    for (let j = 0; y - 7 - j >= 1; j++) {
      if (j > 3 && (j + Math.floor(f / 3)) % 3 === 0) continue;
      const sx = x + 1.5 + Math.sin(j * 0.9 - ph * 2 + k) * Math.min(1.4, 0.4 + j * 0.3);
      dot(sx, y - 7 - j, j < 3 ? "V" : "Q");
    }
  };
  moxa(9, 13, 1);
  moxa(3, 16, 0);
  moxa(15, 16, 2);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return moxa_cupping_8bit;
},
function(){
const knee_brace_8bit = (() => {
  // 膝サポーター　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", Q: "#a3aac6", V: "#6f6f92", T: "#2e2a3e", U: "#48445e", s: "#d99c7e", u: "#f8c8a4", v: "#ffe6cc", G: "#2a9a52", H: "#6fd45a", A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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

  function scene(f, ph) {
  const squeeze = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);
  const n = squeeze > 0.5 ? 1 : 0;
  const half = [7, 7, 7, 6.5, 6, 5.5, 5.5, 5.5, 5.5, 5.5, 5.5, 5.5, 6, 6, 6.5, 6.5, 6];
  // 筒形の伸縮布
  half.forEach((h, j) => {
    const y = 3 + j;
    const w = h - (j >= 1 && j <= 4 || j >= 12 && j <= 15 ? n : 0);
    for (let x = Math.ceil(10.5 - w); x <= Math.floor(10.5 + w); x++) {
      const u = (x - 10.5) / w;
      put(x, y, u < -0.75 ? "D" : u < -0.45 ? "C" : u > 0.55 ? "B" : (x + y) % 3 ? "T" : "U");
    }
  });
  rect(8, 3, 6, 1, "");
  rect(8, 4, 6, 1, "A");
  // 膝皿の開口
  part(() => {
    ell(10.5, 11.5, 4, 4, "C");
    ell(10.5, 11.5, 2.6, 2.6, "u");
    put(9, 10, "v"); put(10, 10, "v"); put(9, 11, "v");
    put(12, 13, "s"); put(11, 13, "s");
  });
  // 二本の固定帯
  for (const y of [5, 16]) {
    const w = 7 - n;
    part(() => {
      rect(Math.ceil(10.5 - w), y, w * 2, 1, "V");
      rect(Math.ceil(10.5 - w), y + 1, w * 2, 1, "U");
      rect(12 + n, y, 3, 2, "Q");
      put(12 + n, y, "W");
    });
  }
  // 緑の安心の光
  const r = squeeze > 0.85 ? 1 : 0;
  spark(2, 11, squeeze > 0.3 ? 1 : 0, "H");
  spark(19, 9, r, "H");
  spark(18, 13, squeeze > 0.45 ? 1 : 0, "G");
  if (squeeze > 0.45) { spark(2, 14, r, "G"); spark(2, 2, r, "H"); spark(19, 2, r, "H"); }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return knee_brace_8bit;
},
function(){
const eyeball_section_8bit = (() => {
  // 眼球の断面　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", r: "#d02432", d: "#ff5a4c", n: "#cf8d1e", o: "#ffcb3d", l: "#f4c886", v: "#ffe6cc", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", Y: "#ff9cc0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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

  function scene(f, ph) {
  const p = (1 - Math.cos(ph)) / 2;
  // 視神経
  part(() => {
    line(14, 13, 17, 16, "l");
    line(14, 14, 17, 17, "o");
    line(13, 14, 16, 17, "n");
    rect(17, 16, 3, 3, "l");
    put(18, 17, "r");
  });
  // 眼球
  part(() => ell(9.5, 10, 7.8, 7.8, (x, y) => (x + y > 23 ? "R" : "W")));
  for (const [x, y] of [[6, 3], [7, 4], [7, 5], [8, 4], [3, 14], [4, 15], [5, 15], [6, 16], [9, 17], [9, 16]]) put(x, y, "d");
  // 虹彩と瞳孔
  part(() => ell(6, 10, 3.4, 4, "C"));
  put(4, 9, "B"); put(8, 12, "D"); put(5, 13, "D"); put(7, 13, "B"); put(5, 7, "B");
  if (p < 0.33) rect(5, 10, 2, 2, "K");
  else if (p < 0.66) rect(5, 9, 2, 3, "K");
  else rect(5, 9, 3, 4, "K");
  put(4, 8, "W"); put(5, 8, "W");
  // 切り開いた断面
  part(() => {
    ell(14, 10, 4.4, 7.2, "R");
    ell(14, 10, 3.4, 6.2, "d");
    ell(14, 10, 2.4, 5.2, "Y");
    ell(14.5, 11, 1.5, 3.5, "v");
  });
  part(() => ell(11.5, 10, 1.4, 2.8 - (p > 0.66 ? 0.5 : 0), "E"));
  put(11, 9, "W");
  line(14, 7, 16, 9, "r");
  line(15, 12, 13, 14, "r");
  rect(15, 11, 2, 2, "o");
  // 視線の光
  if (f % 24 < 12) spark(18, 3, f % 24 < 6 ? 1 : 0, "D");
  else spark(2, 18, f % 24 < 18 ? 1 : 0, "D");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return eyeball_section_8bit;
},
function(){
const waving_hand_8bit = (() => {
  // バイバイの手　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", o: "#ffcb3d", s: "#d99c7e", u: "#f8c8a4", v: "#ffe6cc", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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

  function scene(f, ph) {
  const s = Math.sin(ph * 2);
  const hand = [
    ".....vu......",
    "..vu.vu.vu...",
    "..vu.vu.vu...",
    "..vu.vu.vu.vu",
    "..uu.uu.uu.vu",
    "..uu.uu.uu.uu",
    "..uuuuuuuuuu.",
    "v.uuuuuuuuuu.",
    "vuuuuusuuuuu.",
    "suuuuuusssuu.",
    ".suuuuuuuuus.",
    "..suuuuuuuu..",
    "...uuuuuuus..",
    "..DCCCCCCCC..",
    "..CCCCCCCoB..",
    "..BBBBBBBBB.."
  ];
  // 手首を支点に傾ける
  hand.forEach((row, j) => {
    const y = 3 + j;
    art(4 + Math.round(s * Math.max(0, 16 - y) * 0.17), y, [row]);
  });
  rect(7, 19, 7, 1, "B");
  // 動きの弧線
  const left = (x) => { dot(x, 4, "C"); dot(x - 1, 5, "C"); dot(x - 1, 6, "C"); dot(x - 1, 7, "B"); };
  const right = (x) => { dot(x, 4, "C"); dot(x + 1, 5, "C"); dot(x + 1, 6, "C"); dot(x + 1, 7, "B"); };
  if (s < -0.25) { right(17); right(19); }
  else if (s > 0.25) { left(4); left(2); }
  else { left(3); right(18); }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return waving_hand_8bit;
},
function(){
const mermaid_tail_8bit = (() => {
  // 人魚の尾びれ　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", L: "#12606a", M: "#1d948a", N: "#3cc4a8", O: "#a4f0d4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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

  function scene(f, ph) {
  const s = Math.sin(ph * 2);
  const sx = Math.round(s);
  // 扇形の尾びれ
  const fin = [
    "OO............OO",
    "NOOO........OOON",
    ".NMOOO....OOOMN.",
    "..NMNOO..OONMN..",
    "...NNNNOONNNN...",
    ".....LNNNNL....."
  ];
  part(() => {
    fin.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const k = i < 8 ? 0 : 0.7;
        const flap = Math.abs(i - 7.5) > 4 ? Math.round(Math.sin(ph * 2 - k) * 0.8) : 0;
        put(3 + sx + i, 4 + j + flap, row[i]);
      }
    });
  });
  // しなやかな尾と鱗
  const spine = [[10 + sx, 2], [10 + sx, 2], [10, 3], [10, 4], [11, 4], [11, 5], [11, 6], [11, 6]];
  part(() => {
    spine.forEach(([x, w], j) => {
      for (let i = 0; i < w; i++) {
        const c = i === 0 ? "N" : i === w - 1 ? "L" : (i + j * 2) % 3 === 0 ? "O" : "M";
        put(x + (w < 3 ? 0 : -(w >> 1) + 1) + i, 10 + j, c);
      }
    });
  });
  // 水面
  part(() => {
    ell(10.5, 17.5, 9, 2.2, "C");
    rect(4, 17, 4, 1, "D");
    rect(15, 18, 3, 1, "B");
    rect(6, 19, 9, 1, "B");
  });
  // 付け根の泡
  [[7, 0], [9, 1], [12, 0], [14, 1]].forEach(([x, k]) => {
    rect(x, 17 - ((Math.floor(f / 4) + k) % 2), 2, 1, "E");
  });
  put(10, 17, "W"); put(11, 17, "W");
  // 水滴
  [[15, 15, 4, 0], [6, 15, -4, 8], [15, 15, 3, 16], [6, 15, -3, 30]].forEach(([x, y, vx, off]) => {
    const t = ((f + off) % 24) / 24;
    const dx = x + vx * t, dy = y - 24 * t * (1 - t);
    dot(dx, dy, "C");
    if (t < 0.7) dot(dx, dy + 1, "D");
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return mermaid_tail_8bit;
},
function(){
const tardigrade_8bit = (() => {
  // クマムシ　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", F: "#17603a", G: "#2a9a52", H: "#6fd45a", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", z: "#e8649a", Y: "#ff9cc0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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
  }

  function scene(f, ph) {
  const bob = Math.round(Math.sin(ph * 4) * 0.6);
  const step = (k) => {
    const a = ph * 2 + k * Math.PI / 2;
    return [Math.round(Math.sin(a)), Math.cos(a) > 0.3 ? 1 : 0];
  };
  // 奥の脚
  [[7, 2], [12, 3], [16, 4]].forEach(([x, k]) => {
    const [dx, up] = step(k);
    rect(x + dx, 14, 2, 3 - up, "B");
  });
  // むっちりした胴
  part(() => {
    ell(11.5, 10.5 + bob, 7.6, 5.4, "D");
    ell(16, 11.5 + bob, 3.6, 3.8, "D");
    for (const x of [10, 14]) line(x + 1, 6 + bob, x + 1, 14 + bob, "C");
    rect(8, 6 + bob, 3, 1, "E");
    rect(12, 6 + bob, 2, 1, "E");
    rect(9, 7 + bob, 1, 1, "W");
  });
  ell(6, 11.5 + bob, 3.6, 4, "D");
  line(9, 9 + bob, 9, 14 + bob, "C");
  rect(4, 8 + bob, 3, 1, "E");
  // 口の筒
  part(() => {
    rect(2, 11 + bob, 2, 3, "E");
    put(2, 12 + bob, "z");
  });
  // 目とほっぺ
  if (f >= 36 && f < 39) rect(6, 10 + bob, 2, 1, "K");
  else art(6, 9 + bob, ["WK", "KK", "KK"]);
  rect(7, 13 + bob, 2, 1, "Y");
  // 手前の脚
  [[4, 0], [9, 1], [14, 2]].forEach(([x, k]) => {
    const [dx, up] = step(k);
    part(() => {
      rect(x + dx, 14, 2, 4 - up, "C");
      put(x + dx, 17 - up, "R");
    });
  });
  // 緑の藻
  part(() => {
    ell(10.5, 18.5, 9, 1, "G");
    for (let x = 3; x <= 18; x += 3) put(x, 18 + (x % 2), x % 2 ? "H" : "F");
  });
  for (const [x, k] of [[2, 0], [19, 2]]) {
    const sw = Math.round(Math.sin(ph * 2 + k) * 0.6);
    part(() => {
      rect(x, 17, 1, 2, "G");
      put(x + (x < 10 ? Math.max(0, sw) : Math.min(0, sw)), 16, "H");
    });
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tardigrade_8bit;
},
function(){
const periodic_tiles_8bit = (() => {
  // 元素ブロック　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", V: "#6f6f92", a: "#8a1222", r: "#d02432", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", i: "#8a5230", j: "#b8743c", k: "#d89a5a", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", L: "#12606a", M: "#1d948a", N: "#3cc4a8", q: "#3c1f5c", x: "#b478e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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

  function scene(f, ph) {
  const items = [[2, 15, "n", "o"], [8, 15, "Q", "R"], [14, 15, "M", "N"], [8, 9, "a", "r"], [14, 9, "q", "x"], [14, 3, "B", "C"]];
  const active = Math.floor(f / 8) % 6;
  items.forEach(([x, by, dark, mid], i) => {
    const on = i === active;
    const y = by - (on ? 1 : 0);
    part(() => {
      rect(x, y, 5, 5, mid);
      rect(x, y + 4, 5, 1, dark);
      rect(x + 4, y, 1, 5, dark);
      rect(x + 1, y + 1, 3, 3, on ? "W" : "E");
    });
    if (i === 0) art(x + 1, y + 1, [".o.", "opo", "non"]);
    else if (i === 1) art(x + 1, y + 1, [".R.", "RQV", ".V."]);
    else if (i === 2) {
      rect(x + 1, y + 2, 3, 2, "N");
      put(x + 1 + Math.floor(f / 3) % 3, y + 3 - Math.floor(f / 3) % 2, "L");
    } else if (i === 3) art(x + 1, y + 1, ["kkj", "iii", "jkj"]);
    else if (i === 4) art(x + 1, y + 1, [".o.", "on.", "nno"]);
    else art(x + 1, y + 1 + (Math.sin(ph * 3) > 0 ? 0 : 1), [".QW", "VQ."]);
    if (on) { spark(x, y, 1, "p"); dot(x + 5, y + 4, "o"); }
  });
  const t = Math.floor(f / 6) % 2;
  spark(4, 5, t, "o");
  spark(9, 4, 1 - t, "D");
  spark(4, 11, 1 - t, "o");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return periodic_tiles_8bit;
},
function(){
const separatory_funnel_8bit = (() => {
  // 分液ろうと　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", V: "#6f6f92", U: "#48445e", r: "#d02432", d: "#ff5a4c", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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
  }

  function scene(f, ph) {
  // 支持台
  rect(18, 3, 2, 16, "Q");
  rect(18, 3, 1, 16, "R");
  rect(16, 19, 4, 1, "U");
  // ビーカー
  const level = f < 24 ? 18 : 17;
  part(() => {
    rect(5, 15, 11, 5, "E");
    rect(6, level, 9, 20 - level, "C");
    rect(6, level, 9, 1, "D");
    rect(6, 16, 1, 3, "W");
    put(13, 16, "V"); put(14, 16, "V");
  });
  // 洋梨形のガラス
  const rows = [[9, 12], [9, 12], [8, 13], [7, 14], [6, 15], [6, 15], [7, 14], [8, 13], [9, 12]];
  part(() => {
    rows.forEach(([x0, x1], j) => {
      const y = 3 + j;
      for (let x = x0; x <= x1; x++) {
        const split = 8 + (Math.sin(x * 0.7 + ph * 2) > 0.6 ? 1 : 0);
        let c = y < 5 ? "E" : y < split ? (x < 9 ? "p" : x > 12 ? "n" : "o") : x < 9 ? "D" : x > 12 ? "B" : "C";
        if (y === split) c = "W";
        put(x, y, c);
      }
    });
    put(7, 7, "W"); put(7, 6, "W");
    put(10 + Math.floor(f / 8) % 3, 6, "p");
  });
  rect(9, 2, 4, 1, "R");
  // 支持の輪と活栓
  part(() => {
    rect(16, 7, 2, 1, "U");
    put(17, 6, "V");
  });
  part(() => {
    rect(10, 12, 2, 2, "E");
    rect(9, 12, 4, 1, "R");
    rect(6, 12, 3, 2, "d");
    rect(6, 13, 3, 1, "r");
  });
  // 落ちるしずく
  const t = f % 12;
  const y = 14 + Math.floor(t * t / 30);
  if (y < level - 1) {
    rect(10, y, 2, 1, "C");
    put(10, y + 1, "D"); put(11, y + 1, "B");
  }
  if (t >= 9) { put(9, level - 1, "D"); put(12, level - 1, "D"); }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return separatory_funnel_8bit;
},
function(){
const stevenson_screen_8bit = (() => {
  // 百葉箱　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", T: "#2e2a3e", r: "#d02432", d: "#ff5a4c", o: "#ffcb3d", g: "#ff9c32", G: "#2a9a52", H: "#6fd45a", C: "#3f86d8", D: "#6fbcf0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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

  function scene(f, ph) {
  // 四本脚と筋交い
  line(8, 14, 13, 18, "Q");
  line(13, 14, 8, 18, "Q");
  rect(7, 14, 1, 5, "W");
  rect(14, 14, 1, 5, "R");
  // よろい板の箱
  part(() => {
    rect(6, 6, 10, 8, "W");
    for (const y of [7, 9, 11]) rect(6, y, 10, 1, "Q");
    rect(15, 6, 1, 8, "R");
  });
  part(() => rect(5, 14, 12, 1, "R"));
  // 扉の隙間と温度計
  part(() => rect(8, 7, 6, 6, "T"));
  for (const [x, base, k] of [[9, 9, 0], [12, 10, 2]]) {
    const h = base + Math.round(Math.sin(ph + k));
    rect(x, 7, 1, h - 7, "W");
    rect(x, h, 1, 13 - h, "d");
    put(x, 12, "r");
  }
  // 屋根
  part(() => {
    rect(8, 2, 6, 1, "W");
    rect(6, 3, 10, 1, "R");
    rect(5, 4, 12, 1, "W");
    rect(5, 5, 12, 1, "Q");
  });
  // 草
  part(() => {
    rect(3, 19, 16, 1, "G");
    for (const x of [4, 9, 12, 17]) put(x + Math.round(Math.sin(ph * 2 + x) * 0.6), 18, "H");
  });
  // 舞う蝶
  const fly = (x, y, k, wing, light) => {
    const shut = Math.floor(f / 3 + k) % 4 === 2;
    x = Math.round(x);
    y = Math.round(y);
    dot(x, y, "K"); dot(x, y + 1, "K");
    const d = shut ? 0 : 1;
    for (const side of [-1, 1]) {
      dot(x + side, y - 1 - (shut ? 1 : 0), wing);
      dot(x + side * d, y - (shut ? 1 : 0), wing);
      if (!shut) dot(x + side, y + 1, light);
    }
  };
  fly(2 + Math.max(0, Math.sin(ph)), 10 + Math.sin(ph * 2) * 3, 0, "g", "o");
  fly(19, 9 - Math.sin(ph * 2) * 3, 2, "C", "D");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return stevenson_screen_8bit;
},
function(){
const korean_hanbok_8bit = (() => {
  // チマチョゴリ　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", r: "#d02432", d: "#ff5a4c", o: "#ffcb3d", p: "#fff09a", L: "#12606a", M: "#1d948a", N: "#3cc4a8", O: "#a4f0d4", z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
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

  function scene(f, ph) {
  const sw = Math.round(Math.sin(ph));
  // ふんわり広がる裳
  const half = [4.5, 5.5, 6, 6.5, 7, 7.5, 7.5, 8, 8.5, 8.5];
  part(() => {
    half.forEach((h, j) => {
      const y = 9 + j;
      const off = j > 5 ? sw * 0.5 : 0;
      for (let x = Math.ceil(10.5 - h + off); x <= Math.floor(10.5 + h + off); x++) {
        const u = (x - 10.5 - off) / h;
        const fold = Math.sin(u * 9 + Math.sin(ph * 2) * 0.6);
        put(x, y, fold < -0.6 ? (u > 0.3 ? "L" : "M") : fold > 0.7 && u < 0.5 ? "O" : u > 0.6 ? "M" : "N");
      }
    });
    for (let x = 3; x <= 18; x++) if ((x + Math.floor(f / 4)) % 4 < 2) put(x, 17, "p");
  });
  for (let x = 3; x <= 18; x += 4) put(x + 1, 19 - (Math.sin(x * 0.8 - ph * 2) > 0.5 ? 1 : 0), "O");
  rect(7, 9, 8, 1, "W");
  // 丸い袖の短い上衣
  const sleeve = (dir) => {
    const lift = Math.sin(ph * 2 + (dir > 0 ? 0 : 1)) > 0.5 ? -1 : 0;
    part(() => {
      for (let d = 3; d <= 8; d++) {
        const x = dir < 0 ? 10 - d : 11 + d;
        const top = 4 + Math.floor(d / 3);
        const bot = 7 + (d >= 5 ? 2 : d - 4) + lift;
        rect(x, top, 1, bot - top + 1, d >= 7 ? "r" : dir < 0 && d < 5 ? "Z" : "Y");
        if (d === 7) put(x, top + 1, "o");
      }
    });
  };
  sleeve(-1);
  sleeve(1);
  part(() => {
    rect(7, 3, 8, 6, "Y");
    rect(7, 3, 2, 6, "Z");
    rect(14, 3, 1, 6, "z");
  });
  // 襟
  line(9, 3, 12, 6, "r");
  line(13, 3, 11, 5, "r");
  line(10, 3, 11, 4, "W");
  // 長い結び紐
  const s1 = Math.round(Math.sin(ph * 2)), s2 = Math.round(Math.sin(ph * 2 - 1.2));
  part(() => {
    rect(10, 7, 3, 2, "r");
    rect(11, 9, 1, 3, "r");
    rect(11 + (s1 > 0 ? 1 : 0), 12, 1, 2, "d");
    rect(11 + s1, 14, 1, 2, "d");
    rect(13, 9, 1, 2, "d");
    rect(13 + (s2 > 0 ? 1 : 0), 11, 1, 2, "d");
  });
  if (f % 24 < 10) spark(2, 13, f % 24 < 3 || f % 24 > 6 ? 0 : 1, "p");
  if ((f + 12) % 24 < 10) spark(19, 12, 1, "p");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return korean_hanbok_8bit;
}
]);
