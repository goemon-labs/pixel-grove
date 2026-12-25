window.pixelBatch("4341-8bit",[
function(){
const prosthetic_blade_leg_8bit = (() => {
  // 義足　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", c: "#d02432", u: "#2a52a0",
    v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc",
    W: "#ffffff", J: "#2b2438", L: "#453a5a", M: "#6a5c82"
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
    const bend = Math.max(0, sin(ph * 2));
    const up = R(Math.max(0, -sin(ph * 2)) * 1.5);
    const sq = R(bend * 1.4);
    const top = v => v + sq - up;
    // 太ももと接合ソケット
    layer(() => m(6, 2 + sq - up, [
      'vvvvvvvu',
      'MEELLJJJ',
      'cccccccc',
      'MEELLJJJ',
      '.MELLJJ.',
      '..MLJJ..'
    ]));
    // 銀の接合部
    layer(() => m(8, top(8), ['WHGF', '.GF.', 'WGFE']));
    // 板ばね
    layer(() => {
      const pts = [[10, top(11)], [13 + sq, 13 + sq - up], [13 + sq, 15 - up + R(sq / 2)], [10, 18 - up], [5, 19 - up]];
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        l(a[0], a[1], b[0], b[1], 'L');
        l(a[0] + 1, a[1], b[0] + 1, b[1], 'J');
        if (k < 2) l(a[0] - 1, a[1], b[0] - 1, b[1], 'E');
      }
    });
    l(4, 20 - up, 9, 20 - up, '2');
    // 速さの線
    const off = Math.floor(t % 12 / 4);
    for (const [y, len, d, c] of [[12, 3, 0, 'w'], [16, 4, 1, 'v'], [19, 3, 2, 'w']]) {
      const x = 16 + (off + d) % 3;
      for (let k = 0; k < len && x + k < 21; k++) q(x + k, y, c);
    }
    for (let k = 0; k < 3; k++) q(2 + off + k, 15, 'x');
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
return prosthetic_blade_leg_8bit;
},
function(){
const medicated_patch_8bit = (() => {
  // 湿布　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", K: "#251728", f: "#8a5412", i: "#fff09a", k: "#d58a66", l: "#f2b48c",
    q: "#2f8a4a", s: "#a4e06a", t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff", V: "#d8c09a", X: "#f4e4c0"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    const lift = R(sin(ph));
    // 台紙
    for (let y = 13; y <= 19; y++) for (let x = 2; x <= 15; x++) p(x + R((y - 13) * 0.6), y, y > 17 ? 'V' : 'X');
    // 貼り薬（台紙に残った白い半分）
    layer(() => { for (let y = 12; y <= 16; y++) for (let x = 3; x <= 14; x++) p(x + R((y - 12) * 0.6), y, y === 16 ? 'G' : 'H'); }, 'F');
    // めくれた水色の薬面
    layer(() => {
      for (let j = 0; j < 8; j++) {
        const y = 4 + lift + j;
        const x = 10 - R(j * 0.9);
        for (let k = 0; k < 9; k++) p(x + k, y, j === 0 ? 'x' : k === 0 ? 'v' : k === 8 ? 'H' : 'w');
      }
      l(3, 12, 11, 12, 'v');
    });
    const u = Math.floor(t % 24 / 3);
    if (u < 6) { q(14 - u, 5 + lift + u, 'W'); q(15 - u, 5 + lift + u, 'W'); q(15 - u, 6 + lift + u, 'x'); }
    // 冷気の線
    for (const [x, y, off] of [[3, 8, 0], [20, 8, 12]]) {
      const rise = Math.floor(((t + off) % 24) / 12);
      for (let k = 0; k < 5; k++) q(x + R(sin(k * 1.3 + ph * 3) * 0.8), y - k - rise + 1, k < 3 ? 'v' : 'w');
    }
    // 雪の結晶
    const sy = 18 + R(sin(ph * 2));
    for (let k = -2; k <= 2; k++) { q(19 + k, sy, 'w'); q(19, sy + k, 'w'); }
    q(18, sy - 1, 'v'); q(20, sy - 1, 'v'); q(18, sy + 1, 'v'); q(20, sy + 1, 'v'); q(19, sy, 'W');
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
return medicated_patch_8bit;
},
function(){
const pompadour_hair_8bit = (() => {
  // リーゼント頭　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", K: "#251728", a: "#6e0f1e", j: "#a85f4a", k: "#d58a66",
    l: "#f2b48c", m: "#ffd5b0", p: "#1f5e3e", q: "#2f8a4a", w: "#6cc4ee", x: "#c6f0ff", y: "#4a2418",
    F: "#9a9fbc", H: "#eef1fc", W: "#ffffff", I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82"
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
    const b = R(sin(ph * 2));
    // 首と襟
    r(12, 15, 4, 3, 'k');
    m(8, 18, ['..JJJHHJJJ..', '.JJJJJHJJJJI', 'LJJJJJJJJJII']);
    // 顔
    p(6, 12, 'm'); p(6, 13, 'l');
    layer(() => m(7, 9, [
      '.mmmmmm',
      'mmmmmmm',
      'mIImmmm',
      'mmImmmm',
      'mmmmmmm',
      'aammmmm',
      'llllll.',
      '.kkkk..'
    ]));
    // 後頭部
    layer(() => m(11, 7, [
      'JJJJJ..',
      'JJJJJJ.',
      'LJJJJJI',
      '.LJJJJI',
      '..JJJJI',
      '..LJJII',
      '...JJI.',
      '...JI..'
    ]));
    layer(() => m(13, 12, ['ml', 'mj', 'kk']));
    // 前へ突き出したリーゼント
    layer(() => m(2, 3 + b, [
      '..LLLLL........',
      '.LMFFMMLLL.....',
      'LMFLLLMMJJJJ...',
      'LMLJJJLLLLJJJJ.',
      'LLJMMJJJJJJJJJ.',
      '.LJJJJJJJJJJJ..',
      '..LLJ...JJJ....'
    ]));
    // 光沢の星
    const stars = [[6, 4], [13, 6], [4, 7], [17, 12]];
    const n = Math.floor(t / 12), k = t % 12;
    const x = stars[n][0], y = stars[n][1] + (n < 3 ? b : 0);
    q(x, y, 'W');
    if (k >= 2 && k < 10) { q(x - 1, y, 'H'); q(x + 1, y, 'H'); q(x, y - 1, 'H'); q(x, y + 1, 'H'); }
    if (k >= 5 && k < 8) { q(x - 2, y, 'w'); q(x + 2, y, 'w'); q(x, y - 2, 'w'); q(x, y + 2, 'w'); }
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
return pompadour_hair_8bit;
},
function(){
const pointed_elf_ear_8bit = (() => {
  // とがった長い耳　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", f: "#8a5412", g: "#cf8d1e",
    h: "#ffcb3d", i: "#fff09a", j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", p: "#1f5e3e",
    q: "#2f8a4a", r: "#55b84e", s: "#a4e06a", t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee",
    x: "#c6f0ff", W: "#ffffff", R: "#0f4a52"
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
    const c = t % 24;
    const tw = c >= 6 && c < 11 ? 1 : 0;
    const sw = R(sin(ph * 2));
    // 耳
    for (let y = 2 - tw; y <= 16; y++) {
      const v = y + tw;
      const right = v < 3 ? 19 : v < 9 ? 19 - (v - 2) : v < 14 ? 13 - R((v - 8) * 0.6) : 10 - (v - 13);
      const left = v < 9 ? R(18 - (v - 2) * 1.9) : v < 14 ? 6 : 6 + (v - 13);
      for (let x = left; x <= right; x++) p(x, y, x === left ? 'm' : x === right ? 'k' : 'l');
    }
    l(8, 10, 15, 5 - tw, 'k'); l(8, 10, 8, 13, 'j'); l(9, 13, 11, 12, 'k'); p(10, 10, 'j');
    // 金髪の房
    layer(() => m(2, 2, [
      '..hhi..',
      '.hihh..',
      'hihg...',
      'hhg....',
      'ghhg...',
      'ghih...',
      '.ghhg..',
      '.ghih..',
      '.fghh..',
      'fghg...',
      'fgh....'
    ]));
    l(3 + R(sw / 2), 13, 3 + sw, 17, 'g'); l(4 + R(sw / 2), 13, 4 + sw, 16, 'h');
    // 青い石の耳飾り
    p(10, 15, 'h'); p(9, 16, 'g'); p(11, 16, 'g'); p(10, 16 + 1, 'h');
    layer(() => m(8 + sw, 17, ['.xww.', 'xWvvu', '.vuu.', '..u..']));
    if (t % 16 < 8) { q(15 + sw, 17, 'W'); q(14 + sw, 17, 'w'); q(16 + sw, 17, 'w'); q(15 + sw, 16, 'w'); q(15 + sw, 18, 'w'); }
    const g = c < 12 ? 'h' : 'i';
    q(17, 12, 'i'); q(16, 12, g); q(18, 12, g); q(17, 11, g); q(17, 13, g);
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
return pointed_elf_ear_8bit;
},
function(){
const fox_shadow_hand_8bit = (() => {
  // 手影絵のキツネ　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "4": "#ffd070", K: "#251728", e: "#ff7a62", h: "#ffcb3d", i: "#fff09a",
    k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", u: "#2a52a0",
    v: "#3b87d4", w: "#6cc4ee", L: "#453a5a", M: "#6a5c82"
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
    const open = R(1 - cos(ph * 3));
    // 影のキツネ
    m(2, 2, ['..M...M', '..MM.MM', '..MMMMM', '.MiMMMM', 'MMMMMMM']);
    l(2, 7 + open, 6, 7 + open, 'L'); l(5, 7, 8, 8, 'M');
    // 立てた人差し指と小指
    layer(() => { r(9, 4, 2, 9, 'l'); l(10, 5, 10, 11, 'k'); p(9, 4, 'm'); });
    layer(() => { r(17, 5, 2, 8, 'l'); l(18, 6, 18, 11, 'k'); p(17, 5, 'm'); });
    // 親指（下あご）
    layer(() => {
      l(3, 15 + open, 8, 15 + open, 'l'); l(4, 16 + open, 9, 16 + open, 'k');
      l(9, 16 + open, 12, 16, 'k'); l(9, 15 + open, 12, 15, 'l');
    });
    // 中指と薬指（上あご）と手の甲
    layer(() => m(3, 11, [
      '......mmmmmmmmm.',
      'mmmmmmmmmlllllll',
      'mlllllllllllllll',
      '.kkkkkklllllllll',
      '.......klllllllk',
      '........kllllk..'
    ]));
    l(9, 12, 13, 12, 'k');
    // 手首と袖
    layer(() => m(13, 17, ['llllk..', '.wwwwv.', '..wvvvu', '...vuuu']));
    if (!open) { q(2, 14, 'h'); q(2, 16, 'h'); q(1, 15, 'i'); }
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
return fox_shadow_hand_8bit;
},
function(){
const wave_machine_8bit = (() => {
  // 波動実験機　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", d: "#ec3d3c", e: "#ff7a62",
    h: "#ffcb3d", i: "#fff09a", l: "#f2b48c", r: "#55b84e", s: "#a4e06a", v: "#3b87d4", w: "#6cc4ee",
    A: "#a0542c", C: "#eeb066", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", J: "#2b2438", O: "#e0599a",
    P: "#ff94c0"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    // 台と中央の支柱
    r(9, 13, 5, 6, 'F'); l(13, 13, 13, 18, 'E'); r(3, 19, 17, 1, 'C'); r(3, 20, 17, 1, 'A');
    l(2, 12, 20, 12, 'G'); l(2, 13, 20, 13, 'E');
    const cols = [['d', 'e'], ['3', '4'], ['h', 'i'], ['r', 's'], ['v', 'w'], ['O', 'P']];
    for (let i = 0; i < 6; i++) {
      const y = R(11 + sin(ph * 2 - i * 0.9) * 6);
      const x = 2 + i * 3 + (i > 2 ? 1 : 0);
      l(x + 1, 12, x + 1, y, 'F');
      layer(() => { r(x, y - 1, 3, 3, cols[i][0]); p(x, y - 1, cols[i][1]); p(x + 1, y - 1, cols[i][1]); });
      p(x + 1, 12, 'J');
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
return wave_machine_8bit;
},
function(){
const insect_specimen_box_8bit = (() => {
  // 昆虫標本箱　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", a: "#6e0f1e", b: "#a3162a",
    d: "#ec3d3c", f: "#8a5412", h: "#ffcb3d", i: "#fff09a", l: "#f2b48c", o: "#12382e", p: "#1f5e3e",
    q: "#2f8a4a", r: "#55b84e", s: "#a4e06a", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", B: "#cc7c3e", C: "#eeb066", W: "#ffffff", J: "#2b2438", U: "#8af0d0",
    Y: "#fff8e4"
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
    // 木箱
    r(2, 2, 19, 19, 'B'); l(2, 2, 20, 2, 'C'); l(2, 2, 2, 20, 'C'); l(3, 20, 20, 20, 'z'); l(20, 3, 20, 20, 'z');
    r(4, 4, 15, 15, 'Y');
    const f = sin(ph * 2) > 0.3 ? 1 : 0;
    // 青い蝶
    const wing = f
      ? ['ww..', 'vwv.', '.vvv', '.uvv', '.uu.', '....']
      : ['....', 'ww..', 'vwvv', '.vvv', '.uvv', '.uu.'];
    m(4, 5, wing); m(9, 5, wing, true);
    l(8, 6, 8, 10, 'J'); p(7, 5, 'J'); p(9, 5, 'J');
    // 緑の甲虫
    m(12, 5, ['J.....J', '..qqq..', 'J.ooo.J', '.sUqqq.', 'JrqoqqJ', '.qqoqp.', 'J.pop.J']);
    // 蜻蛉
    m(5, 12 + f, ['www...www', '..ww.ww..']);
    m(5, 15 - f, ['..vv.vv..', 'vv.....vv']);
    r(10, 12, 3, 2, 'b'); p(10, 12, 's'); p(12, 12, 's'); l(11, 14, 11, 17, 'd'); p(11, 18, 'a');
    // 留め針
    p(8, 8, 'W'); p(15, 8, 'W');
    // 金具
    r(10, 20, 3, 1, 'h'); p(10, 20, 'i');
    // ガラスの反射
    const u = t - 8;
    for (let y = 4; y <= 18; y++) {
      const x = u + 12 - R(y * 0.6);
      if (x >= 4 && x <= 18 && y % 2 === 0) { q(x, y, 'x'); if (x < 18) q(x + 1, y, 'W'); }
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
return insect_specimen_box_8bit;
},
function(){
const ant_farm_8bit = (() => {
  // アリの巣観察ケース　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", a: "#6e0f1e", b: "#a3162a",
    l: "#f2b48c", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a", u: "#2a52a0", v: "#3b87d4",
    w: "#6cc4ee", x: "#c6f0ff", y: "#4a2418", z: "#733828", B: "#cc7c3e", C: "#eeb066", W: "#ffffff",
    I: "#17121f", X: "#f4e4c0", Y: "#fff8e4"
  };
  const R = Math.round;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
    // 透明ケースと砂
    r(3, 4, 17, 15, 'x');
    for (let y = 7; y <= 18; y++) for (let x = 4; x <= 18; x++) p(x, y, (x * 13 + y * 7) % 11 < 2 ? 'B' : 'C');
    // 通路と部屋
    const main = [[7, 7], [7, 10], [11, 11], [11, 14], [7, 16]];
    const side = [[11, 11], [15, 10], [17, 13], [15, 16], [13, 17]];
    for (const path of [main, side]) for (let k = 0; k < path.length - 1; k++) {
      const a = path[k], b = path[k + 1];
      l(a[0], a[1], b[0], b[1], 'z'); l(a[0] + 1, a[1], b[0] + 1, b[1], 'z');
    }
    r(5, 15, 5, 3, 'z'); r(12, 16, 5, 3, 'z'); r(15, 12, 4, 3, 'z');
    p(6, 17, 'Y'); p(8, 17, 'X'); p(13, 18, 'Y'); p(15, 18, 'X'); p(17, 14, 'Y');
    // 粒を運ぶ黒い蟻
    function ant(path, u, carry) {
      const n = path.length - 1;
      const go = u < 0.5 ? u * 2 : 2 - u * 2;
      const k = Math.min(n - 1, Math.floor(go * n)), f = go * n - k;
      const a = path[k], b = path[k + 1];
      const x = R(a[0] + (b[0] - a[0]) * f), y = R(a[1] + (b[1] - a[1]) * f);
      const vert = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);
      const s = t % 4 < 2 ? 1 : -1;
      if (vert) { l(x, y - 1, x, y + 1, 'I'); q(x - 1, y + s, 'I'); q(x + 1, y - s, 'I'); }
      else { l(x - 1, y, x + 1, y, 'I'); q(x + s, y - 1, 'I'); q(x - s, y + 1, 'I'); }
      const front = (u < 0.5 ? 1 : -1) * ((vert ? b[1] - a[1] : b[0] - a[0]) > 0 ? 1 : -1);
      if (carry) q(vert ? x : x + front * 2, vert ? y + front * 2 : y, 'W');
    }
    ant(main, t / 48, t < 24);
    ant(side, ((t + 16) % 48) / 48, (t + 16) % 48 >= 24);
    ant([[6, 6], [11, 6], [17, 6]], ((t + 30) % 48) / 48, true);
    // ふたと台
    r(2, 2, 19, 2, 'v'); l(2, 2, 20, 2, 'w');
    r(2, 19, 19, 2, 'u'); l(2, 19, 20, 19, 'w');
    l(3, 4, 3, 18, 'w'); l(19, 4, 19, 18, 'v');
    l(5, 8, 5, 11, 'Y');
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
return ant_farm_8bit;
},
function(){
const hand_generator_8bit = (() => {
  // 手回し発電機　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", c: "#d02432", f: "#8a5412",
    g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a", l: "#f2b48c", p: "#1f5e3e", r: "#55b84e", x: "#c6f0ff",
    y: "#4a2418", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff", J: "#2b2438",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0"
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
    const a = ph * 2;
    const on = 0.5 + 0.5 * sin(ph * 4);
    const lit = on > 0.3;
    // 導線
    l(9, 18, 10, 20, 'c'); l(10, 20, 16, 20, 'c'); l(16, 20, 17, 13, 'c');
    l(12, 18, 14, 18, 'J'); l(14, 18, 15, 13, 'J');
    // 透明な緑の箱
    r(6, 8, 9, 10, 'T'); l(6, 8, 14, 8, 'U'); l(14, 9, 14, 17, 'S'); l(6, 17, 14, 17, 'S');
    r(7, 10, 7, 7, 'R');
    // 歯車
    const turn = t % 8 < 4;
    m(7, 10, turn ? ['.h.h.', 'hhhhh', '.hJh.', 'hhhhh', '.h.h.'] : ['..h..', '.hhh.', 'hhJhh', '.hhh.', '..h..']);
    m(11, 14, turn ? ['.G.', 'GJG', '.G.'] : ['G.G', '.J.', 'G.G']);
    r(7, 18, 2, 1, 'J'); r(12, 18, 2, 1, 'J');
    // ハンドル
    const hx = R(4 + cos(a) * 1.5), hy = R(13 + sin(a) * 4);
    l(6, 13, 4, 13, 'F'); l(4, 13, hx, hy, 'G');
    layer(() => { r(hx - 1, hy - 1, 2, 2, '3'); p(hx - 1, hy - 1, '4'); });
    p(4, 13, 'W');
    // 豆電球
    layer(() => m(14, 4, lit
      ? ['.iii.', 'iWiih', 'iWhih', 'iihih', '.hhh.']
      : ['.GGG.', 'GWHHF', 'GWfHF', 'GHfHF', '.FFF.']));
    r(15, 9, 3, 1, 'g'); r(15, 10, 3, 2, 'F'); l(15, 11, 17, 11, 'E'); p(16, 12, 'E');
    if (lit) {
      for (const [x, y] of [[13, 3], [16, 2], [19, 3], [20, 6], [12, 6]]) q(x, y, on > 0.75 ? 'h' : '3');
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
return hand_generator_8bit;
},
function(){
const scottish_kilt_8bit = (() => {
  // キルト　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", b: "#a3162a", c: "#d02432",
    d: "#ec3d3c", e: "#ff7a62", f: "#8a5412", h: "#ffcb3d", i: "#fff09a", l: "#f2b48c", o: "#12382e",
    p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", t: "#1c2c5e", u: "#2a52a0", x: "#c6f0ff", y: "#4a2418",
    z: "#733828", A: "#a0542c", B: "#cc7c3e", D: "#3a3550", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc",
    W: "#ffffff", V: "#d8c09a", Y: "#fff8e4"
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
    const s = sin(ph * 2);
    // 格子柄のひだスカート
    for (let y = 5; y <= 19; y++) {
      const v = (y - 5) / 14;
      const hw = R(6 + v * 2);
      const sway = R(s * v * v);
      for (let x = 11 - hw; x <= 11 + hw; x++) {
        const u = x - sway;
        const fold = ((u % 3) + 3) % 3;
        let c = fold === 0 ? 'b' : fold === 1 ? 'd' : 'c';
        const vg = ((u + 1) % 6 + 6) % 6 < 2, hg = y % 5 < 2;
        if (vg && hg) c = 'p';
        else if (vg || hg) c = fold === 0 ? 'p' : 'q';
        if (y % 5 === 3 && fold === 1) c = 'h';
        if (y < 19 || fold !== 0) p(x + sway, y, c);
      }
    }
    // ベルトと金具
    r(5, 2, 13, 3, 'z'); l(5, 2, 17, 2, 'A');
    r(9, 2, 5, 3, 'h'); p(9, 2, 'i'); r(10, 3, 3, 1, 'y');
    // 小革袋の鎖
    l(6, 5, 8, 9, 'G'); l(16, 5, 14, 9, 'G');
    // 小革袋
    const sw = R(s * 0.8), bounce = t % 12 < 6 ? 0 : 1;
    layer(() => m(7 + sw, 9, ['BBBBBBBBB', 'BBBBhBBBA', '.ABAAAAA.', 'AAAAAAAAz', '.AAAAAAz.', '..zzzzz..']));
    // 房飾り
    for (const d of [0, 3, 6]) {
      const x = 8 + sw + d;
      p(x, 13 + bounce, 'G'); r(x, 14 + bounce, 1, 2, 'Y'); p(x, 16 + bounce, 'V');
    }
    // 大きな留め針
    const px = R(s);
    l(17 + px, 10, 18 + px, 17, 'H');
    layer(() => m(16 + px, 9, ['GG', 'GF']), 'D');
    if (t % 24 < 10) { q(18 + px, 13, 'W'); if (t % 24 >= 5) { q(19 + px, 13, 'i'); q(18 + px, 12, 'i'); } }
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
return scottish_kilt_8bit;
}
]);
