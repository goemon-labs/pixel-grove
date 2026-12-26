window.pixelBatch("5781-8bit",[
function(){
const bunyip_8bit = (() => {
  // 沼の主バニップ　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a2418", "2": "#71391f", "3": "#9c5a2c", "4": "#c4813f", "5": "#e8b06a", K: "#251728", l: "#7a6a86", a: "#6e0f1e", d: "#ec3d3c", o: "#ffcb3d", F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c", Q: "#bdeeff", v: "#fffaf0", W: "#ffffff", r: "#f57fa8" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function Y(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const X = x + 0.01, V = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > V) !== (b[1] > V) && X < (b[0] - a[0]) * (V - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) P(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / N;
    const roar = Math.max(0, Math.sin(ph * 2 - 0.5));
    const y0 = Math.round(Math.sin(ph * 2) * 0.8);
    E(11.5, 17.5, 8.8, 3, "G");
    // 葦
    const s = Math.round(Math.sin(ph * 2) * 0.6);
    for (const [x, y] of [[4, 9], [19, 10]]) { L(x, 17, x + s, y, "H"); R(x + s, y - 1, 1, 3, "3"); }
    // 毛むくじゃらの体と耳
    Y([[5, 8 + y0], [5, 3 + y0], [10, 6 + y0]], "3");
    Y([[18, 8 + y0], [18, 3 + y0], [13, 6 + y0]], "3");
    P(6, 4 + y0, "r"); P(16, 4 + y0, "r");
    E(11.5, 11 + y0, 7.2, 6.5, "3");
    R(5, 12 + y0, 14, 6 - y0, "2");
    for (const [x, y] of [[9, 6], [14, 6], [6, 10], [17, 11], [6, 15], [17, 15]]) { P(x, y + y0, "4"); P(x - 1, y + 1 + y0, "4"); }
    // 目
    for (const x of [8, 14]) { R(x, 8 + y0, 2, 2, "o"); P(x + (x < 11 ? 1 : 0), 9 + y0, "K"); P(x, 8 + y0, "W"); }
    L(7, 6 + y0, 10, 7 + y0, "1"); L(16, 6 + y0, 13, 7 + y0, "1");
    // 鼻先と口、牙
    E(11.5, 12 + y0, 4.6, 2.2, "5");
    R(10, 10 + y0, 4, 2, "K"); P(10, 10 + y0, "l");
    const open = 1 + Math.round(roar * 2);
    R(8, 13 + y0, 8, open, "a");
    if (open > 1) R(10, 12 + y0 + open, 4, 1, "d");
    R(8, 13 + y0, 1, 3, "v"); R(15, 13 + y0, 1, 3, "v");
    // ひれ足
    const lift = Math.round(roar * 2);
    E(5, 15 - lift, 2.2, 2, "4"); E(18, 15 - lift, 2.2, 2, "4");
    P(4, 15 - lift, "1"); P(19, 15 - lift, "1");
    // 手前の水面
    for (let x = 3; x <= 20; x++) {
      const nx = (x - 11.5) / 8.8;
      if (nx * nx > 1) continue;
      const bot = Math.round(17.5 + Math.sqrt(1 - nx * nx) * 3);
      const top = 17 + Math.round(Math.sin(x * 0.8 + ph * 3) * 0.45);
      for (let y = top; y <= bot; y++) P(x, y, y === top ? "I" : y > 19 ? "F" : "G");
    }
    const u = (f % 24) / 24;
    for (let a = 0.25; a < Math.PI - 0.2; a += 0.12) GL(11.5 + Math.cos(a) * (5 + u * 4), 17.5 + Math.sin(a) * (1 + u * 2), "J");
    // 吠え声
    if (roar > 0.5) for (const x of [3, 20]) { GL(x, 8, "W"); GL(x, 9, "Q"); GL(x, 11, "Q"); GL(x, 12, "W"); }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bunyip_8bit;
},
function(){
const portrait_artist_8bit = (() => {
  // 街角の似顔絵描き　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#71391f", "3": "#9c5a2c", "4": "#c4813f", "7": "#5d6580", "8": "#8d97b0", K: "#251728", k: "#3b2a47", b: "#a3162a", c: "#d02432", d: "#ec3d3c", o: "#ffcb3d", G: "#236b3c", H: "#3a9a48", I: "#6cc652", N: "#2453a8", i: "#ffc9a0", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff", r: "#f57fa8" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const t = (f + 36) % N;
    // イーゼルと画板
    L(14, 15, 12, 20, "3"); L(18, 15, 20, 20, "3"); L(16, 15, 16, 20, "2");
    R(12, 2, 9, 13, "4"); R(12, 15, 9, 1, "3");
    const flap = Math.round(Math.sin(f * TAU / N * 4) * 0.5);
    R(13, 3, 7, 11, "v"); R(13, 14, 6 + flap, 1, "u");
    // 似顔絵が線で現れる
    const strokes = [
      [14, 7, "k"], [14, 8, "k"], [14, 9, "k"], [15, 10, "k"], [16, 11, "k"], [17, 10, "k"], [18, 9, "k"], [18, 8, "k"], [18, 7, "k"],
      [14, 6, "2"], [15, 5, "2"], [16, 5, "2"], [17, 5, "2"], [18, 6, "2"], [15, 6, "2"],
      [15, 8, "K"], [17, 8, "K"], [15, 9, "c"], [16, 10, "c"], [17, 9, "c"],
      [14, 13, "N"], [15, 12, "N"], [16, 12, "N"], [17, 12, "N"], [18, 13, "N"]
    ];
    const count = Math.min(strokes.length, Math.floor(strokes.length * t / 30));
    for (let k = 0; k < count; k++) P(strokes[k][0], strokes[k][1], strokes[k][2]);
    if (t >= 30) { SP(19, 4, t % 6 < 3 ? 2 : 1, "o"); SP(13, 11, t % 6 < 3 ? 1 : 0, "o"); }
    // 折り椅子と脚
    L(2, 17, 6, 20, "8"); L(6, 17, 2, 20, "7");
    R(2, 16, 6, 1, "d");
    R(4, 15, 7, 2, "N"); R(9, 16, 2, 4, "N"); R(9, 20, 3, 1, "2");
    // 胴
    R(3, 11, 5, 4, "H"); R(3, 11, 1, 4, "I"); R(3, 14, 5, 1, "G");
    // 頭とベレー帽
    const nod = f % 16 < 8 ? 0 : 1;
    R(4, 5 + nod, 6, 5, "i"); R(3, 6 + nod, 2, 4, "3");
    R(3, 3 + nod, 7, 2, "c"); R(2, 4 + nod, 9, 1, "b"); P(5, 2 + nod, "b");
    R(8, 6 + nod, 1, 2, "K"); P(7, 8 + nod, "r");
    // 描く腕と鉛筆
    const hx = t < 30 ? 11 + Math.round(Math.sin(f * 1.9)) : 9;
    const hy = t < 30 ? 10 + Math.round(Math.cos(f * 1.3) * 1.5) : 13;
    L(6, 12, hx - 1, hy + 1, "I"); L(6, 13, hx - 1, hy + 2, "H");
    R(hx - 1, hy, 2, 2, "i");
    L(hx, hy, hx + 1, hy - 2, "o"); P(hx + 2, hy - 3, "k");
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return portrait_artist_8bit;
},
function(){
const natural_sponge_8bit = (() => {
  // 天然の海綿　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#71391f", K: "#251728", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const t = f;
    let sx = 1, sy = 1, sq = 0;
    if (t < 22) sx = sy = 0.9 + 0.1 * t / 22;
    else if (t >= 28 && t < 40) { sq = Math.sin((t - 28) / 12 * Math.PI); sx = 1 - 0.2 * sq - 0.1 * (t - 28) / 12; sy = 1 + 0.02 * sq - 0.1 * (t - 28) / 12; }
    else if (t >= 40) sx = sy = 0.9;
    const X = (x) => 11.5 + x * sx, V = (y) => 11 + y * sy;
    const lumps = [[0, 0, 7.5, 6], [-5.5, 1, 3.6, 4], [5.5, -1, 3.8, 4], [-2.5, -3.5, 4, 3.2], [3, -4, 3.4, 3], [3.5, 3, 4.5, 3.4], [-3.5, 3.5, 4, 3]];
    for (const l of lumps) E(X(l[0]), V(l[1]), l[2] * sx, l[3] * sy, "n");
    for (const l of lumps) E(X(l[0]) - 0.6, V(l[1]) - 0.7, l[2] * sx - 0.8, l[3] * sy - 0.8, "o");
    for (const [x, y] of [[-6, -1], [-4, -4], [-1, -5.5], [2, -5.5]]) P(X(x), V(y), "p");
    // 大小の穴
    for (const [x, y, w] of [[-4.5, -2, 2], [0.5, -3.5, 1], [3, -1, 2], [-1.5, 1.5, 2], [-6, 2.5, 1], [5.5, 2, 1], [2, 3.5, 1], [-3.5, 4.5, 1], [6, -3, 1]]) {
      const hx = Math.round(X(x)), hy = Math.round(V(y));
      R(hx, hy, w, w, "m"); R(hx, hy + w, w, 1, "p");
      if (w > 1) P(hx, hy, "2");
    }
    const drop = (x, y, big) => {
      P(x, y - 1, "Q"); R(x, y, big ? 2 : 1, big ? 2 : 1, "P");
      if (big) P(x, y, "W");
    };
    // 水を吸う
    if (t < 20) {
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 7) % 20) / 20;
        drop(5 + k * 6, Math.round(3 + u * 3), false);
      }
    }
    // 絞られて雫がこぼれる
    if (t >= 30) {
      for (const [x, d, big] of [[6, 0, true], [11, 3, true], [16, 1, true]]) {
        const u = t - 30 - d;
        if (u >= 0 && u < 9) drop(x, Math.round(Math.min(19, V(4) + u * u * 0.06 + u * 0.2)), big);
      }
    }
    const wet = t >= 36 ? Math.min(1, (t - 36) / 6) : t < 14 ? 1 - t / 14 : 0.05;
    const w = Math.round(2 + wet * 7);
    R(12 - w, 20, w * 2, 1, "O"); R(13 - w, 20, w, 1, "P");
    if (t >= 16 && t < 30) { SP(4, 4, t % 4 < 2 ? 2 : 1, "Q"); SP(19, 4, 1, "Q"); }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return natural_sponge_8bit;
},
function(){
const tunnel_borer_8bit = (() => {
  // トンネル掘進シールド機　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "2": "#71391f", "3": "#9c5a2c", "4": "#c4813f", "6": "#3a3f55", "7": "#5d6580", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86", c: "#d02432", o: "#ffcb3d", p: "#fff09a", N: "#2453a8", Q: "#bdeeff", W: "#ffffff", y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const sh = f % 4 < 2 ? 0 : 1;
    // 履帯
    R(8, 17, 13, 4, "k"); R(9, 17, 11, 1, "L");
    for (let k = 0; k < 4; k++) P(10 + k * 3, 19, "9");
    for (let x = 9; x < 20; x += 3) P(x + (f % 3), 20, "l");
    // 胴体
    R(8, 6 + sh, 12, 11, "A");
    R(8, 6 + sh, 12, 2, "B"); R(8, 15 + sh, 12, 2, "y");
    R(15, 6 + sh, 1, 11, "z");
    R(11, 9 + sh, 3, 3, "N"); P(11, 9 + sh, "Q");
    for (let x = 10; x < 20; x++) P(x, 13 + sh, x % 3 ? "o" : "K");
    R(20, 8 + sh, 1, 8, "8");
    // 後ろの灯
    [[14, 0], [18, 1]].forEach(([x, k]) => {
      const on = Math.floor(f / 6) % 2 === k;
      R(x, 4 + sh, 2, 2, on ? "p" : "3");
      if (on) SP(x, 2 + sh, 1, "o");
    });
    // 回転するカッター円盤
    const cx = 6, cy = 11 + sh;
    E(cx + 1, cy, 3.8, 8.6, "6");
    E(cx, cy, 3.8, 8.6, "8");
    E(cx, cy, 2.8, 7, "9");
    for (let k = 0; k < 6; k++) {
      const a = ph * 2 + k * TAU / 6;
      L(cx, cy, cx + Math.cos(a) * 3, cy + Math.sin(a) * 7, "7");
      P(cx + Math.cos(a) * 2.6, cy + Math.sin(a) * 6, "o");
    }
    for (let k = 0; k < 10; k++) {
      const a = ph + k * TAU / 10;
      P(cx + Math.cos(a) * 3.4, cy + Math.sin(a) * 8, "0");
    }
    R(cx - 1, cy - 1, 3, 3, "0"); P(cx, cy, "c");
    // 飛び散る岩片
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 5) % 16) / 16;
      const x = 3 - u * 2, y = 4 + (k * 7) % 14 + u * u * 4 - u * 2;
      if (u > 0.05 && y < 20) { GL(x, y, k % 2 ? "4" : "9"); GL(x, y + 1, k % 2 ? "2" : "7"); }
    }
    R(2, 20, 2, 1, "3"); R(5, 20, 2, 1, "7");
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tunnel_borer_8bit;
},
function(){
const beach_huts_8bit = (() => {
  // 色とりどりの浜小屋　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "4": "#c4813f", "9": "#bcc5d8", K: "#251728", a: "#6e0f1e", c: "#d02432", n: "#cf8d1e", o: "#ffcb3d", N: "#2453a8", O: "#2f86d6", Q: "#bdeeff", s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", A: "#ff922e", r: "#f57fa8", x: "#ffb8cc" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 砂浜
    R(2, 18, 19, 2, "t"); R(3, 20, 17, 1, "s"); R(2, 18, 19, 1, "u");
    [[2, "c", "a", 0], [9, "o", "n", 1], [16, "O", "N", 2]].forEach(([x, hi, lo, idx]) => {
      const top = idx === 1 ? 7 : 8;
      // 旗
      R(x + 2, top - 4, 1, 4, "9");
      for (let k = 0; k < 3; k++) {
        const wy = Math.round(Math.sin(ph * 4 - k * 1.2 + idx) * (k / 3));
        R(x + 3 + k - (idx === 2 ? 1 : 0), top - 4 + wy, 1, k < 2 ? 2 : 1, hi);
      }
      // 縞の壁
      for (let i = 0; i < 5; i++) R(x + i, top + 4, 1, 18 - top - 4, i % 2 ? "v" : i === 4 ? lo : hi);
      // 三角屋根
      R(x + 2, top, 1, 1, hi);
      R(x + 1, top + 1, 2, 1, hi); R(x + 3, top + 1, 1, 1, lo);
      R(x, top + 2, 3, 1, hi); R(x + 3, top + 2, 2, 1, lo);
      R(x, top + 3, 5, 1, "s");
      // 扉の開閉
      const t = (f + 48 - idx * 12) % N;
      const open = t > 6 && t < 30 ? Math.min(1, (t - 6) / 5, (30 - t) / 5) : 0;
      R(x + 1, 13, 3, 5, open > 0.3 ? "K" : "4");
      if (open > 0.3) {
        R(x + 1, 13, open > 0.7 ? 1 : 2, 5, "4");
        if (open > 0.7) R(x + 2, 15, 2, 3, "r");
      } else {
        R(x + 1, 14, 3, 1, "Q"); P(x + 3, 16, "o");
      }
    });
    P(4, 19, "r"); P(5, 19, "x"); P(17, 19, "A"); P(18, 19, "A"); P(17, 20, "A");
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return beach_huts_8bit;
},
function(){
const leech_jar_8bit = (() => {
  // 医療用ヒルの白磁壺　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "6": "#3a3f55", "9": "#bcc5d8", K: "#251728", o: "#ffcb3d", F: "#17402f", G: "#236b3c", H: "#3a9a48", J: "#b5e86c", N: "#2453a8", O: "#2f86d6", Q: "#bdeeff", v: "#fffaf0", W: "#ffffff", r: "#f57fa8" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function Y(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const X = x + 0.01, V = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > V) !== (b[1] > V) && X < (b[0] - a[0]) * (V - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) P(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const lift = Math.round((Math.sin(ph) + 1) / 2);
    // 白磁の壺
    R(7, 19, 9, 2, "9"); R(7, 19, 7, 1, "v");
    E(11, 14.5, 8, 5.2, "9");
    E(10.3, 14, 7, 4.6, "v");
    R(6, 8, 11, 3, "v"); R(14, 8, 3, 3, "9");
    R(5, 7, 13, 2, "0"); R(7, 7, 9, 1, "K");
    R(5, 11, 13, 1, "N");
    R(5, 18, 12, 1, "O");
    // 花の染付
    R(10, 13, 2, 4, "N"); R(9, 14, 4, 2, "N"); R(10, 14, 2, 2, "o");
    P(6, 15, "O"); P(7, 14, "O"); P(15, 14, "O"); P(16, 15, "O");
    // 浮いた穴あきのふた
    const ly = 6 - lift;
    Y([[3, ly + 1], [12, ly - 3], [14, ly], [5, ly + 3]], "v");
    L(4, ly + 2, 13, ly - 1, "9"); L(5, ly + 3, 13, ly, "N");
    P(6, ly, "6"); P(8, ly - 1, "6"); P(10, ly - 1, "6");
    R(6, ly - 3, 3, 2, "O"); P(6, ly - 3, "Q");
    // のぞくヒル
    const reach = (Math.sin(ph - 1) + 1) / 2;
    const tx = 17 + reach * 1.5, ty = 5 + Math.sin(ph * 2) - reach;
    for (let k = 0; k <= 12; k++) {
      const u = k / 12, w = 1 - u;
      const x = w * w * 12 + 2 * w * u * 18 + u * u * tx;
      const y = w * w * 8 + 2 * w * u * 9 + u * u * ty;
      R(Math.round(x), Math.round(y), 2, 2, "F");
      P(x, y, k % 4 < 2 ? "H" : "G");
    }
    R(Math.round(tx) - 1, Math.round(ty) - 1, 3, 3, "G");
    P(tx + 1, ty, "r"); P(tx, ty - 1, "J");
    R(12, 9, 5, 1, "0");
    if (f % 24 < 12) SP(6, 13, f % 24 < 6 ? 1 : 2, "Q");
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leech_jar_8bit;
},
function(){
const pity_counter_8bit = (() => {
  // 召喚の天井しるし　12fps・60コマ
  const S = 24, N = 60;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "7": "#5d6580", "8": "#8d97b0", K: "#251728", d: "#ec3d3c", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", I: "#6cc652", N: "#2453a8", P: "#5cc0f0", Q: "#bdeeff", U: "#a060d8", W: "#ffffff", A: "#ff922e" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const t = (f + 33) % N;
    const lit = Math.min(10, Math.floor(t / 4));
    const burst = t >= 42 ? t - 42 : -1;
    const hue = ["d", "A", "o", "I", "P", "U"];
    // 台座
    R(8, 17, 7, 2, "n"); R(6, 19, 11, 1, "o"); R(6, 20, 11, 1, "n"); P(11, 18, "P"); P(7, 19, "p");
    // 虹の宝珠
    const r = 4.3 + (burst >= 0 && burst < 9 ? Math.sin(burst / 9 * Math.PI) * 1.4 : 0);
    E(11, 12.5, r, r, "N");
    for (let y = 6; y < 19; y++) {
      for (let x = 5; x < 18; x++) {
        const dx = x - 11, dy = y - 12.5, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r - 0.5) continue;
        const a = Math.atan2(dy, dx) + d * 0.3 - f * TAU / 60 * 2;
        P(x, y, hue[((Math.floor(a / TAU * 6) % 6) + 6) % 6]);
      }
    }
    R(9, 10, 2, 1, "W"); P(9, 11, "W");
    // 弧に並ぶ十個の小星
    for (let k = 0; k < 10; k++) {
      const a = Math.PI * (0.87 + k * 1.26 / 9);
      const x = Math.round(11 + Math.cos(a) * 8.2), y = Math.round(11.8 + Math.sin(a) * 8);
      const on = k < lit, c = on ? "o" : "7";
      P(x - 1, y, c); P(x + 1, y, c); P(x, y - 1, on ? "p" : "7"); P(x, y + 1, on ? "n" : "7");
      P(x, y, on ? "W" : "8");
      if (on && t - (k + 1) * 4 < 3) SP(x, y, 1, "p");
    }
    if (burst >= 0) {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + 0.2, d = Math.min(8.6, 5 + burst * 0.3);
        const x = 11 + Math.cos(a) * d, y = 12.5 + Math.sin(a) * d;
        if (burst < 9) { GL(x, y, hue[k % 6]); GL(11 + Math.cos(a) * (d - 1), 12.5 + Math.sin(a) * (d - 1), "W"); }
        else SP(x, y, burst < 14 ? 1 : 0, hue[k % 6]);
      }
    } else {
      SP(19, 18, f % 20 < 10 ? 1 : 0, "p"); SP(4, 18, f % 20 < 10 ? 0 : 1, "Q");
    }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pity_counter_8bit;
},
function(){
const leather_holster_8bit = (() => {
  // 刻印革のホルスター　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "1": "#4a2418", "2": "#71391f", "3": "#9c5a2c", "4": "#c4813f", "5": "#e8b06a", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", o: "#ffcb3d", p: "#fff09a", Q: "#bdeeff", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function Y(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const X = x + 0.01, V = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > V) !== (b[1] > V) && X < (b[0] - a[0]) * (V - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) P(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const t = f;
    const open = t < 10 ? 0 : t < 16 ? (t - 10) / 6 : t < 38 ? 1 : t < 44 ? 1 - (t - 38) / 6 : 0;
    // 腰帯とバックル
    Y([[2, 6], [21, 4], [21, 9], [2, 11]], "2");
    L(2, 7, 20, 5, "3"); L(4, 9, 8, 9, "K");
    R(16, 3, 4, 7, "o"); R(17, 5, 2, 3, "2"); R(17, 6, 3, 1, "9");
    // 銀の握り
    Y([[9, 10], [8, 7], [4, 5], [5, 2], [10, 2], [13, 4], [15, 10]], "8");
    Y([[10, 9], [8, 6], [5, 5], [6, 2], [10, 3], [13, 9]], "9");
    L(6, 3, 9, 3, "0"); L(10, 5, 12, 8, "0"); P(7, 4, "o");
    // 革鞘
    Y([[6, 9], [17, 8], [18, 13], [16, 16], [15, 21], [10, 21], [8, 18], [6, 14]], "3");
    L(7, 10, 7, 13, "5"); L(8, 14, 10, 19, "4"); L(15, 16, 14, 20, "2");
    L(6, 10, 17, 9, "5"); L(6, 11, 17, 10, "2");
    // 花模様の刻印
    for (const [x, y] of [[11, 13], [13, 13], [10, 15], [14, 15], [12, 16]]) R(x, y, 1, 1, "1");
    R(11, 14, 3, 2, "5"); P(12, 13, "5"); P(12, 14, "o");
    P(12, 19, "5"); P(11, 18, "1"); P(13, 18, "1"); P(12, 18, "4");
    // 留め具の帯
    const sx = Math.round(15 + open * 4), sy = Math.round(10 + open * 4);
    L(12, 3 + open * 2, 15 + open * 3, 5 + open * 3, "1");
    L(15 + open * 3, 5 + open * 3, sx, sy, "1");
    L(12, 4 + open * 2, 14 + open * 3, 5 + open * 3, "2");
    R(sx - 1, sy - 1, 2, 2, "o"); P(sx - 1, sy - 1, "p");
    if (t >= 16 && t < 34) { const u = (t - 16) / 18; SP(5 + u * 6, 3 + u * 4, t % 6 < 3 ? 2 : 1, "Q"); }
    if (t >= 14 && t < 18) SP(sx + 1, sy - 2, 1, "p");
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leather_holster_8bit;
},
function(){
const uvula_8bit = (() => {
  // のどの奥ののどちんこ　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a2418", "9": "#bcc5d8", K: "#251728", a: "#6e0f1e", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", Q: "#bdeeff", v: "#fffaf0", W: "#ffffff", q: "#c8457a", r: "#f57fa8", x: "#ffb8cc" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / N;
    const voice = f >= 16 && f < 40;
    const sw = voice ? Math.round(Math.sin(f * Math.PI / 2) * 1.2) : Math.round(Math.sin(ph * 2));
    // 唇と口の中
    E(11.5, 11.5, 9.2, 9, "d");
    E(11.5, 12.5, 8.7, 8, "c");
    E(11.5, 11.5, 7.6, 7.2, "a");
    E(11.5, 11, 5.4, 5, "1");
    E(11.5, 10.5, 3.4, 3.8, "K");
    R(4, 6, 2, 1, "e"); R(6, 3, 3, 1, "e");
    // 舌
    const wob = voice && f % 4 < 2 ? 1 : 0;
    E(11.5, 16.5 + wob, 5.6, 2.8, "r");
    L(11, 15 + wob, 11, 17 + wob, "q"); P(8, 16 + wob, "x"); P(14, 16 + wob, "x");
    // のどちんこ
    const tx = 11 + sw, ty = 11 + wob;
    R(11, 5, 2, 3, "d");
    L(11, 8, tx, ty - 1, "d"); L(12, 8, tx + 1, ty - 1, "d");
    R(tx - 1, ty, 4, 2, "r"); R(tx, ty - 1, 2, 4, "r");
    P(tx, ty, "x"); P(tx + 2, ty + 1, "q");
    // 白い歯
    for (const [x, y] of [[5, 6], [8, 4], [11, 4], [14, 4], [17, 6]]) {
      const w = x === 5 || x === 17 ? 2 : 3;
      R(x, y, w - (w > 2 ? 1 : 0), 2, "v"); P(x, y, "W");
      if (w > 2) R(x + 2, y, 1, 1, "9");
    }
    for (const x of [7, 10, 13, 16]) { R(x - 1, 18 + wob, 2, 2, "v"); P(x, 19 + wob, "9"); }
    // 声の波
    if (voice) {
      const u = ((f - 16) % 6) / 6;
      for (const s of [-1, 1]) {
        for (let a = -0.7; a <= 0.7; a += 0.18) {
          const r = 4 + u * 3;
          GL(11.5 + s * Math.cos(a) * r, 11.5 + Math.sin(a) * r, u < 0.5 ? "W" : "Q");
        }
      }
    }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return uvula_8bit;
},
function(){
const water_balloon_fight_8bit = (() => {
  // 水風船合戦　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", b: "#a3162a", d: "#ec3d3c", e: "#ff7a62", n: "#cf8d1e", o: "#ffcb3d", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const balloon = (x, y, rx, ry, c, lo) => {
      x = Math.round(x); y = Math.round(y);
      E(x, y, rx, ry, lo);
      E(x - 0.4, y - 0.4, rx - 0.6, ry - 0.6, c);
      P(x - 1, y - 1, "W");
    };
    const splash = (x, y, u, c, hi) => {
      const r = 2 + u * 2;
      if (u < 0.75) {
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + 0.2, len = r * (k % 2 ? 0.75 : 1.1);
          L(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, c);
        }
        E(x, y, r * 0.55, r * 0.55, hi);
        P(x, y, "W");
      }
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8, d = 3 + u * 1.5;
        GL(Math.max(3, Math.min(20, x + Math.cos(a) * d)), y + Math.sin(a) * d + u * u * 2, k % 2 ? hi : c);
      }
    };
    const throwOne = (offset, dir, c, lo, hi) => {
      const t = (f + offset) % N;
      const x0 = 11.5 - dir * 5.5, x1 = 11.5 + dir * 4;
      if (t < 30) {
        const u = t / 30;
        const x = x0 + (x1 - x0) * u;
        const y = 11 - Math.sin(u * Math.PI) * 5.5 + u * 2;
        const w = Math.sin(t * 1.3) * 0.5;
        balloon(x, y, 2.8 + w, 2.8 - w, c, lo);
        P(x - dir * 3, y + (u < 0.5 ? 2 : -2), lo);
        GL(Math.max(3, Math.min(20, x - dir * 5)), y + 1, hi);
      } else {
        splash(Math.round(x1), 12, (t - 30) / 18, c, hi);
      }
    };
    // 水たまり
    E(11.5, 19, 8.5, 1.4, "O"); R(5, 19, 4, 1, "P"); R(15, 20, 3, 1, "Q");
    // 足元の水風船
    balloon(5, 17, 2.4, 2.4, "d", "b"); P(5, 14, "b");
    balloon(17, 17, 2.4, 2.6, "O", "N"); P(17, 14, "N");
    balloon(11, 18, 2.4, 2.1, "o", "n");
    throwOne(12, 1, "d", "b", "e");
    throwOne(36, -1, "O", "N", "P");
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return water_balloon_fight_8bit;
}
]);
