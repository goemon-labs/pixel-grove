window.pixelBatch("5341-8bit",[
function(){
const ice_palace_hall_8bit = (() => {
  // 氷の宮殿の大広間
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#1f8f8c", "3": "#45c4b0", "K": "#251728", "p": "#fff09a", "M": "#1d2f5e", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "V": "#eef2fa", "W": "#ffffff", "Y": "#8d63b8", "Z": "#c79ae0" };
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
    for (let y = 2; y < 14; y++) {
      const inset = y === 2 ? 5 : y === 3 ? 3 : y === 4 ? 1 : 0;
      rect(2 + inset, y, 18 - inset * 2, 1, y < 6 ? "M" : "N");
    }
    disc(10.5, 9, 3.5, 5, "O");
    rect(2, 14, 18, 6, "P");
    for (const x of [3, 6, 15, 18]) line(10.5 + (x - 10.5) * 0.5, 14, x, 19, "O");
    // 氷の玉座
    art(8, 5, ["..QQ..", "..QP..", "Q.QP.Q", "QQQPPQ", "WQ32PP", "WQQPPP", "WVVVVP"]);
    for (let i = 0; i < 4; i++) {
      const y = 12 + i * 2, half = 3 + i;
      rect(11 - half, y, half * 2, 1, "V");
      rect(11 - half, y + 1, half * 2, 1, "Q");
      rect(10, y, 2, 1, "Z"); rect(10, y + 1, 2, 1, "Y");
    }
    const lit = Math.floor(t / 8) % 6;
    for (const [x, top, bottom, w, idx] of [[2, 5, 19, 2, 0], [5, 6, 16, 2, 1], [7, 7, 12, 1, 2], [14, 7, 12, 1, 3], [15, 6, 16, 2, 4], [18, 5, 19, 2, 5]]) {
      const on = lit === idx;
      rect(x, top, w, bottom - top, on ? "W" : "Q");
      if (w > 1) rect(x + 1, top, 1, bottom - top, on ? "V" : "P");
      rect(x, top, w, 1, on ? "p" : "V");
      rect(x, bottom, w, 1, on ? "V" : "O");
      if (on) fx(x, top + 2 + (t % 8), "p");
    }
    for (const [x, h] of [[7, 2], [10, 1], [13, 2]]) rect(x, 3, 1, h, "Q");
    for (let i = 0; i < 7; i++) {
      const x = 3 + (i * 7) % 16, y = 3 + ((i * 17) % 48 + t) % 48 / 3;
      fx(x, y, i % 3 ? "W" : "V");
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
return ice_palace_hall_8bit;
},
function(){
const spaceport_dawn_8bit = (() => {
  // 宇宙港の発着台
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "4": "#a6ecd8", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "o": "#ffcb3d", "p": "#fff09a", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "y": "#ff9ab0", "z": "#c4527f", "N": "#2a5298", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "X": "#4b2f6b", "Y": "#8d63b8", "Z": "#c79ae0" };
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
    for (let y = 2; y < 15; y++) rect(2, y, 18, 1, y < 4 ? "X" : y < 7 ? "Y" : y < 9 ? "z" : y < 11 ? "u" : y < 13 ? "o" : "p");
    px(2, 2, ""); px(19, 2, "");
    rect(12, 7, 5, 1, "y"); rect(3, 10, 4, 1, "y");
    for (const [x, y] of [[5, 3], [14, 2], [17, 4]]) px(x, y, (x + (t >> 2)) % 5 ? "Z" : "W");
    disc(14, 13, 2, 1.5, "W");
    rect(2, 14, 4, 1, "X"); rect(15, 14, 5, 1, "X");
    rect(2, 15, 18, 5, "7");
    rect(2, 15, 18, 1, "S");
    for (let y = 16; y < 20; y++) rect(10 - (y - 15), y, 2 + (y - 15) * 2, 1, "6");
    for (let i = 0; i < 2; i++) {
      const k = ((i * 24 + t) % 48) / 48;
      const y = 16 + Math.floor(k * 4);
      const dx = 1 + Math.floor(k * 4);
      px(10 - dx, y, "p"); px(11 + dx, y, "p"); px(10, y, "4");
    }
    for (const [x, top] of [[3, 7], [17, 9]]) {
      rect(x, top, 2, 16 - top, "S");
      for (let y = top; y < 15; y += 2) { px(x, y, "T"); px(x + 1, y + 1, "R"); }
      px(x, top - 1, t % 12 < 6 ? "t" : "q");
    }
    const ry = Math.round(12 - t * 0.2);
    for (let i = 4; i >= 0; i--) {
      const y = ry + 4 + i * 2;
      if (y > 15) continue;
      const x = 10.5 + Math.round(Math.sin(i * 2.3 + t * 0.3) * 0.6);
      disc(x, y, 0.6 + i * 0.3, 0.6, i > 2 ? "U" : "W");
    }
    if (t < 26) { disc(7, 15, 1.5 + t * 0.05, 0.8, "V"); disc(14, 15, 1.5 + t * 0.05, 0.8, "V"); }
    if (t <= 40 || t % 2 === 0) {
      const y = Math.max(5, ry);
      art(9, y - 3, [".tt.", ".VU.", ".NU.", ".VU.", "sVUr", "s..r"]);
      fx(10, y + 3, "p"); fx(11, y + 3, t % 2 ? "o" : "t");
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
return spaceport_dawn_8bit;
},
function(){
const science_room_8bit = (() => {
  // 放課後の理科室
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#1f8f8c", "3": "#45c4b0", "4": "#a6ecd8", "5": "#14121f", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "o": "#ffcb3d", "p": "#fff09a", "t": "#f0513f", "u": "#ff8a6a", "y": "#ff9ab0", "z": "#c4527f", "Q": "#bfe6ff", "R": "#3c3f55", "S": "#666c85", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "X": "#4b2f6b", "Y": "#8d63b8", "Z": "#c79ae0" };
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

  const scene = (t, ph) => {
    rect(2, 2, 18, 18, "v");
    rect(2, 2, 18, 1, "w");
    // 夕日の窓
    rect(3, 3, 10, 9, "b");
    rect(4, 4, 8, 2, "t"); rect(4, 6, 8, 2, "u"); rect(4, 8, 8, 3, "o");
    disc(8.5, 8.5, 1.5, 1.5, "p");
    rect(4, 10, 8, 1, "z");
    rect(8, 4, 1, 7, "c");
    const bulge = (1 + Math.sin(ph * 2)) / 2;
    for (let y = 3; y < 13; y++) {
      const right = Math.round(3.6 + Math.sin((y - 3) / 10 * Math.PI * 0.85) * (1 + 2.6 * bulge));
      for (let x = 3; x <= right; x++) px(x, y, x === right ? "U" : x % 2 ? "W" : "V");
    }
    rect(2, 3, 11, 1, "a");
    // 人体模型の影
    art(13, 4, ["..666..", "..666..", "..666..", "...6...", ".77777.", "6S7R7S6", "67SRS76", "6.7R7.6", "..777.."]);
    rect(2, 14, 18, 1, "7"); rect(2, 15, 18, 1, "5");
    rect(2, 16, 18, 4, "c");
    rect(3, 16, 2, 4, "6"); rect(17, 16, 2, 4, "6");
    rect(6, 17, 10, 1, "b"); rect(6, 19, 10, 1, "b");
    // フラスコ
    art(4, 9, [".VVV.", "..Q..", ".Q4Q.", ".333.", "22222"]);
    art(10, 11, ["VVV", "yyy", "zzz"]);
    art(14, 9, [".VVV.", "..Q..", ".QZQ.", ".YYY.", "XXXXX"]);
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 12) % 24;
      fx(6 + i, 11 - k / 6, k < 6 ? "W" : "4");
      const k2 = (t + i * 12 + 7) % 24;
      fx(16 + i, 11 - k2 / 6, k2 < 6 ? "W" : "Z");
    }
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
return science_room_8bit;
},
function(){
const pillar_peaks_8bit = (() => {
  // 雲に浮かぶ石柱峰
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "7": "#474662", "K": "#251728", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "S": "#666c85", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f" };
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

  const scene = (t, ph) => {
    const pillar = (x, top, w) => {
      for (let y = top + 2; y < 18; y++) {
        rect(x, y, w, 1, "S");
        px(x, y, y % 4 === 0 ? "S" : "v");
        px(x + w - 1, y, "7");
        if ((y + x) % 4 === 0) rect(x + 1, y, 2, 1, "7");
      }
      art(x - 1, top, w > 3 ? [".JJJ..", "JIIIHH", ".HHHH."] : [".JJ..", "JIIHH", ".HH.."]);
    };
    pillar(3, 9, 4);
    pillar(14, 7, 4);
    pillar(8, 3, 5);
    const mx = Math.round(10.5 + 5 * Math.sin(ph));
    disc(mx, 13, 2.5, 1, "V"); disc(mx, 12.5, 1.2, 1.2, "W");
    const bob = Math.round(Math.sin(ph));
    disc(4 - bob, 18, 2, 1, "V");
    disc(17 + bob, 17, 2, 1.5, "V");
    disc(11 + bob, 17.5, 3, 1.5, "W");
    rect(3, 19, 16, 1, "U");
    rect(5, 18, 12, 1, "W");
    const bx = 2 + Math.floor(t / 12);
    const f = t % 8 < 4 ? 1 : 0;
    fx(bx, 4, "K"); fx(bx - 1, 4 - f, "K"); fx(bx + 1, 4 - f, "K");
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
return pillar_peaks_8bit;
},
function(){
const alluvial_fan_8bit = (() => {
  // 山裾の扇状地
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "s": "#d02432", "G": "#174a34", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "W": "#ffffff", "x": "#fff0de" };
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
    // 扇形の土地と土台
    for (let y = 9; y < 19; y++) {
      const half = Math.min(9, 2 + (y - 9));
      for (let x = 11 - half; x < 11 + half; x++) {
        const k = (Math.floor((x + 8) / 3) + Math.floor(y / 3) * 2) % 5;
        px(x, y, y > 16 && (x < 5 || x > 16) ? "H" : ["J", "d", "I", "e", "J"][k]);
      }
    }
    rect(2, 17, 1, 1, "c"); rect(19, 17, 1, 1, "c");
    rect(3, 19, 16, 1, "b"); rect(2, 18, 2, 1, "c"); rect(18, 18, 2, 1, "c");
    // 山と谷口
    for (let y = 2; y < 11; y++) {
      const l = y - 2;
      rect(Math.max(2, 5 - l), y, Math.min(9, 5 + l) - Math.max(2, 5 - l) + 1, 1, "H");
      if (y > 2) rect(Math.max(12, 16 - l), y, Math.min(19, 16 + l) - Math.max(12, 16 - l) + 1, 1, "H");
      px(5 + Math.floor(l / 2), y, "G");
      px(Math.max(2, 5 - l), y, "I");
      if (y > 2) px(Math.max(12, 16 - l), y, "I");
    }
    px(5, 3, "J"); px(4, 4, "I"); px(16, 4, "J"); px(15, 5, "I");
    // 枝分かれする川
    const paths = [
      [[10, 6], [10, 9], [10, 12], [8, 15], [7, 18], [6, 19]],
      [[10, 12], [12, 15], [12, 19]],
      [[12, 15], [15, 17], [17, 18]]
    ];
    paths.forEach((p, n) => {
      let dist = n * 4;
      for (let i = 0; i < p.length - 1; i++) {
        const [x0, y0] = p[i], [x1, y1] = p[i + 1];
        const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let k = 0; k <= len; k++) {
          const flow = ((dist - t) % 12 + 12) % 12;
          px(x0 + (x1 - x0) * k / len, y0 + (y1 - y0) * k / len, flow < 2 ? "W" : flow < 4 ? "Q" : flow < 8 ? "P" : "O");
          dist++;
        }
      }
    });
    for (const [x, y] of [[5, 13], [14, 12]]) art(x, y, [".s.", "sss", "xax"]);
    px(16, 15, "G"); px(9, 17, "G");
    if (t % 16 < 8) fx(10, 5, t % 16 < 4 ? "W" : "Q");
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
return alluvial_fan_8bit;
},
function(){
const saw_blade_floor_8bit = (() => {
  // 丸のこが走る罠床
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#14121f", "K": "#251728", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "q": "#6e0f1e", "s": "#d02432", "t": "#f0513f", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa" };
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
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
    const pos = p => 10.5 + 4 * Math.sin(p * Math.PI / 24);
    const back = t >= 12 && t < 36;
    const bx = Math.round(pos(t));
    rect(4, 11, 14, 2, "T"); rect(3, 13, 16, 2, "T"); rect(2, 15, 18, 2, "T");
    rect(2, 17, 18, 3, "S"); rect(2, 17, 18, 1, "U");
    for (let x = 5; x < 19; x += 6) { rect(x, 18, 1, 2, "R"); px(x - 2, 11, "U"); }
    rect(3, 13, 16, 2, "5");
    for (let x = 3; x < 19; x++) {
      let age = 99;
      for (let k = 0; k < 16; k++) if (Math.abs(pos(t - k) - x) < 1) { age = k; break; }
      if (age < 14) px(x, 14, age < 3 ? "o" : age < 6 ? "t" : age < 10 ? "s" : "q");
    }
    // 回転刃（溝より上だけ見える）
    const spin = t * Math.PI / 12 * (back ? -1 : 1);
    for (let y = 7; y <= 13; y++) {
      for (let x = bx - 6; x <= bx + 6; x++) {
        const dx = x - bx, dy = y - 13;
        const r = Math.sqrt(dx * dx + dy * dy);
        const saw = ((((Math.atan2(dy, dx) - spin) * 8 / (Math.PI * 2)) % 1) + 1) % 1;
        if (r > 4.2 + saw * 1.7) continue;
        px(x, y, r < 1.5 ? (dx < 0 ? "o" : "n") : r > 3.5 ? "V" : -(dx + dy) > 1 ? "U" : "T");
      }
    }
    const dir = back ? 1 : -1;
    for (let i = 0; i < 5; i++) {
      const k = (t + i * 3) % 7;
      fx(bx + dir * (5 + k * (0.5 + (i % 3) * 0.2)), 12 - k * (0.5 + (i % 4) * 0.3) + k * k * 0.08, k < 3 ? "p" : k < 5 ? "o" : "t");
    }
    fx(bx - dir * 5, 13, t % 3 ? "o" : "p");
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
return saw_blade_floor_8bit;
},
function(){
const star_road_8bit = (() => {
  // 星屑でできた光の道
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "K": "#251728", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "M": "#1d2f5e", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "W": "#ffffff", "X": "#4b2f6b" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t) => {
    for (let y = 2; y < 20; y++) {
      const k = (19 - y) / 17;
      const c = 11 + Math.sin(k * 4.4) * (4 - 2 * k), h = 7.5 - 5.5 * k;
      const l = Math.max(2, Math.round(c - h)), r = Math.min(19, Math.round(c + h));
      for (let x = l; x <= r; x++) {
        let col = y < 7 ? "X" : (x * 3 + y * 5) % 11 < 3 ? "X" : "M";
        if (x === l || x === r) col = (y + Math.floor(t / 2)) % 4 < 2 ? "P" : "O";
        if (y === 19) col = "N";
        px(x, y, col);
      }
    }
    const front = Math.floor(t / 4) % 6;
    [[10, 16, "o"], [13, 14, "P"], [13, 10, "o"], [11, 8, "P"], [9, 6, "o"], [9, 3, "P"]].forEach(([x, y, c], i) => {
      const age = (front - i + 6) % 6;
      const on = age < 2;
      if (i < 3) {
        art(x - 1, y - 1, ["." + c + ".", c + (on ? "W" : c) + c, "." + c + "."]);
        if (on) { fx(x - 2, y, "p"); fx(x + 2, y, "p"); fx(x, y - 2, "p"); }
      } else {
        px(x, y, on ? "W" : c);
        if (on) { px(x - 1, y, c); px(x + 1, y, c); }
      }
    });
    px(6, 17, "P"); px(15, 17, "p"); px(7, 14, "o");
    for (const [x, y, s] of [[3, 4, 0], [17, 5, 8], [4, 11, 16], [18, 13, 4], [15, 2, 12]]) {
      const k = (t + s) % 24;
      if (k < 12) fx(x, y, k < 4 ? "W" : "p");
      if (k >= 4 && k < 8) { fx(x - 1, y, "n"); fx(x + 1, y, "n"); fx(x, y - 1, "n"); fx(x, y + 1, "n"); }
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
return star_road_8bit;
},
function(){
const morse_lamp_8bit = (() => {
  // 発光信号灯
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#145a5c", "2": "#1f8f8c", "3": "#45c4b0", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "o": "#ffcb3d", "p": "#fff09a", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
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

  const scene = (t) => {
    const signal = [[2, 4], [7, 9], [12, 14], [18, 27], [31, 40]];
    const open = signal.some(([a, b]) => t >= a && t < b);
    line(8, 15, 3, 19, "S"); line(9, 15, 14, 19, "R"); line(8, 15, 8, 19, "T");
    rect(2, 19, 2, 1, "7"); rect(14, 19, 2, 1, "7");
    rect(7, 13, 3, 3, "T"); rect(5, 13, 7, 1, "U");
    disc(5, 7, 3, 5, "2");
    rect(5, 2, 5, 11, "2"); rect(5, 2, 5, 2, "3");
    rect(4, 5, 2, 6, "1");
    disc(10, 7, 4, 5.5, "3");
    disc(10, 7, 3, 4.5, open ? "p" : "6");
    if (open) disc(10, 7, 1.5, 3, "W");
    for (let y = 4; y <= 10; y += 2) rect(y === 4 || y === 10 ? 9 : 8, y, y === 4 || y === 10 ? 3 : 5, 1, open ? "T" : "U");
    px(14, 7, "V");
    for (const [a, b] of signal) {
      const long = b - a > 4;
      const age = (t - a + 48) % 48;
      if (age > 8) continue;
      const head = 15 + age;
      for (let x = head - (long ? 4 : 1); x <= head; x++) {
        if (x < 16 || x > 19) continue;
        fx(x, 7, "W"); fx(x, 6, "p"); fx(x, 8, "p");
        if (long && x % 2) { fx(x, 4, "o"); fx(x, 10, "o"); }
      }
    }
    if (open) { fx(15, 3, "p"); fx(16, 2, "o"); fx(15, 11, "p"); fx(16, 12, "o"); }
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
return morse_lamp_8bit;
},
function(){
const super8_camera_8bit = (() => {
  // 8ミリ撮影機
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#14121f", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "d": "#cf7f42", "q": "#6e0f1e", "s": "#d02432", "t": "#f0513f", "N": "#2a5298", "O": "#3d84cc", "Q": "#bfe6ff", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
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
    const run = t >= 6 && t < 44;
    const sx = run ? t % 2 : 0;
    // 握り手
    for (let y = 13; y < 20; y++) rect((y < 15 ? 8 : y < 18 ? 7 : 6) + sx, y, 4, 1, "6");
    line(9 + sx, 13, 7 + sx, 18, "7");
    rect(6 + sx, 19, 4, 1, "T");
    line(12 + sx, 15, 14 + sx, 13, "S"); line(10 + sx, 16, 12 + sx, 15, "S");
    px((run ? 11 : 12) + sx, 13, "s"); px((run ? 11 : 12) + sx, 14, "s");
    // 接眼部と本体
    rect(2 + sx, 7, 2, 4, "5"); px(3 + sx, 7, "S");
    rect(4 + sx, 5, 11, 8, "U");
    rect(4 + sx, 5, 11, 1, "W");
    rect(4 + sx, 12, 12, 1, "S");
    rect(5 + sx, 6, 9, 6, "6");
    disc(8 + sx, 9, 2, 2, "d");
    const rot = run ? t * Math.PI / 12 : 0;
    for (let i = 0; i < 3; i++) {
      const a = rot + i * Math.PI * 2 / 3;
      line(8 + sx, 9, 8 + sx + Math.cos(a) * 2, 9 + Math.sin(a) * 2, "V");
    }
    px(8 + sx, 9, "R");
    rect(12 + sx, 7, 2, 1, "T"); rect(12 + sx, 9, 2, 1, "T");
    px(13 + sx, 11, run && t % 8 < 4 ? "t" : "q");
    rect(7 + sx, 4, 6, 1, "T"); rect(8 + sx, 3, 2, 1, "s");
    // 長いレンズ
    art(15 + sx, 6, ["U7UT", "VSVO", "U7UQ", "T6TO", "S5SO", "65.N"]);
    if (run && t % 6 < 3) {
      fx(3, 3 + t % 6, "T"); fx(16 + t % 6, 3, "T"); fx(17, 15 + t % 6, "T");
    } else if (!run && t < 4) { fx(18, 4, "W"); fx(17, 4, "Q"); fx(19, 4, "Q"); fx(18, 3, "Q"); }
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
return super8_camera_8bit;
},
function(){
const ebook_reader_8bit = (() => {
  // 電子書籍リーダー
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "6": "#2b2a3e", "7": "#474662", "K": "#251728", "m": "#8a5412", "y": "#ff9ab0", "O": "#3d84cc", "P": "#6fbcea", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de" };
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

  const scene = (t, ph) => {
    rect(5, 2, 11, 18, "U");
    rect(4, 3, 13, 16, "U");
    rect(5, 2, 11, 1, "V"); rect(4, 3, 1, 16, "V");
    rect(16, 3, 1, 16, "T"); rect(5, 19, 11, 1, "T");
    const page = t >= 13 && t < 37 ? 1 : 0;
    const flash = (t >= 12 && t < 15) || (t >= 36 && t < 39);
    const ink = flash ? "V" : "7", mid = flash ? "T" : "S";
    rect(6, 4, 9, 13, flash ? "6" : "V");
    if (page === 0) {
      art(6, 5, [".....m...", "..m.mmm..", ".mmmmmmm.", "mmmmmmmmm"].map(r => r.split("m").join(mid)));
      px(7, 5, mid);
      rect(7, 10, 7, 1, ink); rect(7, 12, 7, 1, ink); rect(7, 14, 5, 1, ink);
    } else {
      rect(8, 5, 6, 1, ink); rect(7, 7, 7, 1, ink); rect(7, 9, 4, 1, ink);
      art(6, 11, ["...m.....", "..mmm.m..", ".mmmmmmm.", "mmmmmmmmm"].map(r => r.split("m").join(ink)));
    }
    rect(9, 18, 3, 1, "S");
    let x = 15, y = 15, touch = false;
    if (t >= 6 && t < 12) { x = 14 - (t - 6); touch = true; }
    else if (t >= 12 && t < 20) { x = 9 + (t - 12) * 0.7; y = 16; }
    else if (t >= 30 && t < 36) { x = 9 + (t - 30); touch = true; }
    else if (t < 36 || t >= 44) y = 15 + Math.round(Math.sin(ph * 2) * 0.6);
    x = Math.round(x);
    art(x, y, ["yx....", "xxx...", ".wxx..", "..wxxw", "...vww"]);
    if (touch) { fx(x - 2, y, "O"); fx(x - 1, y - 2, "O"); fx(x + 1, y - 2, "P"); }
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
return ebook_reader_8bit;
}
]);
