window.pixelBatch("5041-8bit",[
function(){
const egg_coffee_8bit = (() => {
  // ベトナムのたまごコーヒー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c7098", b: "#94acd0", c: "#d0e0f4", w: "#ffffff", k: "#1c0c0c", m: "#3a1a10", n: "#5e2e18", o: "#c07a14", p: "#eaa822", q: "#ffd038", r: "#ffe874", s: "#fff8c4", t: "#8890a8", u: "#c4cce0" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const wob = Math.round(Math.sin(ph * 2));
    const sink = Math.round(1 - Math.cos(ph));
    rect(5, 18, 13, 1, "c"); rect(3, 19, 17, 1, "c"); rect(5, 20, 13, 1, "a");
    rect(4, 19, 3, 1, "w");
    rect(6, 10, 11, 8, "c"); rect(7, 18, 9, 1, "b");
    rect(7, 12, 9, 5, "m"); rect(13, 13, 3, 4, "k"); rect(7, 12, 9, 1, "n"); rect(8, 14, 1, 2, "n");
    rect(6, 10, 1, 8, "w"); rect(16, 10, 1, 8, "b");
    rect(9, 5, 5, 1, "r"); rect(7, 6, 9, 1, "r"); rect(6, 7, 11, 4, "q");
    rect(14, 7, 3, 4, "p"); rect(7, 11, 9, 1, "p");
    put(9 + wob, 12, "q"); put(13 - wob, 12, "p");
    rect(8, 7, 4, 1, "s"); put(12, 8, "s"); put(11, 9, "s"); put(9, 9, "r"); put(10, 9, "r"); put(7, 8, "r");
    for (let k = 0; k < 3; k++) if ((f + k * 8) % 24 < 14) put(8 + k * 3, 10, "s");
    line(19, 2 + sink, 14, 7 + sink, "u");
    line(19, 3 + sink, 14, 8 + sink, "t");
    rect(18, 2 + sink, 3, 2, "u"); put(19, 2 + sink, "w"); put(20, 3 + sink, "t");
    for (let k = 0; k < 6; k++) {
      const y = 5 - ((k + Math.floor(f / 2)) % 6);
      if (k % 3 < 2 && y > 1) dot(5 + Math.round(Math.sin(y * 1.4)), y, "c");
    }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return egg_coffee_8bit;
},
function(){
const tequila_sunrise_8bit = (() => {
  // 朝焼けカクテル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#6a7ca8", c: "#dcecfa", w: "#ffffff", m: "#7c0c24", n: "#b81428", o: "#e83024", p: "#ff6018", q: "#ff8c14", r: "#ffb420", s: "#ffd838", t: "#fff088", g: "#2c8434", h: "#5cc444", x: "#e86c0c", y: "#ff9c1c" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    line(11, 9, 7, 2, "h"); line(12, 9, 8, 2, "g");
    rect(6, 6, 11, 14, "c"); rect(7, 20, 9, 1, "a");
    rect(6, 18, 1, 2, "a"); rect(16, 18, 1, 2, "a");
    const bands = ["s", "r", "r", "q", "q", "p", "o", "o", "n", "n", "m"];
    for (let y = 8; y <= 18; y++) {
      for (let x = 7; x <= 15; x++) {
        const d = y - 8 + Math.round(Math.sin(x * 0.9 + ph * 2) * 0.7);
        let i = Math.max(0, Math.min(10, d));
        for (let k = 0; k < 3; k++) {
          const t = ((f + k * 16) % 48) / 48;
          const dx = (x - (8 + k * 3)) / 0.9, dy = (y - (11 + t * 7)) / 2.2;
          if (dx * dx + dy * dy < 1) i = Math.min(10, i + 3);
        }
        put(x, y, bands[i]);
      }
    }
    rect(7, 7, 9, 1, "t");
    const bob = Math.round(Math.sin(ph) * 0.6);
    put(8, 9 + bob, "w"); put(9, 9 + bob, "t"); put(8, 10 + bob, "t");
    put(12, 12 - bob, "t"); put(13, 12 - bob, "w"); put(13, 13 - bob, "t");
    rect(7, 8, 1, 10, "c"); put(7, 9, "w"); put(7, 10, "w"); put(7, 11, "w");
    ell(16.5, 6, 4, 4, "x");
    ell(16.5, 6, 2.8, 2.8, "y");
    line(14, 6, 19, 6, "t"); line(16, 4, 16, 8, "t"); put(17, 6, "t");
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      dot(8 + (k * 3) % 8, 18 - t * 9, "t");
    }
    dot(15, 12 + (f % 48) / 8, "w");
    if (f % 24 < 6) { dot(19, 2, "w"); dot(18, 2, "s"); dot(20, 2, "s"); dot(19, 1, "s"); dot(19, 3, "s"); }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tequila_sunrise_8bit;
},
function(){
const baobab_dusk_8bit = (() => {
  // バオバブ並木の夕暮れ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#2c1c54", b: "#56286c", c: "#8c3474", d: "#c4486c", e: "#ec6c54", f: "#ff9c48", g: "#ffc854", h: "#fff0a0", m: "#2a1024", n: "#4c1c28", r: "#7c2c24", s: "#a84428", t: "#cc6430", u: "#e8904c", x: "#f0a0a0" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  // 頂点ピクセルを含む多角形の塗り
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.02;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) put(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c);
    }
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    const sky = "bbccddeeeffgg";
    for (let y = 2; y <= 14; y++) rect(2, y, 19, 1, sky[y - 2]);
    ell(11.5, 14, 4, 4, "g"); ell(11.5, 14, 2.5, 2.5, "h");
    const inside = (x, y, c) => { if (x >= 2 && x <= 20 && y >= 2 && y <= 20) put(x, y, c); };
    const cloud = (x0, y, w, c) => {
      const x = (x0 + Math.floor(f / 2)) % 24 - 2;
      for (let i = 0; i < w; i++) inside(x + i, y, c);
      for (let i = 1; i < w - 2; i++) inside(x + i, y - 1, c);
    };
    cloud(3, 4, 6, "d"); cloud(17, 6, 5, "e"); cloud(9, 9, 6, "x");
    for (let k = 0; k < 2; k++) {
      const x = (Math.floor(f / 2) + 10 - k * 5) % 24 - 1, y = 7 - k * 3;
      const w = (f + k * 3) % 8 < 4 ? -1 : 0;
      inside(x, y, "m"); inside(x - 1, y + w, "m"); inside(x + 1, y + w, "m");
    }
    rect(2, 16, 19, 5, "r");
    rect(2, 19, 19, 2, "n");
    poly([[10, 16], [13, 16], [17, 20], [6, 20]], "s");
    rect(10, 17, 4, 1, "u"); rect(9, 18, 6, 1, "t"); rect(8, 19, 8, 2, "t");
    const tree = ["m..m..m", ".m.m.m.", "..mmm..", "..mmm..", "..mmm..", ".mmmm..", ".mmmmm.", ".mmmmm.", "..mmm..", "..mmm..", ".mmmmm."];
    art(2, 8, tree);
    art(14, 8, tree.map((row) => row.split("").reverse().join("")));
    art(8, 13, ["m.m", "mmm", ".m.", ".m."]);
    art(13, 13, ["m.m", "mmm", ".m.", ".m."]);
    for (const q of [[2, 2], [20, 2], [2, 20], [20, 20]]) put(q[0], q[1], "");
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return baobab_dusk_8bit;
},
function(){
const glow_shroom_forest_8bit = (() => {
  // 光るキノコの幻想林　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#110c30", b: "#1e1650", c: "#332472", d: "#503698", g: "#104c48", h: "#1c7860", m: "#0c6470", n: "#14a4a4", o: "#38dcc8", p: "#90fce0", q: "#e8fff4", r: "#8c1c80", s: "#d038ac", t: "#ff70cc", u: "#ffb8e8", w: "#ffffff", x: "#b8a8d8", y: "#e4dcf4" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    rect(2, 2, 19, 6, "a"); rect(2, 8, 19, 6, "b"); rect(2, 14, 19, 7, "c");
    for (const x of [4, 17]) rect(x, 2, 2, 17, x === 4 ? "b" : "c");
    rect(2, 19, 19, 2, "g");
    for (let x = 3; x < 20; x += 3) put(x, 18, "h");
    const glow = (beat) => Math.sin(ph * 2 - beat) > 0.3;
    const shroom = (cx, top, w, sh, base, ramp, beat) => {
      const on = glow(beat);
      const main = on ? ramp[2] : ramp[1], hi = on ? ramp[3] : ramp[2];
      for (let j = -1; j <= sh; j++) {
        const jj = Math.max(0, Math.min(sh - 1, j));
        const half = Math.round(w * Math.sqrt(1 - Math.pow((sh - 1 - jj) / (sh + 0.3), 2)));
        const e = j < 0 || j >= sh ? half : half + 1;
        rect(cx - e, top + j, e * 2 + 1, 1, "K");
      }
      rect(cx - (w > 4 ? 2 : 1), top + sh, w > 4 ? 5 : 3, base - top - sh, "K");
      rect(cx - (w > 4 ? 1 : 0), top + sh, w > 4 ? 3 : 1, base - top - sh, "y");
      if (w > 4) rect(cx + 1, top + sh, 1, base - top - sh, "x");
      for (let j = 0; j < sh; j++) {
        const half = Math.round(w * Math.sqrt(1 - Math.pow((sh - 1 - j) / (sh + 0.3), 2)));
        rect(cx - half, top + j, half * 2 + 1, 1, j === sh - 1 ? ramp[0] : main);
      }
      put(cx - Math.round(w * 0.5), top + 1, hi); put(cx, top, hi);
      if (w > 4) { rect(cx - 4, top + 2, 2, 2, hi); rect(cx + 2, top + 1, 2, 1, hi); put(cx + 4, top + 4, hi); put(cx, top + 4, hi); }
      if (on) {
        dot(cx - Math.min(w + 2, cx - 2), top + sh - 1, ramp[1]);
        if (cx + w + 2 <= 20) dot(cx + w + 2, top + sh - 1, ramp[1]);
      }
    };
    shroom(16, 4, 3, 3, 19, "mnop", 0);
    shroom(10, 6, 6, 6, 20, "rstu", 2.6);
    shroom(16, 13, 3, 3, 20, "mnop", 3.9);
    shroom(4, 15, 2, 2, 20, "mnop", 4.4);
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 8) % 48) / 48;
      const x = Math.round(3 + (k * 7) % 17 + Math.sin(t * Math.PI * 2 + k) * 0.8);
      const y = 3 + Math.round((((k * 5) % 16 - t * 16) % 16 + 16) % 16);
      put(x, y, k % 3 === 0 ? "p" : k % 3 === 1 ? "u" : "q");
    }
    for (const q of [[2, 2], [20, 2], [2, 20], [20, 20]]) put(q[0], q[1], "");
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return glow_shroom_forest_8bit;
},
function(){
const witch_study_8bit = (() => {
  // 魔女の調合部屋　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#1e1a30", b: "#35304a", c: "#4c4662", d: "#66607c", e: "#88829a", h: "#4a2418", i: "#7a4024", j: "#a86434", k: "#d4924c", n: "#178a34", o: "#38c83c", p: "#90f450", q: "#e4ffa0", r: "#c42c40", s: "#ff6c24", t: "#ffb430", u: "#fff29a", v: "#9c4cc8", y: "#2c78c4", f: "#5c7a34", g: "#8ca448", w: "#ffffff", z: "#8cd4f4" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    rect(2, 2, 19, 19, "c");
    for (let y = 2; y <= 18; y++) for (let x = 2; x <= 20; x++) {
      const row = Math.floor(y / 4), sx = (x + (row % 2) * 3) % 7;
      if (y % 4 === 0 || sx === 0) put(x, y, "b");
    }
    rect(2, 2, 19, 1, "j"); rect(2, 3, 19, 1, "h");
    const herb = (x, k) => {
      const sw = Math.round(Math.sin(ph + k) * 0.7);
      put(x, 4, "k");
      put(x, 5, "g"); put(x - 1 + sw, 6, "f"); put(x + sw, 6, "g"); put(x + 1 + sw, 6, "f");
      put(x - 1 + sw, 7, k % 2 ? "v" : "g"); put(x + 1 + sw, 7, k % 2 ? "v" : "r");
    };
    herb(4, 1); herb(8, 2); herb(15, 3); herb(18, 4);
    const bottle = (x, y, c) => { rect(x, y, 2, 3, c); put(x, y - 1, "j"); put(x, y, "w"); };
    rect(2, 11, 5, 1, "k"); rect(16, 11, 5, 1, "k");
    bottle(2, 8, "v"); bottle(5, 8, "r"); bottle(16, 8, "o"); bottle(19, 8, "y");
    rect(10, 8, 3, 1, "k"); bottle(10, 5, "s");
    rect(2, 19, 19, 2, "a"); rect(2, 19, 19, 1, "d");
    const candle = (x, k) => {
      const fl = [0, 1, 1, 0, -1, 0, 1, -1][(f + k) % 8];
      rect(x, 15, 1, 4, "u");
      put(x, 14, "t"); put(x, 13, "s"); put(x + (fl > 0 ? 1 : fl < 0 ? -1 : 0), 12, "t");
      dot(x, 14, "u");
    };
    candle(3, 0); candle(19, 3);
    rect(6, 19, 11, 1, fMod(f) ? "s" : "t");
    put(8, 18, "s"); put(14, 18, "s");
    rect(6, 12, 11, 1, "K"); rect(4, 13, 15, 6, "K");
    rect(6, 14, 11, 4, "a"); rect(7, 18, 9, 1, "a"); rect(5, 15, 13, 2, "a");
    rect(5, 13, 13, 1, "e"); rect(7, 14, 9, 1, "n"); rect(8, 14, 5, 1, "o");
    put(7, 15, "d"); put(7, 16, "d"); put(8, 17, "b");
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 6) % 24) / 24;
      const x = 8 + (k * 5) % 8, y = Math.round(13 - t * 5);
      if (t < 0.75) { put(x, y, "o"); if (k % 2 === 0) { put(x + 1, y, "p"); put(x, y - 1, "q"); put(x + 1, y - 1, "o"); } else put(x, y, "p"); }
      else { dot(x - 1, y, "p"); dot(x + 1, y, "p"); dot(x, y - 1, "q"); }
    }
    function fMod(n) { return n % 6 < 3; }
    for (const q of [[2, 2], [20, 2], [2, 20], [20, 20]]) put(q[0], q[1], "");
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return witch_study_8bit;
},
function(){
const rainbow_mountain_8bit = (() => {
  // 虹色の縞模様の山　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#7c1c24", b: "#c0342c", c: "#ee5c3c", d: "#a8681c", e: "#e8a424", f: "#ffd444", g: "#2c6440", h: "#489c50", i: "#80cc60", j: "#1c646c", k: "#2c989c", l: "#54c8c0", m: "#5c2c64", n: "#94448c", o: "#c86cac", p: "#8c5434", q: "#c0844c", r: "#e8b474", s: "#ffffff", t: "#dce8fc", u: "#a8b8dc", y: "#fff6b0" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const ramps = ["abc", "def", "ghi", "mno", "pqr", "jkl"];
    const hot = Math.floor(f / 8);
    const shadowX = Math.floor(f / 2);
    const top = [18, 17, 15, 14, 12, 10, 9, 7, 5, 4, 5, 7, 8, 9, 11, 12, 14, 16, 17];
    for (let i = 0; i < top.length; i++) {
      const x = 2 + i;
      const bot = i === 0 || i === top.length - 1 ? 19 : 20;
      for (let y = top[i]; y <= bot; y++) {
        const v = y + (x - 11) * 0.6 + Math.sin(x * 0.7) * 0.6;
        const idx = ((Math.floor((v + 30) / 2.6) % 6) + 6) % 6;
        let lv = x < 12 ? 1 : 0;
        if (idx === hot % 6) lv++;
        const sx = x - shadowX + (y - 13) * 0.3, sy = y - 12;
        if (sx * sx / 16 + sy * sy / 36 < 1) lv--;
        put(x, y, y === top[i] && x < 12 ? "y" : ramps[idx][lv < 0 ? 0 : lv > 2 ? 2 : lv]);
      }
    }
    art(3, 19, [".rq", "qqp"]); art(17, 19, ["rq.", "qpp"]);
    const cloud = (x0, y) => {
      const x = x0 + Math.round(Math.sin(ph + x0));
      art(x, y, ["..ss..", ".sssst", "tttttu"]);
    };
    cloud(3, 4);
    cloud(13, 3);
    if (f % 16 < 5) { dot(11, 2, "s"); dot(10, 2, "f"); dot(12, 2, "f"); dot(11, 1, "f"); }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rainbow_mountain_8bit;
},
function(){
const chain_platform_8bit = (() => {
  // 鎖で吊られた足場　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#3c3848", b: "#5c586a", c: "#827e8c", d: "#a8a4ac", e: "#d0ccc8", m: "#2c2c3c", n: "#50546c", o: "#8890a8", p: "#c8d0e0", g: "#2c5c30", h: "#4c8c38", i: "#88bc48", y: "#ffe468", w: "#ffffff" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const a = 0.085 * Math.sin(ph);
    const dx = (y) => Math.round(a * (y - 3));
    const P = (x, y, c) => put(x + dx(y), y, c);
    const chain = (x0, y0, x1, y1) => {
      const n = Math.abs(y1 - y0);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = y0 + k;
        P(x, y, k % 3 === 2 ? "n" : "p");
        if (k % 3 === 0) P(x + (x1 < x0 ? 1 : -1), y, "o");
      }
    };
    for (let y = 13; y <= 16; y++) {
      const half = y - 13;
      for (let x = 7 - half; x <= 16 + half; x++) P(x, y, y === 13 ? "e" : (x * 7 + y * 5) % 11 === 0 ? "c" : "d");
    }
    for (let y = 17; y <= 19; y++) for (let x = 4; x <= 19; x++) P(x, y, y === 17 ? "c" : x % 6 === 3 ? "a" : (x * 5 + y) % 7 === 0 ? "c" : "b");
    chain(10, 4, 4, 15); chain(13, 4, 19, 15);
    for (const q of [[7, 16], [12, 16], [17, 16], [11, 13]]) { P(q[0] - 1, q[1], "h"); P(q[0], q[1], "i"); P(q[0] + 1, q[1], "h"); }
    P(7, 17, "g"); P(7, 18, "g"); P(17, 17, "h");
    for (const x of [4, 19]) { P(x, 16, "m"); P(x, 15, "o"); }
    art(10, 2, [".oo.", "omno", ".nn."]);
    if (Math.abs(Math.sin(ph)) > 0.88) {
      const s = Math.sin(ph) > 0 ? 1 : -1;
      const x = 11.5 + s * 5;
      dot(x, 4, "y"); dot(x + s, 3, "y"); dot(x + s, 6, "w"); dot(x + s * 2, 6, "y");
    }
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 23) % 48) / 16;
      if (t > 1) continue;
      dot([6, 16][k], 21, t < 0.5 ? "d" : "c");
    }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chain_platform_8bit;
},
function(){
const nixie_clock_8bit = (() => {
  // ニキシー管時計　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#46200f", b: "#6e3618", c: "#9a5224", d: "#c47634", e: "#e8a454", g: "#2c2430", h: "#4a3840", i: "#74606c", j: "#b0a0b0", n: "#e05c08", o: "#ff9420", p: "#ffd464", q: "#fff8d0", y: "#c89c3c", z: "#ffe08c" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }

  function scene(f) {
    const GL = {
      0: ["ooo", "o.o", "o.o", "o.o", "ooo"],
      1: [".o.", "oo.", ".o.", ".o.", "ooo"],
      2: ["ooo", "..o", "ooo", "o..", "ooo"],
      3: ["ooo", "..o", ".oo", "..o", "ooo"],
      4: ["o.o", "o.o", "ooo", "..o", "..o"],
      7: ["ooo", "..o", ".o.", ".o.", ".o."],
      8: ["ooo", "o.o", "ooo", "o.o", "ooo"],
      9: ["ooo", "o.o", "ooo", "..o", "ooo"]
    };
    const sets = [[1, 0], [2, 9], [4, 3], [7, 8]];
    rect(3, 15, 17, 1, "e"); rect(2, 16, 19, 4, "c");
    rect(2, 16, 19, 1, "d"); rect(2, 19, 19, 1, "a");
    rect(3, 20, 3, 1, "a"); rect(17, 20, 3, 1, "a");
    rect(8, 17, 7, 2, "y"); rect(8, 17, 7, 1, "z");
    for (let i = 0; i < 4; i++) put(8 + i * 2, 18, (f + i * 12) % 48 < 24 ? "n" : "a");
    put(4, 17, "j"); put(4, 18, "i"); put(18, 17, "j"); put(18, 18, "i");
    for (let k = 0; k < 4; k++) {
      const x = 2 + k * 5;
      const since = (f - k * 6 + 48) % 24;
      const d = sets[k][Math.floor((f - k * 6 + 48) / 24) % 2];
      rect(x + 1, 3, 2, 1, "j"); rect(x, 4, 4, 1, "i");
      rect(x, 5, 4, 8, "g");
      rect(x, 13, 4, 1, "j"); rect(x, 14, 4, 1, "h");
      put(x + 3, 5, "h"); put(x + 3, 6, "i"); put(x + 3, 7, "h");
      GL[d].forEach((row, j) => {
        for (let i = 0; i < 3; i++) if (row[i] === "o") put(x + i, 7 + j, since < 2 ? "n" : j < 2 ? "p" : "o");
      });
      if (since >= 2 && (f + k * 5) % 12 < 6) {
        const i = GL[d][0].indexOf("o");
        put(x + i, 7, "q");
      }
      put(x + 1, 12, since < 2 ? "h" : "n");
    }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return nixie_clock_8bit;
},
function(){
const telegraph_key_8bit = (() => {
  // モールス電鍵　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#16121e", b: "#2c2838", c: "#46425a", d: "#6c6884", e: "#a09cb4", m: "#6c440c", n: "#a87418", o: "#dca828", p: "#ffd85c", q: "#fff6b8", r: "#b42c24", s: "#ec5434", y: "#ffe84c", w: "#ffffff", u: "#4cc8ff" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const marks = [[0, 3], [6, 3], [12, 9], [24, 3], [30, 9], [42, 3]];
    let down = false;
    for (const m of marks) if (f >= m[0] && f < m[0] + m[1]) down = true;
    const dy = down ? 1 : 0;
    const wire = [[4, 15], [3, 14], [2, 13], [2, 12], [2, 11], [2, 10], [2, 9], [3, 8], [3, 7], [4, 6], [5, 5], [6, 4], [7, 4], [8, 3], [9, 3], [10, 3], [11, 3], [12, 3], [13, 4], [14, 4], [15, 4], [16, 3], [17, 3], [18, 3], [19, 3], [20, 4]];
    for (const q of wire) put(q[0], q[1], "r");
    rect(3, 16, 17, 1, "e"); rect(2, 17, 19, 2, "c"); rect(2, 19, 19, 2, "b");
    rect(4, 19, 7, 1, "c");
    rect(3, 14, 2, 3, "o"); put(3, 14, "q");
    rect(17, 15, 3, 2, "o"); put(17, 15, "q");
    rect(9, 12, 3, 4, "o"); rect(9, 12, 1, 4, "p"); rect(11, 12, 1, 4, "n"); rect(8, 16, 5, 1, "n");
    put(14, 14 + dy, "e"); put(15, 15, "d"); if (!down) put(14, 15, "e");
    const Y = (x) => 11 + Math.round(dy * Math.max(0, x - 10) / 8);
    for (let x = 4; x <= 19; x++) { put(x, Y(x), "p"); put(x, Y(x) + 1, "n"); }
    put(5, Y(5) - 2, "p"); put(5, Y(5) - 1, "o"); put(5, Y(5) + 2, "m");
    put(10, 11, "q"); put(10, 12, "m");
    const ky = Y(17);
    rect(16, ky - 2, 2, 2, "o");
    rect(14, ky - 3, 6, 1, "a");
    rect(14, ky - 5, 6, 2, "c"); rect(15, ky - 6, 4, 1, "d");
    put(15, ky - 5, "w"); put(16, ky - 5, "e");
    if (down) {
      const t = marks.filter((m) => f >= m[0]).pop();
      if (f - t[0] < 2) { dot(18, 14, "w"); dot(19, 14, "y"); dot(21, 13, "y"); dot(20, 12, "y"); }
    }
    for (const m of marks) {
      const age = (f - m[0] + 48) % 48;
      if (age >= 24) continue;
      const head = Math.round(age / 24 * (wire.length - 1));
      const len = m[1] > 3 ? 4 : 0;
      for (let i = Math.max(0, head - len); i <= head; i++) {
        const v = wire[i];
        dot(v[0], v[1], i === head ? "w" : "y");
        if (len === 0) { dot(v[0] + 1, v[1], "y"); dot(v[0], v[1] - 1, "y"); }
      }
    }
    if (f % 24 < 6) { dot(20, 4, "w"); dot(19, 4, "u"); dot(21, 4, "u"); dot(20, 2, "u"); dot(20, 6, "u"); }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return telegraph_key_8bit;
},
function(){
const tlr_camera_8bit = (() => {
  // 二眼レフカメラ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#14101c", b: "#2a2634", c: "#423e50", d: "#605c70", e: "#8884a0", m: "#585e74", n: "#8c94a8", o: "#c0c8d8", p: "#eef2fa", q: "#0c1438", r: "#1c3470", s: "#2c68b0", t: "#64b4e4", u: "#c4f0ff", w: "#ffffff", h: "#6e3c20", i: "#a0602c" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    rect(7, 2, 10, 3, "a"); rect(6, 2, 1, 3, "c"); rect(17, 2, 1, 3, "b");
    rect(8, 2, 8, 2, "r"); rect(8, 2, 3, 1, "u"); rect(9, 3, 4, 1, "s");
    rect(5, 7, 1, 1, "o"); rect(3, 8, 2, 1, "h"); rect(3, 9, 1, 7, "i"); rect(4, 16, 2, 1, "h");
    rect(6, 5, 12, 16, "b");
    rect(6, 5, 1, 16, "d"); rect(17, 5, 1, 16, "a");
    rect(6, 5, 12, 1, "p"); rect(6, 6, 12, 1, "n");
    rect(6, 19, 12, 1, "o"); rect(6, 20, 12, 1, "m");
    rect(8, 7, 8, 12, "c");
    art(9, 7, [".oooo.", "oqsrqn", "oqtsqn", ".nnnn."]);
    art(8, 12, ["..oooo..", ".oqssqn.", "oqstssqn", "oqtsssqn", "oqssssqn", ".oqrrqn.", "..nnnn.."]);
    
    const a = Math.round(Math.sin(ph));
    put(10 + (a > 0 ? 1 : 0), 8, "w");
    put(10, 14 + (a < 0 ? 1 : 0), "w"); put(11, 14, "u");
    put(13, 17, "t");
    rect(18, 11, 2, 5, "n"); rect(18, 11, 2, 1, "o");
    const k = f * Math.PI / 12;
    const hx = Math.round(19 + Math.cos(k)), hy = Math.round(13 + Math.sin(k) * 3);
    line(19, 13, hx, hy, "o");
    put(hx, hy, "p"); put(19, 13, "a");
    const sh = f % 24;
    const flash = (x, y, r) => { dot(x, y, "w"); for (let i = 1; i <= r; i++) { dot(x - i, y, "u"); dot(x + i, y, "u"); dot(x, y - i, "u"); dot(x, y + i, "u"); } };
    if (sh < 6) flash(10, 15, sh < 3 ? 1 + sh : 6 - sh);
    else if (sh >= 12 && sh < 17) flash(10, 8, sh === 14 ? 2 : 1);
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tlr_camera_8bit;
}
]);
