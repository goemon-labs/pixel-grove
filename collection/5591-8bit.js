window.pixelBatch("5591-8bit",[
function(){
const incline_cart_8bit = (() => {
  // 斜面の台車実験　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 33) % N;
    const at = d => 9 + d * 0.5;
    // 支えと床
    rect(4, 11, 3, 10, "#8a5422"); line(4, 13, 6, 19, "#5a3414");
    rect(3, 21, 19, 1, "#98a0bc");
    // 斜面
    for (let x = 3; x <= 21; x++) {
      const y = Math.round(at(x - 3));
      put(x, y, "#f8cc84"); put(x, y + 1, "#e0a454"); put(x, y + 2, "#ba7a34");
    }
    const u = Math.min(1, t / 36);
    const dist = u * u * 11;
    // 通った位置の印
    for (let k = 0; k <= 3; k++) {
      const uk = k / 4;
      if (t >= uk * 36) { const d = 3 + uk * uk * 11; put(3 + d, at(d) + 1, "#1a48a0"); }
    }
    // 台車
    if (t < 44 || t % 2 === 0) {
      const d = t >= 44 ? 0 : dist;
      const x = Math.round(4 + d);
      const y = i => Math.round(at(x + i - 3));
      for (let i = 0; i < 7; i++) rect(x + i, y(i) - 5, 1, 2, "#f0483c");
      for (let i = 0; i < 7; i++) put(x + i, y(i) - 5, "#ff8a70");
      rect(x + 2, y(2) - 7, 3, 2, "#eeb818");
      for (const i of [0, 5]) { rect(x + i, y(i) - 3, 2, 2, "#2c2c40"); put(x + i + (Math.floor(d * 2) % 2), y(i) - 3, "#ccd2e6"); }
      if (t > 14 && t < 44) {
        for (let k = 0; k < 2; k++) line(x - 2, y(0) - 6 + k * 2, x - 2 - u * 3, y(0) - 7.5 + k * 2, "#5c8ae0", fx);
      }
    }
    if (t >= 36 && t < 42) spark(20, 10, t < 39 ? 2 : 1, "#f5bb32");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return incline_cart_8bit;
},
function(){
const vyshyvanka_shirt_8bit = (() => {
  // 刺繍シャツのヴィシヴァンカ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 3; y <= 21; y++) {
      for (let x = 3; x <= 21; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 36) % N;
    const sway = Math.round(Math.sin(f / N * TAU * 2));
    // 袖と身頃
    poly([[8, 4], [5, 7], [2.5, 18], [6, 19], [9, 10]], "#f8ecce");
    poly([[17, 4], [20, 7], [22.5, 18], [19, 19], [16, 10]], "#e6d4ae");
    rect(8, 4, 10, 8, "#f8ecce");
    rect(7, 12, 11, 10, "#f8ecce");
    rect(16, 12, 2, 10, "#e6d4ae");
    line(8, 9, 8, 12, "#c4ac88"); line(16, 9, 16, 12, "#c4ac88");
    line(7, 10, 6, 18, "#8c7458"); line(17, 10, 18, 18, "#8c7458");
    rect(10, 3, 5, 2, "#8c7458"); put(12, 5, "#8c7458");
    // 刺繍(下の段から順に浮かぶ)
    const stitch = (x, y, c) => {
      if (t < 38 && y < 22 - t * 0.55) { put(x, y, "#c4ac88"); return; }
      put(x, y, t < 38 && y < 22 - t * 0.55 + 1.5 ? "#ff8a70" : c);
    };
    const R = "#c4182c", B = "#1c1420";
    for (let y = 6; y <= 16; y++) { stitch(10, y, y % 2 ? R : B); stitch(14, y, y % 2 ? R : B); }
    for (let y = 7; y <= 16; y++) stitch(11 + (y % 4 === 3 ? 1 : y % 4 === 1 ? 1 : y % 4 === 0 ? 0 : 2), y, R);
    for (let x = 7; x <= 17; x++) { stitch(x, 18, R); stitch(x, 19, x % 2 ? R : B); stitch(x, 20, x % 2 ? B : R); }
    for (const [x, y] of [[6, 9], [18, 9]]) {
      stitch(x, y - 1, R); stitch(x - 1, y, R); stitch(x, y, B); stitch(x + 1, y, R); stitch(x, y + 1, R);
    }
    for (const x of [3, 4, 5, 19, 20, 21]) { stitch(x, 15, R); stitch(x, 16, x % 2 ? B : R); }
    // 結び紐と房
    for (const s of [-1, 1]) {
      const x = 12 + s * 2 + sway;
      line(12, 6, x, 10, "#d8242c");
      rect(x, 11, 1, 2, "#f0483c"); put(x, 10, "#ffd23a");
    }
    if (t >= 38 && t < 46) { spark(4, 4, 1, "#f5bb32"); spark(20, 4, 1, "#f5bb32"); }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return vyshyvanka_shirt_8bit;
},
function(){
const overheat_gauge_8bit = (() => {
  // 武器の過熱ゲージ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function ease(a, b, v) { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 20) % N;
    const rise = ease(0, 26, t), cool = ease(34, 47, t);
    const level = Math.max(0.12, Math.min(1, 0.12 + rise * 0.88 - cool * 0.88));
    const hot = t >= 24 && t < 37, blue = t >= 37;
    const x = hot && f % 2 ? 9 : 8;
    // 銃身
    rect(x - 4, 3, 9, 3, "#8890ac");
    rect(x - 3, 6, 7, 13, "#8890ac");
    rect(x - 4, 19, 9, 3, "#8890ac");
    rect(x - 3, 3, 2, 19, "#c4cce0");
    rect(x + 3, 6, 1, 13, "#545a78"); rect(x + 4, 3, 1, 3, "#545a78"); rect(x + 4, 19, 1, 3, "#545a78");
    rect(x - 1, 3, 3, 1, "#0a0a14");
    // 目盛り窓
    rect(x - 2, 7, 5, 11, "#14101e");
    const top = Math.round(18 - level * 11);
    for (let y = top; y <= 17; y++) {
      const h = (18 - y) / 11;
      let r = blue ? ["#1c58b8", "#3c9ae8", "#a4e4ff"] : h > 0.72 ? ["#9c1020", "#e42c28", "#ff8a6a"] : h > 0.45 ? ["#b04808", "#f87c14", "#ffc060"] : ["#b88408", "#ffc820", "#fff08c"];
      if (hot && f % 4 < 2) r = [r[1], r[2], "#ffffff"];
      rect(x - 1, y, 3, 1, r[1]); put(x - 1, y, r[2]); put(x + 1, y, r[0]);
    }
    // 右側の火の印
    const F = hot && f % 6 < 4 ? ["#e4281c", "#ff9a1c", "#fff08c"] : blue ? ["#1c4a78", "#2c6aa0", "#58a0d0"] : ["#4a3040", "#6a4450", "#8a6060"];
    const flame = ["...x....", "...xx...", ".x.xxx..", ".xxxxxx.", "xxxoxxxx", "xxooxxxx", "xxowooxx", ".xowwox.", "..xxxx.."];
    flame.forEach((row, j) => {
      for (let i = 0; i < 8; i++) if (row[i] !== ".") put(14 + i, 13 + j, F["xow".indexOf(row[i])]);
    });
    // 煙と冷却
    const smoke = ease(24, 30, t) - ease(40, 46, t);
    if (smoke > 0.1) {
      for (let k = 0; k < 3; k++) {
        const u = ((f + k * 8) % 24) / 24;
        const r = (0.6 + u * 1.6) * smoke;
        ell(17 + Math.sin(u * TAU + k) * 1.5 + u, 10 - u * 6, r, r, u < 0.5 ? "#7c7c94" : "#d4d4e0");
      }
      if (f % 8 < 4) spark(14, 4, 1, "#ff6a26");
    } else {
      line(17, 4, 17, 10, "#58b8ff"); line(14, 7, 20, 7, "#58b8ff");
      for (const [a, b] of [[15, 5], [19, 5], [15, 9], [19, 9]]) put(a, b, "#a4e4ff");
      put(17, 7, "#ffffff");
      if (blue) spark(21, 3, 1, "#58b8ff");
    }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return overheat_gauge_8bit;
},
function(){
const retiarius_net_8bit = (() => {
  // 闘士の重り付き投網　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const p = f / N;
    const open = 0.5 + 0.5 * Math.cos(p * TAU);
    const spin = p * TAU + Math.sin(p * TAU) * 1.2;
    const R = 4.5 + open * 4, cy = 11 + Math.round(1 - open), tw = (1 - open) * 2.4;
    const at = (k, u) => {
      const a = k / 8 * TAU + spin + tw * u;
      return [11 + Math.cos(a) * R * u, cy + Math.sin(a) * R * u * (0.75 + (1 - open) * 0.2)];
    };
    for (let k = 0; k < 8; k++) {
      for (const u of [0.55, 1]) {
        const a = at(k, u), m = at(k + 0.5, u * 0.92), b = at(k + 1, u);
        const c = u === 1 ? "#a87838" : "#d8ac60";
        line(a[0], a[1], m[0], m[1], c, fx); line(m[0], m[1], b[0], b[1], c, fx);
      }
      const e = at(k, 1);
      line(11, cy, e[0], e[1], "#a87838", fx);
    }
    // 引き綱と手
    const mx = 16 + Math.sin(p * TAU * 2);
    line(11, cy, mx, 17, "#6a4420", fx); line(mx, 17, 19, 20, "#6a4420", fx);
    rect(18, 19, 3, 3, "#d98a5c"); put(18, 19, "#f4b786");
    ell(11, cy, 1, 1, "#f8dc98");
    // 鉛玉
    for (let k = 0; k < 8; k++) {
      const b = at(k, 1);
      const x = Math.min(20, Math.round(b[0] - 0.5)), y = Math.round(b[1] - 0.5);
      rect(x, y, 2, 2, "#7c82a0"); put(x, y, "#eef2ff"); put(x + 1, y + 1, "#4c506c");
    }
    if (open > 0.6) {
      for (let i = 0; i < 4; i++) {
        const a = spin * 1.5 + i * 0.09;
        fx(11 + Math.cos(a) * 10, cy + Math.sin(a) * 8.5, "#8aa8d8");
        fx(11 - Math.cos(a) * 10, cy - Math.sin(a) * 8.5, "#8aa8d8");
      }
    }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return retiarius_net_8bit;
},
function(){
const capillary_net_8bit = (() => {
  // 網目の毛細血管　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const col = x => ["#c4202c", "#b02864", "#7c34ac", "#4448c4", "#1c64c8"][Math.max(0, Math.min(4, Math.floor((x - 4) / 3.4)))];
    const light = x => ["#ff7a6a", "#f880ac", "#c488e8", "#8c98f8", "#6cb8ff"][Math.max(0, Math.min(4, Math.floor((x - 4) / 3.4)))];
    const routes = [
      [[3, 12], [6, 11], [8, 6], [13, 4], [17, 7], [19, 12], [21, 12]],
      [[3, 12], [7, 12], [10, 10], [13, 13], [17, 11], [21, 12]],
      [[3, 12], [6, 13], [8, 18], [13, 20], [17, 17], [19, 12], [21, 12]]
    ];
    const twigs = [[[8, 6], [4, 4]], [[13, 4], [18, 3]], [[17, 7], [21, 5]], [[8, 18], [4, 20]], [[13, 20], [15, 21]], [[17, 17], [21, 19]], [[10, 10], [13, 4]], [[13, 13], [13, 20]]];
    const draw = (a, b) => line(a[0], a[1], b[0], b[1], null, (x, y) => put(x, y, col(x)));
    for (const tw of twigs) draw(tw[0], tw[1]);
    for (const r of routes) for (let i = 0; i < r.length - 1; i++) draw(r[i], r[i + 1]);
    rect(3, 11, 2, 3, "#c4202c"); rect(20, 11, 2, 3, "#1c64c8");
    // 流れる血球
    routes.forEach((r, j) => {
      for (let k = 0; k < 2; k++) {
        const u = (f / N + k / 2 + j * 0.17) % 1;
        const n = r.length - 1, i = Math.min(n - 1, Math.floor(u * n)), v = u * n - i;
        const x = Math.round(r[i][0] + (r[i + 1][0] - r[i][0]) * v), y = Math.round(r[i][1] + (r[i + 1][1] - r[i][1]) * v);
        rect(x, y - 1, 2, 2, light(x)); put(x, y - 1, "#ffffff");
      }
    });
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return capillary_net_8bit;
},
function(){
const crokinole_8bit = (() => {
  // 指ではじくクロキノール盤　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 6) % N;
    ell(12, 14, 9.3, 7.6, "#4e2010");
    ell(12, 12, 9.3, 7.6, "#78361a");
    ell(12, 12, 8, 6.3, "#f2c87a");
    ell(12, 12, 5.6, 4.3, "#b87c36");
    ell(12, 12, 4.6, 3.4, "#f2c87a");
    rect(11, 11, 3, 2, "#14060a");
    // 杭
    const peg = i => {
      const a = i / 8 * TAU + TAU / 16;
      let x = Math.round(12 + Math.cos(a) * 4.4);
      const y = Math.round(12 + Math.sin(a) * 3.4);
      if (i === 0 && t >= 22 && t < 28) x += t % 2;
      put(x, y - 1, "#ffffff"); put(x, y, "#8a8ea8");
    };
    for (let i = 4; i < 8; i++) peg(i);
    // 円盤の軌道
    let x = 12, y = 12;
    if (t < 8 || t >= 42) { x = 7; y = 18; }
    else if (t < 15) { const u = (t - 8) / 7; x = 7 + u * 2.5; y = 18 - u * 4; }
    else if (t < 24) { const u = (t - 15) / 9; x = 9.5 + u * 5; y = 14 - u * 3; }
    else if (t < 30) { const u = (t - 24) / 6; x = 14.5 - u * 2.5; y = 11 + u; }
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < 4; i++) peg(i);
    if (t >= 33 && t < 42) { rect(11, 11, 3, 2, "#20409a"); }
    else { rect(x - 1, y - 1, 3, 2, "#4c90f0"); put(x - 1, y - 1, "#e4f2ff"); rect(x - 1, y + 1, 3, 1, "#1c3a8c"); }
    // ほかの円盤
    for (const [a, b] of [[6, 9], [17, 15]]) { rect(a - 1, b - 1, 3, 2, "#f04a3c"); rect(a - 1, b + 1, 3, 1, "#8c141e"); }
    // 指
    if (t < 11 || t >= 42) {
      const k = t >= 8 && t < 11 ? 1 : 0;
      rect(3, 20, 3, 2, "#d98a5c");
      line(4 + k, 20 - k, 5 + k, 19 - k, "#ffd9ac");
      line(6, 21, 9, 21, "#f4b786");
    }
    if (t >= 11 && t < 15) line(x - 3, y + 2, x - 5, y + 5, "#ffffff", fx);
    if (t >= 22 && t < 26) spark(17, 10, t < 24 ? 2 : 1, "#f5bb32");
    if (t >= 33 && t < 42) { spark(12, 5, t < 37 ? 2 : 1, "#f5bb32"); spark(5, 5, 1, "#f5bb32"); spark(20, 5, 1, "#f5bb32"); }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crokinole_8bit;
},
function(){
const barber_chair_8bit = (() => {
  // 理髪店の昇降椅子　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function ease(a, b, v) { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 22) % N;
    const rise = Math.round((ease(2, 16, t) - ease(34, 46, t)) * 2);
    const rec = ease(17, 25, t) - ease(27, 34, t);
    const pump = t >= 2 && t < 16 && t % 6 < 3;
    const sy = 15 - rise;
    // 台座と足踏み
    ell(11, 20.5, 6, 1.3, "#9aa4c0");
    rect(7, 20, 8, 1, "#d4dcf0");
    rect(10, sy + 2, 3, 19 - sy - 2, "#d4dcf0"); rect(12, sy + 2, 1, 19 - sy - 2, "#60688a");
    line(12, 18, 17, pump ? 20 : 18, "#9aa4c0"); rect(17, pump ? 20 : 18, 3, 1, "#60688a");
    // 背もたれと頭当て
    const tx = 6 - Math.round(rec * 3), ty = sy - 8 + Math.round(rec * 2);
    for (let i = 0; i < 3; i++) line(7 + i, sy - 1, tx + i, ty, ["#dc3438", "#b01a28", "#7c0e1c"][i]);
    line(tx + 1, ty, tx + 1, ty - 1, "#9aa4c0");
    rect(tx - 1, ty - 3, 5, 2, "#dc3438"); put(tx, ty - 3, "#ff7a6a");
    // 座面
    rect(6, sy, 12, 2, "#dc3438"); rect(6, sy, 12, 1, "#ff7a6a");
    rect(6, sy + 2, 12, 1, "#d4dcf0");
    // 足置き
    const fy = sy + 4 - Math.round(rec * 2);
    line(17, sy + 1, 19, fy, "#b01a28"); rect(18, fy + 1, 4, 1, "#d4dcf0");
    // 肘掛け
    rect(10, sy - 3, 1, 3, "#60688a"); rect(15, sy - 3, 1, 3, "#60688a");
    rect(9, sy - 4, 8, 1, "#ffffff"); rect(9, sy - 5, 7, 1, "#b01a28");
    if (t >= 2 && t < 16) {
      for (const x of [3, 20]) { const y = sy - 2 - (t % 4) / 2; line(x, y, x, y + 3, "#5c8ae0", fx); fx(x - 1, y + 1, "#5c8ae0"); fx(x + 1, y + 1, "#5c8ae0"); }
    }
    if (t >= 38 || t < 2) spark(18, 5, 2, "#58b8ff");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barber_chair_8bit;
},
function(){
const hk_milk_tea_8bit = (() => {
  // 香港の布こしミルクティー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 3; y <= 21; y++) {
      for (let x = 3; x <= 21; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const p = f / N, bob = Math.round(Math.sin(p * TAU * 2) * 0.5 + 0.5);
    // 布こし袋と持ち手
    poly([[3, 4 + bob], [12, 4 + bob], [10, 7 + bob], [8.5, 10 + bob], [6.5, 10 + bob], [5, 7 + bob]], "#e4d0a4");
    rect(7, 8 + bob, 2, 2, "#84461c"); rect(6, 7 + bob, 4, 1, "#c4985c");
    put(5, 5 + bob, "#f8ecd0"); put(5, 6 + bob, "#f8ecd0");
    rect(3, 3 + bob, 10, 1, "#d4dcf0"); rect(5, 3 + bob, 6, 1, "#82280a");
    line(13, 3 + bob, 17, 3, "#8a4c20"); rect(18, 3, 2, 2, "#f4b786");
    // 琺瑯の壺
    rect(5, 17, 6, 5, "#dce2f2"); rect(6, 17, 1, 5, "#ffffff"); rect(10, 17, 1, 5, "#b0b8d4");
    rect(5, 20, 6, 1, "#2c5ab0");
    put(3, 17, "#b0b8d4"); put(3, 18, "#b0b8d4"); put(4, 19, "#b0b8d4");
    rect(4, 16, 8, 1, "#2c5ab0"); rect(5, 16, 6, 1, "#82280a");
    // 落ちる紅茶
    for (let y = 11 + bob; y <= 16; y++) {
      put(7, y, (y - f) % 3 === 0 ? "#ffc060" : "#e07c24");
      put(8, y, (y - f) % 3 === 1 ? "#e07c24" : "#b84c12");
    }
    if (f % 6 < 3) { fx(4, 14, "#e07c24"); fx(11, 14, "#b84c12"); }
    // カップ
    rect(14, 15, 7, 5, "#dce2f2"); rect(15, 15, 1, 5, "#ffffff"); rect(15, 20, 5, 1, "#b0b8d4");
    put(21, 16, "#b0b8d4"); put(21, 18, "#b0b8d4");
    rect(14, 18, 7, 1, "#c4202c");
    rect(14, 14, 7, 2, "#b87c48");
    const w = 1 + Math.floor((f % 24) / 24 * 6);
    rect(17 - (w >> 1), 14, w, 1, "#f0cc98");
    if (w > 3) rect(16, 14, 2, 1, "#fce8c4");
    rect(13, 21, 9, 1, "#d4d8ea");
    // 湯気
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      for (let i = 0; i < 3; i++) {
        const y = Math.round(12 - u * 4 - i);
        fx(15 + k * 4 + Math.round(Math.sin(y * 1.2 + k * 2) * 0.7), y, "#8c98b8");
      }
    }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hk_milk_tea_8bit;
},
function(){
const peg_light_art_8bit = (() => {
  // 光るペグのお絵かき盤　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 36) % N;
    rect(3, 3, 19, 19, "#3870d0");
    rect(3, 3, 19, 1, "#68a0f0"); rect(3, 21, 19, 1, "#2444a0");
    rect(5, 5, 15, 15, "#14101e");
    for (let y = 6; y <= 18; y += 3) for (let x = 6; x <= 18; x += 3) put(x, y, "#3a3450");
    const COL = { y: ["#ffc41c", "#fff27c"], p: ["#ff3c90", "#ff94c4"], g: ["#2cc454", "#8cf48c"], b: ["#38a0ff", "#94dcff"] };
    // [x, y, 色] 差す順に並べる
    const pegs = [
      [11, 17, "g"], [11, 15, "g"], [9, 16, "g"], [7, 14, "g"], [13, 16, "g"], [15, 14, "g"], [11, 13, "g"],
      [11, 9, "y"],
      [11, 6, "p"], [8, 7, "p"], [14, 7, "p"], [8, 10, "p"], [14, 10, "p"], [11, 11, "p"],
      [5, 5, "b"], [17, 5, "b"], [5, 17, "b"], [17, 17, "b"]
    ];
    pegs.forEach(([x, y, k], i) => {
      const born = i * 2;
      if (t < born) return;
      const c = COL[k];
      const fresh = t - born < 3 && t < 40;
      const tw = (t >= 36 && (i + f) % 8 < 3) || fresh;
      rect(x, y, 2, 2, tw ? c[1] : c[0]);
      put(x, y, tw ? "#ffffff" : c[1]);
      if (fresh) spark(x, y, 2, c[1]);
    });
    if (t >= 36) {
      for (const [x, y, o] of [[7, 8, 0], [17, 13, 3], [17, 8, 6], [7, 18, 9]]) if ((t + o) % 12 < 6) spark(x, y, 1, "#8ca8ff");
    }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return peg_light_art_8bit;
},
function(){
const skeleton_sled_8bit = (() => {
  // 頭から滑るスケルトン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, dot) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (dot || put)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭線を付けない光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) && K);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const bob = [0, 0, 1, 0, 0, 0][f % 6];
    // 氷の曲面
    const curve = x => Math.round(17.5 + (x - 12) * 0.12 - Math.pow((x - 12) / 9, 2) * 1.2);
    for (let x = 3; x <= 21; x++) {
      const s = curve(x);
      rect(x, s, 1, 22 - s, "#94d0ec");
      put(x, s, "#ffffff"); put(x, s + 1, "#d0f4fc");
      if ((x + f) % 6 < 2) put(x, 20, "#d0f4fc");
      put(x, 21, "#5898cc");
    }
    const y = bob;
    // そり
    line(4, 15 + y, 18, 16 + y, "#c4cce0");
    line(19, 16 + y, 20, 15 + y, "#c4cce0");
    line(5, 14 + y, 17, 15 + y, "#c4202c");
    // 脚と靴
    line(6, 11 + y, 10, 12 + y, "#1c38a0"); line(6, 13 + y, 10, 13 + y, "#2c5cd8");
    rect(3, 9 + y, 2, 3, "#c4202c"); rect(4, 12 + y, 2, 2, "#f04a3c");
    // 胴
    rect(9, 11 + y, 7, 3, "#2c5cd8");
    rect(10, 10 + y, 6, 1, "#5c94f8");
    line(11, 13 + y, 12, 10 + y, "#ffffff"); line(14, 13 + y, 15, 10 + y, "#ffd23a");
    // ヘルメット
    ell(17.5, 10.5 + y, 3.4, 3.2, "#ffc820");
    rect(16, 8 + y, 3, 1, "#fff8b4"); put(15, 9 + y, "#c4202c"); put(16, 9 + y, "#c4202c");
    rect(18, 11 + y, 4, 2, "#24304c"); put(19, 11 + y, "#8cc4ec"); put(20, 11 + y, "#d0f4fc");
    // 腕
    line(13, 12 + y, 11, 14 + y, "#1c38a0"); put(10, 14 + y, "#343850");
    // 速度線と氷片
    for (let k = 0; k < 4; k++) {
      const u = ((f * 2 + k * 7) % 24) / 24;
      const x = 13 - u * 9 + (k % 2) * 3;
      line(Math.max(2, x), 3 + k * 2, Math.max(2, x + 3 + k % 2), 3 + k * 2, k % 2 ? "#5898cc" : "#94d0ec", fx);
    }
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 5) % 12) / 12;
      fx(8 - u * 6 + (k % 3), 16 - Math.sin(u * Math.PI) * (1 + (k * 3) % 4), k % 2 ? "#5898cc" : "#94d0ec");
    }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return skeleton_sled_8bit;
}
]);
