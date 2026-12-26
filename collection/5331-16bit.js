window.pixelBatch("5331-16bit",[
function(){
const recycle_station_16bit = (() => {
  // 分別回収ステーション
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "4": "#a6ecd8", "5": "#14121f", "6": "#2b2a3e", "K": "#251728", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "G": "#174a34", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "L": "#bfe877", "M": "#1d2f5e", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "x": "#fff0de" };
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
  const bins = [[5, "MNOP"], [25, "GHIJ"], [45, "mnop"]];
  const gulp = t >= 15 && t < 21;
  const squash = t >= 15 && t < 18 ? 1 : 0;
  bins.forEach(([x, c], i) => {
    const s = i === 0 ? squash : 0;
    layer(() => {
      rect(x + 1, 27 + s, 16, 33 - s, c[2]);
      rect(x + 1, 27 + s, 2, 33 - s, c[3]);
      rect(x + 13, 27 + s, 4, 33 - s, c[1]);
      rect(x + 1, 56, 16, 4, c[1]);
      rect(x + 1, 59, 16, 1, c[0]);
    });
    layer(() => {
      poly([[x + 2, 22 + s], [x + 16, 22 + s], [x + 18, 28 + s], [x, 28 + s]], c[3]);
      rect(x, 27 + s, 18, 3, c[2]);
      rect(x + 11, 27 + s, 7, 3, c[1]);
    });
  });
  // 投入口：缶・瓶・紙の形
  const open = gulp ? (t < 17 ? 0 : t < 19 ? 0.4 : 0.8) : 1;
  const can = () => { rect(11, 33, 7, 10, "5"); rect(12, 32, 5, 12, "5"); };
  const bottle = () => { rect(32, 32, 3, 4, "5"); rect(31, 36, 5, 2, "5"); rect(30, 38, 7, 6, "5"); };
  const paper = () => { rect(47, 36, 13, 5, "5"); rect(48, 37, 11, 1, "6"); };
  can(); bottle(); paper();
  if (open < 1) {
    const h = Math.round(12 * (1 - open));
    rect(11, 32, 7, h, "N");
    rect(11, 32 + h - 1, 7, 1, "Q");
    if (open === 0) { px(12, 37, "W"); px(14, 37, "W"); px(16, 37, "W"); }
  }
  // 正面の印
  rect(12, 48, 5, 7, "Q"); rect(12, 49, 5, 1, "T"); rect(12, 53, 5, 1, "T");
  rect(52, 47, 6, 8, "x"); rect(53, 49, 4, 1, "n"); rect(53, 51, 4, 1, "n"); px(57, 47, "m");
  const glow = t >= 20 && t < 38;
  const leaf = glow ? (t % 6 < 3 ? "p" : "L") : "4";
  layer(() => {
    ell(34, 51, 5.5, 5.5, glow ? "J" : "H");
    poly([[31, 54], [30, 50], [33, 47], [39, 47], [38, 52], [35, 55]], leaf);
    line(31, 55, 37, 49, glow ? "I" : "H");
  });
  if (glow) {
    const k = (t - 20) % 9;
    for (const [dx, dy] of [[-9, -4], [8, -5], [-8, 6], [9, 5]]) {
      spark(34 + dx * (1 + k * 0.04), 51 + dy, k < 4 ? 1 : 0, "p", "L");
    }
  }
  // 投げ込まれる缶
  if (t < 15) {
    const k = t / 15;
    const x = 38 - 24 * k, y = 13 - 24 * k * (1 - k) + 24 * k * k;
    const flip = (t >> 2) % 2;
    layer(() => {
      if (flip) {
        rect(x - 5, y - 3, 10, 7, "s");
        rect(x - 5, y - 3, 2, 7, "U"); rect(x + 4, y - 3, 2, 7, "T");
        rect(x - 3, y - 2, 7, 1, "u");
      } else {
        cyl(x - 3, y - 5, 7, 10, "qrstu");
        rect(x - 3, y - 5, 7, 2, "U"); rect(x - 3, y + 4, 7, 2, "T");
        rect(x - 3, y - 1, 7, 2, "V");
      }
    });
    fx(x + 8, y - 4, "T"); fx(x + 9, y - 3, "T"); fx(x + 10, y + 1, "T");
  } else if (t < 19) {
    spark(7, 31 - (t - 15), 1, "W", "Q");
    spark(21, 31 - (t - 15), 1, "W", "Q");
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
return recycle_station_16bit;
},
function(){
const barong_tagalog_16bit = (() => {
  // 透かし刺繍のバロン礼服
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "K": "#251728", "b": "#733828", "m": "#8a5412", "n": "#cf8d1e", "p": "#fff09a", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de" };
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
  const sway = y => y > 42 ? Math.round(2 * Math.sin(ph * 2 - y * 0.12) * (y - 42) / 18) : 0;
  // 袖
  for (const s of [-1, 1]) {
    layer(() => {
      const m = x => 34 + s * x;
      poly([[m(11), 14], [m(19), 17], [m(27), 49], [m(19), 52]], s < 0 ? "x" : "w");
      line(m(15), 20, m(22), 46, s < 0 ? "w" : "v");
      poly([[m(19), 47], [m(27), 45], [m(28), 51], [m(20), 53]], s < 0 ? "w" : "v");
      line(m(20), 49, m(26), 47, "W");
    });
  }
  // 身ごろ
  layer(() => {
    for (let y = 11; y <= 61; y++) {
      const half = y < 16 ? 9 + (y - 11) : y < 30 ? 15 - Math.floor((y - 16) / 6) : 13 + Math.floor((y - 30) / 10);
      const o = sway(y);
      for (let x = 34 - half; x <= 34 + half; x++) {
        const u = x - 34;
        let c = u < -half + 3 ? "W" : u > half - 4 ? "v" : u > 5 ? "w" : "x";
        if (y > 36 && (u === -8 || u === 9)) c = "w";
        if (y > 57) c = y === 58 ? "v" : "w";
        px(x + o, y, c);
      }
    }
  });
  // 胸の当て布と刺繍
  rect(26, 16, 17, 30, "w");
  rect(26, 16, 1, 30, "v");
  rect(42, 16, 1, 30, "v");
  const step = t < 36 ? Math.floor(t / 5) : 7;
  for (let k = 0; k < 7; k++) {
    const y = 19 + k * 4;
    const on = k <= step;
    const c = !on ? "v" : k === step && t < 36 ? "p" : "W";
    for (const cx of [30, 38]) {
      px(cx, y, on ? "n" : "v");
      px(cx - 1, y, c); px(cx + 1, y, c); px(cx, y - 1, c); px(cx, y + 1, c);
      if (on) {
        px(cx - 2, y + 2, c); px(cx + 2, y + 2, c);
      }
    }
  }
  // 前立てとボタン
  rect(33, 15, 3, 32, "x");
  rect(35, 15, 1, 32, "v");
  for (let y = 19; y < 46; y += 6) { px(34, y, "n"); px(34, y + 1, "m"); }
  // 立ち襟
  layer(() => {
    poly([[25, 8], [33, 10], [33, 16], [26, 14]], "W");
    poly([[35, 10], [43, 8], [42, 14], [35, 16]], "x");
    rect(33, 9, 3, 3, "b");
    line(26, 12, 32, 14, "w");
    line(36, 14, 41, 12, "w");
  });
  if (t >= 36) {
    const y = 18 + (t - 36) * 2.4;
    spark(30, y, 2, "W", "p");
    spark(38, y + 4, 1, "W", "p");
  } else if (step < 7) {
    spark(t % 10 < 5 ? 25 : 43, 19 + step * 4, 1, "W", "p");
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
return barong_tagalog_16bit;
},
function(){
const djellaba_16bit = (() => {
  // 尖り頭巾のジュラバ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "5": "#14121f", "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "G": "#174a34", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "M": "#1d2f5e", "N": "#2a5298", "Q": "#bfe6ff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de" };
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

  const scene = (t, ph) => {
  const gust = Math.sin(ph * 2);
  const puff = Math.round(1.5 + 1.5 * gust);
  const flap = (x, y) => y > 34 ? Math.round((y - 34) / 26 * (2 * gust + 1.5 * Math.sin(ph * 4 + x * 0.3))) : 0;
  const stripe = (u, light) => {
    const k = ((u + 100) % 7);
    if (k === 0) return light ? "c" : "b";
    if (k === 1) return light ? "N" : "M";
    return light ? "w" : "v";
  };
  // 後ろの尖り頭巾
  layer(() => {
    const tipx = 46 + puff, tipy = 4 + Math.round(gust);
    poly([[22, 29], [20 - puff * 0.5, 20], [24, 13], [33, 9], [tipx, tipy], [46 + puff * 0.5, 13], [49 + puff, 22], [44, 30]], (x, y) => stripe(x + Math.floor(y / 2), x < 38));
    line(33, 11, tipx - 2, tipy + 1, "x");
    ell(tipx + 1, tipy + 2, 2, 2, "bcd");
  });
  // 袖
  layer(() => poly([[22, 24], [27, 30], [17 - puff * 0.4, 49], [7 - puff * 0.4, 45]], (x, y) => stripe(x + Math.floor(y / 3), true)));
  layer(() => poly([[46, 24], [42, 30], [52 + puff * 0.6, 49], [61, 44]], (x, y) => stripe(x - Math.floor(y / 3), false)));
  // 身ごろ
  layer(() => {
    for (let y = 22; y <= 61; y++) {
      const half = y < 27 ? 8 + (y - 22) * 1.2 : 13 + (y - 27) * 0.19;
      for (let x = Math.round(34 - half); x <= Math.round(34 + half); x++) {
        const o = flap(x, y);
        if (y > 58 + Math.round(1.5 * Math.sin(x * 0.45 - ph * 4))) continue;
        px(x + o, y, stripe(x - 34 + Math.round((x - 34) * (30 - y) / 140), x < 37));
      }
    }
  });
  // 頭巾の開口部
  layer(() => {
    ell(33, 22, 9.5 + puff * 0.3, 9, "vwx");
    ell(33, 23, 6.5, 6.5, "a");
    ell(33, 25, 4.5, 4, "5");
  });
  // 胸の組紐
  const cs = Math.round(gust * 1.5);
  layer(() => {
    line(28, 30, 33, 35, "G", 2);
    line(39, 30, 34, 35, "H", 2);
    for (let y = 35; y < 45; y++) {
      px(33 + (y % 4 < 2 ? 0 : 1), y, "I");
      px(34 - (y % 4 < 2 ? 0 : 1), y, "H");
    }
    ell(34, 35, 2, 2, "HIJ");
  });
  layer(() => {
    ell(34 + cs, 46, 2, 2, "HIJ");
    poly([[33 + cs, 47], [36 + cs, 47], [38 + cs * 2, 53], [31 + cs * 2, 53]], "I");
    line(34 + cs, 49, 34 + cs * 2, 53, "H");
  });
  if (gust > 0.4) {
    const k = t % 6;
    line(5 + k, 56, 9 + k, 56, "Q");
    line(54 + k, 34, 57 + k, 34, "Q");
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
return djellaba_16bit;
},
function(){
const kamishimo_16bit = (() => {
  // 武家の裃
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "5": "#14121f", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "M": "#1d2f5e", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f" };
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
  const bow = t < 14 ? 0 : t < 22 ? (t - 13) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 31) / 9 : 0;
  const d = Math.round(7 * bow), s = Math.round(4 * bow);
  const komon = (x, y, base) => (x % 4 === 0 && y % 4 === 0) || (x % 4 === 2 && y % 4 === 2) ? "P" : base;
  // 袴
  layer(() => {
    poly([[23, 36 + d], [45, 36 + d], [53 + s, 60], [35, 60], [34, 53], [33, 60], [15 - s, 60]], (x, y) => komon(x, y, x < 34 ? "N" : "M"));
    line(27, 40 + d, 20 - s, 59, "M", 2);
    line(31, 40 + d, 27 - s * 0.5, 59, "M");
    line(41, 40 + d, 48 + s, 59, "6", 2);
    line(37, 40 + d, 41 + s * 0.5, 59, "6");
    line(24, 39 + d, 17 - s, 59, "O");
  });
  // 袖口の白小袖
  layer(() => {
    poly([[18, 19 + d], [25, 24 + d], [22, 36 + d], [13, 33 + d]], "U");
    poly([[50, 19 + d], [43, 24 + d], [46, 36 + d], [55, 33 + d]], "T");
  });
  // 胸元
  layer(() => {
    poly([[24, 13 + d], [45, 13 + d], [43, 36 + d], [25, 36 + d]], "7");
    poly([[28, 13 + d], [34, 24 + d], [34, 29 + d], [25, 17 + d]], "V");
    poly([[41, 13 + d], [34, 24 + d], [34, 29 + d], [44, 17 + d]], "U");
    poly([[29, 13 + d], [40, 13 + d], [34, 23 + d]], "v");
    poly([[31, 13 + d], [38, 13 + d], [34, 19 + d]], "5");
  });
  // 肩衣（張った肩）
  layer(() => {
    poly([[5, 10 + d], [27, 14 + d], [32, 37 + d], [23, 37 + d], [16, 22 + d]], (x, y) => komon(x, y, "N"));
    line(6, 11 + d, 26, 15 + d, "P");
    line(8, 13 + d, 17, 22 + d, "M");
    line(27, 17 + d, 31, 34 + d, "O");
  });
  layer(() => {
    poly([[63, 10 + d], [42, 14 + d], [36, 37 + d], [45, 37 + d], [52, 22 + d]], (x, y) => komon(x, y, "M"));
    line(61, 11 + d, 43, 15 + d, "O");
    line(42, 17 + d, 37, 34 + d, "N");
  });
  // 腰紐
  layer(() => {
    rect(23, 36 + d, 23, 3, "M");
    rect(23, 36 + d, 23, 1, "O");
    poly([[31, 36 + d], [38, 36 + d], [37, 41 + d], [32, 41 + d]], "N");
    line(33, 41 + d, 29, 48 + d, "O", 2);
    line(36, 41 + d, 40, 48 + d, "N", 2);
  });
  if (t < 6) spark(8, 9, t < 3 ? 2 : 3, "W", "Q");
  if (t >= 6 && t < 12) spark(60, 9, t < 9 ? 2 : 3, "W", "Q");
  if (bow === 1) {
    spark(9, 60 - (t % 4), 1, "Q", "P");
    spark(59, 57 + (t % 4), 1, "Q", "P");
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
return kamishimo_16bit;
},
function(){
const bonnet_ribbon_16bit = (() => {
  // 花飾りのボンネット
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "G": "#174a34", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "U": "#c4cbdc", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de", "y": "#ff9ab0", "z": "#c4527f", "X": "#4b2f6b", "Y": "#8d63b8", "Z": "#c79ae0" };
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
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  const untie = t < 12 ? 0 : t < 20 ? (t - 11) / 8 : t < 30 ? 1 : t < 38 ? 1 - (t - 29) / 8 : 0;
  const flut = Math.sin(ph * 4);
  // 後ろの山
  layer(() => {
    ell(38, 20, 19, 15, "mnoop");
  });
  // つば
  layer(() => {
    ell(33, 29, 25, 23, "mnnooop");
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20;
      px(33 + Math.cos(a) * 21.5, 29 + Math.sin(a) * 19.5, i % 2 ? "n" : "m");
      px(33 + Math.cos(a + 0.08) * 23.5, 29 + Math.sin(a + 0.08) * 21.5, i % 2 ? "o" : "n");
    }
  });
  // 内側の裏地
  layer(() => {
    ell(33, 33, 16, 16, "v");
    ell(34, 34, 14, 14, "w");
    ell(34, 36, 11, 12, "c");
    ell(34, 37, 10, 10, "b");
    ell(34, 39, 7, 8, "a");
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      px(33 + Math.cos(a) * 15, 33 + Math.sin(a) * 15, "x");
    }
  });
  // リボン帯
  const bx = 34, by = 51;
  layer(() => {
    line(14, 34, 17, 43, "P", 3);
    line(17, 43, 24, 49, "P", 3);
    line(24, 49, bx - 3 - untie * 3, by + untie * 2, "P", 3);
    line(53, 34, 51, 43, "O", 3);
    line(51, 43, 44, 49, "O", 3);
    line(44, 49, bx + 3 + untie * 3, by + untie * 2, "O", 3);
  });
  const k = 1 - untie;
  if (k > 0.15) {
    for (const s of [-1, 1]) {
      layer(() => {
        ell(bx + s * (3 + 6 * k), by - 1, 1 + 5.5 * k, 1 + 3.5 * k, "NOPQ");
        if (k > 0.5) ell(bx + s * (3 + 6 * k), by - 1, 2 * k, 1.5 * k, "N");
      });
    }
  }
  // 垂れ
  layer(() => {
    const sp = 4 + untie * 5 + flut;
    line(bx - 2 - untie * 3, by + untie * 2, bx - sp - 2, by + 9 + untie, "P", 3);
    line(bx + 2 + untie * 3, by + untie * 2, bx + sp + 2, by + 9 + untie, "O", 3);
    line(bx - 2 - untie * 3, by + untie * 2, bx - sp - 1, by + 7 + untie, "Q", 1);
  });
  if (k > 0.15) layer(() => ell(bx, by, 3, 3, "NOPQ"));
  // 小花
  const flower = (x, y, c, c2) => {
    layer(() => {
      for (const [dx, dy] of [[0, -3], [-3, -1], [3, -1], [-2, 2], [2, 2]]) ell(x + dx * 0.9, y + dy * 0.9, 2, 2, c);
      ell(x, y, 1.5, 1.5, c2);
    });
  };
  layer(() => {
    ell(17, 20, 4, 2.5, "HIJ");
    ell(34, 8, 4, 2.5, "HIJ");
    ell(51, 19, 4, 2.5, "GHI");
  });
  flower(14, 25, "zyyx", "o");
  flower(22, 14, "Uxx", "o");
  flower(43, 9, "XYZ", "p");
  flower(52, 24, "zyy", "p");
  if (t % 16 < 6) spark(30 + (t >> 4) * 9, 13, t % 16 < 3 ? 1 : 2, "W", "p");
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
return bonnet_ribbon_16bit;
},
function(){
const agua_fresca_16bit = (() => {
  // 大瓶のアグアフレスカ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "K": "#251728", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "y": "#ff9ab0" };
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

  const scene = (t, ph) => {
  const dip = (1 - Math.cos(ph)) / 2;
  // 台座
  layer(() => {
    cyl(20, 57, 29, 5, "abcdc");
  });
  // 瓶
  layer(() => {
    ell(33, 37, 23, 21, "OPQ");
    cyl(21, 13, 25, 6, "OPQVQ");
  });
  // 果水
  for (let y = 24; y <= 56; y++) {
    for (let x = 12; x <= 54; x++) {
      const nx = (x - 33) / 21, ny = (y - 37) / 19.5;
      if (nx * nx + ny * ny > 1) continue;
      const v = -nx * 0.6 - ny * 0.6 + (1 - nx * nx - ny * ny) * 0.5;
      px(x, y, v > 0.75 ? "u" : v > 0.05 ? "t" : v > -0.5 ? "s" : "r");
    }
  }
  const surf = x => 24 + Math.round(Math.sin(x * 0.35 + ph * 3));
  for (let x = 16; x <= 50; x++) { px(x, surf(x), "u"); px(x, surf(x) - 1, "y"); }
  // 回る氷と果肉
  for (let i = 0; i < 4; i++) {
    const a = ph + i * Math.PI / 2;
    const x = Math.round(33 + Math.cos(a) * 14), y = Math.round(39 + Math.sin(a) * 9);
    rect(x - 3, y - 2, 6, 6, "y");
    rect(x - 2, y - 1, 4, 4, "u");
    rect(x - 3, y - 2, 5, 1, "V");
    rect(x - 3, y - 2, 1, 5, "V");
    px(x - 1, y, "W");
  }
  for (let i = 0; i < 6; i++) {
    const a = -ph + i * Math.PI / 3;
    const x = 33 + Math.cos(a) * (8 + i % 2 * 8), y = 41 + Math.sin(a) * (7 + i % 3 * 2);
    px(x, y, "q"); px(x, y + 1, "K");
  }
  // 柄杓
  const lx = 30 + Math.round(3 * Math.sin(ph)), ly = 33 - Math.round(17 * (1 - dip)) + 8;
  layer(() => {
    line(lx + 4, ly - 2, 55, 6 + Math.round(dip * 5), "d", 3);
    line(lx + 4, ly - 3, 55, 5 + Math.round(dip * 5), "e", 1);
    ell(lx, ly, 6, 5, "STUV");
    ell(lx, ly - 1, 4, 2.5, "t");
    rect(lx - 3, ly - 2, 3, 1, "u");
  });
  // 瓶の口と艶
  layer(() => {
    cyl(19, 11, 29, 3, "OPQWQ");
  });
  line(15, 30, 13, 40, "W", 2);
  px(14, 44, "W"); px(15, 46, "W");
  line(20, 24, 17, 27, "V");
  line(51, 42, 46, 50, "Q");
  if (ly < 26) {
    const k = t % 8;
    fx(lx - 4, ly + 5 + k, "t");
    fx(lx - 4, ly + 4 + k, "u");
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
return agua_fresca_16bit;
},
function(){
const bloody_mary_16bit = (() => {
  // セロリのブラッディメアリー
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "7": "#474662", "K": "#251728", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "G": "#174a34", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "L": "#bfe877", "P": "#6fbcea", "Q": "#bfe6ff", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "y": "#ff9ab0" };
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
  const sway = Math.sin(ph * 2);
  // セロリの茎と葉
  layer(() => {
    line(35, 45, 40 + sway, 14, "J", 6);
    line(34, 44, 39 + sway, 15, "L", 2);
    line(38, 44, 43 + sway, 16, "I", 1);
  });
  const leaf = (x, y, rx, ry, c) => layer(() => {
    ell(x, y, rx, ry, c);
    ell(x - rx * 0.8, y + 1, rx * 0.45, ry * 0.5, c);
    ell(x + rx * 0.3, y - ry * 0.8, rx * 0.45, ry * 0.5, c);
    px(x, y, "L"); px(x + 1, y - 1, "L"); px(x - 1, y + 1, "L");
  });
  leaf(32 + sway * 2.5, 12, 5.5, 3.5, "GHIJ");
  leaf(49 + sway * 2.5, 11 + sway, 5.5, 4, "GHIJ");
  leaf(41 + sway * 3, 8, 4.5, 3.5, "HIJL");
  // 杯
  layer(() => {
    poly([[17, 29], [48, 29], [45, 62], [20, 62]], "Q");
  });
  poly([[19, 33], [46, 33], [44, 57], [21, 57]], (x, y) => x < 23 ? "t" : x > 40 ? "r" : "s");
  // 渦
  for (let y = 35; y < 56; y++) {
    for (let x = 21; x <= 43; x++) {
      const dx = x - 32.5, dy = (y - 45) * 1.3;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r > 14 || r < 1.5) continue;
      const v = Math.sin(Math.atan2(dy, dx) * 2 + r * 0.55 - ph * 4);
      if (v > 0.75) px(x, y, "t");
      else if (v < -0.85) px(x, y, "r");
    }
  }
  rect(19, 33, 28, 2, "u");
  for (let x = 20; x < 46; x += 3) px(x + (t >> 2) % 3, 33, "y");
  rect(21, 57, 23, 1, "q");
  poly([[21, 58], [44, 58], [44, 61], [21, 61]], "P");
  rect(22, 59, 20, 1, "V");
  line(21, 36, 23, 52, "W", 2);
  px(23, 55, "W");
  line(43, 37, 42, 48, "u");
  // 塩胡椒の縁
  layer(() => {
    rect(16, 28, 34, 4, "V");
    rect(16, 31, 34, 1, "U");
    for (let x = 17; x < 49; x += 3) {
      px(x, 29 + (x * 7) % 3, "7");
      px(x + 1, 28, "W");
      px(x + 2, 30, "T");
    }
  });
  // 手前の茎は杯の内側に透ける
  line(36, 34, 34, 51, "q", 3);
  line(35, 35, 33, 49, "r", 1);
  // レモン
  layer(() => {
    ell(17, 28, 7, 7, "mnop");
    ell(17, 28, 4.5, 4.5, "p");
    line(13, 28, 21, 28, "o");
    line(17, 24, 17, 32, "o");
    line(14, 25, 20, 31, "o");
    px(17, 28, "W");
  });
  if (t % 24 < 8) spark(46, 37, t % 24 < 4 ? 1 : 2, "W", "Q");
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
return bloody_mary_16bit;
},
function(){
const boza_16bit = (() => {
  // 雑穀の冬の飲み物ボザ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "5": "#14121f", "K": "#251728", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "x": "#fff0de" };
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
  // 受け皿
  layer(() => {
    ell(33, 56, 26, 5, "STUVV");
    ell(32, 55, 20, 3, "U");
  });
  // 厚手の杯と取っ手
  layer(() => {
    ell(51, 42, 9, 9, "OPQ");
    ell(51, 42, 5, 5, "5");
  });
  layer(() => {
    poly([[12, 33], [52, 33], [49, 52], [44, 57], [20, 57], [15, 52]], "Q");
    poly([[15, 36], [49, 36], [46, 51], [42, 54], [22, 54], [18, 51]], (x, y) => x < 22 ? "p" : x > 42 ? "n" : x > 36 ? "o" : "p");
    for (let x = 22; x < 44; x += 6) line(x, 41, x + 1, 50, x > 36 ? "n" : "o", 2);
    line(16, 37, 19, 50, "W", 2);
    line(47, 38, 45, 48, "V");
  });
  layer(() => {
    ell(32, 33, 21, 7, "UVW");
    ell(32, 33, 18, 5, "p");
    ell(35, 34, 13, 3, "x");
  });
  // 炒り豆
  for (const [x, y] of [[20, 32], [26, 35], [43, 31], [46, 35], [39, 36]]) {
    ell(x, y, 2.5, 2.2, "mnde");
    px(x - 1, y - 1, "p");
  }
  for (const [x, y] of [[24, 31], [30, 29], [36, 31], [41, 34], [31, 37], [22, 35], [34, 36], [47, 32], [27, 32]]) px(x, y, (x % 2) ? "c" : "b");
  // シナモン
  layer(() => {
    line(10, 57, 25, 60, "c", 4);
    line(10, 56, 24, 59, "d", 1);
    ell(10, 57, 2, 2, "e");
    px(10, 57, "b");
  });
  // 匙と糸を引く一すくい
  const up = t < 8 ? 0 : t < 26 ? (t - 8) / 18 : t < 40 ? 1 : 1 - (t - 39) / 9;
  const sx = 30 + Math.round(3 * up), sy = 33 - Math.round(17 * up);
  if (up > 0 && sy < 30) {
    const snap = t >= 31 && t < 40;
    const bottom = snap ? sy + 6 + (t - 31) : 33;
    for (let y = sy + 2; y <= Math.min(bottom, 33); y++) {
      const k = (y - sy) / (33 - sy);
      const w = k > 0.85 ? 4 : k < 0.2 ? 3 : up > 0.8 ? 1 : 2;
      const cx = sx - 2 + Math.round(Math.sin(k * 3 + ph * 2));
      rect(cx - (w >> 1), y, w, 1, "p");
      if (w > 1) px(cx + (w >> 1), y, "o");
    }
    if (snap) ell(sx - 2, Math.min(32, sy + 8 + (t - 31) * 2), 1.6, 2, "nopx");
  }
  layer(() => {
    line(sx + 4, sy, 53, sy - 11, "U", 3);
    line(sx + 4, sy - 1, 52, sy - 11, "V", 1);
    ell(sx, sy, 6, 3.5, "STUV");
    ell(sx - 1, sy - 1, 4.5, 2.2, "nop");
    px(sx - 3, sy - 2, "W");
  });
  // 湯気の代わりの冷気
  for (let i = 0; i < 2; i++) {
    const k = (t + i * 24) % 48;
    if (k < 30) { fx(8 + i * 4, 28 - k / 2, "Q"); fx(9 + i * 4 + Math.round(Math.sin(k / 4)), 27 - k / 2, "V"); }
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
return boza_16bit;
},
function(){
const kava_bowl_16bit = (() => {
  // 椰子殻のカヴァ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "p": "#fff09a", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de" };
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
  const T = (t + 24) % 48;
  // 脚
  for (const [x, c] of [[14, "bcd"], [31, "abc"], [48, "abc"]]) {
    layer(() => {
      poly([[x, 49], [x + 8, 49], [x + 6, 62], [x + 2, 62]], c[1]);
      line(x + 2, 52, x + 3, 60, c[2]);
    });
  }
  // 木鉢
  layer(() => {
    ell(34, 39, 28, 17, "abbccde");
    rect(4, 20, 61, 18, "");
    for (let i = 0; i < 5; i++) {
      line(12 + i * 3, 46 + i, 26 + i * 6, 47 + i, "b");
    }
    for (let x = 12; x < 57; x += 5) {
      px(x, 44, "a"); px(x + 1, 45, "e"); px(x + 2, 44, "a");
    }
  });
  layer(() => {
    ell(34, 38, 28, 9, "cde");
    ell(34, 38, 24, 6.5, "a");
    ell(34, 39, 23, 5.5, "v");
    ell(31, 40, 15, 3, "w");
  });
  // 波紋
  const ring = (cx, cy, r) => {
    for (let i = 0; i < 56; i++) {
      const a = i * Math.PI / 28;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.3;
      if (((x - 34) / 22) * ((x - 34) / 22) + ((y - 39) / 5) * ((y - 39) / 5) > 1) continue;
      px(x, y, Math.sin(a) > 0 ? "x" : "c");
    }
  };
  if (T >= 22) {
    ring(31, 40, (T - 22) * 0.8 + 2);
    if (T >= 30) ring(31, 40, (T - 30) * 0.8 + 2);
  } else if (T < 8) ring(31, 40, T + 8);
  // 椰子殻
  const up = T < 8 ? 0 : T < 20 ? (T - 8) / 12 : T < 36 ? 1 : 1 - (T - 35) / 13;
  const sx = 32 + Math.round(4 * up), sy = 39 - Math.round(22 * up);
  const tilt = T >= 22 && T < 36 ? 2 : 0;
  if (up < 0.2) layer(() => {
    ell(sx, 39, 11, 3.5, "abc");
    ell(sx, 39, 8.5, 2, "v");
  });
  else layer(() => {
    for (let y = sy; y <= sy + 9; y++) {
      const half = Math.round(11 * Math.sqrt(1 - ((y - sy) / 10) * ((y - sy) / 10)));
      for (let x = sx - half; x <= sx + half; x++) {
        const yy = y + Math.round((sx - x) * tilt / 11);
        const u = (x - sx) / 11;
        px(x, yy, u < -0.5 ? "c" : u < 0.3 ? "b" : "a");
        if ((x * 3 + y * 5) % 11 === 0) px(x, yy, "d");
      }
    }
    line(sx - 11, sy + tilt, sx + 11, sy - tilt, "e", 2);
    line(sx - 8, sy + tilt * 0.7, sx + 8, sy - tilt * 0.7, "v", 2);
    line(sx - 5, sy + tilt * 0.4 + 1, sx + 3, sy - tilt * 0.3 + 1, "w", 1);
  });
  // 滴
  if (T >= 14 && T < 40) {
    for (let i = 0; i < 2; i++) {
      const k = (T + i * 5) % 10;
      const y = sy + (i ? 10 : 7) + k * k * 0.22;
      const x = i ? sx + 2 : sx - 10;
      if (y < 39) { fx(x, y, "v"); fx(x, y + 1, "w"); }
      else { fx(x - 2, 38, "x"); fx(x + 2, 38, "x"); }
    }
  }
  if (T % 24 < 6) spark(9, 34, 1, "W", "p");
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
return kava_bowl_16bit;
},
function(){
const rural_station_summer_16bit = (() => {
  // 夏空の無人駅
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "K": "#251728", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "H": "#23703f", "I": "#3a9c47", "J": "#72c64f", "L": "#bfe877", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "S": "#666c85", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f", "x": "#fff0de" };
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
  // 空
  poly([[5, 9], [8, 6], [60, 6], [63, 9], [63, 62], [5, 62]], (x, y) => y < 17 ? "O" : y < 27 ? "P" : "Q");
  // 入道雲
  const sw = Math.sin(ph);
  const puff = (x, y, r) => ell(x, y, r, r, "QVVWW");
  puff(13, 31, 6 + sw * 0.6);
  puff(19, 24 - sw, 8 + sw);
  puff(27, 20 - sw * 1.5, 7 + sw * 1.2);
  puff(32, 27, 7 + sw);
  puff(23, 31, 9);
  puff(39, 32, 4.5 + sw * 0.5);
  // 遠くの山と田
  poly([[5, 36], [16, 31], [27, 37], [44, 32], [55, 36], [63, 32], [63, 42], [5, 42]], "H");
  poly([[5, 39], [20, 35], [36, 40], [50, 37], [63, 40], [63, 43], [5, 43]], "I");
  rect(5, 41, 59, 8, "J");
  for (let x = 6; x < 63; x += 3) px(x, 43 + (x % 2), "L");
  // 待合小屋
  layer(() => {
    rect(38, 28, 19, 17, "c");
    for (let x = 40; x < 57; x += 3) rect(x, 29, 1, 16, "b");
    rect(42, 32, 11, 13, "a");
    rect(43, 39, 9, 2, "d");
    rect(44, 41, 1, 4, "d"); rect(50, 41, 1, 4, "d");
    rect(43, 35, 9, 2, "c");
  });
  layer(() => {
    poly([[34, 29], [40, 21], [57, 21], [62, 29]], "r");
    for (let x = 41; x < 58; x += 4) line(x, 22, x + (x - 48) * 0.3, 28, "q");
    rect(40, 21, 18, 1, "t");
    rect(35, 28, 27, 1, "s");
  });
  // ホーム
  layer(() => {
    rect(5, 45, 59, 4, "U");
    rect(5, 45, 59, 1, "V");
    rect(5, 48, 59, 3, "S");
    for (let x = 7; x < 62; x += 4) px(x, 46, "o");
  });
  // 線路
  rect(5, 51, 59, 11, "v");
  for (let x = 6; x < 60; x += 7) poly([[x + 1, 52], [x + 4, 52], [x + 3, 61], [x - 1, 61]], "b");
  const haze = (y) => Math.round(Math.sin(ph * 6 + y * 1.3));
  for (const y of [53, 58]) {
    for (let x = 5; x <= 62; x++) {
      const o = Math.round(0.6 * Math.sin(x * 0.45 - ph * 5));
      px(x, y + (y === 53 ? o : 0), "V");
      px(x, y + 1 + (y === 53 ? o : 0), "S");
    }
  }
  // 陽炎
  for (let i = 0; i < 7; i++) {
    const k = (t + i * 7) % 24;
    const x = 9 + i * 8 + haze(k), y = 52 - k * 0.4;
    fx(x, y, "x"); fx(x + 1, y, "V");
  }
  // ひまわり
  const sun = (x, y, r, bend) => {
    const hx = x + bend;
    layer(() => {
      line(x, 60, hx, y, "H", 2);
      ell(x - 3, y + 8, 3, 2, "HIJ");
      ell(x + 4, y + 11, 3, 2, "HIJ");
    });
    layer(() => {
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI * 2 / 9;
        ell(hx + Math.cos(a) * r, y + Math.sin(a) * r, 1.6, 1.6, "nop");
      }
      ell(hx, y, r - 0.5, r - 0.5, "abc");
      px(hx - 1, y - 1, "d");
    });
  };
  const b = Math.round(Math.sin(ph * 2));
  sun(12, 43, 4, b);
  sun(21, 50, 3, -b);
  sun(56, 47, 3.5, b);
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
return rural_station_summer_16bit;
}
]);
