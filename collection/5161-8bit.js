window.pixelBatch("5161-8bit",[
function(){
const curling_broom_8bit = (() => {
  // 氷を掃くブラシ　12fps・36コマ
  const S = 22, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const s = Math.sin(ph * 4);
  const hx = 8 + Math.round(s * 2);
  const dir = Math.cos(ph * 4) > 0 ? 1 : -1;
  part(() => { ell(10.5, 17, 9.4, 3.2, (nx, ny) => (ny > 0.4 ? "#80b8e8" : ny < -0.4 ? "#e8fbff" : "#b8e4fa")); });
  line(3, 17, 5, 17, "#ffffff"); line(13, 18, 16, 18, "#ffffff");
  part(() => { rect(hx - 4, 13, 9, 2, "#2c74d0"); rect(hx - 4, 13, 9, 1, "#68b0f8"); });
  for (let i = 0; i < 9; i++) { put(hx - 4 + i, 15, i % 2 ? "#ffe4a4" : "#e0a84c"); if (i % 2 === 0) put(hx - 4 + i - dir, 16, "#c89440"); }
  const tx = 17 + Math.round(s), ty = 2;
  part(() => { line(hx, 12, tx, ty + 1, "#e83c44"); line(hx + 1, 12, tx + 1, ty + 1, "#a82434"); });
  for (const u of [0.62, 0.96]) {
    const x = Math.round(hx + (tx - hx) * u), y = Math.round(12 + (ty + 1 - 12) * u);
    part(() => { rect(x, y - 1, 2, 3, "#3a3454"); });
  }
  put(hx, 12, "#c8d4ec"); put(hx + 1, 12, "#8a94b4");
  for (let i = 0; i < 8; i++) {
    const t = ((f * 3 + i * 7) % 27) / 27;
    const side = i % 2 ? 1 : -1;
    const x = hx + side * (4 + t * (2 + i % 3)), y = 15 - Math.sin(t * Math.PI) * (2 + i % 4);
    fx(x, y, i % 3 ? "#ffffff" : "#58b4f8");
  }
  const t = f % 18;
  const r = t < 3 || (t > 5 && t < 9) ? 1 : 2;
  if (t < 9) spark(4, 8, r, "#48b0ff"); else spark(17, 11, t < 12 || t > 14 ? 1 : 2, "#48b0ff");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return curling_broom_8bit;
},
function(){
const rose_quartz_8bit = (() => {
  // 紅水晶の原石　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
          if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const glow = (Math.sin(f * Math.PI * 4 / N) + 1) / 2;
  part(() => {
    poly([3, 14, 5, 7, 8, 11, 8, 17, 5, 17], (x) => (x < 6 ? "#ffc0d4" : "#e07c9c"));
  });
  part(() => {
    poly([13, 12, 17, 5, 19, 9, 17, 17, 13, 17], (x) => (x < 16 ? "#f8a8c0" : "#d0688c"));
  });
  part(() => {
    poly([7, 7, 10.5, 2, 14, 7, 14, 17, 7, 17], (x, y) => (x < 9 ? "#ffd8e6" : x < 12 ? "#ffaac6" : "#d8749a"));
  });
  part(() => { poly([2, 17, 6, 15, 10, 17, 14, 15, 19, 17, 18, 20, 4, 20], (x, y) => (y < 17 ? "#a890b0" : (x + y) % 4 === 0 ? "#584468" : "#7c6488")); });
  put(5, 16, "#f8a8c0"); put(12, 18, "#f8a8c0"); put(16, 17, "#f8a8c0");
  line(10, 15, 10, 13 - Math.round(glow * 6), glow > 0.5 ? "#ffffff" : "#ffe4ee");
  line(5, 14, 5, 12 - Math.round(glow * 2), "#ffe4ee");
  line(15, 14, 17, 10 - Math.round(glow * 2), "#ffc8da");
  const spots = [[10, 5], [17, 7], [4, 9], [13, 12], [7, 13], [18, 14]];
  const k = (f / 8) | 0, t = f % 8;
  spark(spots[k][0], spots[k][1], [0, 1, 1, 2, 2, 1, 1, 0][t], "#ffc83c");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return rose_quartz_8bit;
},
function(){
const rebar_bundle_8bit = (() => {
  // 鉄筋の束　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const ends = [[4, 17], [11, 18], [7, 11]];
  const lit = f >= 12 && f < 36 ? ((f - 12) / 4) | 0 : -1;
  const order = [1, 2, 0];
  const push = f >= 9 && f < 12 ? 1 : 0;
  for (const i of [1, 0, 2]) {
    const x = ends[i][0] + (i === 2 ? push : 0), y = ends[i][1];
    part(() => {
      for (let k = 0; k <= 8; k++) {
        const c = k % 3 === 2;
        put(x + k, y - k - 1, c ? "#ffc080" : "#e8884c");
        put(x + k + 1, y - k - 1, c ? "#e8884c" : "#b85430");
        put(x + k + 1, y - k, c ? "#602018" : "#b85430");
        put(x + k + 2, y - k, c ? "#602018" : "#843020");
      }
    });
    const on = lit >= 0 && lit % 3 === order.indexOf(i);
    part(() => { art(x - 2, y - 2, [".rr.", "rabr", "rbcr", ".rr."], { r: "#b85430", a: on ? "#ffffff" : "#e4ecf8", b: on ? "#ffe27a" : "#a0acc4", c: on ? "#ffb02e" : "#6c7894" }); });
    if (on) spark(x - 1, y - 2, 1, "#ffc21c");
  }
  line(9, 8, 19, 15, "#e4ecf8"); line(9, 9, 18, 15, "#8894b0"); put(10, 7, "#e4ecf8"); put(11, 6, "#8894b0");
  let gap = 3;
  if (f >= 6 && f < 9) gap = [2, 1, 0][f - 6];
  else if (f >= 9 && f < 16) gap = [0, 0, 1, 1, 2, 2, 3][f - 9];
  const hx = 5 - gap, hy = 7 - Math.ceil(gap / 2);
  part(() => { line(hx - 1, hy - 4, hx, hy - 2, "#e0a050"); });
  part(() => { rect(hx - 1, hy - 1, 3, 2, "#98a4bc"); put(hx - 1, hy - 1, "#eef2fc"); });
  if (f >= 9 && f < 13) { fx(9, 5, "#ffb428"); fx(10, 4, "#ffb428"); fx(3, 10, "#ffb428"); fx(2, 11, "#ffb428"); }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return rebar_bundle_8bit;
},
function(){
const lace_fabric_8bit = (() => {
  // 花模様のレース生地　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const wave = (y) => Math.round(Math.sin(y * 0.55 - ph) * Math.min(1, (y - 6) / 6) * 1.2);
  part(() => {
    for (let y = 7; y <= 19; y++) {
      const a = 5 - Math.round((y - 7) / 5) + wave(y), b = 16 + Math.round((y - 7) / 5) + wave(y);
      for (let x = a; x <= b; x++) {
        if (y === 19 && (x - a) % 3 === 2) continue;
        const fold = Math.sin((x - a) * 0.8 + y * 0.2 - ph);
        put(x, y, fold > 0.45 ? "#ffffff" : fold < -0.6 ? "#bcc0e0" : "#e4e6f8");
      }
    }
  });
  const flower = (x, y) => {
    const o = wave(y);
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) put(x + o + dx, y + dy, "#685890");
    put(x + o, y, "#f0b840");
  };
  flower(8, 10); flower(14, 12); flower(7, 15);
  for (const [x, y] of [[11, 9], [12, 8], [11, 13], [10, 14], [15, 16], [14, 17], [12, 17], [4, 17], [17, 9]]) put(x + wave(y), y, "#685890");
  for (let x = 4; x <= 18; x += 2) put(x + wave(18), 18, "#9498bc");
  // 巻き芯
  part(() => { rect(2, 3, 18, 2, "#c88a44"); });
  part(() => { rect(5, 2, 12, 5, "#e4e6f8"); rect(5, 3, 12, 1, "#ffffff"); rect(5, 5, 12, 1, "#bcc0e0"); rect(5, 6, 12, 1, "#9498bc"); });
  for (const x of [7, 10, 13]) put(x, 4, "#9498bc");
  for (let k = 0; k < 2; k++) {
    const y = 9 + Math.floor(((f + k * 24) % N) / N * 9);
    const x = k ? 16 + Math.round((y - 7) / 5) + wave(y) : 5 - Math.round((y - 7) / 5) + wave(y);
    spark(x, y, f % 8 < 4 ? 1 : 2, "#ffc83c");
  }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return lace_fabric_8bit;
},
function(){
const chopstick_rest_8bit = (() => {
  // 動物の箸置き　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const t = f % 24;
  const tw = t < 12 ? 0 : [0, 1, 1, 1, -1, 0, 0, 0, 0, 0, 0, 0][t - 12];
  const bob = t < 14 ? 0 : [-1, -1, -1, 0, 0, 0, 0, 0, 0, 0][t - 14];
  part(() => { ell(10.5, 18, 9.4, 2.4, (nx, ny) => (ny < -0.3 ? "#80b8f0" : ny > 0.4 ? "#1c4478" : "#3870b8")); });
  part(() => { ell(18, 14, 1.8, 1.8, "#ffffff"); });
  part(() => { ell(12.5, 14, 6, 3.6, (nx, ny) => (ny > 0.45 ? "#c8cce4" : "#ffffff")); rect(12, 17, 4, 1, "#e4e6f8"); });
  part(() => { rect(8 + tw, 3, 2, 7, "#e4e6f8"); put(8 + tw, 4, "#ffa8b8"); put(8 + tw, 5, "#ffa8b8"); put(8 + tw, 6, "#ffa8b8"); });
  part(() => { rect(4 - tw, 3, 2, 7, "#ffffff"); put(4 - tw, 4, "#ffa8b8"); put(4 - tw, 5, "#ffa8b8"); put(4 - tw, 6, "#ffa8b8"); });
  part(() => { ell(6.5, 12.5, 4.6, 3.8, "#ffffff"); rect(3, 17, 3, 1, "#ffffff"); });
  const eye = t >= 6 && t < 9 ? "#c87888" : "#b01c38";
  put(4, 12, eye); put(8, 12, eye); put(3, 14, "#ff9cae"); put(9, 14, "#ff9cae"); put(6, 14, "#e0607c");
  part(() => { line(11, 11 + bob, 18, 4 + bob, "#e83c44"); });
  part(() => { line(13, 13 + bob, 20, 6 + bob, "#e83c44"); });
  put(17, 5 + bob, "#ffd54a"); put(19, 7 + bob, "#ffd54a");
  if (t >= 14 && t < 18) { fx(18, 11, "#ffb428"); fx(19, 12, "#ffb428"); }
  if (t < 3) spark(15, 3, 1, "#58a8ff");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return chopstick_rest_8bit;
},
function(){
const shampoo_hat_8bit = (() => {
  // シャンプーハット　12fps・36コマ
  const S = 22, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const bump = Math.round(Math.sin(ph * 2));
  const scal = (nx, ny) => {
    const a = Math.atan2(ny, nx), d = Math.hypot(nx, ny);
    return d <= 0.9 + 0.1 * Math.abs(Math.sin(a * 4));
  };
  part(() => {
    ell(10.5, 13.6, 9.4, 5, (nx, ny) => (scal(nx, ny) ? "#c88a10" : ""));
  });
  part(() => {
    ell(10.5, 12.4, 9.4, 5, (nx, ny) => (!scal(nx, ny) ? "" : nx + ny < -0.6 ? "#fff6a0" : nx + ny > 0.7 ? "#f0b018" : "#ffd828"));
  });
  ell(10.5, 12, 4.5, 2.4, "#5c3a58");
  for (const [x, y, r] of [[7, 10.5, 2.4], [14, 10.5, 2.2], [9, 8, 2.7], [12.5, 8, 2.6], [10.5, 5.5 + bump * 0.6, 2.3], [10.5, 11, 2.2]]) {
    part(() => { ell(x, y, r, r * 0.9, (nx, ny) => (nx + ny > 0.5 ? "#bcd8f8" : "#ffffff")); });
  }
  for (const [x, y, o] of [[2, 14, 0], [6, 16, 12], [11, 17, 6], [15, 16, 14], [19, 14, 9]]) {
    const t = ((f + o) % 18) / 18;
    const yy = y + Math.round(t * 3);
    fx(x, yy, "#b8e8ff"); fx(x, yy + 1, "#3ca0f0");
  }
  for (let i = 0; i < 2; i++) {
    const t = ((f + i * 18) % N) / N;
    const x = [4, 17][i] + Math.round(Math.sin(t * 9 + i)), y = Math.round(3 + t * 6);
    part(() => { rect(x - 1, y - 1, 2, 2, "#ffffff"); put(x, y, "#bcd8f8"); });
  }
  if (f % 12 < 6) spark(17, 6, f % 12 < 3 ? 1 : 2, "#ffc21c");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return shampoo_hat_8bit;
},
function(){
const food_cover_net_8bit = (() => {
  // 折りたたみ蠅帳　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }

  function scene(f) {
  let o = 1;
  if (f >= 8 && f < 16) o = 1 - (f - 7) / 8;
  else if (f >= 16 && f < 22) o = 0;
  else if (f >= 22 && f < 30) o = (f - 21) / 8;
  part(() => { ell(9.5, 18, 8.4, 2.2, (nx, ny) => (ny > 0.3 ? "#8a90b0" : "#e4e8f6")); });
  for (const x of [6, 13]) {
    part(() => { art(x - 3, 12, ["..ww..", ".wwww.", ".wwwws", "wwggws", "wwggws"], { w: "#ffffff", s: "#c8c4d8", g: "#24483c" }); });
  }
  const base = 17, rx = 4.5 + o * 4, ry = 11.4 - o * 2.4, cx = 9.5;
  for (let y = 1; y <= base; y++) {
    for (let x = 1; x <= 20; x++) {
      const nx = (x - cx) / rx, ny = (y - base) / ry, d = nx * nx + ny * ny;
      if (d > 1) continue;
      const w = Math.sqrt(Math.max(0.05, 1 - ny * ny));
      const rib = Math.abs(nx / w) < 0.12 || Math.abs(Math.abs(nx / w) - 0.62) < 0.08;
      if (d > 0.72) put(x, y, nx + ny < -0.7 ? "#88ccff" : "#2c74d0");
      else if (rib) put(x, y, "#3c88e0");
      else if (o < 0.5 ? (x + y) % 2 : (x + y) % 3 === 0) put(x, y, "#58a0e8");
    }
  }
  rect(cx - rx + 0.5, base, Math.round(rx * 2), 1, "#1c4c98");
  const top = Math.round(base - ry);
  const pull = f >= 6 && f < 24 ? 1 : 0;
  put(9, top, "#2c74d0"); put(10, top, "#2c74d0"); put(10, top - 1, "#f4d488");
  if (pull) put(10, top - 2, "#f4d488");
  part(() => { rect(9, top - 3 - pull, 2, 2, "#e83c40"); put(9, top - 3 - pull, "#ff8c78"); });
  let x, y;
  if (f < 30) { const t = f / 30; x = 17 - Math.sin(t * Math.PI) + Math.sin(t * 31) * 0.8; y = 4 + t * 3 + Math.sin(t * 23); }
  else if (f < 34) { const t = (f - 30) / 4; x = 17 - t; y = 7 + t * 2; }
  else { const t = (f - 34) / 14; x = 16 + t + Math.sin(t * Math.PI) * 2; y = 9 - t * 5 - Math.sin(t * Math.PI) * 2; }
  x = Math.round(Math.min(18, x)); y = Math.round(y);
  part(() => { put(x - 1, y - 1 - (f % 2), "#dcecff"); put(x + 1, y - 1 - (f % 2), "#dcecff"); rect(x - 1, y, 3, 2, "#342c48"); put(x - 1, y, "#e83c40"); });
  if (f >= 30 && f < 36) { fx(x - 3, y - 1, "#ffb428"); fx(x - 3, y + 2, "#ffb428"); }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return food_cover_net_8bit;
},
function(){
const sword_rain_8bit = (() => {
  // 降る光の剣陣　12fps・50コマ
  const S = 22, N = 50, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }

  function scene(f) {
  const ring = (x, y, rx, ry, c, c2) => {
    for (let a = 0; a < 64; a++) {
      const r = a / 64 * Math.PI * 2;
      put(x + Math.cos(r) * rx, y + Math.sin(r) * ry, Math.sin(r) < 0 ? c : c2);
    }
  };
  ring(10.5, 16, 8.6, 3.4, "#d89410", "#ffd030");
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + f * Math.PI * 2 / 4 / N; put(10.5 + Math.cos(a) * 8.6, 16 + Math.sin(a) * 3.4, "#fff6b0"); }
  const sword = (x, y, clip) => {
    part(() => {
      const rows = [["..p.."], ["..h.."], ["ggggg"], ["..w.."], ["..w.."], ["..w.."], ["..b.."], ["..b.."]];
      const map = { p: "#f0a818", h: "#8a4c10", g: "#f0a818", b: "#ffd030", w: "#fff6b0" };
      rows.forEach((r, j) => { if (y - 7 + j <= clip) art(x - 2, y - 7 + j, r, map); });
    });
  };
  const list = [[10, 13, 0], [4, 16, 3], [17, 16, 1], [10, 19, 2]];
  for (const [x, gy, i] of list) {
    const t = (f - Math.round(i * 12.5) + N) % N;
    const hy = gy - 5;
    const bob = Math.round(Math.sin(f * Math.PI * 4 / 25 + i) * 0.7);
    const floor = gy - 1;
    if (t < 4) {
      const y = Math.round(hy + (floor - hy) * [0.15, 0.4, 0.7, 1][t]);
      fx(x - 2, y - 8, "#ffc21c"); fx(x + 2, y - 9, "#ffc21c");
      sword(x, y, 20);
    } else if (t < 20) {
      sword(x, floor + 1, floor);
      const k = t - 4;
      if (k < 8) {
        ring(x, gy - 1, 1.5 + k * 0.5, 1 + k * 0.15, "#fff6b0", "#ffffff");
        if (k < 4) { fx(x - 3, gy - 4 - k, "#ffc21c"); fx(x + 3, gy - 4 - k, "#ffc21c"); }
      }
    } else if (t < 25) {
      if (t % 2 === 0) sword(x, floor + 1, floor);
      fx(x, floor - 4 - (t - 20), "#ffc21c"); fx(x + 1, floor - 1 - (t - 20), "#ffc21c");
    } else if (t < 31) {
      if (t % 2 === 1 || t > 28) sword(x, hy + bob, 20);
    } else {
      sword(x, hy + bob, 20);
    }
  }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return sword_rain_8bit;
},
function(){
const butterfly_light_8bit = (() => {
  // 光の蝶の群舞　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const pos = (u) => {
    const a = u * Math.PI * 4 + Math.PI / 2;
    return [10.5 + Math.sin(a) * (6.5 - u * 1.5), 17 - u * 13 + Math.cos(a), Math.cos(a)];
  };
  const map = { e: "#2c90f0", w: "#8ce0ff", c: "#e8fcff", b: "#24307c" };
  const open = ["ee...ee", "ewe.ewe", ".ewbwe.", "..ebe..", ".ee.ee."];
  const half = [".e...e.", ".we.ew.", "..ebe..", "..ebe..", "..e.e.."];
  const list = [];
  for (let i = 0; i < 3; i++) {
    const u = ((f / N) + i / 3) % 1;
    const [x, y, depth] = pos(u);
    list.push({ i, u, x: Math.round(x), y: Math.round(y), depth });
  }
  list.sort((a, b) => a.depth - b.depth);
  for (const b of list) {
    for (let k = 2; k <= 6; k += 2) {
      const u = b.u - k * 0.028;
      if (u < 0) continue;
      const [x, y] = pos(u);
      fx(x + ((k + b.i + (f >> 1)) % 3) - 1, y + 3, k < 4 ? "#38b0ff" : "#4884e0");
    }
    const flap = Math.abs(Math.cos((f + b.i * 3) * Math.PI / 4));
    if (b.u < 0.08 || b.u > 0.93) part(() => { art(b.x - 2, b.y - 1, ["ew.we", ".ebe.", ".e.e."], map); });
    else part(() => { art(b.x - 3, b.y - 2, flap > 0.5 ? open : half, map); put(b.x, b.y - 1, "#e8fcff"); });
  }
  const spots = [[3, 4], [18, 7], [3, 13], [17, 17], [10, 3], [18, 2]];
  const k = (f / 8) | 0;
  if (f % 8 < 5) spark(spots[k][0], spots[k][1], f % 8 < 2 ? 0 : 1, "#38b0ff");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return butterfly_light_8bit;
},
function(){
const fireboat_8bit = (() => {
  // 放水する消防艇　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
          if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let i = 0; i < S * S; i++) if (!tmp[i] && main[i] && near(tmp, i)) main[i] = K;
    for (let i = 0; i < S * S; i++) if (tmp[i]) main[i] = tmp[i];
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(x, y, c);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const bob = Math.round(Math.sin(ph * 2) * 0.7);
  const jet = (x0, y0, x1, y1, h) => {
    for (let i = 0; i <= 28; i++) {
      const u = i / 28;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - h * 4 * u * (1 - u);
      const lit = ((i - (f >> 1) * 2) % 8 + 8) % 8 < 3;
      fx(x, y, lit ? "#70d0ff" : "#2088e8");
    }
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 4) % 12) / 12;
      fx(x1 + (i - 1) * (0.5 + t), y1 + t * 2, "#48b0f8");
    }
  };
  jet(8, 5 + bob, 1, 12, 4);
  jet(13, 5 + bob, 20, 10, 4);
  part(() => { rect(9, 6 + bob, 4, 8, "#e83c40"); line(9, 7 + bob, 12, 10 + bob, "#8a1c28"); line(9, 11 + bob, 12, 13 + bob, "#8a1c28"); });
  part(() => { rect(8, 4 + bob, 6, 2, "#ffffff"); put(8, 4 + bob, "#ffdc64"); put(13, 4 + bob, "#ffdc64"); });
  part(() => { rect(13, 10 + bob, 5, 4, "#ffffff"); rect(12, 9 + bob, 7, 1, "#e83c40"); });
  put(14, 11 + bob, "#2c74d0"); put(16, 11 + bob, "#2c74d0");
  part(() => { rect(4, 12 + bob, 2, 2, "#e4e8f6"); put(3, 11 + bob, "#ffdc64"); });
  jet(2, 11 + bob, 1, 16, 2);
  part(() => {
    poly([2, 13 + bob, 7, 14 + bob, 17, 14 + bob, 20, 13 + bob, 18, 19 + bob, 5, 19 + bob], (x, y) => (y - bob < 15 ? "#ff6a58" : y - bob === 16 ? "#ffffff" : "#c8242c"));
  });
  for (const x of [7, 11, 15]) put(x, 15 + bob, "#2c74d0");
  part(() => {
    for (let x = 2; x <= 19; x++) {
      const top = 18 + Math.round(Math.sin(x * 0.9 - ph * 4) * 0.6);
      for (let y = top; y <= 20; y++) put(x, y, y === top ? "#8cd8ff" : "#2c80d8");
    }
  });
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const edge = x === 0 || y === 0 || x === S - 1 || y === S - 1;
      const c = main[i] || (!edge && near(main, i) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < post.length; i += 3) {
      ctx.fillStyle = post[i + 2];
      ctx.fillRect(post[i], post[i + 1], 1, 1);
    }
    return canvas;
  };
})();
return fireboat_8bit;
}
]);
