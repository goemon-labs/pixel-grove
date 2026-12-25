window.pixelBatch("4151-8bit",[
function(){
const indian_sari_8bit = (() => {
  // サリー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const p = f * TAU / N, w = Math.round(Math.sin(p) * 1.4), w2 = Math.round(Math.sin(p - 1.4));
    // 後ろになびく垂れ布
    part(() => {
      poly([[11, 10], [16, 10], [19 + w, 14], [21 + w, 19 + w2], [17 + w, 21], [13, 16]], "#e53e9c");
      line(16, 10, 19 + w, 14, "#ffc436");
      line(19 + w, 14, 20 + w, 19 + w2, "#ffc436");
    });
    ell(10, 7, 4.6, 4.4, "#2c1a2c");
    part(() => ell(15, 4.5, 2, 2, "#47283c"));
    part(() => {
      poly([[7, 14], [14, 14], [17, 22], [3, 22]], "#c01f80");
      line(8, 16, 6, 19, "#e53e9c"); line(11, 16, 11, 19, "#8e1462"); line(13, 16, 15, 19, "#8e1462");
      line(4, 20, 16, 20, "#ffc436");
    });
    part(() => {
      rect(8, 12, 6, 2, "#7340b8");
      rect(8, 14, 5, 1, "#eeab7e");
      line(7, 12, 6, 16, "#ffd0a4");
      line(14, 11, 8, 15, "#e53e9c"); line(14, 12, 9, 15, "#ffc436");
    });
    part(() => {
      ell(10, 8, 3.2, 3.2, "#ffd0a4");
      rect(8, 5, 2, 1, "#2c1a2c"); rect(11, 5, 2, 1, "#2c1a2c");
    });
    const blink = f === 30 || f === 31;
    for (const x of [9, 11]) { put(x, 8, OUT); if (!blink) put(x, 7, OUT); }
    put(10, 6, "#d02432"); put(10, 10, "#d02432");
    put(6, 9, "#ffe36a"); put(14, 9, "#ffe36a");
    const gl = [[20, 7], [4, 17], [20, 11], [4, 8]];
    if (f % 12 < 5) spark(gl[(f / 12) | 0][0], gl[(f / 12) | 0][1], 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return indian_sari_8bit;
},
function(){
const tailcoat_8bit = (() => {
  // 燕尾服　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const sw = Math.round(Math.sin(p)), sw2 = Math.round(Math.sin(p - 1.2));
    part(() => {
      poly([[7, 12], [11.5, 12], [9 + sw, 20], [6 + sw, 23]], "#3b354c");
      poly([[13, 12], [17.5, 12], [18 + sw2, 23], [15 + sw2, 20]], "#262031");
    });
    part(() => {
      poly([[8, 4], [8, 9], [6, 14], [3, 14], [4, 8]], "#5a5574");
      poly([[16, 4], [16, 9], [18, 14], [22, 14], [20, 8]], "#3b354c");
      rect(3, 15, 3, 1, "#ffffff"); rect(19, 15, 3, 1, "#dde3f2");
    });
    part(() => {
      poly([[8, 3], [17, 3], [18, 6], [16, 14], [8, 14], [7, 6]], "#3b354c");
      rect(14, 5, 3, 9, "#262031");
    });
    poly([[9, 3], [16, 3], [12.5, 13]], "#f4f6fd");
    line(8, 4, 11, 12, "#8a87a8"); line(16, 4, 13, 12, "#5a5574");
    art(10, 4, ["rr.rr", "rrdrr", "r...r"], { r: "#ffffff", d: "#8a93ac" });
    put(10, 7, "#8a93ac"); put(11, 6, "#8a93ac"); put(13, 6, "#8a93ac"); put(14, 7, "#8a93ac");
    put(12, 9, "#5d6580"); put(12, 11, "#5d6580");
    part(() => art(6, 7, [".r.", "rdr", ".r."], { r: "#ee4640", d: "#a3162a" }));
    for (const b of [[10, 13], [14, 13]]) put(b[0], b[1], "#ffc436");
    const bt = [[10, 13], [14, 13]][((f / 12) | 0) % 2];
    if (f % 12 < 5) spark(bt[0], bt[1], 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tailcoat_8bit;
},
function(){
const jinbei_wear_8bit = (() => {
  // 甚平　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const sw = Math.round(Math.sin(p)), sw2 = Math.round(Math.sin(p - 1.2));
    part(() => {
      poly([[7, 16], [18, 16], [19 + sw2, 22.5], [14 + sw2, 22.5], [12.5, 19], [11, 22.5], [6 + sw2, 22.5]], "#23408c");
    });
    part(() => {
      poly([[8, 3], [2.5, 8 + sw], [3, 12 + sw], [8, 11]], "#5a98ea");
      poly([[17, 3], [22.5, 8 - sw2], [22, 12 - sw2], [17, 11]], "#3567c4");
    });
    part(() => poly([[8, 3], [18, 3], [18, 16], [7, 16]], "#3567c4"));
    poly([[10, 3], [16, 3], [13, 8]], "#111937");
    line(9, 3, 16, 12, "#ffffff"); line(10, 3, 17, 12, "#ffffff");
    line(16, 3, 13, 7, "#dde3f2"); line(15, 3, 13, 6, "#dde3f2");
    for (const q of [[9, 7], [10, 11], [8, 14], [12, 13], [16, 14], [5, 9 + sw], [20, 9 - sw2], [9, 19], [16, 19]]) {
      put(q[0], q[1], "#ffffff");
    }
    for (const q of [[9, 10], [13, 15]]) { put(q[0], q[1], "#a5d2ff"); }
    put(15, 11, "#ffc436"); put(16, 12, "#ffc436");
    line(15, 12, 14 + sw, 15, "#ffffff"); line(16, 13, 17 + sw2, 15, "#ffffff");
    const o = f % 24;
    if (o < 12) for (let i = 0; i < 3; i++) dot(2 + o / 4 + i, 17 + (i === 1 ? -1 : 0), "#5a98ea");
    const o2 = (f + 12) % 24;
    if (o2 < 12) for (let i = 0; i < 3; i++) dot(18 + o2 / 5 + i, 3 + (i === 1 ? -1 : 0), "#5a98ea");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jinbei_wear_8bit;
},
function(){
const cats_cradle_8bit = (() => {
  // あやとり　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const A = [[[7, 5], [12, 5], [17, 5]], [[7, 17], [12, 17], [17, 17]], [[7, 5], [12, 11], [17, 17]], [[17, 5], [12, 11], [7, 17]]];
    const B = [[[7, 9], [12, 3], [17, 9]], [[7, 13], [12, 19], [17, 13]], [[7, 5], [12, 11], [17, 5]], [[17, 17], [12, 11], [7, 17]]];
    const ease = t => t * t * (3 - 2 * t);
    const m = f < 18 ? 0 : f < 24 ? ease((f - 17) / 7) : f < 42 ? 1 : 1 - ease((f - 41) / 7);
    const wig = m > 0 && m < 1 ? (f % 2) : 0;
    for (const s of [-1, 1]) {
      const X = (v, w) => s < 0 ? v : 24 - v - (w || 1) + 1;
      const skin = s < 0 ? "#ffd0a4" : "#eeab7e";
      part(() => {
        rect(X(3, 3), 6, 3, 13, skin);
        rect(X(3, 4), 19, 4, 2, s < 0 ? "#3567c4" : "#35994a");
        rect(X(3, 3), 21, 3, 1, skin);
      });
      [5, 9, 13, 17].forEach((y, i) => {
        const d = i % 2 ? wig : -wig;
        part(() => rect(X(4, 3), y + d, 3, 2, skin));
      });
    }
    A.forEach((a, i) => {
      const q = a.map((v, j) => [v[0] + (B[i][j][0] - v[0]) * m, v[1] + (B[i][j][1] - v[1]) * m]);
      line(q[0][0], q[0][1], q[1][0], q[1][1], "#d02432", dot);
      line(q[1][0], q[1][1], q[2][0], q[2][1], "#d02432", dot);
    });
    for (const y of [5, 9, 13, 17]) { dot(7, y, "#ee4640"); dot(17, y, "#ee4640"); }
    if (f >= 24 && f < 29) spark(12, 8, 1);
    if (f < 5) spark(12, 20, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cats_cradle_8bit;
},
function(){
const stilts_takeuma_8bit = (() => {
  // 竹馬　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const s = Math.sin(f * TAU / N);
    [[5, 1, Math.max(0, s)], [17, -1, Math.max(0, -s)]].forEach(q => {
      const x = q[0], d = q[1], l = Math.round(q[2] * 3);
      part(() => {
        rect(x, 6 - l, 1, 16, "#b6e04a");
        rect(x + 1, 6 - l, 1, 16, "#8cc232");
        rect(x + 2, 6 - l, 1, 16, "#5f9424");
        for (const y of [8, 12, 19]) { rect(x, y - l, 3, 1, "#3f6a1c"); rect(x, y + 1 - l, 2, 1, "#e4f79a"); }
      });
      const in_ = d > 0 ? x + 3 : x - 4;
      part(() => {
        rect(in_, 14 - l, 4, 2, "#d02432");
        rect(in_, 14 - l, 4, 1, "#ff8a72");
        rect(d > 0 ? in_ : in_ + 2, 16 - l, 2, 1, "#a3162a");
        rect(x, 14 - l, 3, 1, "#e8d4a0"); rect(x, 16 - l, 3, 1, "#e8d4a0");
      });
    });
    for (const q of [[5, (f + 24) % 48], [17, f]]) {
      const t = q[1];
      if (t < 8) {
        const r = 1 + (t >> 2);
        for (const d of [-1, 1]) { dot(q[0] + 1 + d * (2 + r), 21 - (t >> 2), "#c8ac72"); dot(q[0] + 1 + d * (1 + r), 22, "#a88a54"); }
      }
    }
    if (f % 24 > 6 && f % 24 < 12) spark(f < 24 ? 18 : 6, 6, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stilts_takeuma_8bit;
},
function(){
const ohajiki_marbles_8bit = (() => {
  // おはじき　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const ease = t => t * t * (3 - 2 * t);
    let slide = 0, push = 0;
    if (f >= 10 && f < 19) slide = Math.pow((f - 9) / 10, 0.7);
    else if (f >= 19 && f < 32) slide = 1;
    else if (f >= 32) slide = 1 - ease((f - 31) / 17);
    if (f >= 19 && f < 27) push = 1 - Math.pow(1 - (f - 18) / 9, 2);
    else if (f >= 27 && f < 32) push = 1;
    else if (f >= 32) push = 1 - ease((f - 31) / 17);
    const disc = (x, y, base, lo, stripe) => {
      x = Math.round(x); y = Math.round(y);
      part(() => art(x - 3, y - 3, [
        "..bbb..",
        ".bwbbb.",
        "bwbbbsb",
        "bbsssbl",
        "bsbbbbl",
        ".bbbll.",
        "..lll.."
      ], { b: base, l: lo, s: stripe, w: "#ffffff" }));
    };
    disc(6, 6, "#ffc436", "#cf8d1e", "#d02432");
    disc(18, 18, "#35994a", "#1f6a3a", "#ffe36a");
    disc(15 + push * 4, 9 - push * 3, "#3567c4", "#23408c", "#ffe36a");
    disc(8 + slide * 3, 15 - slide * 3, "#d02432", "#a3162a", "#fff6bc");
    const pull = f < 7 ? f / 7 : f < 10 ? 1 : f < 12 ? -1 : f < 18 ? -0.5 : 0;
    const d = Math.round(pull);
    part(() => {
      rect(2, 20, 6, 2, "#eeab7e");
      line(4 - d, 20 + Math.max(0, d), 5 - d, 19 + Math.max(0, d), "#ffd0a4");
      put(6 - d, 19 + Math.max(0, d), "#ffe8cc");
    });
    if (f >= 19 && f < 25) spark(12, 9, f < 22 ? 2 : 1);
    if (f >= 10 && f < 16) for (let k = 0; k < 3; k++) dot(4 + k + (f - 10) / 2, 15 - (f - 10) / 2, "#8f9cc2");
    if (f % 24 < 4) spark(f < 24 ? 5 : 19, f < 24 ? 4 : 17, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ohajiki_marbles_8bit;
},
function(){
const electric_coffee_mill_8bit = (() => {
  // 電動コーヒーミル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }

  function scene(f) {
    const run = f < 40, t = run ? f / 40 : 1 - (f - 40) / 8;
    const jx = run && f % 4 >= 2 ? 1 : 0;
    part(() => poly([[6, 5], [19, 5], [16.5, 11], [8.5, 11]], "#d2f0f8"));
    const top = 6 + Math.round(t * 3);
    for (let y = top; y <= 10; y++) {
      for (let x = 8 + (y > 8 ? 1 : 0); x <= 16 - (y > 8 ? 1 : 0); x++) {
        const k = (x + y * 2 + (run && y <= top + 1 ? f >> 1 : 0)) % 4;
        put(x + jx, y, k === 0 ? "#4a2416" : k === 2 ? "#cf8644" : "#8a4a22");
      }
    }
    part(() => { rect(6 + jx, 3, 13, 2, "#3b354c"); rect(7 + jx, 3, 11, 1, "#8a87a8"); });
    part(() => {
      rect(6, 12, 13, 10, "#3b354c");
      rect(6, 12, 2, 10, "#5a5574");
      rect(17, 12, 2, 10, "#262031");
      rect(8, 13, 7, 1, "#bcc4d6");
    });
    put(17, 13, run && f % 8 < 6 ? "#6cff8a" : "#1f6a3a");
    rect(8, 15, 9, 6, "#8fb4cc");
    const h = 1 + Math.round(t * 3);
    for (let j = 0; j < h; j++) rect(8 + Math.max(0, j - h + 3) + (h - 1 - j > 1 ? 0 : 1), 20 - j, 9 - 2 * Math.max(0, j - h + 3) - (h - 1 - j > 1 ? 0 : 2), 1, j % 2 ? "#a25a2a" : "#713a1e");
    if (run) for (let y = 15; y <= 20 - h; y++) if ((y - f + 48) % 3 < 2) put(12 + ((y + f) % 2), y, "#713a1e");
    line(9, 15, 9, 18, "#ffffff");
    if (run && f % 4 < 2) { dot(3, 14, "#8a93ac"); dot(4, 17, "#8a93ac"); dot(21, 14, "#8a93ac"); dot(20, 17, "#8a93ac"); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return electric_coffee_mill_8bit;
},
function(){
const handy_fan_8bit = (() => {
  // ハンディ扇風機　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    part(() => {
      rect(8, 16, 4, 6, "#d98296");
      rect(8, 16, 1, 6, "#f2a9b6");
      rect(11, 16, 1, 6, "#b75a74");
      put(10, 18, "#ffd6dc"); put(10, 19, "#ffd6dc");
    });
    part(() => ell(10, 10, 7.4, 7.4, (x, y) => x + y < 18 ? "#f2a9b6" : x + y > 23 ? "#b75a74" : "#d98296"));
    ell(10, 10, 5.6, 5.6, "#404a70");
    const a = f * TAU / 12;
    for (let y = 5; y <= 15; y++) {
      for (let x = 5; x <= 15; x++) {
        const r = Math.hypot(x - 10, y - 10);
        if (r > 5.2) continue;
        let u = (Math.atan2(y - 10, x - 10) - a - r * 0.12) % (TAU / 3);
        if (u < 0) u += TAU / 3;
        if (u < 0.9) put(x, y, u < 0.35 ? "#ffffff" : "#a6d6e8");
        else if (u < 1.25) put(x, y, "#6f86b4");
      }
    }
    part(() => { ell(10, 10, 1.8, 1.8, "#f2a9b6"); put(9, 9, "#ffffff"); });
    [[5, 0], [10, 5], [15, 2]].forEach((w, i) => {
      const o = (f + w[1]) % 8;
      for (let k = 0; k < 3; k++) {
        const x = 17 + (i === 1 ? 1 : 0) + o / 2 + k;
        dot(x, w[0] + (k === 2 ? -1 : 0), k === 2 ? "#a6d6e8" : "#3b87bc");
      }
    });
    if (f % 24 < 5) spark(4, 4, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return handy_fan_8bit;
},
function(){
const rice_polisher_8bit = (() => {
  // 家庭用精米機　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const run = f < 40, t = run ? f / 40 : 1 - (f - 40) / 8;
    part(() => poly([[6, 5], [19, 5], [17, 10], [8, 10]], "#d2f0f8"));
    const top = 5 + Math.round(t * 3);
    for (let y = top; y <= 9; y++) {
      for (let x = y > 7 ? 9 : 8; x <= (y > 7 ? 15 : 16); x++) {
        put(x, y, (x + y * 2 + (run ? f >> 2 : 0)) % 3 === 0 ? "#b9843a" : y === top ? "#f4d084" : "#dcac54");
      }
    }
    part(() => { rect(7, 3, 11, 2, "#dde3f2"); rect(8, 3, 9, 1, "#ffffff"); });
    part(() => {
      rect(5, 11, 15, 11, "#dde3f2");
      rect(5, 11, 15, 1, "#ffffff");
      rect(5, 11, 2, 11, "#ffffff");
      rect(18, 11, 2, 11, "#bcc5dc");
    });
    rect(7, 13, 8, 2, "#263a54");
    for (let i = 0; i < 4; i++) put(7 + i * 2, 13, run && ((f >> 2) % 4) >= i ? "#7cf0ff" : "#4a6a88");
    rect(16, 13, 2, 2, run && f % 8 < 6 ? "#38d060" : "#1f6a3a");
    if (run && f % 8 < 6) put(16, 13, "#d8ffd8");
    rect(7, 16, 11, 5, "#52708e");
    const h = 1 + Math.round(t * 3);
    for (let j = 0; j < h; j++) {
      const in_ = Math.max(0, j - h + 3) + (j === h - 1 ? 1 : 0);
      rect(7 + in_, 20 - j, 11 - in_ * 2, 1, "#ffffff");
    }
    if (run) for (let y = 16; y <= 20 - h; y++) if ((y - f + 48) % 3 < 2) put(12, y, "#f4f6fd");
    rect(10, 15, 5, 1, "#8a93ac");
    if (f % 24 < 5) spark(5, 12, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rice_polisher_8bit;
},
function(){
const yuzu_tea_8bit = (() => {
  // ゆず茶　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    part(() => { rect(16, 11, 4, 6, "#a6d6e8"); rect(16, 13, 2, 2, "#4a7aa0"); });
    part(() => {
      poly([[3, 10], [18, 10], [18, 18], [14, 22], [7, 22], [3, 18]], "#a6d6e8");
    });
    poly([[4, 11], [17, 11], [17, 18], [14, 21], [7, 21], [4, 18]], (x, y) => x < 8 ? "#ffca36" : x > 13 || y > 18 ? "#d8860c" : "#f4ac18");
    rect(4, 10, 13, 2, "#ffe680");
    line(3, 9, 17, 9, "#ffffff");
    for (let i = 0; i < 4; i++) {
      const a = p + i * TAU / 4;
      const x = Math.round(10 + Math.cos(a) * 4.6), y = Math.round(15 + Math.sin(a) * 2.6);
      rect(x, y, 2, 1, "#fffbc0"); put(x + (Math.cos(a) > 0 ? 1 : 0), y + 1, "#ffe83a");
    }
    line(5, 13, 5, 17, "#ffffff");
    part(() => { line(21, 14, 20, 19, "#a25a2a"); line(22, 14, 21, 18, "#cf8644"); });
    part(() => { ell(19.5, 20.5, 2.2, 1.6, "#cf8644"); put(19, 20, "#ffc436"); put(20, 20, "#ffc436"); });
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const len = Math.round(Math.sin(t * Math.PI) * 3) + 1;
      for (let j = 0; j < len; j++) {
        const y = 6 - Math.round(t * 3) + 1 - j;
        if (y < 7) dot(6 + k * 4 + Math.round(Math.sin(j * 1.4 - p * 3 + k * 2)), y, j % 2 ? "#c3cce6" : "#8f9cc2");
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yuzu_tea_8bit;
}
]);
