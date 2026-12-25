window.pixelBatch("4331-8bit",[
function(){
const leaning_tower_8bit = (() => {
  // 傾いた石の斜塔　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec3d3c",
    e: "#ff7a62", h: "#ffcb3d", i: "#fff09a", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    u: "#2a52a0", w: "#6cc4ee", x: "#c6f0ff", y: "#4a2418", D: "#3a3550", E: "#68678a", F: "#9a9fbc",
    G: "#cdd4e8", H: "#eef1fc", W: "#ffffff", J: "#2b2438"
  };
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const lean = y => R((17 - y) * 0.22);
    const band = (y0, y1, hw, fn) => {
      for (let y = y0; y <= y1; y++) for (let x = -hw; x <= hw; x++) p(9 + lean(y) + x, y, fn(x, y));
    };
    const marble = x => x < -1 ? 'W' : x < 2 ? 'H' : 'G';
    // 草地
    r(4, 19, 13, 1, 'q'); r(3, 20, 15, 1, 'p');
    band(17, 18, 5, (x, y) => y === 18 && x % 2 ? 'E' : marble(x));
    for (let f = 0; f < 3; f++) {
      const top = 14 - f * 3;
      band(top, top, 5, x => x < 2 ? 'W' : 'F');
      band(top + 1, top + 2, 4, x => x % 2 ? 'D' : marble(x));
    }
    band(5, 7, 3, (x, y) => y > 5 && Math.abs(x) < 3 ? 'D' : marble(x));
    band(4, 4, 4, x => marble(x));
    band(3, 3, 3, x => x < 1 ? 'e' : 'c');
    band(2, 2, 1, x => x < 1 ? 'd' : 'b');
    // 揺れる鐘
    const sw = R(sin(ph * 2));
    const bx = 9 + lean(6);
    p(bx + sw, 6, 'i'); r(bx - 1 + sw, 7, 3, 1, 'h');
    // 周りを飛ぶ鳥
    for (let k = 0; k < 2; k++) {
      const a = ph + k * PI;
      const x = R(11 + cos(a) * 8), y = R(7 + sin(a) * 3 + k * 3);
      const up = (t + k * 4) % 8 < 4 ? -1 : 0;
      q(x, y, 'J'); q(x - 1, y + up, 'J'); q(x + 1, y + up, 'J');
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return leaning_tower_8bit;
},
function(){
const ox_cart_gissha_8bit = (() => {
  // 牛車　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", c: "#d02432", e: "#ff7a62",
    g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a", j: "#a85f4a", l: "#f2b48c", o: "#12382e", p: "#1f5e3e",
    r: "#55b84e", s: "#a4e06a", t: "#1c2c5e", w: "#6cc4ee", A: "#a0542c", B: "#cc7c3e", F: "#9a9fbc",
    W: "#ffffff", I: "#17121f", L: "#453a5a", M: "#6a5c82", X: "#f4e4c0"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const jolt = t % 12 < 6 ? 0 : 1;
    // 屋形
    r(10, 7 + jolt, 9, 9, 'A');
    r(12, 8 + jolt, 4, 6, 'r'); l(12, 8 + jolt, 15, 8 + jolt, 'c'); l(12, 10 + jolt, 15, 10 + jolt, 's'); l(12, 12 + jolt, 15, 12 + jolt, 's');
    r(17, 9 + jolt, 2, 3, 'h');
    // 唐破風の屋根
    layer(() => m(8, 2 + jolt, [
      '.....hh.....',
      '...MLLLLM...',
      '..LLLLLLLL..',
      'MLLLLLLLLLLM',
      'hhhhhhhhhhhh'
    ]));
    l(8, 13, 12, 15 + jolt, 'B');
    // 牛の尾
    const sw = R(sin(ph * 2));
    l(9, 12, 10 + sw, 16, 'L'); p(10 + sw, 17, 'M');
    // 牛
    const step = t % 24 < 12;
    r(3, 16, 2, step ? 3 : 4, 'L'); r(7, 16, 2, step ? 4 : 3, 'L');
    layer(() => r(3, 12, 7, 5, 'M'));
    l(6, 12, 6, 16, 'c');
    const nod = step ? 0 : 1;
    layer(() => m(2, 8 + nod, ['X....X', 'XX..XX']));
    layer(() => m(2, 10 + nod, ['MMMMMM', 'MWMMWM', 'MIMMIM', 'MMMMMM', '.FFFF.', '.IFFI.']));
    p(5, 16 + nod, 'h');
    // 大きな車輪
    layer(() => m(10, 11, [
      '..AAAAA..',
      '.A.....A.',
      'A.......A',
      'A.......A',
      'A.......A',
      'A.......A',
      'A.......A',
      '.A.....A.',
      '..AAAAA..'
    ]));
    if (t % 12 < 6) { l(14, 12, 14, 18, 'B'); l(11, 15, 17, 15, 'B'); }
    else { l(12, 13, 16, 17, 'B'); l(16, 13, 12, 17, 'B'); }
    r(13, 14, 3, 3, 'g'); p(14, 15, 'i');
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ox_cart_gissha_8bit;
},
function(){
const autogyro_8bit = (() => {
  // ジャイロコプター　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", b: "#a3162a", c: "#d02432",
    d: "#ec3d3c", e: "#ff7a62", g: "#cf8d1e", h: "#ffcb3d", l: "#f2b48c", m: "#ffd5b0", p: "#1f5e3e",
    r: "#55b84e", s: "#a4e06a", v: "#3b87d4", y: "#4a2418", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8",
    H: "#eef1fc", I: "#17121f", J: "#2b2438"
  };
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const y = R(sin(ph));
    // 回転翼
    const a = t * PI / 8;
    const len = R(8 * (0.45 + 0.55 * Math.abs(cos(a))));
    l(10 - len, 4 + y, 10 + len, 4 + y, 'G');
    p(10 - len, 4 + y, 'h'); p(10 + len, 4 + y, 'h');
    r(9, 3 + y, 3, 2, 'd');
    // 支柱と尾翼
    l(10, 5 + y, 11, 12 + y, 'F');
    m(16, 8 + y, ['.HH', '.HH', '.dd', 'dd.', 'dd.', 'bb.']);
    // 操縦者
    m(5, 7 + y, ['.hhh.', 'mmhhh', 'Imhhg', '.vvv.', '.vvvv']);
    // 機体
    layer(() => m(2, 11 + y, [
      '...eee..........',
      '.ddddddddddddddd',
      'ddddddddddddddd.',
      'HHHHHHHHHHHHH...',
      '.cccccccccccc...',
      '..bbbbbbbbb.....'
    ]));
    // 降着装置
    l(6, 16 + y, 5, 18 + y, 'E'); l(11, 16 + y, 12, 18 + y, 'E');
    r(3, 18 + y, 3, 2, 'J'); r(11, 18 + y, 3, 2, 'J'); p(4, 18 + y, 'G'); p(12, 18 + y, 'G');
    // 推進プロペラ
    const s = t % 6 < 3 ? 3 : 5;
    layer(() => r(18, 12 + y - s + 1, 2, s * 2 - 1, 'G'));
    p(18, 12 + y - s + 1, 'h'); p(18, 12 + y + s - 1, 'h'); r(17, 12 + y, 2, 1, 'E');
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return autogyro_8bit;
},
function(){
const fish_creel_8bit = (() => {
  // 魚籠　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", j: "#a85f4a", l: "#f2b48c",
    r: "#55b84e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff", y: "#4a2418", z: "#733828",
    A: "#a0542c", B: "#cc7c3e", C: "#eeb066", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const flip = R(sin(t * PI / 4) * 1.4), jy = R(sin(ph * 2));
    // 籠の胴
    const half = [5, 3, 4, 5, 7, 7, 7, 6];
    half.forEach((h, j) => {
      for (let x = 10 - h; x <= 10 + h; x++) {
        const v = (x - 10) / h;
        const weave = (Math.floor((x + 1) / 2) + j) % 2;
        p(x, 12 + j, (v < -0.4 ? 'C4' : v < 0.4 ? 'BC' : 'AB')[weave]);
      }
    });
    l(5, 12, 15, 12, 'A'); l(5, 19, 15, 19, 'z');
    // 跳ねる小魚
    layer(() => m(4, 3 + jy, [
      '.GGG.....',
      'GHHHG....',
      'GHIHHG...',
      'WWHHHHF..',
      '.WWWHHF..',
      '...WWGF..',
      '.....GG..'
    ]));
    l(11, 9 + jy, 14, 8 + jy + flip, 'G'); l(11, 9 + jy, 13, 11 + jy, 'F');
    l(14, 7 + jy + flip, 14, 9 + jy + flip, 'G');
    // 腰紐
    layer(() => { l(3, 15, 6, 16, 'v'); l(6, 16, 14, 16, 'v'); l(14, 16, 18, 14, 'v'); });
    l(16, 16, 17 + R(sin(ph)), 19, 'u'); r(15, 15, 2, 2, 'w');
    // 水しぶき
    for (const [x0, y0, vx, off] of [[5, 9, -3, 0], [15, 10, 4, 8], [4, 10, -2, 16]]) {
      const u = ((t + off) % 24) / 24;
      q(x0 + vx * u, y0 - 6 * u + 9 * u * u, u < 0.5 ? 'w' : 'x');
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fish_creel_8bit;
},
function(){
const paste_brush_pail_8bit = (() => {
  // 刷毛とのり桶　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", b: "#a3162a", l: "#f2b48c",
    q: "#2f8a4a", x: "#c6f0ff", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066", E: "#68678a",
    F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff"
  };
  const R = Math.round, cos = Math.cos, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const lift = R(2 - 2 * cos(ph));
    // 桶
    layer(() => m(2, 10, [
      '...BBBBBBBB...',
      '.BBHHHHWWHHBB.',
      'BHHWWHHHHHHHHB',
      'BBHHHHHHHHHHBB',
      'CCBBBBBBBBBBAz',
      'GGGGGFFFFFEEEE',
      'CCBzBBzBBzBAzz',
      'CCBzBBzBBzBAzz',
      'GGGGGFFFFFEEEE',
      '.CBzBBzBBzBAz.',
      '..zzzzzzzzzz..'
    ]));
    // 刷毛
    const b = 8 - lift;
    layer(() => {
      l(14, b - 2, 18, b - 5, 'B'); l(15, b - 2, 19, b - 5, 'A'); l(14, b - 3, 18, b - 6, 'C');
      m(7, b - 3, [
        '.....BBB.',
        '...BBBBBA',
        '.BBBBBAA.',
        'zzzzAA...',
        'WHWHz....',
        'WHWHWH...',
        'HGHGH....'
      ]);
    });
    // とろりと垂れる糊
    if (lift > 1) {
      for (let y = b + 4; y <= 12; y++) p(9, y, 'W');
      p(10, 12, 'H');
    } else r(7, 12, 6, 1, 'W');
    const u = (t % 16) / 16;
    if (lift > 2) q(12, b + 3 + R(u * u * 4), 'W');
    if (t % 24 >= 12) { q(4, 9, 'W'); q(3, 9, 'x'); q(5, 9, 'x'); q(4, 8, 'x'); }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return paste_brush_pail_8bit;
},
function(){
const flint_steel_8bit = (() => {
  // 火打ち石　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", K: "#251728", e: "#ff7a62", f: "#8a5412", g: "#cf8d1e",
    h: "#ffcb3d", i: "#fff09a", j: "#a85f4a", q: "#2f8a4a", s: "#a4e06a", z: "#733828", B: "#cc7c3e",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", H: "#eef1fc", W: "#ffffff", J: "#2b2438", L: "#453a5a",
    M: "#6a5c82"
  };
  const R = Math.round, sin = Math.sin, cos = Math.cos;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t) {
    const c = t % 24;
    const gap = [2, 3, 3, 3, 2, 2, 1, 1, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2][c];
    // 火打ち石
    m(5 - gap, 4, [
      '..EEF...',
      '.EEFFFM.',
      'DEEFFMMM',
      'DDEMMMLL',
      'DDLLLLLJ',
      '.DDLLJJ.',
      '...DJJ..'
    ]);
    // 打ち金
    m(12 + gap, 3, ['HFE..', 'HFEE.', 'HFEEE', 'HFJJE', 'HFJJE', 'HFEEE', 'HFEE.', 'HFD..', 'HD...']);
    // 麻くず
    m(4, 16, [
      '..g.hihg.B..',
      '.hihghihihg.',
      'gBhigBhigBhg',
      '.ffgffgffgf.'
    ]);
    // 火種と炎
    const size = c >= 9 && c < 22 ? [1, 2, 3, 4, 5, 6, 6, 6, 5, 4, 3, 2, 1][c - 9] : 0;
    if (size) {
      const w = t % 4 < 2 ? 0 : 1;
      for (let j = 0; j < size; j++) {
        const hw = Math.max(0, Math.min(2, Math.floor((j + 1) / 2)));
        const y = 17 - (size - 1) + j;
        for (let x = -hw; x <= hw; x++) p(10 + x + (j < 2 ? w : 0), y, Math.abs(x) === hw && hw ? '2' : j > size - 3 ? 'i' : '3');
      }
    } else q(10, 17, c > 6 && c < 9 ? '3' : '1');
    // 火花
    if (c >= 8 && c < 16) {
      const u = c - 8;
      for (let k = 0; k < 7; k++) {
        const a = k * 0.95 - 1.7;
        q(11 + cos(a) * (1 + u * 0.9), 9 + sin(a) * (1 + u * 0.7) + u * u * 0.12, u < 3 ? 'h' : '2');
      }
      if (u < 3) { q(11, 9, 'W'); q(10, 9, 'i'); q(12, 9, 'i'); q(11, 8, 'i'); q(11, 10, 'i'); }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return flint_steel_8bit;
},
function(){
const sensitive_plant_8bit = (() => {
  // オジギソウ　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", d: "#ec3d3c", i: "#fff09a",
    p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a", x: "#c6f0ff", y: "#4a2418", z: "#733828",
    A: "#a0542c", N: "#a8346a", O: "#e0599a", P: "#ff94c0"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const front = t < 24 ? t / 2 : (48 - t) / 2;
    // 土と茎
    r(6, 19, 9, 1, 'A'); r(4, 20, 13, 1, 'z');
    l(10, 8, 10, 18, 'q');
    // 対に並ぶ小葉（先端から順に閉じる）
    function frond(x0, y0, dir, len, rise, delay) {
      for (let k = 1; k <= len; k++) {
        const x = x0 + dir * k, y = y0 - R(k * rise);
        p(x, y, 'p');
        if (k % 2 === 0) continue;
        const folded = front > (len - k) + delay + 1;
        if (folded) p(x + dir, y - R(rise) - (rise > 0 ? 0 : 0), 'q');
        else { p(x, y - 1, 's'); p(x + dir, y - 2, 's'); p(x, y + 1, 'r'); p(x + dir, y + 2, 'r'); }
      }
    }
    frond(10, 17, -1, 7, 0.15, 0);
    frond(10, 17, 1, 7, 0.15, 1);
    frond(10, 12, -1, 6, 0.4, 2);
    frond(10, 12, 1, 7, 0.4, 3);
    // 桃色の丸い花
    const s = R(sin(ph));
    l(10, 9, 14 + s, 5, 'p');
    const flower = (x, y) => {
      layer(() => m(x - 2, y - 2, ['.P.P.', 'PPPPP', '.PiOO', 'OPOOO', '.O.O.']), 'N');
    };
    flower(14 + s, 4);
    flower(6 - s, 6);
    p(10, 6, 's'); p(10, 7, 'q');
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sensitive_plant_8bit;
},
function(){
const balloon_vine_8bit = (() => {
  // フウセンカズラ　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", h: "#ffcb3d", i: "#fff09a",
    p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a", W: "#ffffff", J: "#2b2438", Y: "#fff8e4"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    // 蔓と葉
    for (let x = 2; x <= 20; x++) p(x, 3 + R(sin(x * 0.75)), 'q');
    p(6, 2, 'r'); p(7, 2, 'r'); p(8, 3, 'r'); p(14, 2, 'r'); p(15, 2, 'r'); p(13, 3, 'r');
    p(2, 5, 'q'); p(2, 6, 'q'); p(3, 7, 'q'); p(4, 6, 'q');
    function balloon(x0, len, off) {
      const s = R(sin(ph * 2 + off) * 0.9);
      l(x0, 4, x0 + s, 4 + len, 'p');
      layer(() => m(x0 + s - 2, 4 + len, ['.ssr.', 'sWsrr', 'ssrrq', 'srrqq', '.rqq.']));
    }
    balloon(5, 4, 0);
    balloon(17, 3, 2);
    balloon(8, 11, 4);
    // 開いて種が出る実
    const open = Math.max(0, Math.min(1, t < 24 ? (t - 8) / 6 : (40 - t) / 6));
    if (open < 0.1) balloon(13, 6, 1);
    else {
      const s = R(open * 2);
      l(13, 4, 13, 9, 'p');
      layer(() => {
        m(11 - s, 9, ['.ss', 'sr.', 'sr.', 'rq.', '.rq']);
        m(13 + s, 9, ['rr.', '.rq', '.rq', '.qq', 'qp.']);
      });
      layer(() => m(11, 11 + s, ['.JJJ.', 'JYJYJ', 'JYYYJ', 'JJYJJ', '.JJJ.']));
      if (open >= 1) { const c = t % 6 < 3 ? 'i' : 'h'; q(17, 18, c); q(16, 18, c); q(18, 18, c); q(17, 17, c); q(17, 19, c); }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return balloon_vine_8bit;
},
function(){
const infusion_pump_8bit = (() => {
  // 輸液ポンプ　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", d: "#ec3d3c", l: "#f2b48c",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a", u: "#2a52a0", v: "#3b87d4",
    w: "#6cc4ee", x: "#c6f0ff", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    J: "#2b2438"
  };
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    // 支柱と脚
    l(16, 3, 16, 18, 'F'); l(13, 2, 20, 2, 'G'); p(13, 3, 'F'); p(20, 3, 'F');
    l(16, 18, 12, 19, 'E'); l(16, 18, 19, 19, 'E');
    p(12, 20, 'J'); p(16, 20, 'J'); p(19, 20, 'J');
    // 点滴バッグ
    layer(() => m(17, 4, ['WWH', 'WHH', 'HHG', 'xww', 'xww', 'xww', '.w.']));
    // 管
    l(18, 11, 18, 17, 'x'); l(17, 18, 11, 18, 'x'); p(10, 17, 'x');
    l(3, 17, 3, 19, 'x'); l(4, 20, 8, 20, 'x');
    const u = (t % 12) / 12;
    q(18, 11 + R(u * 6), 'v');
    // 本体
    layer(() => m(2, 6, [
      'WWWWWWWWWWWWG',
      'WHHHHHHHHHHHF',
      'HooooooooooHF',
      'HooooooooooHF',
      'HooooooooooHF',
      'HooooooooooHF',
      'HHHHHHHHHHHHF',
      'HHHHHHHrrHdHF',
      'HHHHHHHrrHdHF',
      'HHHHHHHHHHHHF',
      'GGGGGGGGGGGFF'
    ]));
    // 流れる緑の波形
    const wave = [2, 2, 1, 0, 3, 2];
    for (let x = 0; x < 10; x++) p(3 + x, 8 + wave[(x + Math.floor(t / 2)) % 6], 's');
    // 回転部
    layer(() => m(3, 12, ['.FFF.', 'FuuuF', 'FuuuF', 'FuuuF', '.FFF.']), 'E');
    const a = ph * 2;
    for (let k = 0; k < 3; k++) p(5 + cos(a + k * PI * 2 / 3) * 1.4, 14 + sin(a + k * PI * 2 / 3) * 1.4, 'W');
    q(13, 7, t % 16 < 8 ? 's' : 'q');
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return infusion_pump_8bit;
},
function(){
const arm_sling_8bit = (() => {
  // 三角巾の腕つり　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", c: "#d02432", k: "#d58a66",
    l: "#f2b48c", m: "#ffd5b0", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a", u: "#2a52a0",
    v: "#3b87d4", x: "#c6f0ff", y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", G: "#cdd4e8",
    H: "#eef1fc", I: "#17121f", P: "#ff94c0", V: "#d8c09a", Y: "#fff8e4"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const s = R(sin(ph));
    // 頭
    m(5, 2, ['..ABBA..', '.ABBBBA.', 'zAAAAAAz', 'zmmmmmmz', 'zmImmImz', '.PmmmmP.', '..lkkl..']);
    // 胴
    layer(() => m(3, 9, [
      '...vvvvvv...',
      '.vvvvllvvvv.',
      'vvvvvvvvvvvu',
      'vvvvvvvvvvvu',
      'vvvvvvvvvvvu',
      'vvvvvvvvvvvu',
      'vvvvvvvvvvvu',
      'vvvvvvvvvvvu',
      'vvvvvvvvvvvu',
      'vvvvvvvvvvvu',
      'uuuuuuuuuuuu',
      'uuuuuuuuuuuu'
    ]));
    // 吊り紐
    l(8, 10, 3 + s, 14, 'H'); l(12, 10, 16 + s, 13, 'H');
    // 包帯の腕
    layer(() => {
      r(6 + s, 13, 12, 3, 'Y');
      for (let x = 9; x < 18; x += 3) { p(x + s, 13, 'V'); p(x + s - 1, 14, 'V'); }
      m(3 + s, 13, ['.mm', 'mml', 'klk']);
    });
    // 白い三角巾
    layer(() => m(3 + s, 16, [
      'HHHHHHHHHHHHHHG',
      '.GHHHHHHHHHHHG.',
      '...GHHHHHHHG...',
      '.....GHHHG.....',
      '.......G.......'
    ]));
    // 緑の十字
    const cy = 5 + R(sin(ph * 2));
    layer(() => m(15, cy - 2, ['.ss.', 'srrr', 'rrrr', '.rq.']), 'p');
    if (t % 16 < 8) { q(14, cy - 3, 's'); q(19, cy - 3, 's'); q(14, cy + 2, 's'); q(19, cy + 2, 's'); }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return arm_sling_8bit;
}
]);
