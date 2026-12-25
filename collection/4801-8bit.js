window.pixelBatch("4801-8bit",[
function(){
const gulab_jamun_8bit = (() => {
  // グラブジャムン　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 14) x--;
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
    if (x > 14) x--;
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
  const J = ["#571f12", "#8a3616", "#b45a1e"];
  // 銀の碗
  poly([[2, 13], [21.5, 13], [19.5, 17.5], [15.5, 19.5], [7.5, 19.5], [3.5, 17.5]], (x) => x < 6 ? "#929cb6" : x < 10 ? "#e9eef6" : x < 17 ? "#c0c9da" : "#929cb6");
  rect(8, 20, 8, 1, "#646d8c");
  ell(11.5, 13, 9.5, 3, "#c0c9da");
  ell(11.5, 13, 8, 2.2, "#c96d14");
  const ball = (x, y, k) => {
    const bob = Math.round(Math.sin(ph * 2 + k * 1.9) * 0.7);
    const gl = Math.round(Math.sin(ph + k) * 0.7);
    layer(() => {
      ell(x, y + bob, 3.2, 3.2, J[1]);
      ell(x + 0.5, y + 1 + bob, 2, 1.6, J[0]);
      put(x - 1 + gl, y - 1 + bob, "#fff0c8");
      put(x + gl, y - 2 + bob, J[2]);
      put(x + 1, y - 2 + bob, "#62c255");
      put(x + 2, y + bob, "#a8e57a");
    });
  };
  ball(11, 6, 2);
  ball(6, 10, 0);
  ball(17, 10, 1);
  ball(11, 12, 5);
  // 前面の蜜と碗のふち
  for (let x = 4; x <= 19; x++) {
    const w = 14 + Math.round(Math.sin(x * 0.7 + ph * 2) * 0.6);
    put(x, w, "#ffc247");
    put(x, w + 1, "#ee9a22");
  }
  line(3, 15, 7, 16, "#e9eef6");
  line(8, 16, 15, 16, "#e9eef6");
  line(16, 16, 20, 15, "#c0c9da");
  if (f % 24 < 8) sparkle(5, 18, f % 24 < 4 ? 1 : 0, "#ffffff");
  sparkle(19, 4, (f >> 3) % 2, "#ffd84e", "#ffffff");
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
return gulab_jamun_8bit;
},
function(){
const pygmy_marmoset_8bit = (() => {
  // ピグミーマーモセット　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  const M = ["#4a2814", "#7a461c", "#a86c26", "#d29a3c", "#efc56a"];
  const hx = Math.round(Math.sin(ph) * 0.8);
  const sw = Math.round(Math.sin(ph * 2) * 0.9);
  // しっぽ
  const tail = [[14, 16], [17, 17], [20, 15], [20 + sw * 0.4, 12], [19 + sw, 9], [17 + sw, 9], [17 + sw, 11]];
  layer(() => {
    for (let i = 1; i < tail.length; i++) {
      const c = i & 1 ? M[3] : M[1];
      line(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], c);
      line(tail[i - 1][0], tail[i - 1][1] + 1, tail[i][0], tail[i][1] + 1, c);
    }
  });
  // 人の指
  layer(() => {
    rect(8, 13, 5, 8, "#e8a57c");
    rect(9, 13, 2, 8, "#f7c79c");
    rect(12, 13, 1, 8, "#c9825f");
    ell(10, 20, 6, 1.6, "#e8a57c");
    put(9, 19, "#c9825f"); put(10, 19, "#c9825f");
  });
  layer(() => ell(14, 14, 3.6, 4, M[2]));
  put(15, 13, M[3]); put(16, 14, M[3]); put(14, 12, M[3]);
  // 指に抱きつく手足
  layer(() => { line(14, 12, 9, 14, M[3]); rect(8, 14, 2, 2, "#f7c79c"); }, M[0]);
  layer(() => { line(15, 17, 11, 18, M[3]); rect(9, 17, 2, 2, "#f7c79c"); }, M[0]);
  // ふさふさの頭
  layer(() => {
    ell(10 + hx, 7, 5.5, 4.8, M[2]);
    ell(10 + hx, 6, 4.5, 3.6, M[3]);
    for (const q of [[5, 3], [8, 2], [12, 2], [15, 3], [4, 7], [16, 7], [5, 11], [15, 11]]) put(q[0] + hx, q[1], M[2]);
  });
  ell(10 + hx, 8, 3.6, 3, "#f3cc98");
  const blink = f === 30 || f === 31;
  for (const x of [8, 11]) {
    if (blink) rect(x + hx, 8, 2, 1, K);
    else { rect(x + hx, 7, 2, 2, K); put(x + hx, 7, "#ffffff"); }
  }
  put(10 + hx, 9, M[1]);
  put(10 + hx, 10, "#7a2c24");
  put(7 + hx, 4, M[4]); put(13 + hx, 4, M[4]);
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
return pygmy_marmoset_8bit;
},
function(){
const nue_8bit = (() => {
  // 鵺　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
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
  const CL = ["#2e2248", "#443468", "#62508c", "#8874b0"];
  const bob = Math.round(Math.sin(ph) * 0.8);
  const s = Math.round(Math.sin(ph * 2) * 0.8);
  const step = Math.round(Math.sin(ph * 2));
  // 蛇の尾
  layer(() => {
    path([[15, 12 + bob], [19, 12 + bob], [20, 9 + bob], [19, 7 + bob], [18 + s, 5 + bob]], "#35994a");
    path([[15, 13 + bob], [20, 13 + bob], [21, 10 + bob]], "#1f7040");
    ell(17 + s, 4 + bob, 2.6, 1.8, "#62c255");
    put(16 + s, 3 + bob, "#ffd84e");
    put(16 + s, 4 + bob, K);
  });
  if (f % 16 < 9) {
    const l = f % 16 < 3 || f % 16 > 6 ? 1 : 2;
    for (let k = 1; k <= l; k++) glint(14 + s - k, 5 + bob, "#f25445");
    glint(13 + s - l, 4 + bob, "#f25445");
    glint(13 + s - l, 6 + bob, "#f25445");
  }
  // 虎の脚
  const leg = (x, d, far) => layer(() => {
    line(x, 13 + bob, x + d, 17 + bob, far ? "#bd5a18" : "#ffad38");
    line(x + 1, 13 + bob, x + 1 + d, 17 + bob, far ? "#8a3214" : "#e8871f");
    put(x + d, 15 + bob, K);
    rect(x + d - 1, 17 + bob, 3, 1, far ? "#bd5a18" : "#ffd070");
  });
  leg(9, -step, true);
  leg(17, step, true);
  // 狸の胴
  layer(() => {
    ell(13, 11.5 + bob, 5.6, 3.8, "#874d28");
    ell(13, 10 + bob, 4, 1.6, "#b27038");
    ell(12, 13.5 + bob, 3, 1.4, "#d0a978");
  });
  leg(8, step, false);
  leg(15, -step, false);
  // 猿の顔
  layer(() => {
    ell(7, 9 + bob, 4.6, 4.4, "#874d28");
    for (const q of [[4, 5], [7, 4], [10, 5], [2, 9], [12, 9], [3, 12]]) put(q[0], q[1] + bob, "#b27038");
  });
  ell(7, 9.5 + bob, 3.2, 2.8, "#f25445");
  ell(7, 11 + bob, 2.4, 1.6, "#f7c79c");
  for (const x of [5, 8]) { rect(x, 9 + bob, 2, 1, "#ffd84e"); }
  put(6, 9 + bob, K); put(8, 9 + bob, K);
  put(5, 8 + bob, K); put(9, 8 + bob, K);
  rect(6, 11 + bob, 3, 1, "#6e0f24");
  // 黒雲
  layer(() => {
    const puff = [[5, 18.5, 2.8], [9, 19, 3], [13, 18.8, 2.8], [17, 19, 3], [19, 18.5, 2.2]];
    puff.forEach((c, i) => ell(c[0] + Math.round(Math.cos(ph + i)), c[1] + Math.round(Math.sin(ph * 2 + i * 2) * 0.6), c[2], c[2] * 0.75, CL[1]));
  });
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 3; k++) {
      const a = k * 0.8 + ph * 2 + i * 2;
      put(6 + i * 6 + Math.cos(a) * 2, 19 + Math.sin(a) * 1.2, CL[3]);
    }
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
return nue_8bit;
},
function(){
const perfumer_8bit = (() => {
  // 調香師　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 14) x--;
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
    if (x > 14) x--;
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
  const HR = ["#4a2c2c", "#6e4434", "#946244"];
  const wave = Math.round(Math.sin(ph * 3));
  // 白シャツ
  layer(() => {
    poly([[3, 17], [5, 12.5], [13.5, 12.5], [15.5, 17]], "#f4f6fb");
    rect(4, 14, 1, 3, "#b9bfd6");
    line(9, 13, 9, 16, "#b9bfd6");
    put(8, 13, "#e8a57c"); put(10, 13, "#e8a57c");
  });
  // 頭
  layer(() => {
    ell(9, 7.5, 5.4, 5, HR[0]);
    ell(13, 4, 2.2, 2, HR[0]);
  });
  layer(() => {
    ell(9, 9, 4, 3.6, "#f7c79c");
    poly([[4.5, 8], [6, 4.5], [12, 4.5], [14, 8], [11, 6.5], [9, 8], [8, 6.5]], HR[1]);
  }, HR[0]);
  line(6, 4, 9, 3, HR[2]);
  const blink = f === 20 || f === 21;
  for (const x of [7, 11]) {
    if (blink) put(x, 9, "#8a3a34");
    else { put(x, 8, K); put(x, 9, K); }
  }
  // 片眼鏡と鎖
  for (const q of [[10, 8], [10, 9], [12, 8], [12, 9], [11, 7], [11, 10]]) put(q[0], q[1], "#ffd84e");
  put(12, 11, "#f0b42c"); put(12, 12, "#f0b42c");
  rect(8, 11, 2, 1, "#8a3a34");
  // 試香紙を振る腕
  layer(() => {
    line(13, 14, 16, 15, "#dde2ee");
    line(13, 15, 16, 16, "#b9bfd6");
    line(16, 15, 16, 13, "#f4f6fb");
    rect(15, 12, 2, 2, "#f7c79c");
  });
  layer(() => {
    line(16, 11, 17 + wave, 7, "#ffffff");
    put(17 + wave, 7, "#ff90a8"); put(17 + wave, 8, "#ff90a8");
  });
  // 香りの渦
  const cols = ["#ff90a8", "#c8aee6", "#7fe0d0", "#ffc4cc"];
  for (let k = 0; k < 10; k++) {
    const t = (k / 10 + f / N) % 1;
    const a = t * Math.PI * 5 + ph;
    glint(19 + Math.cos(a) * (0.8 + t * 1.6), 10 - t * 8 + Math.sin(a), cols[k % 4]);
  }
  // 台と小瓶
  layer(() => {
    rect(2, 19, 20, 1, "#d89a55");
    rect(2, 20, 20, 1, "#874d28");
  });
  const bottle = (x, h, c, hi) => layer(() => {
    rect(x, 19 - h, 3, h, c);
    put(x, 20 - h, hi);
    put(x + 1, 18 - h, "#f0b42c");
  });
  bottle(3, 3, "#8e6cb0", "#e4d2f6");
  bottle(7, 2, "#2cb0a8", "#c8fff0");
  bottle(13, 3, "#e4628a", "#ffc4cc");
  bottle(18, 3, "#f0b42c", "#fff3a0");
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
return perfumer_8bit;
},
function(){
const dotera_8bit = (() => {
  // 綿入れどてら　12fps・48コマ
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
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
    if (x > 11) x--;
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
  const puff = Math.sin(ph * 2) > 0.3 ? 1 : 0;
  const check = (x, y) => {
    if (x % 4 === 0 || y % 4 === 0) return "#f0d7a4";
    const a = Math.floor(x / 4) & 1, b = Math.floor(y / 4) & 1;
    return (a + b) & 1 ? "#d4483e" : "#2e4a86";
  };
  // 袖
  for (const m of [-1, 1]) {
    const X = (x) => 11.5 + m * x;
    layer(() => {
      poly([[X(3), 4.5], [X(6), 5], [X(10), 8.5], [X(10), 13.5 + puff], [X(6.5), 13.5 + puff], [X(3), 10]], check);
      line(X(9), 10, X(9), 12, "#1c1628");
    });
  }
  // 身頃
  layer(() => {
    poly([[7.5, 3.5], [15.5, 3.5], [16.5, 8], [16.5, 14], [17.5 + puff * 0.6, 20.5], [5.5 - puff * 0.6, 20.5], [6.5, 14], [6.5, 8]], check);
  });
  // 黒い襟
  layer(() => {
    line(9, 4, 11, 12, "#2c2640"); line(10, 4, 11, 8, "#443d5a");
    line(14, 4, 12, 12, "#2c2640"); line(13, 4, 12, 8, "#443d5a");
    rect(11, 12, 2, 9, "#2c2640");
    put(11, 5, "#f4f6fb"); put(12, 5, "#f4f6fb");
  });
  // ひも
  layer(() => {
    rect(11, 13, 2, 2, "#ebcd9a");
    line(11, 15, 9 + puff, 17, "#ebcd9a");
    line(12, 15, 14 - puff, 17, "#d0a978");
  });
  // 湯気
  for (const [bx, by, w] of [[3, 7, 0], [20, 6, 1], [21, 9, 2]]) {
    const t = (f / N * 2 + w / 3) % 1;
    for (let k = 0; k < 4 - Math.floor(t * 3); k++) {
      glint(bx + Math.round(Math.sin(k * 1.3 - ph * 3 + w) * 0.7), by - t * 3 - k, k & 1 ? "#dde2ee" : "#ffffff");
    }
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
return dotera_8bit;
},
function(){
const electronic_balance_8bit = (() => {
  // 電子てんびん　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 14) x--;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
  const dip = (f % 24) >= 4 && (f % 24) < 14 ? 1 : 0;
  // 風よけ
  layer(() => poly([[4.5, 5], [7.5, 2], [19.5, 2], [19.5, 14], [16.5, 16], [4.5, 16]], (x, y) => ((x - y + 48) % 8 < 1) ? "#e8f7ff" : "#cbe6f6"));
  // 本体
  layer(() => {
    poly([[3, 16], [5.5, 14.5], [18.5, 14.5], [21, 16]], "#e9eef6");
    rect(2, 16, 20, 5, "#c0c9da");
    rect(2, 20, 20, 1, "#646d8c");
  });
  // 表示窓
  rect(4, 17, 10, 3, "#2c2640");
  rect(5, 17, 8, 3, f % 24 < 3 ? "#a8f0b0" : "#6ed48a");
  const seed = f % 24 < 8 ? (f >> 1) : 5;
  for (let k = 0; k < 3; k++) {
    const x = 6 + k * 3, v = (seed * (k + 3) + k) % 3;
    put(x, 17 + v, "#14452c");
    put(x, 19 - ((v + 1) % 2), "#14452c");
    put(x + 1, 18, "#14452c");
  }
  rect(16, 17, 2, 2, "#2cb0a8");
  rect(19, 17, 2, 2, "#d42b34");
  // 支柱と皿
  rect(10, 13 + dip, 4, 2 - dip, "#929cb6");
  layer(() => {
    rect(5, 12 + dip, 14, 2, "#929cb6");
    rect(6, 12 + dip, 12, 1, "#e9eef6");
  });
  // 薬包紙と粉
  layer(() => poly([[6, 11.6 + dip], [10, 9 + dip], [18, 11 + dip], [13, 13 + dip]], "#ffffff"), "#929cb6");
  layer(() => {
    poly([[8, 11.5 + dip], [11.5, 7 + dip], [15.5, 11.5 + dip]], (x) => x < 12 ? "#fff6e8" : "#f2c9cf");
    put(12, 8 + dip, "#ffffff");
    put(13, 11 + dip, "#d992a4");
  }, "#b08a9a");
  // 手前の枠
  rect(3, 4, 1, 11, "#8fc4e8");
  rect(16, 4, 1, 8, "#8fc4e8");
  rect(3, 4, 14, 1, "#e4f6ff");
  line(4, 4, 7, 2, "#e4f6ff");
  line(17, 4, 19, 2, "#8fc4e8");
  const gx = (f >> 1) % 24;
  if (gx < 8) { put(5, 7 + gx, "#ffffff"); put(6, 6 + gx, "#ffffff"); }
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
return electronic_balance_8bit;
},
function(){
const syrup_medicine_spoon_8bit = (() => {
  // シロップ薬と計量スプーン　12fps・48コマ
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
    if (y > 13) y--;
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
    if (y > 13) y--;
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
  const lvl = Math.round(Math.sin(ph * 2) * 0.7);
  // 傾けた茶色の瓶
  layer(() => {
    poly([[11, 8.5], [17, 2], [21.5, 6], [15.5, 12.5]], "#8e4a14");
    line(12, 8, 17, 3, "#e59a3a");
    line(16, 11, 20, 7, "#62300f");
    line(9, 10, 12, 9, "#b96a1c");
    line(10, 11, 13, 10, "#8e4a14");
    line(11, 12, 13, 11, "#62300f");
  });
  layer(() => {
    poly([[13, 7.5], [16, 4.5], [19, 7], [16, 10.5]], "#f4f6fb");
    rect(15, 7, 2, 2, "#ea3c62");
    put(17, 6, "#62c255");
  }, "#62300f");
  // 匙の柄
  layer(() => {
    line(13, 17, 20, 20, "#c0c9da");
    line(13, 18, 20, 21, "#929cb6");
    rect(19, 19, 2, 2, "#929cb6");
  });
  // 目盛り付き計量匙
  layer(() => {
    poly([[2, 15], [15.5, 15], [14.5, 19], [12, 21.5], [6, 21.5], [3, 19]], (x) => x < 4 ? "#b8d4ec" : x < 6 ? "#ffffff" : x < 12 ? "#dceefa" : "#8fb0d0");
  });
  rect(3, 15, 12, 1, "#7fa4c8");
  // 中の薬
  poly([[3.5, 17 + lvl], [14.5, 17 + lvl], [13.5, 19], [11.5, 20.5], [6.5, 20.5], [4.5, 19]], (x) => x < 7 ? "#ff708a" : x < 11 ? "#ea3c62" : "#c01e48");
  rect(4, 17 + lvl, 10, 1, "#ff708a");
  put(6 + Math.round(Math.sin(ph * 4) * 2) + 2, 17 + lvl, "#ffb0bc");
  for (let y = 16; y <= 20; y += 2) rect(12, y, 2, 1, "#3c4260");
  // 注ぐ流れ
  layer(() => {
    path([[9, 11], [7, 12], [7, 16 + lvl]], "#ea3c62");
    path([[10, 12], [8, 13], [8, 16 + lvl]], "#c01e48");
  }, "#8a1030");
  put(7, 12 + (f >> 1) % 5, "#ffb0bc");
  // 艶の滴
  const d = f % 24;
  const dy = d < 12 ? 0 : Math.floor((d - 12) / 2.4);
  if (d < 21) {
    glint(2, 16 + dy, "#ffb0bc");
    glint(2, 17 + dy, "#ea3c62");
    if (d >= 6) glint(1, 17 + dy, "#c01e48");
  }
  if (f % 16 < 8) sparkle(19, 14, f % 16 < 4 ? 1 : 0, "#ffffff");
  sparkle(4, 5, (f >> 3) % 2, "#ff708a", "#ffb0bc");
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
return syrup_medicine_spoon_8bit;
},
function(){
const bun_hair_8bit = (() => {
  // お団子ヘア　12fps・48コマ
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
  const HR = ["#14101e", "#241c34", "#38304e", "#554c70", "#7c74a0"];
  const sq = Math.sin(ph * 2) > 0.35 ? 1 : 0;
  // 後ろ髪
  layer(() => {
    ell(11.5, 13, 7.4, 6.6, HR[2]);
    rect(5, 14, 3, 4, HR[1]); rect(16, 14, 3, 4, HR[1]);
  });
  // お団子
  for (const cx of [6, 17]) {
    layer(() => {
      ell(cx, 6 + sq, 3.6 + sq * 0.5, 3.6 - sq * 0.4, HR[2]);
      put(cx - 2, 5 + sq, HR[4]); put(cx - 1, 4 + sq, HR[4]); put(cx, 4 + sq, HR[3]);
      put(cx + 1, 7 + sq, HR[1]); put(cx, 6 + sq, HR[1]);
    }, HR[0]);
    layer(() => {
      rect(cx - 2, 9 + sq, 5, 1, "#d42b34");
      put(cx - 1, 9 + sq, "#f25445");
    }, HR[0]);
  }
  // 顔
  layer(() => {
    ell(11.5, 15, 5.6, 4.8, "#f7c79c");
    rect(10, 19, 4, 2, "#e8a57c");
  }, HR[0]);
  // 前髪
  layer(() => {
    poly([[5.5, 14], [6.5, 10.5], [9, 8.5], [14, 8.5], [16.5, 10.5], [17.5, 14], [15, 12.5], [13.5, 13.5], [11.5, 11.5], [9.5, 13.5], [8, 12.5]], HR[2]);
    rect(8, 9, 7, 2, HR[2]);
    line(8, 10, 12, 9, HR[4]);
  }, HR[1]);
  const blink = f >= 34 && f < 37;
  for (const x of [8, 14]) {
    if (blink) rect(x, 16, 2, 1, K);
    else { rect(x, 14, 2, 3, K); put(x, 14, "#ffffff"); }
  }
  put(7, 17, "#ff90a8"); put(16, 17, "#ff90a8");
  rect(11, 18, 2, 1, "#8a2c34");
  // 襟
  layer(() => {
    rect(7, 20, 10, 2, "#d42b34");
    put(11, 20, "#ffffff"); put(12, 20, "#ffffff");
  });
  // 揺れる飾り紐
  const sw = Math.round(Math.sin(ph * 2 - 1.2));
  for (const [x, m] of [[3, -1], [20, 1]]) {
    const o = Math.max(m < 0 ? -1 : 0, Math.min(m < 0 ? 0 : 1, sw));
    layer(() => {
      path([[x, 9 + sq], [x, 12], [x + o, 15]], "#d42b34");
      rect(x + o, 16, 1, 1, "#ffd84e");
      rect(x + o - (m > 0 ? 1 : 0), 17, 2, 3, "#f25445");
      put(x, 9 + sq, "#ff8a6e");
    });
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
return bun_hair_8bit;
},
function(){
const peg_solitaire_8bit = (() => {
  // ペグソリティア　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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
  // 十字の木盤
  const board = (x, y) => (y % 6 === 1 ? "#874d28" : "#b27038");
  layer(() => {
    rect(5, 2, 13, 19, "#5e3320");
    rect(2, 5, 19, 13, "#5e3320");
  });
  for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
    if ((x >= 5 && x <= 17) || (y >= 5 && y <= 17)) put(x, y, board(x, y));
  }
  const valid = (c, r) => (c >= 1 && c <= 3) || (r >= 1 && r <= 3);
  const jumps = [[[2, 0], [2, 2]], [[0, 1], [2, 1]], [[0, 3], [0, 1]], [[2, 3], [0, 3]]];
  const has = {};
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    if (valid(c, r)) has[c + "," + r] = !(c === 2 && r === 2);
  }
  const step = Math.floor(f / 12), t = f % 12;
  for (let k = 0; k < step; k++) {
    const [a, b] = jumps[k];
    has[a] = false;
    has[b] = true;
    has[[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] = false;
  }
  const [a, b] = jumps[step];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  has[a] = false;
  if (t >= 7) has[mid] = false;
  const ramps = [["#d42b34", "#ff8a6e"], ["#3670cc", "#9ed4ff"], ["#35994a", "#a8e57a"], ["#f0b42c", "#fff3a0"], ["#8e6cb0", "#e4d2f6"]];
  const peg = (x, y, ramp) => {
    rect(x - 1, y - 1, 3, 3, ramp[0]);
    put(x - 1, y - 1, ramp[1]);
    put(x + 1, y + 1, "#3d2018");
  };
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    if (!valid(c, r)) continue;
    const x = 3 + c * 4, y = 3 + r * 4;
    if (has[c + "," + r]) peg(x, y, ramps[(c + r * 2) % 5]);
    else { rect(x - 1, y, 3, 1, "#3d2018"); rect(x, y - 1, 1, 3, "#3d2018"); }
  }
  const u = Math.max(0, Math.min(1, (t - 2) / 8));
  const x = Math.round(3 + (a[0] + (b[0] - a[0]) * u) * 4), y = Math.round(3 + (a[1] + (b[1] - a[1]) * u) * 4);
  const lift = Math.round(Math.sin(u * Math.PI) * 2);
  layer(() => peg(x, y - lift, ramps[(a[0] + a[1] * 2) % 5]), "#3d2018");
  if (t >= 7 && t < 11) {
    const mx = 3 + mid[0] * 4, my = 3 + mid[1] * 4, rr = t - 6;
    for (const q of [[-1, 0], [1, 0], [0, -1], [0, 1]]) glint(mx + q[0] * rr, my + q[1] * rr, "#fff3a0");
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
return peg_solitaire_8bit;
},
function(){
const pet_camera_8bit = (() => {
  // 見守りペットカメラ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (y > 13) y--;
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
    if (y > 13) y--;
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
  const turn = Math.sin(ph);
  const dx = Math.round(turn * 2);
  const ex = Math.round(turn);
  // 台座
  layer(() => {
    ell(11.5, 19, 6.4, 2.2, "#dde2ee");
    rect(8, 20, 8, 1, "#8e93b4");
  });
  layer(() => rect(9, 16, 6, 3, "#b9bfd6"));
  // 耳
  layer(() => {
    poly([[4, 8], [5 + ex, 1], [10 + ex, 6]], "#dde2ee");
    poly([[13 + ex, 6], [18 + ex, 1], [19, 8]], "#dde2ee");
    put(6 + ex, 4, "#ff90a8"); put(6 + ex, 5, "#ff90a8");
    put(17 + ex, 4, "#ff90a8"); put(17 + ex, 5, "#ff90a8");
  });
  // 頭
  layer(() => {
    ell(11.5, 10.5, 7.6, 6.6, "#f4f6fb");
    ell(12, 14, 5, 2.6, "#dde2ee");
  });
  layer(() => ell(11.5 + dx, 10, 4.6, 4.2, "#2c2640"), "#8e93b4");
  ell(11.5 + dx + ex * 0.5, 10, 2.6, 2.6, "#3670cc");
  rect(11 + dx + ex, 10, 2, 2, "#0c1024");
  put(10 + dx + ex, 9, "#ffffff");
  // 青い灯
  const on = f % 16 < 11;
  rect(11 + ex, 15, 2, 1, on ? "#56a2ec" : "#27479a");
  if (on) put(11 + ex, 15, "#9ed4ff");
  // 骨形おやつ
  for (let k = 0; k < 2; k++) {
    const t = ((f + k * 24) % 48) / 24;
    if (t >= 1) continue;
    const m = k ? -1 : 1;
    const x = Math.round(11.5 + m * (4 + t * 4.5));
    const y = Math.round(17 - Math.sin(t * Math.PI) * 4 + t * 2);
    const flip = Math.floor(t * 6) & 1;
    for (const q of [[-2, -1], [-2, 1], [-1, 0], [0, 0], [1, 0], [2, -1], [2, 1]]) {
      glint(x + (flip ? q[1] : q[0]), y + (flip ? q[0] : q[1]), q[1] < 0 ? "#fbeac4" : "#d0a978");
    }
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
return pet_camera_8bit;
}
]);
