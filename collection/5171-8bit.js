window.pixelBatch("5171-8bit",[
function(){
const dhow_boat_8bit = (() => {
  // 三角帆のダウ船　12fps・48コマ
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
  const puff = Math.sin(ph * 2 + 1) * 0.8;
  part(() => { line(11, 3 + bob, 11, 14 + bob, "#a8682c"); });
  part(() => {
    poly([19, 2 + bob, 19 + puff, 7 + bob, 16, 12 + bob, 2, 11 + bob], (x, y) => (x + y - bob < 17 ? "#fff2cc" : x + y - bob < 24 ? "#f4dca4" : "#dcb878"));
  });
  line(9, 8 + bob, 13, 11 + bob, "#c8a060"); line(13, 6 + bob, 16, 9 + bob, "#c8a060");
  line(2, 11 + bob, 19, 2 + bob, "#a8682c");
  part(() => { rect(8, 3 + bob, 3, 2, "#e8383c"); put(7, 3 + bob + (Math.sin(ph * 4) > 0 ? 1 : 0), "#ff7860"); });
  part(() => {
    poly([1, 13 + bob, 6, 15 + bob, 15, 15 + bob, 20.5, 12 + bob, 18, 17 + bob, 14, 19 + bob, 7, 19 + bob, 3, 17 + bob], (x, y) => (y - bob < 15 ? "#f0b860" : y - bob < 17 ? "#c07c34" : "#8a4c22"));
  });
  for (const x of [7, 10, 13]) put(x, 16 + bob, "#ffd878");
  part(() => {
    for (let x = 2; x <= 19; x++) {
      const top = 18 + Math.round(Math.sin(x * 0.8 + ph * 4) * 0.7);
      for (let y = top; y <= 20; y++) put(x, y, y === top ? "#8cd8ff" : y === 20 ? "#1c5cb0" : "#2c80d8");
    }
  });
  fx(2 + ((48 - f) % 12), 20, "#e8fcff"); fx(19 - ((f + 5) % 12), 19, "#8cd8ff");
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
return dhow_boat_8bit;
},
function(){
const ornithopter_8bit = (() => {
  // 羽ばたき飛行機械　12fps・24コマ
  const S = 22, N = 24, K = "#251728";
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
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const flap = Math.sin(ph);
  const lift = Math.round(-Math.cos(ph));
  const cy = 11 + lift;
  for (const d of [-1, 1]) {
    const X = (v) => 10.5 + d * v;
    const tip = cy - 2 - flap * 6, mid = cy - 4 - flap * 3;
    part(() => {
      poly([X(1.5), cy - 2, X(5), mid, X(9.5), tip, X(8), cy + 2 - flap * 3, X(6), cy + 1 - flap * 2, X(4.5), cy + 3 - flap, X(1.5), cy + 2],
        (x) => (Math.abs(x - 10.5) < 4 ? "#f4e4b8" : Math.abs(x - 10.5) < 7 ? "#e0c488" : "#c8a060"));
    });
    line(X(1.5), cy - 2, X(5), mid, "#8a4c22"); line(X(5), mid, X(9.5), tip, "#8a4c22");
    line(X(5), mid, X(6), cy + 1 - flap * 2, "#c07c34");
    put(X(5), mid, "#ffd040");
  }
  part(() => { poly([9, cy + 4, 12, cy + 4, 15, cy + 8, 6, cy + 8], (x) => (x < 10 ? "#f4e4b8" : "#e0c488")); });
  line(10, cy + 4, 10, cy + 7, "#8a4c22"); line(11, cy + 4, 11, cy + 7, "#8a4c22");
  part(() => { rect(9, cy - 3, 4, 7, "#a8682c"); rect(9, cy - 3, 1, 7, "#e0a454"); });
  part(() => { rect(10, cy - 6, 2, 3, "#8a4c22"); });
  part(() => { rect(10, cy - 7, 2, 2, "#e03838"); put(10, cy - 7, "#ff8070"); });
  const spin = (f >> 1) % 2;
  part(() => {
    rect(9, cy - 1, 3, 3, "#f0b820");
    if (spin) { put(9, cy - 1, "#a86c08"); put(11, cy + 1, "#a86c08"); put(10, cy - 2, "#ffe474"); put(12, cy, "#ffe474"); }
    else { put(10, cy - 1, "#ffe474"); put(8, cy, "#ffe474"); put(10, cy + 2, "#ffe474"); put(12, cy, "#ffe474"); }
  });
  put(10, cy, "#8a4c22");
  const pd = Math.round(Math.sin(ph * 2));
  part(() => { rect(6, cy + 4 + pd, 2, 1, "#c8d0e8"); rect(14, cy + 4 - pd, 2, 1, "#c8d0e8"); });
  if (flap < 0.2 && Math.cos(ph) < 0.6) { for (const x of [3, 18]) { fx(x, cy + 6, "#58a8f0"); fx(x, cy + 7, "#58a8f0"); } }
  if (f % 12 < 6) spark(10, cy - 1, 0, "#ffe478");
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
return ornithopter_8bit;
},
function(){
const wind_direction_hud_8bit = (() => {
  // 風向きと風力の表示　12fps・48コマ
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
  const cx = 8, cy = 11;
  const dirs = [-0.79, 0.79, 2.36, -0.79];
  const k = (f / 16) | 0, t = f % 16;
  const e = t < 8 ? 0 : (t - 7) / 8;
  let diff = dirs[k + 1] - dirs[k];
  if (diff < 0) diff += Math.PI * 2;
  const a = dirs[k] + diff * (e < 0.5 ? 2 * e * e : 1 - 2 * (1 - e) * (1 - e)) + (e === 0 ? Math.sin(t * 1.7) * 0.08 : 0);
  part(() => { ell(cx, cy, 7.4, 7.4, (nx, ny) => (nx * nx + ny * ny > 0.66 ? (nx + ny < -0.5 ? "#b8d8ff" : nx + ny > 0.6 ? "#3858a0" : "#6c98e0") : "#223464")); });
  for (const [x, y] of [[8, 4], [15, 11], [8, 18], [1, 11]]) put(x, y, "#ffd040");
  const c = Math.cos(a), s = Math.sin(a);
  const P = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
  const tail = P(-4.5, 0), neck = P(2, 0), tip = P(5, 0);
  line(tail[0], tail[1], neck[0], neck[1], "#ffd040");
  poly([...tip, ...P(0.5, -3), ...P(0.5, 3)], "#ffd040");
  put(tip[0], tip[1], "#fff6b0"); put(neck[0], neck[1], "#fff6b0");
  for (const v of [-1.6, 1.6]) { const q = P(-4.5, v); put(q[0], q[1], "#ff6a50"); }
  put(tail[0], tail[1], "#ff6a50");
  put(cx, cy, "#ffffff");
  const strength = [[1, 0.5, 0.25], [1, 0.9, 0.5], [0.7, 0.4, 0.2], [1, 1, 1]];
  const bar = [["#2cb860", "#8cf0a0"], ["#2890e8", "#8cd8ff"], ["#f08020", "#ffc860"]];
  for (let i = 0; i < 3; i++) {
    const y = 15 - i * 6;
    const v = strength[k][i] + (strength[(k + 1) % 4][i] - strength[k][i]) * e;
    const len = Math.max(1, Math.round(v * 4));
    part(() => { rect(16, y, 4, 3, "#1c2448"); rect(16, y, len, 1, bar[i][1]); rect(16, y + 1, len, 2, bar[i][0]); });
    const x = (f + i * 5) % 8;
    if (x < len) put(16 + x, y + 1, "#ffffff");
  }
  for (let i = 0; i < 2; i++) {
    const u = ((f + i * 24) % N) / N;
    for (let j = 0; j < 3; j++) fx(1 + u * 11 + j, 2 + i * 18 + Math.round(Math.sin((j + f) * 0.8) * 0.5), j === 2 ? "#d8f4ff" : "#48b0ec");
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
return wind_direction_hud_8bit;
},
function(){
const double_jump_mark_8bit = (() => {
  // 二段跳びの足跡印　12fps・36コマ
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
  const ys = [20, 23, 26, 28, 26, 21, 17, 15, 14, 15, 17, 19, 20, 19, 16, 11, 7, 5, 4, 3, 3, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19];
  const y = 1 + Math.round((ys[f] - 3) / 25 * 5);
  const kick1 = f >= 2 && f < 12, kick2 = f >= 12 && f < 22;
  const pop = (base) => [0, 0, 1, 1, 1, 1, 0, 0, 0, 0][f - base];
  const map = { w: "#ffffff", s: "#8cb0f0" };
  const big = kick1 && pop(2) ? 1 : 0, small = kick2 && pop(12) ? 1 : 0;
  part(() => { art(3 - big, 16, ["...www...www...", ".wwwwwwwwwwwww.", "wwwwwwwwwwwwwww", ".sss.sssss.sss."], map); if (big) art(15, 16, [".w.", "www", "www", "ss."], map); });
  part(() => { art(6 - small, 13, ["..ww.ww..", "wwwwwwwww", ".ss.sss.."], map); if (small) art(13, 13, [".w", "ww", "s."], map); });
  part(() => {
    art(5, y, [
      "lllll......",
      ".bbbw......",
      ".byybw.....",
      ".byybbbbhh.",
      ".bbbbbbbbbb",
      "sssssssssss"
    ], { l: "#f8d898", b: "#e85c30", h: "#ffa868", w: "#fff4d0", y: "#ffd830", s: "#8a5c34" });
  });
  const wg = f % 8 < 4 ? 0 : 1;
  part(() => { line(5, y + 2, 2, y + wg, "#ffffff"); line(5, y + 3, 2, y + 2 + wg, "#d8e8ff"); line(5, y + 4, 3, y + 4, "#a8c0f0"); });
  if ((f >= 4 && f < 9) || (f >= 13 && f < 19)) { for (const x of [7, 11, 15]) { fx(x, y + 7, "#ffb818"); fx(x, y + 8, "#ffb818"); } }
  if (big) { fx(1, 14, "#ffb818"); fx(20, 14, "#ffb818"); }
  if (small) { fx(3, 11, "#ffb818"); fx(18, 11, "#ffb818"); }
  if (f >= 19 && f < 28) { spark(3, 4, f < 22 || f > 25 ? 1 : 2, "#ffc21c"); spark(18, 3, f < 23 ? 2 : 1, "#ffc21c"); }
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
return double_jump_mark_8bit;
},
function(){
const nagaya_8bit = (() => {
  // 下町の長屋　12fps・48コマ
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
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  part(() => { rect(2, 9, 14, 9, "#a8683c"); rect(2, 9, 14, 1, "#6a3c24"); });
  for (let i = 0; i < 3; i++) {
    const x = 3 + i * 4.5;
    const bx = Math.round(x);
    const lit = f >= 6 + i * 8 && f < 36 + i * 4;
    part(() => {
      rect(bx, 11, 3, 7, "#d89c5c");
      rect(bx, 11, 3, 5, lit ? "#ffd848" : "#e4e4f4");
      put(bx + 1, 11, lit ? "#e89028" : "#8c8cac"); rect(bx + 1, 12, 1, 4, lit ? "#e89028" : "#8c8cac");
      rect(bx, 13, 3, 1, lit ? "#e89028" : "#8c8cac");
      if (lit) { put(bx, 14, "#fff6b0"); put(bx + 2, 14, "#fff6b0"); }
    });
  }
  part(() => { rect(2, 18, 14, 2, "#a8a4b4"); rect(2, 18, 14, 1, "#d8d4e0"); });
  part(() => {
    poly([3.5, 3, 13.5, 3, 17, 9, 0.5, 9], (x, y) => (x % 3 === 0 ? "#34406c" : y < 5 ? "#8c9cd0" : "#56669c"));
  });
  part(() => { rect(4, 2, 10, 1, "#8c9cd0"); });
  for (let x = 2; x <= 15; x += 2) put(x, 8, "#b8c4ec");
  // 物干しと洗濯物
  rect(16, 10, 4, 1, "#f4e0b0"); line(20, 10, 20, 14, "#8a572f");
  const sway = Math.round(Math.sin(ph * 2) * 0.6);
  part(() => { rect(17, 11, 2, 1, "#f04848"); rect(17 + sway, 12, 2, 2, "#f04848"); });
  part(() => { put(19, 11, "#3c88e0"); put(19 - (sway > 0 ? 0 : sway), 12, "#3c88e0"); });
  // 井戸端
  const by = Math.round(Math.sin(ph * 2) * 0.6);
  part(() => { rect(17, 15 + by, 2, 2, "#d8a058"); });
  part(() => { rect(16, 17, 5, 3, "#9894a8"); rect(16, 17, 5, 1, "#d8d4e0"); put(18, 19, "#6c687c"); });
  if (f % 16 < 8) spark(18, 4, f % 16 < 4 ? 1 : 2, "#ffc21c");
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
return nagaya_8bit;
},
function(){
const charcoal_kiln_8bit = (() => {
  // 山の炭焼き窯　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", b: "#714232", c: "#98603f", d: "#bd8655", n: "#77748a", o: "#a5a2b4", r: "#b0261c", s: "#f2601f", t: "#ffad2e", u: "#ffe978", x: "#d8dfec", w: "#a9b2c8", h: "#8a5128", j: "#f0c27a", z: "#1d0f16" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = f / N;
    // 土と石の丸窯
    ell(10, 20, 8, 10.4, (nx, ny, x, y) => (y > 20 ? "" : nx + ny < -0.95 ? "d" : nx > 0.55 ? "b" : "c"));
    for (const [x, y] of [[5, 15], [14, 13], [15, 17]]) { put(x, y, "o"); put(x + 1, y, "n"); }
    for (let x = 2; x <= 18; x++) put(x, 20, (x >> 1) % 2 ? "n" : "o");
    rect(8, 10, 5, 1, "d"); rect(9, 10, 3, 1, "z");
    // 焚き口
    art(6, 14, ["..ooooo..", ".onzzzno.", ".nzzzzzn.", ".nzzzzzn.", ".nzzzzzn.", ".nzzzzzn."]);
    const fl = Math.floor(f / 3) % 4;
    const hs = [[2, 3, 2], [3, 2, 1], [1, 3, 3], [2, 4, 1]][fl];
    for (let i = 0; i < 3; i++) for (let k = 0; k < hs[i]; k++) put(9 + i, 19 - k, k === 0 ? "u" : k === 1 ? "t" : "s");
    put(8, 19, "r"); put(12, 19, "r");
    // 薪の束
    for (const [x, y] of [[15, 18], [18, 18], [16, 15]]) part(() => art(x, y, [".h.", "hjh", ".h."]));
    put(16, 16, "h");
    // 頂の穴からのぼる煙
    for (let k = 2; k >= 0; k--) {
      const p = (t + k / 3) % 1;
      const x = 10 + p * 5 + Math.sin(p * 6), y = 8.5 - p * 5, r = 0.9 + Math.sin(p * Math.PI) * 0.9;
      part(() => ell(x, y, r, r, (nx, ny) => (ny > 0.4 ? "w" : "x")));
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return charcoal_kiln_8bit;
},
function(){
const hyacinth_8bit = (() => {
  // 水栽培のヒヤシンス　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#3b1a78", b: "#5a2ab0", c: "#8a4fe0", e: "#c79bff", g: "#2f8a3a", i: "#6fd04a", l: "#3f7fc4", m: "#7fbdee", o: "#d4f0ff", w: "#ffffff", r: "#efe6d0", p: "#8a3a6a", q: "#c0628f" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N, grow = (1 - Math.cos(ph)) / 2;
    const sway = Math.round(Math.sin(ph) * 0.8);
    // くびれたガラス瓶
    art(6, 14, [
      "ooooooooooo",
      "..ommmmmo..",
      "..ommmmmo..",
      ".oooooooom.",
      "ommmmmmmmml",
      "ommmmmmmmml",
      "lmmmmmmmmll",
      ".lllllllll."
    ]);
    put(8, 18, "w"); put(8, 19, "w"); put(9, 15, "w");
    // 白い根が伸びる
    const len = 3 + Math.round(grow * 3);
    for (const [x0, dx] of [[9, -1], [11, 0], [13, 1]]) {
      for (let j = 0; j < len; j++) {
        const x = x0 + (j > 2 ? dx : 0) + (j % 4 === 3 ? Math.round(Math.sin(ph * 2 + x0)) : 0);
        put(x, 15 + j, j === len - 1 ? "w" : "r");
      }
    }
    // 葉
    line(8, 13, 4 + sway, 5, "g"); line(7, 13, 4 + sway, 8, "i");
    line(14, 13, 18 + sway, 6, "g"); line(15, 13, 18 + sway, 9, "i");
    // 球根
    part(() => art(8, 12, [".qqqq..", "pqqqqp.", ".pppp.."]));
    // 花穂（下から順に開く）
    part(() => art(8 + sway, 3, ["..b..", ".bcb.", ".bbb.", "bbcbb", ".bbb.", "bbcbb", ".bbb.", "bbbbb", ".aaa."]));
    const open = 1 + grow * 9;
    const fl = [[9, 10], [13, 10], [11, 9], [9, 8], [13, 8], [11, 7], [9, 6], [12, 6], [10, 4]];
    fl.forEach(([x, y], k) => {
      if (k >= open) return;
      const dx = x + sway;
      put(dx, y, "e"); put(dx - 1, y, "c"); put(dx + 1, y, "c"); put(dx, y - 1, "c"); put(dx, y + 1, "a");
    });
    if (f % 24 < 6) { glint(17, 3, "w"); if (f % 24 > 2) { glint(16, 3, "e"); glint(18, 3, "e"); glint(17, 2, "e"); glint(17, 4, "e"); } }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hyacinth_8bit;
},
function(){
const azalea_bush_8bit = (() => {
  // 満開のツツジ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#14502e", b: "#22743a", c: "#3fa048", h: "#6b3f28", p: "#b8206a", q: "#ff5fa2", s: "#ff9cc6", w: "#ffffff", y: "#ffd23a", v: "#cfe8ff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    rect(8, 19, 2, 2, "h"); rect(13, 19, 2, 2, "h");
    ell(11, 14, 9, 6, (nx, ny, x, y) => ((x * 3 + y * 5) % 11 === 0 ? "c" : ny > 0.45 || nx > 0.7 ? "a" : "b"));
    // 漏斗形の花が風に揺れる
    const fl = [[8, 9, 0], [14, 9, 1], [4, 13, 2], [11, 12, 3], [17, 13, 4], [7, 16, 5], [14, 16, 6]];
    for (const [x, y, k] of fl) {
      const dx = x + Math.round(Math.sin(ph * 2 + k * 1.3) * 0.8);
      art(dx - 1, y - 1, k % 2 ? ["s.s", "sps", ".q."] : ["q.q", "qyq", ".p."]);
      put(dx, y - 1, k % 2 ? "s" : "q");
    }
    // まわりを飛ぶ蜂
    const bx = Math.round(11 + 7 * Math.cos(ph)), by = Math.round(5 + Math.sin(ph * 2));
    const dir = Math.sin(ph) > 0 ? -1 : 1;
    const up = f % 4 < 2;
    part(() => {
      put(bx, by - (up ? 2 : 1), "w"); put(bx - dir, by - (up ? 2 : 1), "v");
      put(bx - dir, by, "y"); put(bx, by, "K"); put(bx + dir, by, "y");
      put(bx - dir, by + 1, "y"); put(bx, by + 1, "K"); put(bx + dir, by + 1, "y");
    });
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return azalea_bush_8bit;
},
function(){
const crepuscular_rays_8bit = (() => {
  // 雲間の天使のはしご　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#4a5078", b: "#6f7aa6", c: "#98a4c8", d: "#c3cde6", e: "#eef2ff", p: "#f5b428", q: "#ffd84a", r: "#fff3a8", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 背面に置く輪郭なしの画素
  function back(x, y, c) {
    post.unshift([Math.round(x), Math.round(y), c, true]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 扇形に降りる光の筋
    const rays = [[-0.72, 0], [-0.36, 1.7], [0, 3.4], [0.36, 5.1], [0.72, 2.5]];
    for (let y = 11; y <= 21; y++) {
      for (let x = 2; x <= 20; x++) {
        const a = Math.atan2(x - 11, y - 5);
        for (const [c, k] of rays) {
          const width = 0.085 * (1 + 0.55 * Math.sin(ph * 2 + k));
          const d = Math.abs(a - c - 0.02 * Math.sin(ph + k)) / width;
          if (d > 1) continue;
          if (y > 19 && (x + y) % 2) continue;
          back(x, y, d < 0.35 && y < 17 ? "r" : y < 18 ? "q" : "p");
        }
      }
    }
    // 雲の切れ目の金色
    const open = Math.round(Math.sin(ph * 2));
    // 左右の厚い雲
    const shade = (nx, ny) => (ny > 0.45 ? "a" : ny > 0.05 ? "b" : nx + ny < -0.75 ? "e" : ny < -0.45 ? "d" : "c");
    const bob = Math.round(Math.sin(ph));
    ell(11, 5, 4, 3, shade);
    ell(5, 8 + (bob > 0 ? 1 : 0), 3, 3, shade);
    ell(17, 8 + (bob < 0 ? 1 : 0), 3, 3, shade);
    ell(7, 7, 3.4, 3.4, shade);
    ell(15, 6.5, 3.6, 3.6, shade);
    art(8, 8, ["..qrrq", "qrwwrrq", ".qrrrq", "..qq.q"]);
    if (open > 0) { put(7, 9, "q"); put(15, 9, "q"); put(11, 12, "q"); }
    for (let k = 0; k < 4; k++) {
      const p = (f / N + k / 4) % 1;
      const c = rays[1 + k % 3][0], y = 19 - p * 6;
      glint(11 + Math.tan(c) * (y - 5), y, "w");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crepuscular_rays_8bit;
},
function(){
const tomahawk_8bit = (() => {
  // 投げ斧トマホーク　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#5a3020", b: "#8a5128", c: "#c4843f", m: "#4d4a5c", n: "#77748a", o: "#a5a2b4", p: "#d3d0dc", w: "#ffffff", r: "#c9281f", t: "#2aa89a", x: "#e8e0d0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 背面に置く輪郭なしの画素
  function back(x, y, c) {
    post.unshift([Math.round(x), Math.round(y), c, true]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    let ang = 0.62, cx = 11, cy = 11;
    if (f < 16) {
      ang += Math.sin(f * TAU / 16) * 0.12;
    } else {
      const u = (f - 16) / 32;
      ang += u * u * (3 - 2 * u) * TAU * 3;
      if (u > 0.12 && u < 0.9) {
        for (let k = 0; k < 9; k++) {
          const a = ang - 0.7 - k * 0.14;
          if (k % 4 === 3) continue;
          back(cx + Math.sin(a) * 9, cy - Math.cos(a) * 9, k < 4 ? "o" : "p");
          back(cx - Math.sin(a) * 8, cy + Math.cos(a) * 8, k < 4 ? "o" : "p");
        }
      }
    }
    const co = Math.cos(ang), si = Math.sin(ang);
    const R = (x, y) => [cx + x * co - y * si, cy + x * si + y * co];
    // 逆回転して部位を判定
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const lx = (x - cx) * co + (y - cy) * si, ly = -(x - cx) * si + (y - cy) * co;
        let c = "";
        if (Math.abs(lx) <= 1.05 && ly >= -8 && ly <= 9) {
          c = ly > 3 ? (Math.floor(ly * 0.9) % 2 ? "a" : "r") : lx < 0 ? "c" : "b";
        }
        if (lx >= 0.6 && lx <= 6.4) {
          const half = 1.7 + Math.max(0, lx - 2) * 0.55;
          const d = ly + 5;
          if (Math.abs(d) <= half) c = lx > 5 ? (d < 0 ? "w" : "p") : lx > 2.6 ? "o" : "n";
        }
        if (lx < -0.6 && lx >= -3.6 && Math.abs(ly + 5) <= (lx + 4.4) * 0.45) c = "n";
        if (c) put(x, y, c);
      }
    }
    // 革紐と羽飾り
    const b = R(-1.5, -2);
    const sw = f < 16 ? Math.round(Math.sin(f * TAU / 16)) : Math.round(-Math.sin((f - 16) / 32 * TAU * 2) * 2);
    const bx = Math.max(5, Math.min(17, Math.round(b[0]))), by = Math.min(15, Math.round(b[1]));
    part(() => {
      line(bx, by, bx - 2 + sw, by + 2, "r");
      line(bx - 2 + sw, by + 2, bx - 2 + sw, by + 4, "x");
      put(bx - 2 + sw, by + 5, "t");
    });
    if (f >= 3 && f < 11) {
      const q = R(6, -7);
      glint(q[0], q[1], "w");
      if (f > 4 && f < 9) { glint(q[0] - 1, q[1], "w"); glint(q[0] + 1, q[1], "w"); glint(q[0], q[1] - 1, "w"); glint(q[0], q[1] + 1, "w"); }
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tomahawk_8bit;
}
]);
