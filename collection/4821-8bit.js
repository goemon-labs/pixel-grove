window.pixelBatch("4821-8bit",[
function(){
const thermal_camera_8bit = (() => {
  // サーモグラフィカメラ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 17) x--;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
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
  // 重なりの境目に輪郭線を出すレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置く粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > S - 2 || y > S - 2) return;
    if (x > 17) x--;
    post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
  const CS = ["#1c2a8a", "#2a6ad8", "#2cc0c8", "#4cd050", "#ffe040", "#ff8a1c", "#e8262c"];
  // グリップ
  layer(() => {
    poly([[8, 15], [15.5, 15], [17.5, 21.5], [9.5, 21.5]], (x) => x < 11 ? "#625a7a" : "#443d5a");
    rect(11, 18, 4, 1, "#2c2640");
    rect(10, 20, 8, 1, "#f0b42c");
  });
  layer(() => {
    line(7, 15, 8, 17, "#d42b34");
    path([[6, 15], [6, 18], [9, 19]], "#2c2640");
  });
  // 本体
  layer(() => {
    poly([[2, 4], [4, 2.5], [17.5, 2.5], [19.5, 4], [19.5, 14], [17.5, 16], [4, 16], [2, 14]],
      (x, y) => y < 4 ? "#fff3a0" : y > 14 || x > 17 ? "#c2841a" : "#ffd84e");
  });
  layer(() => {
    rect(20, 6, 2, 6, "#646d8c");
    rect(20, 6, 2, 2, "#c0c9da");
  });
  // 画面
  rect(3, 4, 15, 11, "#2c2640");
  const cx = 9 + Math.sin(ph) * 1.8, cy = 9 + Math.sin(ph * 2) * 0.7;
  for (let y = 5; y <= 13; y++) {
    for (let x = 4; x <= 14; x++) {
      const hx = (x - cx) / 2.6, hy = (y - cy + 1) / 2.4;
      const bx = (x - cx) / 4, by = (y - cy - 4.5) / 3.2;
      const d = Math.min(Math.sqrt(hx * hx + hy * hy), Math.sqrt(bx * bx + by * by));
      const v = 6.8 - d * 3.4 + Math.sin(x * 1.3 + ph * 3) * Math.sin(y * 1.5 - ph * 2) * 0.5;
      put(x, y, CS[Math.max(0, Math.min(6, Math.floor(v)))]);
    }
  }
  // 温度バー
  for (let y = 5; y <= 13; y++) put(16, y, CS[Math.max(0, 6 - Math.floor((y - 5) * 0.8))]);
  // 照準
  const tx = Math.round(9 + Math.sin(ph - 0.5) * 1.8), ty = Math.round(9 + Math.sin(ph * 2 - 1) * 0.7);
  for (const q of [[-2, 0], [-3, 0], [2, 0], [3, 0], [0, -2], [0, -3], [0, 2], [0, 3]]) put(tx + q[0], ty + q[1], "#ffffff");
  put(tx, ty, "#ffffff");
  put(16, 15, f % 24 < 12 ? "#f25445" : "#a3192e");
  rect(5, 15, 2, 1, "#443d5a");
  rect(10, 15, 2, 1, "#443d5a");
  if (f % 24 < 10) {
    glint(21, 4, "#f25445"); glint(22, 3, "#ff8a6e");
    glint(21, 13, "#f25445"); glint(22, 14, "#ff8a6e");
  }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return thermal_camera_8bit;
},
function(){
const aerogel_block_8bit = (() => {
  // エアロゲル　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (y > 14) y--;
    g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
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
  // 重なりの境目に輪郭線を出すレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置く粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > S - 2 || y > S - 2) return;
    if (y > 14) y--;
    post.push([x, y, c]);
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
  const AG = ["#6a8cc4", "#86aad8", "#a8c8ea", "#c8e0f8", "#e8f6ff"];
  const by = Math.round(Math.sin(ph));
  // 指先
  layer(() => {
    poly([[3, 20], [10, 17], [13, 18], [13, 20], [6, 22], [3, 22]], "#e8a57c");
    ell(11, 18.5, 2.4, 1.8, "#f7c79c");
    line(4, 21, 8, 20, "#c9825f");
    put(12, 18, "#ffd8d0");
  });
  // 浮かぶ立方体
  const glow = Math.sin(ph * 2);
  const inner = (x, y, base) => {
    const dx = (x - 11.5) / (4.5 + glow), dy = (y - 9.5 - by) / (4 + glow);
    const d = dx * dx + dy * dy;
    return AG[Math.min(4, d < 0.35 ? 4 : d < 1 ? base + 1 : base)];
  };
  layer(() => {
    poly([[3, 6 + by], [11.5, 10 + by], [11.5, 16.5 + by], [3, 12.5 + by]], (x, y) => inner(x, y, 2));
    poly([[11.5, 10 + by], [20.5, 6 + by], [20.5, 12.5 + by], [11.5, 16.5 + by]], (x, y) => inner(x, y, 1));
    poly([[3, 6 + by], [11.5, 1.8 + by], [20.5, 6 + by], [11.5, 10 + by]], (x, y) => inner(x, y, 3));
  }, AG[0]);
  path([[4, 6 + by], [11, 10 + by], [12, 10 + by], [19, 6 + by]], "#ffffff");
  line(11, 11 + by, 11, 15 + by, "#ffffff");
  // 煙のようなむら
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 6; i++) {
      const x = 5 + i + k * 8;
      const y = 10 + by + Math.round(Math.sin(i * 0.9 + ph * 2 + k * 2)) + (k ? 1 : 0);
      if ((i + k) % 3 !== 0) put(x, y, AG[3]);
    }
  }
  line(6, 5 + by, 9, 4 + by, "#ffffff");
  // 光の粒
  for (let k = 0; k < 4; k++) {
    const u = (k / 4 + f / N) % 1;
    const x = [2, 21, 18, 16][k], y = 20 - u * 16 - (k % 2) * 2;
    if (u < 0.7) sparkle(x, Math.round(y), u < 0.3 && x > 2 && x < 21 ? 1 : 0, AG[3], "#ffffff");
  }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return aerogel_block_8bit;
},
function(){
const plastic_wrap_8bit = (() => {
  // 食品ラップの箱　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 13) x--;
    if (y > 7) y--;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  // 重なりの境目に輪郭線を出すレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置く粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > S - 2 || y > S - 2) return;
    if (x > 13) x--;
    if (y > 7) y--;
    post.push([x, y, c]);
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
  const t = f;
  const pull = Math.min(1, t / 20);
  const edge = Math.round(12 + pull * 4);
  // 透明な膜
  for (let y = 10; y <= edge; y++) {
    for (let x = 4; x <= 19; x++) put(x, y, (x + y - (f >> 1) + 48) % 8 < 1 ? "#ffffff" : "#c4dcf2");
  }
  // 器と料理
  layer(() => {
    poly([[3, 16], [20.5, 16], [18.5, 19.5], [15.5, 21.5], [8, 21.5], [5, 19.5]], (x) => x < 6 ? "#dde2ee" : x < 10 ? "#ffffff" : x < 16 ? "#f4f6fb" : "#b9bfd6");
    rect(5, 19, 14, 1, "#3670cc");
  });
  layer(() => ell(11.5, 16, 8.4, 2.4, "#f4f6fb"), "#8e93b4");
  const food = (x, y, rx, ry, c, hi) => layer(() => {
    ell(x, y, rx, ry, c);
    put(x - 1, y - 1, hi);
  }, "#1f7040");
  food(7, 15.5, 2.4, 1.6, "#35994a", "#a8e57a");
  food(16, 15.5, 2.4, 1.6, "#35994a", "#a8e57a");
  food(11.5, 14.5, 2.2, 1.8, "#62c255", "#a8e57a");
  food(9.5, 16.5, 1.6, 1.4, "#d42b34", "#ff8a6e");
  food(14, 16.5, 1.6, 1.4, "#ffd84e", "#fff3a0");
  // 膜のつや
  for (let y = 11; y < edge; y++) {
    const x = 5 + ((y - (f >> 1) + 48) % 8);
    put(x, y, "#ffffff");
    put(x + 8, y, "#ffffff");
  }
  line(4, 10, 4, edge, "#9cc0e0");
  line(19, 10, 19, edge, "#9cc0e0");
  line(4, edge, 19, edge, "#ffffff");
  // 緑の箱
  layer(() => {
    poly([[2, 4], [4, 2], [21.5, 2], [19.5, 4]], "#62c255");
    poly([[19, 4], [21.5, 2], [21.5, 7], [19, 9.5]], "#1f7040");
    rect(2, 4, 18, 5, "#35994a");
    rect(2, 4, 18, 1, "#a8e57a");
  });
  rect(4, 5, 12, 3, "#ffffff");
  put(5, 6, "#d42b34"); put(6, 6, "#d42b34");
  rect(8, 6, 7, 1, "#35994a");
  put(17, 6, "#ffd84e"); put(18, 6, "#ffd84e");
  // 刃
  rect(2, 9, 18, 1, "#929cb6");
  for (let x = 3; x < 20; x += 2) put(x, 10, "#e9eef6");
  if (t >= 22 && t < 40) sparkle(Math.round(3 + (t - 22)), 9, 2, "#fff3a0", "#ffffff");
  if (t >= 40) {
    sparkle(2, 12 + ((t - 40) >> 1), 1, "#ffffff");
    sparkle(21, 11 + ((t - 40) >> 1), 0, "#ffffff");
  }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return plastic_wrap_8bit;
},
function(){
const spotlight_beams_8bit = (() => {
  // 交差するスポットライト　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 11) x--;
    if (y > 15) y--;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なりの境目に輪郭線を出すレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置く粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > S - 2 || y > S - 2) return;
    if (x > 11) x--;
    if (y > 15) y--;
    post.push([x, y, c]);
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
  const YL = ["#c2841a", "#f0b42c", "#ffd84e", "#fff3a0"];
  const PK = ["#b8416c", "#e4628a", "#ff90a8", "#ffc4cc"];
  const s = Math.sin(ph);
  const ox = [6, 17];
  const tx = [13 + s * 4, 10 - s * 4];
  const dist = (i, x, y) => {
    const u = (y - 7) / 12;
    if (u < 0 || u > 1) return 2;
    return Math.abs(x - (ox[i] + (tx[i] - ox[i]) * u)) / (1.4 + 2.2 * u);
  };
  [YL, PK].forEach((col, i) => {
    layer(() => {
      for (let y = 7; y <= 19; y++) {
        for (let x = 2; x <= 21; x++) {
          const d = dist(i, x, y);
          if (d <= 1) put(x, y, d < 0.4 ? col[3] : d < 0.75 ? col[2] : col[1]);
        }
      }
      ell(tx[i], 19.5, 3.4, 1.6, col[2]);
      ell(tx[i], 19.5, 2, 0.8, col[3]);
    }, col[0]);
  });
  // 交点の輝き
  let sx = 0, sy = 0, n = 0;
  for (let y = 8; y <= 19; y++) {
    for (let x = 2; x <= 21; x++) {
      if (dist(0, x, y) > 1 || dist(1, x, y) > 1) continue;
      put(x, y, (x + y) % 2 ? "#ffffff" : "#ffe0b0");
      sx += x; sy += y; n++;
    }
  }
  // 灯体
  rect(2, 2, 20, 1, "#929cb6");
  for (let i = 0; i < 2; i++) {
    const tilt = tx[i] > ox[i] + 2 ? 1 : tx[i] < ox[i] - 2 ? -1 : 0;
    const col = i ? PK : YL;
    layer(() => {
      rect(ox[i] - 2 - tilt, 3, 5, 2, "#443d5a");
      rect(ox[i] - 2, 5, 5, 1, "#625a7a");
      rect(ox[i] - 2 + tilt, 6, 5, 1, "#929cb6");
      put(ox[i] - 1 - tilt, 3, "#8a83a0");
      rect(ox[i] - 1 + tilt, 7, 3, 1, col[3]);
    });
  }
  if (n) sparkle(Math.round(sx / n), Math.round(sy / n), 2 + (f >> 2) % 2, "#fff3a0", "#ffffff");
  for (let k = 0; k < 7; k++) {
    const u = (k * 0.19 + f / N) % 1;
    const x = 2 + (k * 7) % 19 + Math.sin(ph * 2 + k);
    glint(x, 21 - u * 13, k % 3 === 0 ? "#ffffff" : k % 3 === 1 ? YL[3] : PK[2]);
  }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return spotlight_beams_8bit;
},
function(){
const reed_boat_8bit = (() => {
  // 葦舟　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 12) x--;
    if (y > 11) y--;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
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
  // 重なりの境目に輪郭線を出すレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置く粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > S - 2 || y > S - 2) return;
    if (x > 12) x--;
    if (y > 11) y--;
    post.push([x, y, c]);
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
  const RD = ["#7a4a10", "#a87018", "#d49c24", "#f2c440", "#ffe680"];
  const bob = Math.round(Math.sin(ph) * 0.8);
  const billow = Math.round(Math.sin(ph * 2) * 0.8);
  // 水面
  ell(11.5, 19, 9.6, 2.4, "#27479a");
  // 帆柱と帆
  layer(() => rect(11, 2 + bob, 2, 13, "#874d28"));
  layer(() => {
    poly([[7, 4 + bob], [16, 4 + bob], [17 + billow, 7 + bob], [17 + billow, 9 + bob], [15.5, 13 + bob], [7.5, 13 + bob], [8 + billow, 9 + bob], [8 + billow, 7 + bob]],
      (x, y) => (y - bob) % 3 === 0 ? "#d0a978" : x < 9 ? "#ebcd9a" : x < 13 ? "#fbeac4" : "#ebcd9a");
  });
  rect(7, 3 + bob, 10, 1, "#b27038");
  rect(7, 13 + bob, 9, 1, "#874d28");
  poly([[13, 2 + bob], [17 + billow, 2.5 + bob], [13, 4 + bob]], "#d42b34");
  // 葦の舟
  layer(() => {
    poly([[2, 10 + bob], [4, 10 + bob], [6, 13 + bob], [8, 14.5 + bob], [15, 14.5 + bob], [17, 13 + bob], [19, 10 + bob], [21.5, 10 + bob], [20.5, 14 + bob], [18, 18 + bob], [14, 19.5 + bob], [9, 19.5 + bob], [5, 18 + bob], [2.5, 14 + bob]],
      (x, y) => {
        const k = Math.floor(y - bob + (x - 11.5) * (x - 11.5) / 22) % 3;
        return k === 0 ? RD[2] : k === 1 ? RD[4] : RD[3];
      });
  }, RD[0]);
  path([[3, 11 + bob], [5, 15 + bob], [8, 16 + bob], [15, 16 + bob], [18, 15 + bob], [20, 11 + bob]], RD[1]);
  // 束ねる縄
  for (const x of [5, 9, 14, 18]) {
    for (let y = 14; y <= 19; y += 1) {
      const i = (y + bob) * S + x;
      if (RD.indexOf(g[i]) >= 0) g[i] = y % 2 ? "#5e3320" : "#874d28";
    }
  }
  // 手前の水
  layer(() => {
    for (let x = 2; x <= 21; x++) {
      const w = Math.round(18.6 + Math.sin(x * 0.8 + ph * 2) * 0.6);
      for (let y = w; y <= 21; y++) {
        if (y === 21 && (x < 5 || x > 18)) continue;
        put(x, y, y === w ? "#9ed4ff" : y === w + 1 ? "#56a2ec" : "#3670cc");
      }
    }
  }, "#1c2a66");
  for (let k = 0; k < 3; k++) {
    const x = 4 + ((k * 7 + (f >> 1)) % 14);
    rect(x, 20 + (k % 2), 2, 1, "#9ed4ff");
  }
  if (f % 24 < 9) sparkle(20, 4, f % 24 < 5 ? 1 : 0, "#ffffff");
  const x = 4 + Math.round(Math.sin(ph)), y = 5 + Math.round(Math.cos(ph * 2) * 0.6);
  glint(x, y, "#ffffff"); glint(x - 1, y - 1, "#f4f6fb"); glint(x + 1, y - 1, "#f4f6fb"); glint(x - 2, y - 1, "#dde2ee"); glint(x + 2, y - 1, "#dde2ee");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return reed_boat_8bit;
},
function(){
const sanity_gauge_8bit = (() => {
  // 正気度ゲージ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#1c1430", m: "#8a92ac", M: "#4a5070", o: "#ffd24a", d: "#2a1a40", p: "#6a32a8", P: "#b066e8", r: "#8a1638", R: "#e0456a", w: "#fff2d8", W: "#ffffff", i: "#8a48d0", t: "#d8283c" };
  let g = [], post = [];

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
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r > 0) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const level = 0.62 + 0.38 * Math.cos(ph);
    const bad = level < 0.5;
    ell(10.5, 10.5, 9, 9, "M");
    ell(10.5, 10, 8.6, 8.6, "m");
    ell(10.5, 10.5, 7.4, 7.4, "d");
    // 欠けていく渦
    for (let y = 3; y <= 18; y++) {
      for (let x = 3; x <= 18; x++) {
        const dx = x - 10.5, dy = y - 10.5, r = Math.sqrt(dx * dx + dy * dy);
        let a = Math.atan2(dx, -dy);
        if (a < 0) a += Math.PI * 2;
        if (r > 7.2 || a > level * Math.PI * 2) continue;
        const w = Math.sin(2 * a + r * 1.1 - ph * 3);
        put(x, y, w > 0 ? (bad ? "R" : "P") : (bad ? "r" : "p"));
      }
    }
    const sh = bad ? (f % 2 ? 1 : 0) : 0;
    paint([
      "..wwww..",
      ".wwwwww.",
      "wwwwwwww",
      ".wwwwww.",
      "..wwww.."
    ], 7 + sh, 8);
    const look = bad ? 0 : Math.round(Math.sin(ph * 2));
    rect(9 + sh + look, 8, 4, 5, bad ? "t" : "i");
    rect(10 + sh + look, bad ? 8 : 9, 2, bad ? 5 : 3, "K");
    put(9 + sh + look, 9, "W");
    for (const q of [[10, 2], [18, 10], [10, 19], [3, 10]]) put(q[0], q[1], "o");
    if (f % 16 < 8) spark(5, 5, f % 16 < 4 ? 1 : 0, "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sanity_gauge_8bit;
},
function(){
const kabuki_theater_8bit = (() => {
  // 芝居小屋　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#241a2e", g: "#7c84a0", G: "#545a78", l: "#b4bcd0", w: "#fff2dc", b: "#8a5030", B: "#5a3020", r: "#d8303c", R: "#f86458", u: "#2858c0", U: "#60a8f0", y: "#ffd24a", d: "#2a1820" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    // 太鼓やぐら
    rect(8, 4, 6, 3, "b");
    rect(9, 4, 4, 3, "w");
    put(10, 5, "r"); put(11, 5, "r");
    paint([
      "...yy...",
      ".llllll.",
      "gGgGgGgG"
    ], 7, 1);
    // 大屋根
    paint([
      "...llllllll...",
      "..gGgGgGgGgG..",
      ".GgGgGgGgGgGg.",
      "llllllllllllll"
    ], 4, 6);
    // 壁と木戸口
    rect(5, 10, 12, 9, "w");
    rect(5, 10, 1, 9, "B"); rect(16, 10, 1, 9, "B");
    rect(8, 13, 6, 6, "d");
    for (let k = 0; k < 3; k++) {
      const d = Math.sin(ph * 2 + k * 1.6) > 0.4 ? 1 : 0;
      rect(8 + k * 2, 13, 1, 2 + d, "u");
      rect(9 + k * 2, 13, 1, 2, "U");
    }
    for (const x of [6, 15]) rect(x, 14, 1, 4, "b");
    // 提灯
    for (let k = 0; k < 4; k++) {
      const x = 6 + k * 3;
      rect(x, 10, 2, 3, "r");
      put(x, 11, (k + (f >> 3)) % 2 ? "y" : "R");
    }
    rect(4, 19, 14, 1, "g");
    // のぼり旗
    for (const [x, c, c2, o] of [[2, "r", "R", 0], [18, "u", "U", 2.2]]) {
      for (let y = 9; y <= 17; y++) {
        const w = Math.sin(y * 0.8 - ph * 3 + o);
        const d = y > 11 && w > 0.5 ? (x < 10 ? 1 : -1) : 0;
        rect(x + d, y, 2, 1, w > 0 ? c2 : c);
        if (y === 11 || y === 15) rect(x + d, y, 2, 1, "w");
      }
      rect(x, 8, 2, 1, "y");
      rect(x + (x < 10 ? 0 : 1), 18, 1, 2, "b");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kabuki_theater_8bit;
},
function(){
const banyan_gajumaru_8bit = (() => {
  // ガジュマル　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#1e2418", g: "#2f8c3c", G: "#54c04c", l: "#98e068", d: "#1c6434", b: "#9a5c30", B: "#6a3c20", t: "#c48850", r: "#ff5a3c", y: "#ffd24a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    // 幹と、すき間を空けて垂れる気根
    paint([
      "bbtbbB",
      ".btbB.",
      ".tbbB.",
      ".tbBB.",
      ".bbtB.",
      ".tbbB.",
      "tbBbbB",
      "bB..bB"
    ], 8, 11);
    for (const [x, y1, k] of [[3, 16, 0], [5, 19, 1.7], [16, 19, 3.4], [18, 15, 5.1]]) {
      const d = Math.round(Math.sin(ph * 2 + k) * 0.6);
      for (let y = 10; y <= y1; y++) dot(x + (y > y1 - 4 ? d : 0), y, y > y1 - 2 ? "t" : "B");
    }
    // 樹冠
    ell(5.5, 8, 4, 3.2, "d");
    ell(15.5, 8, 4, 3.2, "d");
    ell(10.5, 5.5, 5, 3.8, "g");
    ell(5.5, 7, 3.4, 2.6, "g");
    ell(15.5, 7, 3.4, 2.6, "g");
    ell(10.5, 8.5, 4, 2.4, "g");
    ell(10, 4, 3.4, 2, "G");
    ell(5, 6, 2.2, 1.3, "G");
    ell(15, 6, 2.2, 1.3, "G");
    for (const q of [[9, 3], [10, 3], [4, 6], [14, 6], [12, 7]]) put(q[0], q[1], "l");
    for (const q of [[8, 8], [13, 9], [6, 9], [15, 9]]) put(q[0], q[1], "d");
    // 精気の灯り
    [[4, 17], [17, 12], [10, 15], [17, 19]].forEach(([x, y], k) => {
      const X = x + Math.round(Math.sin(ph + k * 2) * 0.8), Y = y + Math.round(Math.sin(ph * 2 + k) * 0.8);
      const on = Math.sin(ph * 3 + k * 1.9) > 0.2;
      dot(X, Y, on ? "y" : "r");
      if (on) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(X + a, Y + b, "r");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return banyan_gajumaru_8bit;
},
function(){
const atlatl_8bit = (() => {
  // 投槍器と投げ槍　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#2a1420", b: "#a05c2c", B: "#6c3818", t: "#e8b068", r: "#d8303c", R: "#8c1828", s: "#c8d0e0", S: "#8890a8", w: "#ffffff", y: "#ffd24a", u: "#5c9cf0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r > 0) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    let hx = 4, hy = 16;
    if (f < 20) { hy = 16 + Math.round(f / 20 * 2); }
    else if (f < 26) { const u = (f - 20) / 5; hy = Math.round(18 - u * 7); hx = 4 + Math.round(u); }
    else if (f < 36) { hx = 5; hy = 11; }
    else { const u = (f - 36) / 12; hy = Math.round(11 + u * 5); hx = f < 42 ? 5 : 4; }
    // 投槍器
    line(13, 16, hx, hy, "b");
    line(13, 17, hx, hy + 1, "B");
    for (let k = 1; k <= 2; k++) put(13 + (hx - 13) * k / 3, 16 + (hy - 16) * k / 3, k === 1 ? "y" : "r");
    put(hx, hy - 1, "t");
    rect(12, 15, 3, 3, "b");
    put(13, 16, "K");
    line(14, 17, 16, 19, "r");
    rect(16, 18, 2, 2, "R");
    // 槍
    let bx = hx - 1, by = hy - 1, show = true;
    if (f >= 26 && f < 36) { const u = Math.min(1, (f - 25) / 4); bx = 4 + Math.round(u * 3); by = Math.round(11 - u * 3); }
    else if (f >= 36 && f < 40) { show = false; }
    if (show) {
      const len = Math.min(13, 18 - bx, by - 2);
      const ex = bx + len, ey = by - len;
      line(bx, by, ex, ey, "t");
      paint([".ss", "sss", "Ss."], ex - 1, ey - 1);
      put(ex + 1, ey - 1, "w");
      // 矢羽根
      for (let k = 0; k < 3; k++) {
        put(bx + k - 1, by - k, "r");
        put(bx + k, by - k + 1, "R");
      }
    }
    if (f >= 26 && f < 34) {
      for (let k = 0; k < 3; k++) {
        const x = 3 + k * 3 + (f - 26) / 2, y = 7 - k * 2;
        dot(x, y, "u"); dot(x - 1, y + 1, "u");
      }
    }
    if (f >= 22 && f < 28) spark(hx + 4, hy - 2, f < 26 ? 1 : 0, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return atlatl_8bit;
},
function(){
const drop_spindle_8bit = (() => {
  // 手回し紡錘　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#2c1a20", w: "#fff6e4", W: "#ffffff", u: "#e0c8a4", t: "#b89470", b: "#a8602c", B: "#703a18", l: "#d89050", r: "#d8303c", y: "#ffd24a", s: "#a8b0c8" };
  let g = [], post = [];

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
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const sw = Math.round(Math.sin(ph));
    const cx = 10 + sw;
    // 羊毛
    ell(8, 4.5, 3.4, 2.6, "w");
    ell(13.5, 4.5, 3.4, 2.6, "w");
    ell(10.5, 3.5, 3.6, 2.4, "w");
    for (const q of [[7, 5], [10, 4], [14, 5], [9, 6], [13, 3]]) put(q[0], q[1], "u");
    // 撚り糸
    for (let y = 7; y <= 10; y++) {
      const x = 10 + Math.round(sw * (y - 6) / 4);
      put(x, y, (y - f + 480) % 4 < 2 ? "w" : "u");
      put(x + 1, y, y < 8 ? "w" : "");
    }
    // 軸と巻いた糸
    rect(cx, 9, 2, 11, "l");
    ell(cx + 0.5, 12.5, 3.6, 2.4, "w");
    for (let y = 11; y <= 14; y++) {
      for (let x = cx - 3; x <= cx + 4; x++) {
        if (((x + y * 2 + Math.floor(f / 3)) % 4 === 0) && Math.abs(x - cx - 0.5) < 3) put(x, y, "t");
      }
    }
    // 円盤の重り
    ell(cx + 0.5, 16.5, 7.6, 2.2, "B");
    ell(cx + 0.5, 16, 7.6, 1.7, "b");
    for (let k = 0; k < 6; k++) {
      const a = ph * 2 + k * Math.PI / 3;
      put(cx + 0.5 + Math.cos(a) * 5.6, 16 + Math.sin(a) * 1.3, k % 2 ? "r" : "y");
    }
    rect(cx, 15, 2, 1, "l");
    // 回転の筋
    const k = f % 12;
    if (k < 8) { dot(2, 13 + (k >> 2), "s"); dot(3, 14 + (k >> 2), "s"); dot(19, 19 - (k >> 2), "s"); dot(18, 20 - (k >> 2), "s"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return drop_spindle_8bit;
}
]);
