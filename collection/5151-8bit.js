window.pixelBatch("5151-8bit",[
function(){
const carved_bear_8bit = (() => {
  // 鮭をくわえた木彫り熊　12fps・48コマ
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
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const flap = Math.round(Math.sin(f * Math.PI * 8 / N));
  part(() => { rect(2, 18, 18, 1, "#e0ac6c"); rect(2, 19, 18, 1, "#8a572f"); });
  part(() => { rect(9, 14, 2, 4, "#4a2618"); rect(15, 14, 2, 4, "#4a2618"); });
  part(() => {
    ell(13.5, 10.5, 6, 4.6, (nx, ny) => (ny < -0.5 ? "#a8683c" : nx + ny > 0.6 ? "#5a301c" : "#80482a"));
    rect(11, 13, 3, 5, "#80482a"); rect(17, 12, 2, 6, "#80482a"); put(10, 17, "#80482a"); put(16, 17, "#80482a");
  });
  part(() => {
    art(2, 2, [
      ".....ee..",
      "..eehhe..",
      "..hhhhhh.",
      ".hhhhhhhh",
      "mmhhhhhhh",
      "mmmhhhhhh",
      "...hhhhhh",
      ".....hhh."
    ], { e: "#a8683c", h: "#965630", m: "#d8a474" });
  });
  put(6, 5, "#0d0708"); put(7, 5, "#c89470"); put(2, 6, "#0d0708"); put(9, 3, "#d8a474");
  put(13, 9, "#c08a5c"); put(14, 8, "#c08a5c"); put(16, 11, "#c08a5c"); put(17, 10, "#c08a5c"); put(14, 12, "#2b1814"); put(15, 11, "#2b1814");
  const s = 10 + Math.floor(f * 8 / N);
  put(s, 7, "#f4c898"); put(s + 1, 7, "#f4c898");
  part(() => {
    rect(3, 9, 6, 1, "#78a0c0"); rect(2, 10, 8, 1, "#c8e0f0"); rect(3, 11, 6, 1, "#f08a70");
    put(10, 10, "#f08a70"); put(11, 9 + flap, "#f08a70"); put(11, 11 + flap, "#f08a70");
  });
  put(3, 10, "#0d0708");
  if (f < 12) spark(16, 3, f < 4 || f > 7 ? 1 : 2, "#ffb830");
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
return carved_bear_8bit;
},
function(){
const balafon_8bit = (() => {
  // 木の音板バラフォン　12fps・48コマ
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

  function scene(f) {
  const beat = (f / 6) | 0, step = f % 6;
  const hits = [0, 3, 1, 4, 0, 4, 2, 3];
  const hit = hits[beat % 8];
  part(() => { line(2, 15, 2, 19, "#e0b05c"); line(19, 15, 19, 19, "#e0b05c"); });
  for (let i = 0; i < 5; i++) {
    const sh = hit === i && step < 4 ? (step % 2 ? -1 : 1) : 0;
    const x = 3 + i * 3 + sh;
    part(() => { art(x, 15, [".s.", "goo", "ood", ".d."], { s: "#a8601c", g: "#ffe080", o: "#f8a028", d: "#c86818" }); });
  }
  rect(2, 14, 18, 1, "#f0c878");
  for (let i = 0; i < 5; i++) {
    const down = hit === i && step < 2 ? 1 : 0;
    const x = 3 + i * 3, y = 8 + (i > 2 ? 1 : 0) + down, h = i > 2 ? 5 : 6;
    rect(x, y, 1, h, "#ffb060"); rect(x + 1, y, 1, h, "#d8703c"); rect(x + 2, y, 1, h, "#8a3820");
    put(x + 1, y + 1, "#4a1c14"); put(x + 1, y + h - 2, "#4a1c14");
    if (hit === i && step < 3) rect(x, y, 2, 3, "#fff0b0");
  }
  const other = hits[(beat + 1) % 8];
  const lift = [0, 1, 2, 3, 2, 1][step];
  const cur = beat % 2;
  const mallet = (i, up, side) => {
    const x = 4 + i * 3, y = 6 - up;
    line(x + side * 3, y - 3, x, y, "#e8b868");
    part(() => { rect(x - (side < 0 ? 0 : 1), y, 2, 2, "#e04038"); put(x - (side < 0 ? 0 : 1), y, "#ff9878"); });
  };
  mallet(cur ? other : hit, cur ? 3 - lift : lift, -1);
  mallet(cur ? hit : other, cur ? lift : 3 - lift, 1);
  if (step < 2) { fx(2 + hit * 3, 7, "#ffc21c"); fx(6 + hit * 3, 7, "#ffc21c"); }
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
return balafon_8bit;
},
function(){
const nyckelharpa_8bit = (() => {
  // 鍵盤擦弦ニッケルハルパ　12fps・48コマ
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
  // 肩掛けの帯
  part(() => { line(3, 12, 3, 9, "#b83440"); line(3, 9, 7, 5, "#b83440"); line(7, 5, 11, 3, "#b83440"); line(11, 3, 16, 4, "#d8585a"); });
  for (let i = 0; i < 4; i++) {
    const down = ((f / 4) | 0) % 4 === (i * 3) % 4 ? 1 : 0;
    const x = 10 + i * 2, y = 13 - i * 2 + down;
    part(() => { rect(x, y, 2, 2, down ? "#ffe2a0" : "#d8a058"); });
  }
  part(() => { poly([2, 14, 5, 10, 9, 11, 11, 14, 10, 18, 6, 20, 2, 18], (x, y) => (x + y < 19 ? "#eab46c" : x + y > 24 ? "#8a4c22" : "#c07a38")); });
  part(() => { poly([7, 12, 16, 3, 19, 6, 10, 15], "#8a4c22"); line(8, 12, 16, 4, "#c07a38"); });
  part(() => { ell(17.5, 4.5, 2.2, 2.2, "#d8a058"); });
  put(17, 4, "#4a2414"); put(18, 5, "#4a2414");
  line(5, 16, 15, 6, "#fff2d0");
  put(4, 17, "#3a1c14"); put(5, 18, "#3a1c14"); put(5, 13, "#3a1c14"); put(8, 17, "#3a1c14");
  // 短い弓
  const d = Math.round(2 * Math.sin(ph * 4));
  part(() => { line(5 + d, 10 + d, 11 + d, 17 + d, "#5a2c18"); put(11 + d, 17 + d, "#f5bd6c"); });
  for (let i = 0; i < 3; i++) {
    const u = ((f + i * 16) % N) / N;
    if (u < 0.85) {
      const x = Math.round(7 - u * 5), y = Math.round(7 - u * 5);
      const c = ["#3f9fe6", "#f0589a", "#f0a81e"][i];
      fx(x, y + 1, c); fx(x + 1, y + 1, c); fx(x + 1, y, c); fx(x + 1, y - 1, c); fx(x + 2, y - 1, c);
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
return nyckelharpa_8bit;
},
function(){
const kagura_suzu_8bit = (() => {
  // 神楽鈴　12fps・36コマ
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
  const shake = Math.round(Math.sin(ph * 3) * (f < 24 ? 1 : 0.45));
  const rib = [["#2f8a3a", "#6cc850"], ["#d89a10", "#ffd840"], ["#b8202c", "#f04848"], ["#b8c0d8", "#ffffff"], ["#5c3aa0", "#9c6ce0"]];
  for (let i = 0; i < 5; i++) {
    for (let y = 13; y <= 19; y++) {
      const u = (y - 13) / 6;
      const x = 10.5 + (i - 2) * (1.6 + u * 2) + Math.sin(ph * 3 - u * 3 + i) * u;
      rect(Math.round(x - 0.5), y, 2, 1, rib[i][(y + i + (f >> 2)) % 4 < 2 ? 1 : 0]);
    }
  }
  part(() => { rect(10 + shake, 2, 2, 11, "#a8482a"); put(10 + shake, 2, "#ffe474"); put(11 + shake, 2, "#f2bc30"); });
  const bell = (x, y) => part(() => { rect(x, y, 3, 2, "#f2bc30"); put(x, y, "#fff6b0"); put(x + 2, y + 1, "#b87810"); });
  bell(7 + shake, 3); bell(12 + shake, 3);
  bell(5 + shake, 7); bell(14 + shake, 7); bell(9 + shake, 6);
  bell(3 + shake, 11); bell(7 + shake, 11); bell(12 + shake, 11); bell(16 + shake, 11);
  part(() => { rect(8, 13, 6, 1, "#f2bc30"); });
  const spots = [[4, 5], [17, 4], [3, 9], [18, 9]];
  const k = (f / 9) | 0;
  if (f % 9 < 5) spark(spots[k][0], spots[k][1], f % 9 < 2 ? 1 : 2, "#ffb81c");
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
return kagura_suzu_8bit;
},
function(){
const cuica_8bit = (() => {
  // 鳴き太鼓クイーカ　12fps・36コマ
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

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const rub = Math.round(1.5 * Math.sin(ph * 3));
  const band = (x, y) => (y < 9 ? "#98acd0" : y < 11 ? "#e8f0ff" : y < 15 ? "#7088b0" : y < 17 ? "#b8c8e8" : "#4c5c84");
  part(() => { line(9, 18, 8, 20, "#7088b0"); line(16, 18, 17, 20, "#7088b0"); });
  part(() => { ell(16, 13, 3.5, 6, "#e8b870"); poly([9, 7, 16, 7, 16, 19, 9, 19], band); });
  line(17, 8, 17, 18, "#4c5c84"); put(13, 8, "#ffd048"); put(13, 13, "#ffd048"); put(13, 18, "#ffd048");
  part(() => { ell(9, 13, 4.3, 6.2, (nx, ny) => (ny < -0.2 ? "#d8e4f8" : "#8c9cc4")); });
  ell(9, 13, 3, 4.8, "#3a2c40");
  ell(9.5, 13, 2, 3.6, "#e0ac74");
  if (f % 6 < 3) { put(9, 11, "#fff0c8"); put(9, 15, "#fff0c8"); } else { put(8, 13, "#fff0c8"); put(11, 13, "#fff0c8"); }
  put(9, 13, "#6a4428");
  line(9, 13, 3, 17, "#f0b450");
  const hx = 4 - rub, hy = 15 + (rub < 0 ? 0 : rub);
  part(() => { rect(hx - 1, hy, 3, 2, "#eaa878"); put(hx, hy, "#ffd0a4"); rect(hx - 1, hy + 2, 2, 2, "#2f70b4"); });
  for (let i = 0; i < 3; i++) {
    const u = ((f + i * 12) % N) / N;
    if (u >= 0.8) continue;
    const x = 3 + i * 6 + Math.round(u * 2), y = 4 - Math.round(u * 2);
    const c = ["#f0589a", "#2fa8ea", "#f0a81e"][i];
    part(() => { rect(x, y, 2, 2, c); for (let k = 2; k < 5; k++) put(x + k, y + Math.round(Math.sin(k * 1.6 + ph * 3)), c); });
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
return cuica_8bit;
},
function(){
const climbing_monkey_8bit = (() => {
  // 紐のぼり猿のおもちゃ　12fps・48コマ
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

  function scene(f) {
  const up = f < 36;
  const step = (f / 6) | 0;
  const cyc = up ? step % 2 : 0;
  const y = up ? 12 - step : 7 + Math.round(5 * Math.pow((f - 35) / 12, 1.6));
  const ring = f >= 30 && f < 42;
  const swing = ring ? (((f / 2) | 0) % 2 ? 1 : -1) : 0;
  rect(2, 2, 16, 2, "#c88a44"); rect(2, 2, 16, 1, "#eab46c");
  for (let j = 4; j <= 18; j++) { put(6, j, j % 3 ? "#f1d9a8" : "#b89058"); put(14, j, j % 3 ? "#f1d9a8" : "#b89058"); }
  part(() => { rect(5, 18, 3, 2, "#e0404a"); put(5, 18, "#ff8a7a"); rect(13, 18, 3, 2, "#2f80d4"); put(13, 18, "#7ac0f8"); });
  part(() => { art(16 + swing, 3, [".oo.", "owoo", "nnnn"], { o: "#f2bc30", w: "#fff8c0", n: "#c88a14" }); });
  if (ring) { fx(20, 2 + (swing > 0 ? 1 : 0), "#ffc21c"); fx(19, 7 + (swing > 0 ? 0 : 1), "#ffc21c"); }
  const a = cyc ? 0 : 1;
  // 尾と手足
  line(12, y + 6, 15, y + 7, "#8a4c28"); put(16, y + 6, "#8a4c28"); put(15, y + 5, "#8a4c28");
  line(8, y + 3, 6, y + a, "#8a4c28"); line(12, y + 3, 14, y + 1 - a, "#8a4c28");
  line(9, y + 6, 6, y + 7 - a, "#8a4c28"); line(11, y + 6, 14, y + 6 + a, "#8a4c28");
  put(6, y + a, "#f4c48c"); put(14, y + 1 - a, "#f4c48c"); put(6, y + 7 - a, "#f4c48c"); put(14, y + 6 + a, "#f4c48c");
  part(() => { rect(8, y + 3, 5, 4, "#a8643a"); rect(9, y + 4, 3, 2, "#f4c48c"); });
  part(() => {
    art(6, y - 3, [
      "..bbbbb..",
      ".bbbbbbb.",
      "ebffbffbe",
      "ebfffffbe",
      "..fffff..",
      "...fff..."
    ], { b: "#a8643a", f: "#ffdcae", e: "#e8a878" });
  });
  if (up) { put(9, y - 1, K); put(11, y - 1, K); } else { put(9, y - 1, "#b06848"); put(11, y - 1, "#b06848"); }
  put(10, y + 1, "#c04848");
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
return climbing_monkey_8bit;
},
function(){
const play_vegetables_8bit = (() => {
  // 切れるままごと野菜　12fps・48コマ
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
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  let ky, gap;
  if (f < 10) { ky = 0; gap = 0; }
  else if (f < 14) { ky = [1, 3, 5, 6][f - 10]; gap = f === 13 ? 1 : 0; }
  else if (f < 20) { ky = 6; gap = f === 14 ? 1 : 2; }
  else if (f < 28) { ky = Math.max(0, 6 - (f - 19)); gap = 2; }
  else if (f < 36) { ky = 0; gap = 2; }
  else if (f < 40) { ky = 0; gap = 1; }
  else { ky = 0; gap = 0; }
  part(() => { rect(2, 17, 18, 1, "#f8d088"); rect(2, 18, 18, 1, "#f0b860"); rect(2, 19, 18, 1, "#a8703c"); });
  // 大根
  for (const side of [-1, 1]) {
    part(() => {
      ell(9.5, 13, 6.5, 3.2, (nx, ny, x, y) => {
        if (side < 0 ? x > 9 : x <= 9) return "";
        put(x + side * gap, y, ny > 0.35 ? "#c8cce0" : "#ffffff");
        return "";
      });
      if (side < 0) put(2 - gap, 14, "#ffffff");
    });
  }
  if (gap > 0) for (let j = 11; j <= 15; j++) { put(9 - gap, j, "#e8cfa0"); put(10 + gap, j, "#e8cfa0"); }
  part(() => {
    art(16 + gap, 8, ["..g.", ".glg", "glg.", ".gg.", "gggg", "gg.."], { g: "#3ca038", l: "#a8e868" });
  });
  // 苺
  part(() => {
    art(3, 13, [".ggg.", "rrgrr", "ryrrr", "rrryr", ".rrr.", "..r.."], { g: "#4cb040", r: "#e8303c", y: "#ffe06a" });
  });
  // 包丁
  const y = 2 + ky;
  part(() => { rect(10, y, 2, 3, "#8a4a22"); });
  part(() => { rect(9, y + 3, 4, 4, "#e8b060"); put(9, y + 3, "#ffe0a0"); rect(12, y + 3, 1, 4, "#c08438"); put(9, y + 6, "#fff4d8"); put(10, y + 6, "#fff4d8"); });
  if (f >= 13 && f < 17) { fx(6, 9, "#ffb02e"); fx(5, 8, "#ffb02e"); fx(15, 9, "#ffb02e"); fx(16, 8, "#ffb02e"); }
  if (f >= 39 && f < 45) spark(10, 8, f < 41 || f > 43 ? 1 : 2, "#ffc21c");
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
return play_vegetables_8bit;
},
function(){
const paper_dollset_8bit = (() => {
  // 紙の着せ替え人形　12fps・60コマ
  const S = 22, N = 60, K = "#251728";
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
  const k = (f / 20) | 0, t = f % 20;
  const cols = [["#f0589a", "#ffa8cc"], ["#3ca850", "#8ce070"], ["#2f70d0", "#70b8f8"]];
  const dress = (x, y, c, wide) => {
    part(() => {
      if (wide) {
        art(x - 4, y, ["..c.c..", "cclllcc", "c.ccc.c", "..clc..", ".ccccc.", "ccccccc"], { c: c[0], l: c[1] });
      } else {
        art(x - 3, y, [".c.c.", ".clc.", ".clc.", ".ccc.", ".ccc.", "ccccc"], { c: c[0], l: c[1] });
      }
    });
  };
  part(() => { rect(3, 19, 9, 1, "#e6d8bc"); });
  part(() => { rect(5, 16, 2, 3, "#ffd0a8"); rect(8, 16, 2, 3, "#ffd0a8"); rect(5, 18, 2, 1, "#d8303c"); rect(8, 18, 2, 1, "#d8303c"); });
  part(() => { art(2, 2, ["..hhhhhhh..", ".hhlhhhhhh.", "hhhhhhhhhhh", "hhsssssshhh", "hhsssssshhh", "hhsssssshhh", "hh.ssss..hh"], { h: "#8a4628", l: "#c87c44", s: "#ffdcbc" }); });
  const blink = f % 30 > 27;
  put(5, 6, blink ? "#c89078" : K); put(9, 6, blink ? "#c89078" : K);
  put(4, 7, "#ff9090"); put(10, 7, "#ff9090"); put(7, 8, "#c2404c");
  // 次の服の台紙
  part(() => { rect(14, 11, 6, 9, "#dcc898"); rect(14, 11, 6, 1, "#f4e4bc"); });
  dress(17, 13, cols[(k + 1) % 3], false);
  const prev = (k + 2) % 3;
  dress(7, 10, cols[t < 9 ? prev : k], true);
  put(3, 14, "#ffdcbc"); put(11, 14, "#ffdcbc");
  if (t < 9) {
    const u = t / 9;
    const x = Math.round(16 + (7 - 16) * u), y = Math.round(10 - Math.sin(u * Math.PI) * 7);
    dress(x, y, cols[k], Math.abs(Math.cos(u * Math.PI * 2)) > 0.5);
  }
  if (t >= 9 && t < 15) { spark(2, 12, t < 11 ? 1 : 2, "#ffc21c"); spark(13, 8, t < 11 ? 2 : 1, "#ffc21c"); }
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
return paper_dollset_8bit;
},
function(){
const button_spinner_8bit = (() => {
  // ぶんぶんゴマ　12fps・48コマ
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

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const pull = (1 - Math.cos(ph * 2)) / 2;
  const speed = Math.abs(Math.sin(ph * 2));
  const hx = 2 + Math.round(1 - pull);
  const hue = ["#f04858", "#ffd030", "#38b860", "#3890e8"];
  for (const s of [-1, 1]) {
    const end = s < 0 ? hx + 1 : 19 - hx;
    const inner = 10.5 + s * 5.5;
    const tw = pull < 0.6 ? ((f >> 1) % 2 ? 1 : 0) : 0;
    line(inner, 9 + tw, end, 10, "#fff0c8");
    line(inner, 13 - tw, end, 12, "#e8a850");
  }
  for (const x of [hx, 20 - hx]) part(() => { rect(x, 7, 2, 9, "#c88a44"); rect(x, 7, 1, 9, "#eab46c"); });
  const ang = -Math.cos(ph * 2) * 5;
  part(() => {
    ell(10.5, 11, 5.8, 5.8, (nx, ny) => {
      const d = Math.hypot(nx, ny);
      if (d > 0.82) return nx + ny < -0.2 ? "#f4b0ec" : "#a850ac";
      const a = Math.atan2(ny, nx) + ang;
      if (speed > 0.75) return (Math.floor((a + d * 3) * 2) + 100) % 4 === 0 ? "#fff6d8" : hue[(Math.floor(d * 4) + f) % 4];
      return hue[((Math.floor(a / 1.5708) % 4) + 4) % 4];
    });
  });
  const holes = speed > 0.75 ? [[10, 9], [12, 11], [11, 13], [9, 11]] : [[9, 9], [12, 9], [9, 12], [12, 12]];
  for (const [x, y] of holes) put(x, y, "#3a2040");
  put(8, 8, "#ffffff"); put(9, 7, "#ffffff");
  if (speed > 0.6) {
    for (let i = 0; i < 2; i++) {
      const a = ph * 3 + i * Math.PI - Math.PI / 2;
      for (let j = 0; j < 4; j++) fx(10.5 + Math.cos(a + j * 0.17) * 8.4, 11 + Math.sin(a + j * 0.17) * 8.4, "#58a8f0");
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
return button_spinner_8bit;
},
function(){
const catcher_gear_8bit = (() => {
  // 捕手のマスクとミット　12fps・36コマ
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
  let bx = null, by = 0, close = 0;
  if (f < 12) { bx = Math.round(18 - f * 0.34); by = Math.round(3 + f * f * 0.064); }
  else if (f < 24) close = f < 14 ? 1 : f < 22 ? 2 : 1;
  const hit = f >= 12 && f < 17;
  const kx = hit ? [1, -1, 1, 0, 0][f - 12] : 0;
  part(() => {
    poly([2, 12, 5, 11, 7, 13, 9, 11, 11, 12, 10, 16, 11, 19, 3, 19, 3, 16], (x) => (x < 4 ? "#58a0f0" : x > 9 ? "#1c4c98" : "#2c74d0"));
  });
  line(4, 15, 9, 15, "#1c3c70"); line(4, 17, 9, 17, "#1c3c70"); line(7, 14, 7, 18, "#1c3c70");
  part(() => { ell(7, 7, 5.2, 5.4, (nx, ny) => (nx * nx + ny * ny > 0.55 ? (nx + ny < -0.4 ? "#58a0f0" : "#2c74d0") : "#2c2036")); });
  part(() => { rect(5, 2, 5, 1, "#a85c28"); rect(5, 12, 5, 1, "#a85c28"); });
  for (const y of [5, 7, 9]) line(4, y, 10, y, "#c8d4e8");
  line(6, 4, 6, 10, "#eef4ff"); line(8, 4, 8, 10, "#98a8c4");
  const mx = 14 + kx, my = 14;
  part(() => { ell(mx, my, 5.6 - close * 0.3, 5.6, (nx, ny) => (nx * nx + ny * ny > 0.62 ? (nx + ny < 0 ? "#e0943c" : "#a85c28") : "#b86c2c")); });
  if (close < 2) {
    ell(mx, my, 3 - close, 3, "#6a3418");
    part(() => { ell(mx - 3 + close, my - 3, 1.6, 2.4, "#e0943c"); });
    line(mx - 2, my - 5, mx, my - 5, "#ffd596");
  } else {
    line(mx - 1, my - 4, mx - 1, my + 3, "#5a2c14");
    for (let y = -3; y < 4; y += 2) put(mx, my + y, "#ffd596");
  }
  const ball = (x, y) => {
    part(() => { art(x - 1, y - 1, [".w.", "www", ".g."], { w: "#ffffff", g: "#c8d0e0" }); });
    put(x - 1, y, "#e8404c"); put(x + 1, y, "#e8404c");
  };
  if (bx !== null) { fx(bx + 3, by - 2, "#58a8f0"); fx(bx + 2, by - 1, "#58a8f0"); ball(bx, by); }
  else if (close === 1) ball(mx, my);
  else if (f >= 24) ball(mx, my - Math.round(Math.sin((f - 24) / 12 * Math.PI) * 2));
  if (hit) { for (const [x, y] of [[13, 6], [13, 7], [18, 7], [19, 6], [19, 11], [20, 11]]) fx(x + kx, y, "#ffb428"); }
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
return catcher_gear_8bit;
}
]);
