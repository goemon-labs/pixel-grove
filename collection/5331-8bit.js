window.pixelBatch("5331-8bit",[
function(){
const recycle_station_8bit = (() => {
  // 分別回収ステーション
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "4": "#a6ecd8", "5": "#14121f", "K": "#251728", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "G": "#174a34", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "L": "#bfe877", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "x": "#fff0de" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t) => {
    const gulp = t >= 15 && t < 21;
    const squash = t >= 15 && t < 18 ? 1 : 0;
    [[3, "N", "O", "P"], [9, "H", "I", "J"], [15, "n", "o", "p"]].forEach(([x, dk, mid, hi], i) => {
      const s = i === 0 ? squash : 0;
      rect(x, 9 + s, 5, 11 - s, mid);
      rect(x + 4, 11, 1, 9, dk);
      rect(x, 9 + s, 5, 1, hi);
      rect(x, 10 + s, 5, 1, hi);
      px(x + 4, 10 + s, mid);
      rect(x, 19, 5, 1, dk);
    });
    if (!gulp || t >= 19) rect(4, 12, 3, 4, "5");
    else if (t >= 17) { rect(4, 12, 3, 4, "5"); rect(4, 12, 3, 2, "N"); }
    else { rect(4, 13, 3, 1, "W"); }
    art(10, 12, [".5.", ".5.", "555", "555"]);
    rect(16, 13, 3, 2, "5");
    rect(16, 17, 3, 2, "x");
    const glow = t >= 20 && t < 38;
    const leaf = glow ? (t % 6 < 3 ? "p" : "L") : "4";
    art(10, 16, ["." + leaf + leaf, leaf + leaf + leaf, "G.."]);
    if (glow && (t - 20) % 9 < 5) { fx(8, 15, "p"); fx(14, 18, "p"); fx(14, 14, "L"); }
    if (t < 15) {
      const k = t / 15;
      const x = Math.round(13 - 8 * k), y = Math.round(5 - 8 * k * (1 - k) + 6 * k * k);
      if ((t >> 2) % 2) art(x - 2, y - 1, ["UssT", "UtsT", "UssT"]);
      else art(x - 1, y - 2, ["UUT", "tsr", "VVU", "tsr", "TTS"]);
      fx(x + 3, y - 1, "T"); fx(x + 4, y, "T");
    } else if (t < 19) {
      fx(2, 8 - (t - 15), "W"); fx(8, 8 - (t - 15), "Q"); fx(5, 7 - (t - 15), "W");
    }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return recycle_station_8bit;
},
function(){
const barong_tagalog_8bit = (() => {
  // 透かし刺繍のバロン礼服
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "K": "#251728", "b": "#733828", "m": "#8a5412", "n": "#cf8d1e", "p": "#fff09a", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
    const sway = Math.round(Math.sin(ph * 2));
    for (let k = 0; k < 10; k++) {
      const off = Math.floor(k / 3);
      rect(4 - off, 5 + k, 3, 1, "x");
      rect(15 + off, 5 + k, 3, 1, "w");
    }
    rect(1, 14, 4, 2, "w"); rect(17, 14, 4, 2, "v");
    line(6, 8, 4, 13, "v"); line(15, 8, 17, 13, "v");
    for (let y = 4; y < 20; y++) {
      const o = y > 16 ? sway : 0;
      rect(6 + o, y, 10, 1, "x");
      px(6 + o, y, "W");
      px(15 + o, y, "v");
      if (y === 18) rect(7 + o, y, 8, 1, "w");
    }
    rect(7, 6, 8, 10, "w");
    rect(10, 6, 2, 11, "x");
    for (const y of [8, 11, 14]) px(11, y, "m");
    const step = t < 36 ? Math.floor(t / 7) : 5;
    for (let k = 0; k < 5; k++) {
      const y = 7 + k * 2;
      const c = k > step ? "v" : k === step && t < 36 ? "n" : "W";
      const a = k % 2 ? 1 : 0;
      px(8 + a, y, c); px(13 - a, y, c);
      if (k <= step) { px(9 - a, y + 1, "W"); px(12 + a, y + 1, "W"); }
    }
    art(7, 2, ["WW....xx", "WWWbbxxx", ".WW..xx."]);
    px(10, 4, "b"); px(11, 4, "b");
    if (t >= 36) {
      const y = 6 + (t - 36) * 0.8;
      fx(8, y, "p"); fx(13, y + 1, "p");
    }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return barong_tagalog_8bit;
},
function(){
const djellaba_8bit = (() => {
  // 尖り頭巾のジュラバ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#14121f", "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "G": "#174a34", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "M": "#1d2f5e", "N": "#2a5298", "Q": "#bfe6ff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
    const gust = Math.sin(ph * 2);
    const puff = Math.round(1 + gust);
    const stripe = (u, light) => {
      const k = (u + 100) % 4;
      if (k === 0) return light ? "c" : "b";
      if (k === 2) return light ? "N" : "M";
      return light ? "w" : "v";
    };
    // 尖った頭巾
    for (let y = 2; y < 11; y++) {
      const k = (y - 2) / 8;
      const l = Math.round(13 - 8 * Math.min(1, k * 1.5) + puff * k * (1 - k));
      const r = Math.round(14 + 2 * k + puff * (1 - k));
      for (let x = l; x <= r; x++) px(x, y, stripe(x, x < 12));
    }
    px(14 + puff, 2, "d");
    // 袖と身ごろ
    for (let k = 0; k < 6; k++) {
      rect(5 - Math.floor(k * 0.6), 10 + k, 2, 1, k % 2 ? "w" : "c");
      rect(15 + Math.floor(k * 0.7), 10 + k, 2, 1, k % 2 ? "v" : "b");
    }
    for (let y = 10; y < 20; y++) {
      const half = y < 14 ? 5 : y < 17 ? 6 : 7;
      const o = y > 15 ? Math.round((y - 15) / 4 * (gust + 0.5 * Math.sin(ph * 4))) : 0;
      for (let x = 11 - half; x < 11 + half; x++) px(x + o, y, stripe(x + 1, x < 11));
    }
    disc(10.5, 8, 4 + puff * 0.2, 3.5, "x");
    disc(10.5, 8.5, 2.5, 2.5, "a");
    rect(10, 8, 2, 3, "5");
    line(8, 12, 10, 14, "H"); line(13, 12, 11, 14, "G");
    const cs = Math.round(gust * 0.8);
    rect(10, 14, 2, 1, "J");
    rect(10 + cs, 15, 2, 2, "I");
    px(10 + cs * 2, 17, "H"); px(11 + cs * 2, 17, "I");
    if (gust > 0.4) { const k = t % 3; fx(2 + k, 18, "Q"); fx(17 + k, 8, "Q"); }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return djellaba_8bit;
},
function(){
const kamishimo_8bit = (() => {
  // 武家の裃
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#14121f", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "M": "#1d2f5e", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t) => {
    const bow = t < 14 ? 0 : t < 22 ? (t - 13) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 31) / 9 : 0;
    const d = Math.round(2 * bow), s = Math.round(bow);
    // 袴
    for (let y = 13 + d; y < 20; y++) {
      const half = 4 + Math.floor((y - 13 - d) * (3 + s) / 6);
      for (let x = 11 - half; x < 11 + half; x++) px(x, y, x < 11 ? "N" : "M");
    }
    line(8, 15 + d, 6 - s, 19, "M"); line(13, 15 + d, 15 + s, 19, "6");
    rect(10, 18, 2, 2, "6");
    // 白小袖の袖
    art(4, 8 + d, [".VV", "VVV", "VVV", "VV.", "U.."]);
    art(15, 8 + d, ["TT.", "TTT", "TTT", ".TT", "..S"]);
    rect(7, 5 + d, 8, 8, "7");
    // 胸元
    art(8, 4 + d, ["v5555v", "Vv55vU", ".VvvU.", "..VU..", "..VU.."]);
    // 張った肩衣
    const left = ["NNNNNN...", ".PNNNNN..", "..ONNNN..", "....ONN..", ".....ONN.", "......ON.", "......ON.", "......ON.", "......ON."];
    art(2, 4 + d, left);
    left.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(19 - i, 4 + d + j, row[i] === "P" ? "O" : row[i] === "O" ? "N" : "M");
    });
    px(4, 4 + d, "P"); px(6, 6 + d, "P"); px(8, 8 + d, "P"); px(17, 4 + d, "O"); px(15, 6 + d, "O"); px(13, 8 + d, "O");
    rect(7, 13 + d, 8, 1, "O");
    rect(10, 13 + d, 2, 2, "N");
    line(10, 15 + d, 9, 17 + d, "O"); line(11, 15 + d, 12, 17 + d, "N");
    if (t < 12) {
      const x = t < 6 ? 3 : 18;
      fx(x, 2 + d, "W"); fx(x - 1, 2 + d, "Q"); fx(x + 1, 2 + d, "Q"); fx(x, 1 + d, "Q");
    }
    if (bow === 1) { fx(2, 17 - (t % 3), "Q"); fx(19, 16 + (t % 3), "Q"); }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kamishimo_8bit;
},
function(){
const bonnet_ribbon_8bit = (() => {
  // 花飾りのボンネット
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "K": "#251728", "a": "#4a2418", "c": "#a4552f", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "y": "#ff9ab0", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "V": "#eef2fa", "W": "#ffffff", "w": "#ecd2b8", "Z": "#c79ae0" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
    const untie = t < 12 ? 0 : t < 20 ? (t - 11) / 8 : t < 30 ? 1 : t < 38 ? 1 - (t - 29) / 8 : 0;
    disc(10.5, 9.5, 8, 7.5, "o");
    disc(10.5, 10.5, 7, 6.5, "n");
    disc(10.5, 10, 6.5, 6, "o");
    disc(10.5, 10.5, 5, 5, "w");
    disc(10.5, 11, 3.5, 4, "c");
    disc(10.5, 12, 2.5, 3, "a");
    px(6, 5, "p"); px(7, 4, "p"); px(8, 4, "p");
    for (const [x, y, c, core] of [[4, 6, "y", "o"], [8, 3, "V", "o"], [13, 3, "Z", "p"], [17, 7, "y", "p"]]) {
      art(x - 1, y - 1, ["." + c + ".", c + core + c, "." + c + "."]);
    }
    px(6, 3, "J"); px(11, 2, "I"); px(15, 5, "H");
    line(4, 12, 8, 16, "P"); line(17, 12, 13, 16, "O");
    const loose = Math.round(untie * 2);
    const flut = Math.round(Math.sin(ph * 4));
    if (untie < 0.3) art(6, 14, ["PP.....OO", "PQPPNOOOO", "PP.PNO.OO"]);
    else if (untie < 0.75) art(7, 15, ["PP...OO", "PQPNOOO"]);
    line(9, 16, 8 - loose + flut, 19, "P");
    line(12, 16, 13 + loose + flut, 19, "O");
    px(9 - loose, 16, "P"); px(12 + loose, 16, "O");
    if (untie < 0.75) rect(10, 15, 2, 2, "N");
    if (t % 16 < 6) fx(10 + (t >> 4) * 4, 6, "W");
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bonnet_ribbon_8bit;
},
function(){
const agua_fresca_8bit = (() => {
  // 大瓶のアグアフレスカ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "K": "#251728", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "y": "#ff9ab0", "Q": "#bfe6ff", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
    const dip = (1 - Math.cos(ph)) / 2;
    rect(6, 18, 9, 2, "c"); rect(6, 19, 9, 1, "b");
    rect(6, 4, 9, 4, "Q");
    disc(10.5, 12, 8, 6, "Q");
    for (let y = 8; y < 18; y++) {
      for (let x = 3; x < 19; x++) {
        const nx = (x - 10.5) / 7.3, ny = (y - 12) / 5.6;
        if (nx * nx + ny * ny > 1) continue;
        const v = -nx * 0.6 - ny * 0.6;
        px(x, y, v > 0.6 ? "u" : v > -0.1 ? "t" : v > -0.6 ? "s" : "r");
      }
    }
    for (let x = 4; x < 18; x++) px(x, 8 + Math.round(0.6 * Math.sin(x * 0.7 + ph * 3)), "y");
    for (let i = 0; i < 3; i++) {
      const a = ph + i * Math.PI * 2 / 3;
      const x = Math.round(10 + Math.cos(a) * 4.5), y = Math.round(12.5 + Math.sin(a) * 2.5);
      rect(x, y, 2, 2, "y"); px(x, y, "V");
    }
    for (let i = 0; i < 4; i++) {
      const a = -ph + i * Math.PI / 2;
      px(10.5 + Math.cos(a) * 3, 13 + Math.sin(a) * 3.5, "q");
    }
    const lx = 9 + Math.round(Math.sin(ph)), ly = 5 + Math.round(5 * dip);
    line(lx + 2, ly - 1, 18, 2 + Math.round(dip * 2), "d");
    line(lx + 2, ly, 18, 3 + Math.round(dip * 2), "c");
    art(lx - 2, ly - 1, ["UttuT", "UUVTS", ".TTS."]);
    rect(5, 3, 11, 1, "W");
    rect(4, 11, 1, 3, "W"); px(5, 15, "V");
    if (ly < 8) { fx(lx - 2, ly + 3 + (t % 4), "t"); }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return agua_fresca_8bit;
},
function(){
const bloody_mary_8bit = (() => {
  // セロリのブラッディメアリー
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "7": "#474662", "K": "#251728", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "L": "#bfe877", "P": "#6fbcea", "Q": "#bfe6ff", "V": "#eef2fa", "W": "#ffffff" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
    const sway = Math.round(Math.sin(ph * 2));
    line(11, 9, 13 + sway, 4, "J"); line(12, 9, 14 + sway, 4, "L"); line(13, 9, 15 + sway, 4, "I");
    art(8 + sway, 2, [".JJ...LJ.", "JIIJ.JIIJ", ".HIJJLIH.", "...HIH..."]);
    for (let y = 9; y < 20; y++) {
      const l = y < 14 ? 5 : 6, r = y < 14 ? 16 : 15;
      rect(l, y, r - l + 1, 1, "Q");
      if (y > 9 && y < 18) {
        for (let x = l + 1; x < r; x++) {
          const dx = x - 10.5, dy = (y - 13.5) * 1.2;
          const v = Math.sin(Math.atan2(dy, dx) * 2 + Math.sqrt(dx * dx + dy * dy) * 1.2 - ph * 4);
          px(x, y, v > 0.6 ? "t" : v < -0.7 ? "r" : "s");
        }
      }
    }
    rect(6, 10, 10, 1, "u");
    line(12, 11, 11, 16, "q");
    rect(7, 19, 8, 1, "P");
    rect(7, 12, 1, 4, "W");
    rect(5, 8, 12, 2, "V");
    for (const x of [7, 10, 13, 15]) px(x, 8 + (x % 2), "7");
    art(2, 6, [".nnn.", "nopon", "npWpn", "nopon", ".nnn."]);
    if (t % 24 < 8) { fx(17, 12, "W"); if (t % 24 >= 4) { fx(18, 12, "Q"); fx(17, 11, "Q"); fx(17, 13, "Q"); } }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bloody_mary_8bit;
},
function(){
const boza_8bit = (() => {
  // 雑穀の冬の飲み物ボザ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "K": "#251728", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "x": "#fff0de" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t) => {
    rect(3, 17, 15, 2, "U"); rect(5, 19, 11, 1, "T"); rect(4, 17, 13, 1, "V");
    art(15, 11, ["PPP.", "...O", "...O", ".OO."]);
    rect(4, 11, 12, 4, "p"); rect(5, 15, 10, 2, "p"); rect(6, 17, 8, 1, "o");
    rect(13, 11, 2, 6, "o"); rect(15, 11, 1, 4, "n");
    rect(4, 11, 1, 4, "Q"); rect(5, 12, 1, 4, "W");
    disc(9.5, 10, 6, 2, "V");
    disc(9.5, 10, 4.8, 1.2, "p");
    rect(9, 11, 5, 1, "x");
    for (const [x, y] of [[6, 10], [12, 9], [13, 11]]) { px(x, y, "d"); px(x + 1, y, "m"); }
    px(8, 9, "b"); px(10, 11, "c");
    line(3, 17, 7, 19, "c"); px(2, 17, "e"); px(4, 17, "d");
    const up = t < 8 ? 0 : t < 26 ? (t - 8) / 18 : t < 40 ? 1 : 1 - (t - 39) / 9;
    const sx = 9 + Math.round(up), sy = 10 - Math.round(6 * up);
    if (sy < 8) {
      const snap = t >= 31 && t < 40;
      const bottom = snap ? sy + 3 + Math.floor((t - 31) / 3) : 9;
      for (let y = sy + 1; y <= Math.min(9, bottom); y++) px(sx - 1 + (y > 7 ? 0 : (y + (t >> 2)) % 4 === 0 ? 1 : 0), y, "p");
      if (snap) px(sx - 1, Math.min(9, sy + 5 + Math.floor((t - 31) / 2)), "o");
    }
    line(sx + 2, sy, 18, Math.max(2, sy - 4), "U");
    art(sx - 2, sy - 1, [".opp.", "UnooT", ".TTS."]);
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 24) % 48;
      if (k < 30) { fx(3 + i * 2, 8 - k / 5, "Q"); fx(3 + i * 2 + (k >> 3) % 2, 7 - k / 5, "V"); }
    }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return boza_8bit;
},
function(){
const kava_bowl_8bit = (() => {
  // 椰子殻のカヴァ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "p": "#fff09a", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t) => {
    const T = (t + 24) % 48;
    for (const [x, c] of [[4, "c"], [10, "b"], [15, "b"]]) rect(x, 17, 3, 3, c);
    disc(10.5, 13, 8, 4.5, "b");
    rect(2, 7, 18, 5, "");
    rect(5, 14, 6, 2, "c");
    for (let x = 4; x < 18; x += 3) px(x, 15, "e");
    disc(10.5, 12, 8, 2.8, "d");
    disc(10.5, 12, 6.8, 1.6, "v");
    rect(7, 12, 6, 1, "w");
    if (T >= 22 || T < 8) {
      const r = T >= 22 ? 1 + Math.floor((T - 22) / 4) % 5 : 5;
      px(10 - r, 12, "x"); px(10 + r, 12, "x"); px(10, 13, r > 2 ? "c" : "x");
    }
    const up = T < 8 ? 0 : T < 20 ? (T - 8) / 12 : T < 36 ? 1 : 1 - (T - 35) / 13;
    const sx = 10 + Math.round(up), sy = 11 - Math.round(8 * up);
    const tilt = T >= 22 && T < 36 ? 1 : 0;
    if (up < 0.2) art(sx - 3, sy, ["bevvvveb", ".abbbba."]);
    else {
      art(sx - 3, sy, ["eevvvvee", "cbdbbbaa", ".cbbdba.", "..bbaa.."]);
      if (tilt) { px(sx - 3, sy, ""); px(sx - 3, sy + 1, "e"); px(sx + 4, sy - 1, "e"); }
    }
    if (T >= 14 && T < 40) {
      for (let i = 0; i < 2; i++) {
        const k = (T + i * 5) % 10;
        const y = sy + 3 + k * 0.7;
        if (y < 11) fx(i ? sx + 4 : sx - 3, y + 1, i ? "v" : "w");
      }
    }
    if (T % 24 < 6) { fx(3, 8, "W"); fx(3, 7, "p"); fx(2, 8, "p"); }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kava_bowl_8bit;
},
function(){
const rural_station_summer_8bit = (() => {
  // 夏空の無人駅
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "n": "#cf8d1e", "o": "#ffcb3d", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "S": "#666c85", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f", "x": "#fff0de" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
    for (let y = 2; y < 20; y++) rect(2, y, 18, 1, y < 5 ? "O" : y < 8 ? "P" : "Q");
    const sw = Math.sin(ph);
    disc(4, 9, 2 + sw * 0.3, 2, "V");
    disc(7, 7 - sw * 0.5, 2.5 + sw * 0.5, 2.5 + sw * 0.5, "W");
    disc(10, 9, 2 + sw * 0.4, 2, "V");
    rect(2, 11, 18, 1, "H"); rect(2, 11, 4, 1, "I"); rect(2, 12, 18, 2, "J");
    // 待合小屋
    art(10, 6, ["..tttttt..", ".rrrrrrrr.", "ssssssssss", ".cbccccbc.", ".cbaaaabc.", ".cbaaaabc.", ".cbaddabc.", ".cbaaaabc."]);
    rect(2, 14, 18, 1, "V"); rect(2, 15, 18, 1, "S");
    for (let x = 3; x < 20; x += 3) px(x, 14, "o");
    rect(2, 16, 18, 4, "v");
    for (let x = 3; x < 20; x += 3) rect(x, 16, 1, 4, "b");
    rect(2, 17, 18, 1, "U"); rect(2, 19, 18, 1, "S");
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 7) % 24;
      fx(5 + i * 4 + Math.round(Math.sin(ph * 6 + i)), 16 - k / 6, "x");
    }
    const b = Math.round(Math.sin(ph * 2));
    const sun = (x, y, dx) => {
      line(x, 19, x + dx, y, "H");
      px(x + 1, 18, "I");
      art(x + dx - 1, y - 1, ["ono", "oao", "ono"]);
    };
    sun(4, 13, b);
    sun(8, 16, -b);
    sun(17, 15, b);
    px(2, 2, ""); px(19, 2, "");
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return rural_station_summer_8bit;
}
]);
