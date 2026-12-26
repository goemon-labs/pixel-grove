window.pixelBatch("5841-8bit",[
function(){
const gravity_press_8bit = (() => {
  // 押し潰す重力の柱　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", o: "#b87438", p: "#dea05a", A: "#2e3146", B: "#565c76", C: "#868ea8", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff", P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const ease = (t) => t * t * (3 - 2 * t);
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const q = f % 24;
    const press = q < 8 ? ease(q / 8) : q < 16 ? 1 : 1 - ease((q - 16) / 8);
    const d = press > 0.5 ? 1 : 0;
    // 石の床とへこむ輪
    ell(10.5, 16, 8.6, 3.6, "C");
    rect(5, 19, 12, 1, "B");
    ell(10.5, 15.5 + d, 6.8, 2.6, "N");
    ell(10.5, 15.5 + d, 5.4, 1.7, "A");
    if (mod(f, 12) < 6) ell(10.5, 15.5 + d, 3.4, 1, "M");
    // ぺたりと沈む小石
    for (const [x, base] of [[5, 15], [10, 16], [15, 15]]) {
      const h = press > 0.6 ? 1 : press > 0.2 ? 2 : 3;
      const w = press > 0.6 ? 4 : 3;
      layer(() => {
        rect(x - 1, base - h + 1 + d, w, h, "o");
        rect(x - 1, base - h + 1 + d, w - 1, 1, "p");
      });
    }
    // 降り注ぐ紫の力
    [[4, 2, 0], [8, 3, 9], [12, 2, 17], [16, 3, 5]].forEach(([x, top, ph]) => {
      const y = top + mod(f + ph, 8) * 0.5;
      const oy = Math.round(y);
      line(x + 0, oy, x, oy + 4, "N", dot);
      dot(x, oy, "M");
      dot(x - 1, oy + 4, "N"); dot(x + 1, oy + 4, "N"); dot(x, oy + 5, "M"); dot(x, oy + 4, "O");
    });
    // 横へ散る砂ぼこり
    if (q >= 5 && q < 20) {
      const p = (q - 5) / 15;
      for (const s of [-1, 1]) {
        const x = 10.5 + s * (7 + p * 2.5), y = 15 - p * 3;
        dot(x, y, "P"); dot(x - s, y, "Q"); dot(x, y - 1, "Q");
        if (p < 0.5) { dot(x - s, y - 1, "R"); dot(x - s * 2, y + 1, "P"); }
        else dot(x, y - 3, "P");
      }
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return gravity_press_8bit;
},
function(){
const snow_roller_8bit = (() => {
  // 風が巻いた雪まくり　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const p = ease(span(f, 0, 40));
    const burst = span(f, 40, 47);
    // 雪原と通った跡
    ell(10.5, 17, 8.6, 2.8, "E");
    rect(5, 19, 12, 1, "D");
    const x = lerp(13, 8, p), r = lerp(3.4, 5.4, p);
    for (let qx = Math.round(x + 2); qx <= 18; qx++) {
      put(qx, 16, qx % 4 === 1 ? "D" : "C");
      put(qx, 18, qx % 4 === 3 ? "D" : "C");
    }
    const roller = (cx, rr, turn) => {
      const cy = 17.4 - rr;
      layer(() => {
        for (let k = 0; k <= 3; k++) ell(cx + k, cy - k * 0.34, rr, rr, k === 3 ? "D" : "E");
      });
      layer(() => {
        ell(cx, cy, rr, rr, "F");
        for (let a = Math.PI; a < Math.PI * 3.2; a += 0.2) {
          const sr = a / (Math.PI * 3.2) * (rr - 0.6);
          put(cx + Math.cos(a + turn) * sr, cy + Math.sin(a + turn) * sr, "t");
        }
        put(cx, cy, "s");
      });
    };
    if (f < 41) roller(x, r, -p * Math.PI * 6);
    else {
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI + k * Math.PI / 6;
        const dist = 2 + burst * 3;
        layer(() => ell(8 + Math.cos(a) * dist, 13 + Math.sin(a) * dist + burst * 3, 2 - burst, 2 - burst, "F"));
      }
      roller(lerp(15, 13, burst), lerp(1.8, 3.4, burst), burst * Math.PI * 2);
    }
    // 舞う粉雪
    for (let k = 0; k < 9; k++) {
      const u = mod(f + k * 7, 24) / 24;
      const qx = 3 + mod(k * 11, 17) - u * 2, qy = 2 + mod(k * 5, 10) + u * 5;
      dot(qx, qy, k % 3 ? "u" : "t");
    }
    for (let k = 0; k < 3; k++) {
      const u = mod(f + k * 4, 12) / 12;
      dot(x + r + u * 3, 15 - u * 4 + (k % 2), "u");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return snow_roller_8bit;
},
function(){
const wolverine_8bit = (() => {
  // たくましいクズリ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c0f24", c: "#cc2b34", d: "#ee4a3e", l: "#3e2018", m: "#663420", n: "#8e5028", p: "#dea05a", u: "#9ed4ff", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff", Q: "#e0bc8c" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const digging = f < 24;
    const dig = digging ? Math.sin(f / 8 * Math.PI * 2) : 0;
    const snarl = ease(span(f, 25, 30)) - ease(span(f, 42, 47));
    const hy = digging ? (Math.abs(dig) > 0.5 ? 1 : 0) : -Math.round(snarl * 3);
    ell(10.5, 18, 8.6, 1.8, "E");
    rect(5, 19, 12, 1, "D");
    // ふさふさの尾
    const tw = Math.sin(f / N * Math.PI * 4) > 0.3 ? 1 : 0;
    art([
      "nn..",
      "mnm.",
      "mmmm",
      ".mmm",
      "..mm"
    ], 2, 7 + tw);
    // 奥の脚・胴・淡い帯
    rect(6, 15, 2, 3, "l"); rect(12, 15, 2, 3, "l");
    layer(() => {
      art([
        "...mmmnnn..",
        ".mmmmmnnnn.",
        "mmmmmmmmmnn",
        "pQmmmmmpQmm",
        "mpQQQQQpmmm",
        "mmmppppmmm.",
        ".mmmmmmmm.."
      ], 4, 9);
    });
    // 手前の脚と爪
    const paw = (x, y) => layer(() => { rect(x, y - 2, 3, 3, "l"); rect(x, y, 4, 1, "m"); put(x + 3, y, "E"); });
    paw(4, 17);
    const fx = digging ? Math.round(dig * 1.4) : 0;
    const fy = digging && Math.cos(f / 8 * Math.PI * 2) > 0.5 ? 1 : 0;
    paw(12 + fx, 17 - fy);
    // 頭
    const hx = 11, y = 6 + hy + 1;
    layer(() => {
      put(hx + 1, y, "m"); put(hx + 2, y, "n"); put(hx + 6, y, "m"); put(hx + 5, y, "n");
      art([
        ".mnnnnm..",
        "mpppppnm.",
        "mpnnnnnn.",
        "mnllnnppQ",
        "mnnnnpQQK",
        ".mmnnpQQ.",
        "..mmmm..."
      ], hx, y + 1);
      put(hx + 3, y + 4, "K"); put(hx + 3, y + 3, "F");
    });
    if (snarl > 0.4) {
      layer(() => { rect(hx + 4, y + 7, 4, 1, "a"); put(hx + 4, y + 8, "m"); rect(hx + 5, y + 8, 3, 1, "m"); put(hx + 5, y + 7, "F"); put(hx + 7, y + 7, "F"); });
    }
    if (digging) {
      for (let k = 0; k < 5; k++) {
        const u = mod(f + k * 3, 8) / 8;
        dot(15 - u * 2 + (k % 3) * 2, 18 - Math.sin(u * Math.PI) * (2 + k % 3), k % 2 ? "u" : "F");
      }
    } else if (snarl > 0.6) {
      const r = f % 6 < 3 ? 0 : 1;
      dot(20 - r, 5 + r, "d"); dot(19 - r, 4 + r, "d");
      dot(18 + r, 2, "d"); dot(18 + r, 3, "c");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return wolverine_8bit;
},
function(){
const fish_gills_8bit = (() => {
  // 赤いえらのえら呼吸　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c0f24", b: "#931a30", d: "#ee4a3e", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f / 24 * Math.PI * 2);
    const wag = Math.round(Math.sin(f / 24 * Math.PI * 2));
    // 尾びれ・背びれ
    art([
      "...t",
      "..tt",
      ".tsr",
      "tsr.",
      "ssr.",
      "tsr.",
      ".tsr",
      "..tt",
      "...t"
    ], 15, 7 + wag);
    art(["...sss..", ".srsrsrs"], 6, 4);
    rect(10, 17, 4, 1, "s"); rect(11, 18, 3, 1, "r");
    // 胴体
    for (let y = 5; y <= 17; y++) {
      for (let x = 2; x <= 16; x++) {
        const nx = (x - 9) / (x < 9 ? 7.2 : 7.8), ny = (y - 11.5) / (x < 9 ? 5.8 : 5.8 - Math.max(0, x - 11) * 0.5);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, ny < -0.55 ? "r" : ny < -0.25 ? "s" : ny < 0.05 ? "t" : ny < 0.6 ? "E" : "D");
      }
    }
    for (const [x, y] of [[13, 9], [14, 11], [13, 13]]) put(x, y, "C");
    // 赤いくし状のえらと開くふた
    const gap = Math.round(open * 3);
    for (let y = 8; y <= 15; y++) {
      const curve = y === 8 || y === 15 ? -1 : 0;
      for (let k = 0; k <= gap; k++) put(9 + curve + k, y, k === 0 ? "a" : y % 2 ? "d" : "b");
      const lid = 9 + curve + gap + (gap ? 1 : 0);
      put(lid, y, "u");
      put(lid + 1, y, "B");
    }
    // ひれ・目・口
    layer(() => { rect(12 + wag, 14, 3, 1, "t"); rect(13 + wag, 15, 3, 1, "s"); });
    layer(() => { art([".jj.", "iKKi", "iKKi", ".hh."], 4, 8); put(5, 9, "F"); });
    put(2, 12, "q"); put(3, 13, "q"); put(4, 13, "q");
    if (gap > 1) { put(2, 13, "a"); put(3, 14, "q"); }
    // 後ろへ流れる泡
    for (let k = 0; k < 4; k++) {
      const u = mod(f + k * 12, 48) / 48;
      const x = 13 + u * 6, y = 7 - u * 4 + (k % 2) * 1.5 + Math.sin(u * Math.PI * 4 + k);
      if (k % 2) { dot(x, y, "t"); dot(x + 1, y - 1, "u"); }
      else { dot(x - 1, y, "t"); dot(x + 1, y, "t"); dot(x, y - 1, "t"); dot(x, y + 1, "t"); }
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return fish_gills_8bit;
},
function(){
const pillow_fight_8bit = (() => {
  // わいわい枕投げ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", h: "#dc9a26", i: "#ffcb3d", t: "#4f9aea", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff", X: "#e8708c" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const inward = f < 14 ? span(f, 0, 14) : f < 19 ? 1 : 1 - ease(span(f, 19, 40));
    const k = f < 14 ? inward * inward : inward;
    const hop = f < 14 ? Math.sin(inward * Math.PI) * 2 : f >= 19 ? Math.sin(span(f, 19, 40) * Math.PI) * 1.5 : 0;
    const squash = f >= 14 && f < 19;
    const y = Math.round(7 - hop);
    const off = Math.round(1 - k);
    const rows = [
      "F......F",
      "EFFFFFFE",
      ".FFFFFF.",
      "FFFFFFFF",
      "FFFFFFEE",
      ".FFEEEE.",
      "EEEEEEED",
      "D......D"
    ];
    const flat = [
      "F.....F",
      ".FFFFE.",
      ".FFFFF.",
      "FFFFFFE",
      "FFFFFEE",
      ".FFEEE.",
      ".EEEED.",
      "D.....D"
    ];
    const pillow = (x, py, mirror, stripe) => layer(() => {
      let art0 = squash ? flat : rows;
      if (mirror) art0 = art0.map((r) => r.split("").reverse().join(""));
      art(art0, x, py);
      for (const [a, b] of [[2, 3], [3, 4], [4, 3], [5, 4]]) put(x + a, py + b, stripe);
    });
    const gap = Math.round(lerp(1, -1, k));
    if (squash) { pillow(4, y, false, "t"); pillow(11, y + 1, true, "X"); }
    else { pillow(3 - off, y - off, false, "t"); pillow(11 + off, y + 1 - off, true, "X"); }
    if (f >= 14 && f < 20) {
      const r = 5 + (f - 14) * 0.6;
      for (let j = 0; j < 8; j++) {
        const a = j * Math.PI / 4 + 0.4;
        dot(10.5 + Math.cos(a) * r, 11 + Math.sin(a) * r, "i");
        dot(10.5 + Math.cos(a) * (r + 1), 11 + Math.sin(a) * (r + 1), "h");
      }
    }
    const feather = (x, fy, a) => {
      const flip = Math.sin(a) > 0 ? 1 : -1;
      dot(x, fy, "D"); dot(x + flip, fy - 1, "C");
    };
    const t = mod(f - 15, N);
    if (t < 34) {
      for (let j = 0; j < 7; j++) {
        const ang = -Math.PI / 2 + (j - 3) * 0.7;
        const u = Math.min(1, t / 9);
        const reach = 1 - (1 - u) * (1 - u);
        const x = 10.5 + Math.cos(ang) * reach * (7 + (j % 3)) + Math.sin(t * 0.35 + j) * u;
        const fy = 10 + Math.sin(ang) * reach * (7 + (j % 2)) + Math.max(0, t - 8) * (0.24 + (j % 3) * 0.05);
        if (fy < 19) feather(x, Math.max(3, fy), t * 0.3 * (j % 2 ? 1 : -1) + j);
      }
    } else {
      feather(6 + (t - 34) * 0.15, 17 + (t - 34) * 0.1, t * 0.2);
      feather(14 - (t - 34) * 0.1, 18, -t * 0.2 + 2);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return pillow_fight_8bit;
},
function(){
const car_bed_8bit = (() => {
  // 車の形の子ども寝台　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff", A: "#2e3146", B: "#565c76", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff", S: "#fff4d8" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    // 後ろの飾り羽
    rect(3, 7, 1, 5, "b"); rect(6, 7, 1, 5, "a");
    layer(() => { rect(2, 4, 6, 1, "e"); rect(2, 5, 6, 1, "d"); rect(3, 6, 6, 1, "c"); });
    // 枕と青い布団
    layer(() => { art([".FFF.", "FFFFE", ".EED."], 4, 8); });
    layer(() => {
      art([
        ".uuuuuu..",
        "Ettttttt.",
        "Essssssss",
        "Errrrrrrr"
      ], 8, 8);
      put(12, 10, "F"); put(15, 10, "F");
    });
    // 車体
    layer(() => {
      art([
        "ee...........e..",
        "dddddddddddddde.",
        "dddddddddddddddd",
        "cccccccccccccccc",
        "SSSSSSSSSSSSSSSS"
      ], 3, 11);
      put(10, 13, "i"); put(11, 13, "i"); put(10, 14, "h"); put(11, 14, "h"); put(10, 12, "j"); put(9, 13, "i"); put(12, 13, "i");
    });
    // 回る車輪
    const phase = Math.floor(f / 3) % 4;
    for (const wx of [4, 14]) {
      layer(() => {
        art([
          ".AAA.",
          "ADDDA",
          "ADDDA",
          "ADDDA",
          ".AAA."
        ], wx, 15);
        const sp = [[0, -1], [1, 0], [0, 1], [-1, 0]];
        const s = sp[phase], o = sp[(phase + 2) % 4];
        put(wx + 2 + s[0], 17 + s[1], "c"); put(wx + 2 + o[0], 17 + o[1], "B"); put(wx + 2, 17, "i");
      });
    }
    // ぱちぱち光るライト
    const on = f % 12 < 6;
    layer(() => { rect(18, 12, 2, 2, on ? "j" : "h"); if (on) put(18, 12, "F"); });
    put(3, 12, on ? "a" : "e"); put(3, 13, on ? "b" : "j");
    if (on) { dot(20, 10, "i"); dot(19, 9, "h"); dot(20, 15, "i"); }
    else { dot(1, 11, "d"); dot(1, 14, "d"); }
    for (let k = 0; k < 2; k++) {
      const u = mod(f + k * 24, 48);
      if (u < 24) spark(12 + k * 5, 5 - k - (u >> 4), u < 6 || u > 17 ? 0 : 1, "h");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return car_bed_8bit;
},
function(){
const caramel_macchiato_8bit = (() => {
  // 層のキャラメルマキアート　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", h: "#dc9a26", i: "#ffcb3d", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a", t: "#4f9aea", u: "#9ed4ff", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff", P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const t = f / N;
    // 透明なグラスの中の層
    for (let y = 8; y <= 18; y++) {
      const inset = y > 15 ? 1 : 0;
      for (let x = 5 + inset; x <= 15 - inset; x++) {
        const wave = Math.sin(x * 0.7 + t * Math.PI * 2) * 0.6;
        const lit = x < 7 ? 2 : x < 13 ? 1 : 0;
        let c;
        if (y < 9 + wave) c = "PRS"[lit];
        else if (y < 11 + wave) c = "nop"[lit];
        else if (y < 14 + wave) c = "mno"[lit];
        else if (y < 15.5 - wave) c = "PQR"[lit];
        else c = "DSF"[lit];
        put(x, y, c);
      }
    }
    rect(6, 19, 9, 1, "u"); rect(12, 19, 3, 1, "C");
    for (let y = 9; y <= 16; y++) { put(5, y, "u"); put(15, y, "D"); }
    put(6, 13, "F"); put(6, 14, "F"); put(6, 16, "F");
    // 沈む蜜
    for (const [x, ph] of [[8, 0], [11, 24], [13, 10]]) {
      const y = 9 + mod(f + ph, 48) / 48 * 7;
      put(x, y, "i"); put(x, y - 1, "h"); if (y - 2 > 9) put(x, y - 2, "h");
    }
    // 泡と網目の蜜
    layer(() => {
      rect(6, 5, 9, 1, "S"); rect(5, 6, 11, 2, "S"); rect(4, 8, 13, 1, "E");
      for (let y = 5; y <= 7; y++) for (let x = 5; x <= 15; x++) if (g[y][x] && (mod(x + y * 2, 4) === 0)) put(x, y, y < 6 ? "i" : "h");
      put(5, 6, "F"); put(7, 5, "F");
    });
    // 上から垂らす蜜
    if (f < 32) {
      const sx = 10 + Math.round(Math.sin(f / 16 * Math.PI * 2) * 3);
      line(11, 3, sx, 5, "i", dot); dot(sx, 5, "h");
      layer(() => { rect(11, 2, 3, 2, "i"); put(11, 3, "h"); rect(14, 2, 5, 2, "D"); rect(14, 3, 5, 1, "C"); });
    }
    if (f % 24 < 8) spark(3, 11, f % 24 < 4 ? 1 : 2, "t");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return caramel_macchiato_8bit;
},
function(){
const tumbling_doll_8bit = (() => {
  // 段返りのからくり人形　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a", w: "#1e5c34", A: "#2e3146", J: "#ffdcb4", P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8", U: "#f5841f", Y: "#ffb0bc" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);

  function scene(f) {
    const q = f % 24;
    const p = ease(span(q, 4, 18));
    const ox = p * 7, oy = p * 4;
    // 下りた分だけ階段が流れる
    for (let k = -1; k <= 3; k++) {
      const x0 = Math.round(3 + 7 * k - ox), y0 = Math.round(15 + 4 * k - oy);
      for (let x = x0; x < x0 + 7; x++) {
        if (x < 2 || x > 19) continue;
        for (let y = y0; y <= 19; y++) put(x, y, y === y0 ? "p" : y === y0 + 1 ? "o" : y === y0 + 2 ? "m" : x > x0 + 5 ? "m" : "n");
      }
    }
    const air = p > 0 && p < 1;
    const hop = Math.round(Math.sin(p * Math.PI) * 3);
    const squat = !air && (q < 4 || (q >= 18 && q < 21)) ? 1 : 0;
    const flutter = air || Math.sin(f / 6 * Math.PI) > 0.5 ? 1 : 0;
    const body = [
      "...AAAdj...",
      "..AAAAAcd..",
      "..AJJJJA...",
      "..AKJJKA...",
      "...YJJY....",
      ".ddSccSdc..",
      "dddddddcccc",
      "Ui.wwww.hbb",
      "...ddcc....",
      "..SS..RR..."
    ];
    // 宙では四分の一ずつ後ろへ回る
    let rows = body.map((r) => r.split(""));
    const turns = air ? Math.min(3, Math.floor(p * 4)) : 0;
    if (turns) {
      const sq = Array.from({ length: 11 }, (_, y) => (rows[y] || Array(11).fill(".")));
      rows = sq;
      for (let t = 0; t < turns; t++) rows = rows.map((_, y) => rows.map((__, x) => rows[10 - x][y]));
    }
    layer(() => {
      const art0 = rows.map((r) => r.join(""));
      if (air) art(art0, 4, 4 - hop);
      else {
        art(art0.slice(0, 5), 4, 5 + squat);
        art(art0.slice(5, 8 - flutter), 4, 10 + squat);
        if (flutter) { art(["dd.wwww.ccc", "Ui.......bb"], 4, 11 + squat); }
        art(art0.slice(8, 10).slice(squat), 4, 13 + squat);
      }
    });
    if (q >= 18 && q < 23) {
      const r = q < 20 ? 0 : 1;
      dot(3 - r, 14 - r, "P"); dot(16 + r, 14 - r, "P"); dot(2, 13 - r, "Q");
    }
    if (air) {
      for (let a = 0; a < 1.5; a += 0.3) {
        const an = p * Math.PI * 2 - 2.2 - a;
        dot(9 + Math.cos(an) * 7.5, 9 - hop + Math.sin(an) * 7.5, a < 0.7 ? "i" : "h");
      }
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return tumbling_doll_8bit;
},
function(){
const caber_toss_8bit = (() => {
  // 丸太を立て投げる競技　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c0f24", c: "#cc2b34", i: "#ffcb3d", j: "#fff09a", l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a", u: "#9ed4ff", w: "#1e5c34", x: "#33883c", y: "#5fb84a", C: "#868ea8", E: "#e4e9f4", F: "#ffffff", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8", T: "#c85418", U: "#f5841f" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    ell(10.5, 18.8, 8.6, 1.4, "x");
    for (let x = 3; x < 19; x += 3) put(x, 18, "y");
    const run = f < 16;
    const crouch = f >= 16 && f < 20 ? 1 : 0;
    const step = run ? Math.sin(f / 8 * Math.PI * 2) : 0;
    const mx = run ? Math.round(lerp(3, 5, f / 16)) : Math.round(lerp(5, 3, ease(span(f, 36, 47))));
    const by = crouch - (run && Math.abs(step) < 0.4 ? 1 : 0);
    const s1 = step > 0.4 ? 1 : 0, s2 = step < -0.4 ? 1 : 0;
    // 脚
    layer(() => {
      rect(mx + 1 - s1 - crouch, 14, 2, 3 - s1, "I"); rect(mx + 5 + s2 + crouch, 14, 2, 3 - s2, "I");
      rect(mx + 1 - s1 - crouch, 16 - s1, 3, 2, "m"); rect(mx + 5 + s2 + crouch, 16 - s2, 3, 2, "m");
      put(mx + 1 - s1 - crouch, 16 - s1, "S"); put(mx + 5 + s2 + crouch, 16 - s2, "S");
    });
    // 体と格子の腰巻
    layer(() => {
      rect(mx, 8 + by, 7, 4, "E"); rect(mx, 8 + by, 2, 4, "F");
      art(["lliill", "cwjcwjc", "acaaacaa", "cwjcwjcw"], mx, 11 + by);
    });
    // 赤毛の頭
    layer(() => {
      art([
        ".UUUU.",
        "UUIIIT",
        "UIKIKI",
        "TIUUUU",
        ".UUUUT",
        "..UUT."
      ], mx + 1, 3 + by);
    });
    // 丸太
    const log = (cx, cy, a) => layer(() => {
      const ux = Math.sin(a), uy = -Math.cos(a);
      for (let t = -5.5; t <= 5.5; t += 0.25) {
        for (let s = -1; s <= 1; s++) {
          put(cx + ux * t - uy * s, cy + uy * t + ux * s, t > 4.5 ? "Q" : t < -4.5 ? "m" : Math.abs(mod(t, 4) - 1) < 0.5 && s === 0 ? "l" : s < 0 ? "p" : s > 0 ? "n" : "o");
        }
      }
    });
    let held = true;
    const hx = mx + 11;
    if (f < 19) log(hx, 9 + by, run ? step * 0.1 : 0);
    else if (f < 31) {
      const u = span(f, 19, 31);
      held = false;
      log(Math.round(lerp(14, 14, u)), Math.round(lerp(10, 11, u) - Math.sin(u * Math.PI) * 5), u * Math.PI);
      if (u > 0.2 && u < 0.85) for (let a = -1.9; a < -0.3; a += 0.3) dot(12 + Math.cos(a) * 8, 10 + Math.sin(a) * 8, "u");
    } else if (f < 43) {
      held = false;
      const dir = ease(span(f, 33, 39)) * Math.PI / 2;
      log(Math.round(13.5 + Math.sin(dir) * 4), Math.round(17 - Math.cos(dir) * 5), Math.PI + dir);
      if (f >= 39 && f < 43) { dot(11, 14 - (f - 39), "Q"); dot(16, 13 - (f - 39), "R"); dot(19, 14 - (f - 39), "Q"); }
      if (f >= 31 && f < 35) { spark(10, 17, 1, "i"); spark(17, 17, 1, "i"); }
    } else {
      held = false;
      const u = ease(span(f, 42, 47));
      log(Math.round(lerp(13, hx, u)), Math.round(lerp(16, 9, u)), lerp(Math.PI * 1.5, Math.PI * 2, u));
    }
    // 腕
    layer(() => {
      if (held) { line(mx + 3, 11 + by, hx - 2, 13 + by, "H"); line(mx + 3, 10 + by, hx - 2, 12 + by, "I"); rect(hx - 2, 11 + by, 2, 3, "J"); }
      else {
        const lift = ease(span(f, 19, 23)) - ease(span(f, 36, 44));
        const ty = Math.round(lerp(12, 6, lift));
        line(mx + 3, 10 + by, mx + 8, ty, "I"); rect(mx + 7, ty - 1, 2, 2, "J");
      }
    });
    if (run) { dot(mx - 1 - (f % 4 < 2 ? 0 : 1), 17, "Q"); dot(mx - 1, 9, "C"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return caber_toss_8bit;
},
function(){
const dragon_beard_candy_8bit = (() => {
  // 龍のひげ飴　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", n: "#8e5028", o: "#b87438", p: "#dea05a", t: "#4f9aea", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff", Q: "#e0bc8c", R: "#f6dcb0" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const pull = 0.5 - 0.5 * Math.cos(f / N * Math.PI * 2);
    // 赤い紙の敷き物
    for (let y = 13; y <= 19; y++) {
      const off = Math.floor((y - 13) / 2);
      rect(2 + off, y, 15, 1, y === 13 ? "i" : y === 19 ? "b" : y % 2 ? "c" : "d");
    }
    // 右上へ引き伸ばす糸
    const hx = Math.round(15 + pull * 2), hy = Math.round(6 - pull * 2);
    for (let k = 0; k < 4; k++) {
      const sx = 9 + k * 2, sy = 9 + k;
      const mx = (sx + hx) / 2 + (k - 2) * (1 - pull), my = (sy + hy) / 2 + (3 - k) * 0.8 * (1 - pull);
      let lx = sx, ly = sy;
      for (let j = 1; j <= 6; j++) {
        const u = j / 6, v = 1 - u;
        const x = v * v * sx + 2 * v * u * mx + u * u * hx;
        const y = v * v * sy + 2 * v * u * my + u * u * hy;
        line(lx, ly, x, y, k % 2 ? "E" : "D");
        lx = x; ly = y;
      }
    }
    layer(() => { ell(hx, hy, 2.6, 2.3, "E"); put(hx - 1, hy - 1, "F"); put(hx, hy - 1, "F"); put(hx + 1, hy + 1, "D"); });
    // まゆ形の飴
    layer(() => {
      for (let y = 7; y <= 17; y++) {
        for (let x = 2; x <= 18; x++) {
          const dx = x - 10, dy = y - 12.3 - dx * 0.08;
          const d = (dx / 7.4) ** 2 + (dy / 4.4) ** 2;
          if (d > 1) continue;
          const strand = mod(dy + Math.sin(dx * 0.7) * 1.1 - f * 12 / N, 3);
          put(x, y, strand < 0.9 ? (dy > 1.5 ? "C" : "D") : dy < -1 ? "F" : dy < 2 ? "E" : "D");
        }
      }
    });
    // 落花生の餡
    layer(() => {
      ell(6, 12.5, 3.4, 3.8, "F");
      ell(6, 12.5, 2.2, 2.6, "h");
      put(5, 11, "R"); put(6, 12, "g"); put(7, 13, "i"); put(5, 13, "n"); put(7, 11, "j");
    });
    layer(() => { art([".QQ.pQ", "QRQQQn", ".oo.no"], 12, 16); });
    for (const [x, y, ph] of [[hx - 4, hy - 1, 0], [11, 5, 12], [18, 11, 24], [3, 6, 36]]) {
      const u = mod(f - ph, 48);
      if (u < 12) spark(x, y, u < 3 || u > 8 ? 0 : 1, "t");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return dragon_beard_candy_8bit;
}
]);
