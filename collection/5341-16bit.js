window.pixelBatch("5341-16bit",[
function(){
const ice_palace_hall_16bit = (() => {
  // 氷の宮殿の大広間
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "2": "#1f8f8c", "3": "#45c4b0", "K": "#251728", "M": "#1d2f5e", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "V": "#eef2fa", "W": "#ffffff", "Y": "#8d63b8", "Z": "#c79ae0" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 縦向きの円筒陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    rect(x, y, w, h, i => {
      const u = (i - Math.round(x)) / Math.max(1, w - 1);
      const k = Math.round((1 - Math.abs(u - 0.3) / 0.7) * (n - 1));
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  // 丸天井の広間
  poly([[5, 62], [5, 24], [11, 14], [21, 8], [34, 5], [47, 8], [57, 14], [63, 24], [63, 62]], (x, y) => y < 18 ? "M" : "N");
  ell(34, 27, 14, 17, "N");
  ell(34, 28, 10, 14, "O");
  // 床
  rect(5, 44, 59, 18, "P");
  for (let k = -5; k <= 5; k++) line(34 + k * 2, 44, 34 + k * 10 < 5 ? 5 : 34 + k * 10 > 63 ? 63 : 34 + k * 10, 61, "O");
  for (const y of [47, 52, 59]) rect(5, y, 59, 1, "O");
  // 奥の氷の玉座
  layer(() => {
    poly([[27, 36], [27, 24], [30, 27], [31, 19], [34, 14], [37, 19], [38, 27], [41, 24], [41, 36]], "Q");
    poly([[34, 16], [37, 21], [37, 34], [34, 34]], "P");
    rect(29, 34, 11, 3, "V");
    rect(27, 31, 3, 7, "W"); rect(39, 31, 3, 7, "P");
    px(34, 22, "3"); px(34, 23, "2"); px(33, 23, "3"); px(35, 23, "2"); px(34, 24, "2");
  });
  // 階段
  for (let i = 0; i < 4; i++) {
    layer(() => {
      const w = 18 + i * 6, y = 38 + i * 4;
      rect(34 - w / 2, y, w + 1, 2, "V");
      rect(34 - w / 2, y + 2, w + 1, 2, "P");
      rect(31, y, 7, 2, "Z");
      rect(31, y + 2, 7, 2, "Y");
    });
  }
  // 氷柱の列
  const lit = Math.floor(t / 8) % 6;
  const pillar = (x, top, bottom, w, idx) => {
    const on = lit === idx;
    layer(() => {
      cyl(x, top, w, bottom - top, on ? "PQVWWV" : "NOPQVP");
      rect(x - 1, top, w + 2, 3, on ? "W" : "Q");
      rect(x - 1, bottom - 3, w + 2, 3, on ? "V" : "P");
      line(x + 2, top + 5, x + 2, bottom - 8, on ? "W" : "Q");
    });
    if (on) {
      spark(x + (w >> 1), top + 6 + (t % 8) * 3, 2, "W", "Q");
    }
  };
  pillar(22, 17, 42, 4, 2);
  pillar(43, 17, 42, 4, 3);
  pillar(14, 14, 50, 6, 1);
  pillar(49, 14, 50, 6, 4);
  pillar(6, 18, 60, 7, 0);
  pillar(56, 18, 60, 7, 5);
  // つらら
  for (const [x, y, h] of [[17, 10, 5], [25, 7, 7], [29, 6, 4], [40, 6, 6], [46, 8, 4], [52, 11, 6]]) {
    poly([[x - 1, y], [x + 3, y], [x + 1, y + h]], "Q");
    px(x, y + 1, "W");
  }
  // 粉雪
  for (let i = 0; i < 18; i++) {
    const x = 8 + (i * 23) % 53, y = 9 + ((i * 17) % 48 + t) % 48;
    const sx = x + Math.round(Math.sin(ph * 2 + i));
    if ((i + (t >> 2)) % 7 === 0) spark(sx, y, 1, "W", "Q");
    else fx(sx, y, i % 3 ? "W" : "V");
  }
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ice_palace_hall_16bit;
},
function(){
const spaceport_dawn_16bit = (() => {
  // 宇宙港の発着台
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "4": "#a6ecd8", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "o": "#ffcb3d", "p": "#fff09a", "N": "#2a5298", "P": "#6fbcea", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "x": "#fff0de", "y": "#ff9ab0", "z": "#c4527f", "X": "#4b2f6b", "Y": "#8d63b8", "Z": "#c79ae0" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 縦向きの円筒陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    rect(x, y, w, h, i => {
      const u = (i - Math.round(x)) / Math.max(1, w - 1);
      const k = Math.round((1 - Math.abs(u - 0.3) / 0.7) * (n - 1));
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
  // 朝焼けの空
  poly([[5, 9], [8, 6], [60, 6], [63, 9], [63, 62], [5, 62]], (x, y) => y < 15 ? "X" : y < 23 ? "Y" : y < 31 ? "z" : y < 38 ? "u" : y < 43 ? "o" : "p");
  for (const [x, y] of [[10, 10], [20, 13], [47, 9], [57, 15], [31, 8]]) fx(x, y, (x + (t >> 2)) % 5 ? "Z" : "W");
  ell(45, 46, 8, 8, "pxW");
  for (const [x, y, w] of [[7, 27, 14], [44, 33, 17], [10, 36, 9]]) {
    rect(x, y, w, 2, "y");
    rect(x + 3, y - 1, w - 7, 1, "y");
  }
  // 遠景の山
  poly([[5, 45], [13, 40], [22, 45], [33, 42], [42, 46], [55, 41], [63, 44], [63, 50], [5, 50]], "X");
  // 地面と滑走路
  rect(5, 47, 59, 15, "7");
  rect(5, 47, 59, 1, "S");
  poly([[30, 48], [40, 48], [56, 62], [14, 62]], "6");
  for (let i = 0; i < 6; i++) {
    const k = ((i * 8 + t) % 48) / 48;
    const y = 49 + k * 12;
    const c = k > 0.5 ? "p" : "o";
    rect(Math.round(30 - 15 * k), y, k > 0.5 ? 2 : 1, k > 0.6 ? 2 : 1, c);
    rect(Math.round(40 + 15 * k), y, k > 0.5 ? 2 : 1, k > 0.6 ? 2 : 1, c);
    rect(35, y, 1, k > 0.5 ? 3 : 1, "4");
  }
  // 発射塔
  const tower = (x, top, w) => {
    layer(() => {
      rect(x, top, 2, 50 - top, "S");
      rect(x + w, top, 2, 50 - top, "R");
      for (let y = top; y < 48; y += 5) {
        line(x + 2, y, x + w - 1, y + 4, "S");
        line(x + w - 1, y, x + 2, y + 4, "R");
        rect(x, y, w + 2, 1, "T");
      }
      rect(x + (w >> 1), top - 5, 2, 5, "T");
    });
    fx(x + (w >> 1), top - 6, t % 12 < 6 ? "t" : "q");
    fx(x + (w >> 1) + 1, top - 6, t % 12 < 6 ? "u" : "q");
  };
  tower(10, 23, 7);
  tower(52, 27, 6);
  layer(() => {
    ell(23, 49, 6, 5, "STUV");
    rect(16, 49, 15, 4, "S");
    rect(16, 49, 15, 1, "U");
    for (let x = 18; x < 30; x += 3) px(x, 51, "p");
  });
  // 上昇する船と白煙
  const ry = 39 - t * 0.55;
  const fade = t > 40;
  for (let i = 8; i >= 0; i--) {
    const y = ry + 9 + i * 4;
    if (y > 47) continue;
    const r = 1.5 + i * 0.5;
    ell(32 + Math.sin(i * 2.3 + t * 0.2) * 1.2, y, r, r, i > 5 ? "UVV" : "UVWW");
  }
  if (t < 26) {
    ell(27, 47, 4 + t * 0.1, 2.5, "UVW");
    ell(38, 47, 4 + t * 0.12, 2.5, "UVW");
  }
  if (!fade || t % 2 === 0) {
    const y = Math.max(12, ry);
    layer(() => {
      cyl(30, y - 3, 5, 9, "STVWU");
      poly([[30, y - 3], [35, y - 3], [32.5, y - 8]], "t");
      poly([[30, y + 1], [27, y + 7], [30, y + 6]], "s");
      poly([[35, y + 1], [38, y + 7], [35, y + 6]], "r");
      px(32, y, "N"); px(32, y - 1, "P");
    });
    fx(32, y + 7, "p"); fx(31, y + 7, "o"); fx(33, y + 7, "o"); fx(32, y + 8, t % 2 ? "o" : "t");
  }
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return spaceport_dawn_16bit;
},
function(){
const science_room_16bit = (() => {
  // 放課後の理科室
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "2": "#1f8f8c", "3": "#45c4b0", "4": "#a6ecd8", "5": "#14121f", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "t": "#f0513f", "u": "#ff8a6a", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "o": "#ffcb3d", "p": "#fff09a", "Q": "#bfe6ff", "R": "#3c3f55", "S": "#666c85", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de", "y": "#ff9ab0", "z": "#c4527f", "X": "#4b2f6b", "Y": "#8d63b8", "Z": "#c79ae0" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
  // 壁と床
  rect(5, 6, 59, 56, "v");
  rect(5, 6, 59, 2, "w");
  rect(5, 44, 59, 18, "c");
  for (let y = 48; y < 62; y += 4) rect(5, y, 59, 1, "b");
  // 夕日の窓
  layer(() => {
    rect(11, 10, 31, 27, "b");
    rect(13, 12, 27, 23, "o");
    rect(13, 12, 27, 6, "t");
    rect(13, 18, 27, 5, "u");
    ell(27, 27, 6, 6, "opx");
    poly([[13, 32], [19, 28], [24, 31], [32, 29], [40, 32], [40, 35], [13, 35]], "z");
    rect(26, 12, 2, 23, "c");
    rect(13, 23, 27, 2, "c");
    rect(11, 35, 31, 2, "d");
  });
  // ふくらむカーテン
  const bulge = (1 + Math.sin(ph * 2)) / 2;
  layer(() => {
    for (let y = 9; y <= 40; y++) {
      const k = Math.sin((y - 9) / 31 * Math.PI * 0.85);
      const left = 8, right = Math.round(15 + k * (3 + 9 * bulge) + Math.sin(y * 0.3 - ph * 4) * (y - 9) / 20);
      for (let x = left; x <= right; x++) {
        const f = (x - left) / (right - left);
        const fold = Math.sin(f * 9 + (y > 20 ? 0.5 : 0));
        px(x, y, fold > 0.5 ? "W" : fold < -0.5 ? "U" : "V");
      }
    }
    rect(7, 8, 38, 2, "a");
  });
  // 人体模型の影
  layer(() => {
    ell(52, 18, 5.5, 6, "67");
    rect(51, 23, 3, 3, "6");
    poly([[44, 26], [60, 26], [58, 30], [56, 41], [48, 41], [46, 30]], "7");
    line(45, 27, 43, 39, "6", 2);
    line(59, 27, 61, 39, "6", 2);
    for (let y = 29; y < 39; y += 3) { rect(48, y, 3, 1, "S"); rect(53, y, 3, 1, "S"); }
    rect(52, 27, 1, 13, "R");
    rect(51, 41, 3, 5, "6");
  });
  // 黒い実験机
  layer(() => {
    poly([[8, 41], [61, 41], [63, 47], [5, 47]], "7");
    rect(5, 47, 59, 4, "5");
    rect(9, 42, 50, 1, "S");
  });
  layer(() => {
    rect(9, 51, 4, 11, "6"); rect(55, 51, 4, 11, "6");
    rect(14, 51, 40, 6, "b");
    rect(16, 53, 16, 2, "c"); rect(36, 53, 16, 2, "c");
  });
  // フラスコ
  const flask = (cx, base, ramp, off) => {
    layer(() => {
      rect(cx - 2, base - 15, 5, 7, "Q");
      poly([[cx - 2, base - 9], [cx + 3, base - 9], [cx + 8, base + 1], [cx - 7, base + 1]], "Q");
      rect(cx - 3, base - 16, 7, 2, "V");
    });
    poly([[cx - 3, base - 5], [cx + 4, base - 5], [cx + 7, base], [cx - 6, base]], ramp[1]);
    rect(cx - 3, base - 5, 7, 1, ramp[2]);
    rect(cx - 5, base - 1, 11, 1, ramp[0]);
    line(cx - 2, base - 8, cx - 5, base - 2, "W");
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 8 + off) % 24;
      const y = base - 2 - k * 0.8;
      if (y > base - 6) px(cx - 1 + i * 2, y, "W");
      else fx(cx + Math.round(Math.sin(k * 0.7 + i)), y - 8 > 9 ? y - 6 : y, ramp[2]);
    }
    if ((t + off) % 24 > 18) { fx(cx - 2, base - 6, ramp[2]); fx(cx + 3, base - 7, ramp[2]); }
  };
  flask(24, 44, "234", 0);
  layer(() => {
    rect(33, 33, 7, 12, "Q");
    rect(34, 38, 5, 6, "z");
    rect(34, 38, 5, 1, "y");
    rect(32, 32, 9, 2, "V");
  });
  px(35, 35, "W"); px(35, 36, "W");
  flask(48, 44, "XYZ", 11);
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return science_room_16bit;
},
function(){
const pillar_peaks_16bit = (() => {
  // 雲に浮かぶ石柱峰
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "1": "#125a62", "2": "#1f8f8c", "3": "#45c4b0", "K": "#251728", "b": "#733828", "G": "#174a34", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
  const pillar = (cx, top, w, far) => {
    layer(() => {
      for (let y = top; y <= 56; y++) {
        const j = Math.round(Math.sin(y * 0.55 + cx) * 1.2 + Math.sin(y * 1.3 + cx * 2) * 0.6);
        const half = w / 2 + (y - top) * 0.06;
        const l = Math.round(cx - half + j), r = Math.round(cx + half + j);
        for (let x = l; x <= r; x++) {
          const u = (x - l) / (r - l);
          let c = far ? (u < 0.4 ? "T" : "S") : (u < 0.2 ? "w" : u < 0.45 ? "v" : u < 0.75 ? "S" : "R");
          if ((y + Math.round(cx)) % 7 === 0 && u > 0.2) c = far ? "S" : "R";
          if ((x * 7 + y * 3) % 23 === 0) c = far ? "U" : "T";
          px(x, y, c);
        }
      }
    });
    const pine = (x, y, s, c) => layer(() => {
      ell(x, y, s, s * 0.45, c);
      ell(x + 1, y - s * 0.55, s * 0.65, s * 0.4, c);
      line(x, y + 1, x - 1, y + 3, "b");
    });
    const c = far ? "1223" : "GHIJ";
    pine(cx - 1, top, w * 0.7, c);
    pine(cx + w * 0.35, top - 3, w * 0.5, c);
    if (!far) {
      pine(cx - w * 0.45, top + 12, w * 0.28 + 1, "GHI");
    }
  };
  pillar(17, 25, 7, true);
  pillar(55, 29, 7, true);
  pillar(45, 20, 9, false);
  pillar(28, 15, 11, false);
  pillar(11, 37, 7, false);
  pillar(57, 43, 6, false);
  // 流れる雲
  const cloud = (cx, cy, s, ramp) => {
    ell(cx - s, cy + 1, s * 0.8, s * 0.45, ramp);
    ell(cx + s, cy + 1, s * 0.8, s * 0.45, ramp);
    ell(cx, cy - 1, s, s * 0.65, ramp);
  };
  const drift = (base, speed, lo, hi) => {
    const span = hi - lo;
    return lo + (((base - lo + speed * t * span / 48) % span) + span) % span;
  };
  layer(() => {
    const x = 34 + 14 * Math.sin(ph);
    cloud(x, 40, 6, "UVWW");
  });
  layer(() => {
    for (let i = 0; i < 4; i++) cloud(18 + i * 10.6 + 2 * Math.sin(ph + i * 1.7), 53 + (i % 2) * 2, 6, "TUVWW");
    rect(12, 54, 45, 6, "V");
    rect(14, 58, 41, 2, "U");
  });
  layer(() => {
    cloud(16 - 3 * Math.sin(ph), 56, 5, "UVWW");
    cloud(45 + 5 * Math.sin(ph + 2), 56, 6, "UVWW");
  });
  for (let i = 0; i < 2; i++) {
    const x = drift(8 + i * 26, 1, 6, 58), y = 7 + i * 20;
    const f = (t + i * 3) % 8 < 4 ? 1 : 0;
    fx(x, y, "K"); fx(x - 1, y - f, "K"); fx(x + 1, y - f, "K"); fx(x - 2, y - f, "K"); fx(x + 2, y - f, "K");
  }
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pillar_peaks_16bit;
},
function(){
const alluvial_fan_16bit = (() => {
  // 山裾の扇状地
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "1": "#125a62", "K": "#251728", "s": "#d02432", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "m": "#8a5412", "G": "#174a34", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "L": "#bfe877", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  // 土台の厚み
  const rim = x => 54 + Math.round(7 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 29) * ((x - 34) / 29))));
  poly([[5, 33], [16, 26], [52, 26], [63, 33], [63, 54], [5, 54]], "H");
  for (let x = 5; x <= 63; x++) {
    for (let y = 40; y <= rim(x); y++) px(x, y, "H");
    px(x, rim(x) - 1, "c"); px(x, rim(x), "b"); px(x, rim(x) + 1, "a");
  }
  // 扇形の土地
  const ax = 34, ay = 25;
  for (let y = 25; y <= 61; y++) {
    for (let x = 6; x <= 62; x++) {
      const dx = x - ax, dy = y - ay;
      const r = Math.sqrt(dx * dx + dy * dy);
      const a = Math.atan2(dx, dy);
      if (Math.abs(a) > 0.98 || y > rim(x) - 2 || r > 37) continue;
      const band = Math.floor(r / 6), sec = Math.floor((a + 1) / 0.33 + (band % 2) * 0.5);
      const kind = (band * 3 + sec * 5) % 7;
      let c = ["J", "d", "I", "e", "J", "L", "c"][kind];
      if (r % 6 < 1 || Math.abs(((a + 1) / 0.33 + (band % 2) * 0.5) - sec) * r < 3) c = kind % 2 ? "m" : "H";
      else if ((x + y * 2) % 5 === 0) c = kind === 1 ? "c" : kind === 3 ? "d" : kind === 5 ? "J" : c;
      if (r < 7) c = (x + y) % 3 ? "v" : "w";
      px(x, y, c);
    }
  }
  // 山と谷口
  layer(() => {
    poly([[5, 34], [6, 22], [15, 6], [21, 15], [25, 12], [33, 28], [26, 29], [14, 36]], "H");
    poly([[15, 6], [21, 15], [25, 12], [33, 28], [26, 28], [20, 20]], "G");
    poly([[15, 6], [9, 17], [13, 16], [15, 18], [18, 13]], "I");
    line(10, 22, 7, 31, "I", 2);
    line(16, 21, 13, 32, "1");
  });
  layer(() => {
    poly([[63, 34], [62, 21], [52, 8], [46, 17], [42, 13], [35, 28], [43, 29], [55, 36]], "H");
    poly([[52, 8], [62, 21], [63, 34], [55, 34], [55, 20]], "G");
    poly([[52, 8], [46, 17], [42, 13], [38, 22], [45, 20], [48, 22], [52, 16]], "I");
    line(46, 22, 49, 31, "G");
  });
  // 川（枝分かれと下る光）
  const paths = [
    [[34, 15], [33, 20], [34, 26], [33, 33], [30, 39], [28, 47], [23, 54], [20, 59]],
    [[33, 33], [37, 39], [36, 46], [39, 53], [38, 61]],
    [[37, 39], [43, 45], [47, 51], [53, 55]],
    [[30, 39], [23, 43], [18, 49], [12, 51]]
  ];
  paths.forEach((p, n) => {
    let dist = n === 0 ? 0 : n === 1 ? 18 : n === 2 ? 24 : 24;
    for (let i = 0; i < p.length - 1; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[i + 1];
      const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k < len; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / len), y = Math.round(y0 + (y1 - y0) * k / len);
        const flow = ((dist - t) % 12 + 12) % 12;
        const c = flow < 2 ? "W" : flow < 4 ? "Q" : flow < 8 ? "P" : "O";
        px(x, y, c);
        if (n === 0 || (n === 1 && i < 2)) px(x + 1, y, flow < 4 ? "P" : "N");
        dist++;
      }
    }
  });
  // 家と木
  for (const [x, y] of [[21, 38], [46, 40], [44, 56]]) {
    layer(() => {
      rect(x, y, 5, 3, "x");
      poly([[x - 1, y], [x + 2, y - 3], [x + 6, y]], "s");
      px(x + 2, y + 1, "a"); px(x + 2, y + 2, "a");
    });
  }
  for (const [x, y] of [[50, 45], [53, 46], [15, 43], [27, 55], [30, 56]]) {
    layer(() => ell(x, y, 2, 2, "GHIJ"));
  }
  if (t % 16 < 8) spark(33, 17, t % 16 < 4 ? 1 : 2, "W", "Q");
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return alluvial_fan_16bit;
},
function(){
const saw_blade_floor_16bit = (() => {
  // 丸のこが走る罠床
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "5": "#14121f", "7": "#474662", "K": "#251728", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  const pos = p => 34 + 13 * Math.sin(p * Math.PI / 24);
  const back = t >= 12 && t < 36;
  const bx = Math.round(pos(t)), gy = 43;
  // 石床
  poly([[11, 29], [57, 29], [63, 52], [5, 52]], "T");
  rect(5, 52, 59, 10, "S");
  rect(5, 52, 59, 1, "U");
  rect(5, 60, 59, 2, "R");
  rect(12, 30, 45, 1, "U");
  for (const [x0, x1] of [[23, 20], [45, 48]]) line(x0, 30, x1, 51, "S");
  rect(9, 36, 51, 1, "S");
  for (let x = 14; x < 62; x += 16) { rect(x, 53, 1, 4, "R"); rect(x - 8, 57, 1, 3, "R"); }
  rect(5, 56, 59, 1, "R");
  for (const [x, y] of [[17, 33], [40, 34], [52, 48], [14, 49], [30, 50], [50, 32]]) { px(x, y, "S"); px(x + 1, y, "U"); }
  // 溝と残熱
  rect(8, gy - 1, 53, 5, "5");
  rect(9, gy - 2, 51, 1, "R");
  rect(9, gy + 4, 51, 1, "U");
  for (let x = 9; x <= 59; x++) {
    let age = 99;
    for (let k = 0; k < 20; k++) {
      if (Math.abs(pos(t - k) - x) < 2.5) { age = k; break; }
    }
    if (age < 16) {
      const c = age < 3 ? "o" : age < 6 ? "t" : age < 11 ? "s" : "q";
      rect(x, gy, 1, 3, c);
      if (age < 6) px(x, gy - 1, "r");
      if (age < 2) px(x, gy + 1, "p");
    }
  }
  // 回転刃（溝より上だけ見える）
  const spin = t * Math.PI / 12 * (back ? -1 : 1);
  const cy = gy;
  layer(() => {
    for (let y = cy - 17; y <= cy; y++) {
      for (let x = bx - 17; x <= bx + 17; x++) {
        const dx = x - bx, dy = y - cy;
        const r = Math.sqrt(dx * dx + dy * dy);
        const a = Math.atan2(dy, dx) - spin;
        const saw = (((a * 12 / (Math.PI * 2)) % 1) + 1) % 1;
        if (r > 12.5 + saw * 3.5) continue;
        const light = -(dx + dy) / (r + 1);
        let c = light > 0.8 ? "V" : light > 0.2 ? "U" : light > -0.5 ? "T" : "S";
        if (r > 11 && r <= 12.5) c = "V";
        if (Math.abs(r - 9) < 0.6) c = "S";
        if (r < 5) c = r < 2 ? "R" : light > 0 ? "n" : "m";
        if (r > 6 && r < 8.5 && Math.cos(a * 3) > 0.8) c = "7";
        px(x, y, c);
      }
    }
  });
  rect(bx - 15, gy + 1, 31, 1, "o");
  rect(bx - 14, gy + 2, 29, 1, "5");
  // 火花
  const dir = back ? 1 : -1;
  for (let i = 0; i < 9; i++) {
    const k = (t * 2 + i * 5) % 11;
    const x = bx + dir * (13 + k * (0.6 + (i % 3) * 0.3));
    const y = gy - 1 - k * (1 + (i % 4) * 0.45) + k * k * 0.12;
    if (x < 6 || x > 61) continue;
    fx(x, y, k < 4 ? "p" : k < 8 ? "o" : "t");
    fx(x - dir, y + 1, k < 6 ? "o" : "s");
  }
  spark(Math.max(7, Math.min(60, bx + dir * 14)), gy - 1, 1 + (t % 2), "W", "o");
  spark(Math.max(7, Math.min(60, bx - dir * 14)), gy, t % 3 === 0 ? 2 : 0, "p", "o");
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return saw_blade_floor_16bit;
},
function(){
const star_road_16bit = (() => {
  // 星屑でできた光の道
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "6": "#2b2a3e", "K": "#251728", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "M": "#1d2f5e", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "W": "#ffffff", "X": "#4b2f6b", "Y": "#8d63b8" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  const center = k => 34 + Math.sin(k * 4.4) * (15 - 9 * k);
  const half = k => 24 - 20 * k;
  const ypos = k => 57 - 49 * k;
  // 帯状の足場
  layer(() => {
    for (let y = 8; y <= 60; y++) {
      const k = Math.max(0, Math.min(1, (57 - y) / 49));
      const c = center(k), h = half(k);
      const l = Math.max(5, Math.round(c - h)), r = Math.min(62, Math.round(c + h));
      for (let x = l; x <= r; x++) {
        let col = y < 22 ? "X" : "M";
        const d = Math.sin((x - c) * 0.35 + y * 0.22) + Math.sin(y * 0.31 - (x - c) * 0.2);
        if (d > 1.1) col = y < 22 ? "Y" : "X";
        if (d < -1.2) col = y < 22 ? "M" : "6";
        if (x <= l + 1 || x >= r - 1) col = (y + t) % 8 < 4 ? "P" : "N";
        if (x === l || x === r) col = (y + t) % 8 < 4 ? "Q" : "O";
        px(x, y, col);
      }
      if (y > 56) {
        for (let x = l; x <= r; x++) px(x, y, y > 58 ? "M" : "N");
      }
    }
  });
  // 敷き詰めた星（手前から奥へ順に灯る）
  const front = (t % 24) / 24 * 12;
  for (let i = 0; i < 12; i++) {
    const k = i / 12 + 0.03;
    const c = center(k), h = half(k), y = Math.round(ypos(k)) - 1;
    const off = [-0.45, 0.4, -0.05, 0.55, -0.55, 0.15][i % 6];
    const on = ((front - i + 12) % 12) < 3;
    const main = i % 2 ? "P" : "o", hi = i % 2 ? "Q" : "p";
    const size = i < 3 ? 4 : i < 6 ? 3 : i < 9 ? 2 : 1;
    const x = Math.round(c + h * off);
    const star = (sx, sy, s) => {
      if (s >= 3) {
        poly([[sx, sy - s - 1], [sx + 1.6, sy - 1], [sx + s + 1.5, sy - 0.5], [sx + 2, sy + 1.5], [sx + s, sy + s], [sx, sy + 2.5], [sx - s, sy + s], [sx - 2, sy + 1.5], [sx - s - 1.5, sy - 0.5], [sx - 1.6, sy - 1]], on ? hi : main);
        px(sx - 1, sy - 1, "W"); px(sx, sy, on ? "W" : hi); px(sx, sy - 1, hi);
      } else if (s === 2) {
        rect(sx - 2, sy, 5, 1, on ? hi : main);
        rect(sx, sy - 2, 1, 5, on ? hi : main);
        rect(sx - 1, sy - 1, 3, 3, on ? hi : main);
        px(sx, sy, "W");
      } else {
        px(sx, sy, on ? "W" : hi);
        px(sx - 1, sy, main); px(sx + 1, sy, main); px(sx, sy - 1, main); px(sx, sy + 1, main);
      }
    };
    star(x, y, size);
    const x2 = Math.round(c - h * off * 1.3);
    if (i < 9) star(x2, y - (i < 4 ? 4 : 2), Math.max(1, size - 2));
    px(c + h * 0.65 * Math.sin(i * 3), y + 2, main);
    px(c - h * 0.7 * Math.cos(i * 5), y - 2, hi);
    if (on && i < 9) spark(x, y, size + 3 - ((front - i + 12) % 12 | 0), "W", hi);
  }
  // まわりの瞬き
  for (const [x, y, s] of [[10, 10, 0], [57, 13, 8], [8, 29, 16], [60, 33, 4], [52, 6, 12], [6, 46, 20], [20, 7, 6]]) {
    const k = (t + s) % 24;
    spark(x, y, k < 4 ? 1 : k < 8 ? 2 : 0, k < 12 ? "p" : "P", "n");
  }
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return star_road_16bit;
},
function(){
const morse_lamp_16bit = (() => {
  // 発光信号灯
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "1": "#125a62", "2": "#1f8f8c", "3": "#45c4b0", "4": "#a6ecd8", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "o": "#ffcb3d", "p": "#fff09a", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 縦向きの円筒陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    rect(x, y, w, h, i => {
      const u = (i - Math.round(x)) / Math.max(1, w - 1);
      const k = Math.round((1 - Math.abs(u - 0.3) / 0.7) * (n - 1));
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  // 短・短・短・長・長の信号
  const signal = [[2, 4], [7, 9], [12, 14], [18, 27], [31, 40]];
  const open = signal.some(([a, b]) => t >= a && t < b);
  // 三脚
  layer(() => {
    line(23, 45, 10, 61, "S", 3);
    line(23, 45, 36, 61, "R", 3);
    line(23, 45, 23, 59, "T", 3);
    line(22, 45, 9, 60, "U", 1);
    rect(8, 60, 5, 2, "7"); rect(34, 60, 5, 2, "7"); rect(21, 58, 5, 2, "7");
  });
  layer(() => {
    cyl(20, 41, 7, 7, "RSTUT");
    rect(17, 39, 13, 3, "S");
    rect(17, 39, 13, 1, "U");
  });
  // 灯の胴
  layer(() => {
    ell(14, 24, 7, 13, "1223");
    for (let y = 9; y <= 39; y++) {
      const c = y < 13 ? "4" : y < 19 ? "3" : y < 30 ? "2" : "1";
      rect(14, y, 16, 1, c);
    }
    rect(18, 9, 2, 31, "1");
    rect(12, 16, 3, 16, "1");
    rect(17, 6, 8, 3, "S");
    rect(17, 6, 8, 1, "U");
  });
  layer(() => {
    ell(31, 24, 11, 16, "1234");
    ell(31, 24, 8.5, 13.5, "R");
    ell(31, 24, 7.5, 12.5, open ? "p" : "6");
  });
  if (open) {
    ell(30, 23, 5, 9, "W");
  }
  // 横しまのシャッター羽
  for (let y = 14; y <= 34; y += 4) {
    const k = (y - 24) / 13;
    const w = Math.round(7.5 * Math.sqrt(Math.max(0, 1 - k * k)));
    if (open) {
      rect(31 - w, y, w * 2 + 1, 1, "T");
    } else {
      rect(31 - w, y - 1, w * 2 + 1, 1, "U");
      rect(31 - w, y, w * 2 + 1, 1, "T");
      rect(31 - w, y + 1, w * 2 + 1, 1, "S");
    }
  }
  layer(() => {
    rect(38, 22, 2, 5, "T");
    px(38, 22, "V");
  });
  // 遠くへ飛ぶ光
  for (const [a, b] of signal) {
    const len = b - a > 4 ? 11 : 4;
    const age = (t - a + 48) % 48;
    const head = 43 + age * 2.2;
    if (age > 14) continue;
    for (let x = Math.round(head - len); x <= head; x++) {
      if (x < 43 || x > 62) continue;
      const spread = Math.round((x - 43) / 7);
      fx(x, 23 - spread, "p");
      fx(x, 24, "W");
      fx(x, 25 + spread, "p");
      if (len > 4 && x % 2) { fx(x, 22 - spread, "o"); fx(x, 26 + spread, "o"); }
    }
  }
  if (open) {
    for (let k = 0; k < 4; k++) {
      fx(42 + k, 12 - k, "p");
      fx(42 + k, 36 + k, "p");
    }
    spark(27, 18, 2, "W", "p");
  }
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return morse_lamp_16bit;
},
function(){
const super8_camera_16bit = (() => {
  // 8ミリ撮影機
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "5": "#14121f", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "q": "#6e0f1e", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "O": "#3d84cc", "Q": "#bfe6ff", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  const run = t >= 6 && t < 44;
  const sx = run ? (t % 2) : 0, sy = run ? ((t >> 1) % 2) : 0;
  // 握り手
  layer(() => {
    poly([[23 + sx, 37 + sy], [35 + sx, 37 + sy], [30 + sx, 61], [18 + sx, 61]], "6");
    line(24 + sx, 40, 20 + sx, 58, "7", 3);
    for (let y = 46; y < 58; y += 4) line(27 + sx - (y - 46) / 4, y, 31 + sx - (y - 46) / 4, y, "5");
    rect(18 + sx, 59, 13, 2, "T");
  });
  const trig = run ? 2 : 0;
  layer(() => {
    line(35 + sx, 40 + sy, 42 + sx, 40 + sy, "S", 1);
    line(42 + sx, 40 + sy, 40 + sx, 49 + sy, "S", 1);
    line(40 + sx, 49 + sy, 32 + sx, 49 + sy, "S", 1);
    line(36 + sx - trig, 40 + sy, 35 + sx - trig, 45 + sy, "s", 2);
  });
  // 接眼部
  layer(() => {
    rect(8 + sx, 18 + sy, 6, 12, "6");
    rect(5 + sx, 19 + sy, 4, 10, "5");
    rect(9 + sx, 19 + sy, 4, 1, "S");
  });
  // 本体
  layer(() => {
    poly([[15 + sx, 13 + sy], [40 + sx, 13 + sy], [45 + sx, 17 + sy], [45 + sx, 38 + sy], [13 + sx, 38 + sy], [13 + sx, 16 + sy]], "U");
    rect(15 + sx, 13 + sy, 26, 1, "W");
    rect(13 + sx, 16 + sy, 2, 21, "V");
    rect(13 + sx, 33 + sy, 33, 5, "S");
    rect(16 + sx, 17 + sy, 27, 15, "6");
    rect(16 + sx, 17 + sy, 27, 1, "7");
  });
  // 巻き軸
  // 大きな巻き軸がひとつ見える丸窓と、右側の目盛り
  const rot = run ? t * Math.PI / 12 : 0;
  ell(25 + sx, 24 + sy, 7.5, 7.5, "R");
  ell(25 + sx, 24 + sy, 6.5, 6.5, "abcd");
  for (let i = 0; i < 3; i++) {
    const a = rot + i * Math.PI * 2 / 3;
    line(25 + sx, 24 + sy, 25 + sx + Math.cos(a) * 5.5, 24 + sy + Math.sin(a) * 5.5, "U", 2);
  }
  ell(25 + sx, 24 + sy, 2, 2, "TUVW");
  px(25 + sx, 24 + sy, "R");
  line(31 + sx, 29 + sy, 41 + sx, 29 + sy, "b");
  for (let y = 19; y < 27; y += 2) rect(35 + sx, y + sy, y % 4 === 3 ? 6 : 4, 1, "T");
  rect(36 + sx, 28 + sy, 3, 3, "S");
  px(17 + sx, 35 + sy, run && t % 8 < 4 ? "t" : "q");
  px(18 + sx, 35 + sy, run && t % 8 < 4 ? "u" : "q");
  rect(24 + sx, 35 + sy, 14, 1, "U");
  layer(() => {
    rect(20 + sx, 10 + sy, 12, 3, "T");
    rect(22 + sx, 8 + sy, 4, 3, "s");
  });
  // 長いレンズ
  layer(() => {
    const band = (x, w, top, h, ramp) => {
      for (let j = 0; j < h; j++) {
        const u = j / (h - 1);
        const k = u < 0.12 ? 2 : u < 0.35 ? 3 : u < 0.55 ? 2 : u < 0.8 ? 1 : 0;
        rect(x + sx, top + j + sy, w, 1, ramp[k]);
      }
    };
    band(46, 4, 18, 17, "STUW");
    band(50, 6, 20, 13, "567S");
    band(56, 2, 19, 15, "STUW");
    band(58, 4, 17, 19, "567S");
  });
  for (let x = 50; x < 56; x += 2) rect(x + sx, 21 + sy, 1, 11, "5");
  rect(61 + sx, 19 + sy, 1, 15, "O");
  px(61 + sx, 21 + sy, "Q"); px(61 + sx, 22 + sy, "W");
  if (run) {
    const k = t % 6;
    if (k < 3) {
      fx(9, 11 + k, "T"); fx(10, 12 + k, "T");
      fx(50 + k, 10, "T"); fx(51 + k, 9, "T");
      fx(48, 46 + k, "T"); fx(49, 47 + k, "T");
    }
  } else if (t < 4) spark(58, 15, 2, "W", "Q");
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return super8_camera_16bit;
},
function(){
const ebook_reader_16bit = (() => {
  // 電子書籍リーダー
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "6": "#2b2a3e", "7": "#474662", "K": "#251728", "O": "#3d84cc", "P": "#6fbcea", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de", "y": "#ff9ab0" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
  // 本体
  layer(() => {
    poly([[15, 5], [49, 5], [52, 8], [52, 58], [49, 61], [15, 61], [12, 58], [12, 8]], "U");
    rect(15, 5, 34, 2, "V");
    rect(12, 8, 2, 51, "V");
    rect(50, 8, 2, 51, "T");
    rect(15, 59, 34, 2, "T");
  });
  const page = t >= 13 && t < 37 ? 1 : 0;
  const flash = (t >= 12 && t < 15) || (t >= 36 && t < 39);
  const paper = flash ? "6" : "V", ink = flash ? "V" : "7", mid = flash ? "T" : "S", pale = flash ? "R" : "T";
  layer(() => rect(16, 10, 33, 43, paper));
  if (page === 0) {
    poly([[18, 29], [26, 17], [30, 22], [36, 13], [47, 29]], mid);
    poly([[36, 13], [32, 19], [35, 18], [37, 21], [39, 18], [41, 20]], paper);
    poly([[26, 17], [23, 21], [26, 21], [28, 20]], paper);
    poly([[30, 29], [39, 20], [47, 29]], ink);
    ell(22, 15, 2.5, 2.5, pale);
    rect(18, 29, 30, 1, ink);
    for (let i = 0; i < 6; i++) {
      const y = 33 + i * 3;
      rect(i % 3 === 0 ? 21 : 19, y, i % 3 === 2 ? 17 : i % 3 === 0 ? 25 : 27, 1, ink);
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const y = 14 + i * 3;
      rect(i === 0 ? 21 : 19, y, i === 5 ? 14 : i === 0 ? 25 : 27, 1, ink);
    }
    ell(40, 37, 4, 4, pale);
    poly([[18, 48], [25, 38], [32, 48]], mid);
    poly([[24, 48], [34, 33], [46, 48]], ink);
    poly([[34, 33], [31, 38], [34, 37], [36, 39], [38, 38]], paper);
    rect(18, 48, 30, 1, ink);
    rect(22, 50, 21, 1, mid);
  }
  rect(29, 56, 7, 2, "S");
  px(30, 56, "R");
  if (!flash) { line(44, 11, 47, 14, "W"); line(17, 50, 18, 51, "W"); }
  // 指
  let fx0 = 48, fy0 = 49, touch = false;
  if (t >= 6 && t < 12) { fx0 = 46 - (t - 6) * 3; touch = true; }
  else if (t >= 12 && t < 20) { fx0 = 31 + (t - 12) * 2.1; fy0 = 49 + (t < 16 ? 1 : 2); }
  else if (t >= 30 && t < 36) { fx0 = 32 + (t - 30) * 3; touch = true; }
  else if (t >= 36 && t < 44) { fx0 = 47; fy0 = 50; }
  else fy0 = 49 + Math.round(Math.sin(ph * 2));
  fx0 = Math.round(fx0);
  layer(() => {
    line(fx0 + 1, fy0 + 2, fx0 + 6, fy0 + 8, "w", 5);
    line(fx0, fy0 + 1, fx0 + 4, fy0 + 8, "x", 2);
    ell(fx0, fy0, 2.4, 2.4, "vwx");
    ell(fx0 + 8, fy0 + 9, 5, 3, "vwwx");
    px(fx0 - 1, fy0 - 1, "y");
  });
  if (touch) {
    fx(fx0 - 4, fy0 - 2, "O"); fx(fx0 - 4, fy0 + 1, "O"); fx(fx0 - 2, fy0 - 4, "O"); fx(fx0 + 1, fy0 - 5, "P");
  }
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ebook_reader_16bit;
}
]);
