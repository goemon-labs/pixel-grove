window.pixelBatch("4811-8bit",[
function(){
const mannequin_torso_8bit = (() => {
  // 仕立て用トルソー　12fps・48コマ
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
  const spin = Math.sin(ph);
  const sx = Math.cos(ph * 2) < -0.3 ? 0.82 : 1;
  const X = (x) => 11.5 + x * sx;
  // 三脚
  layer(() => {
    line(11, 17, 6, 21, "#443d5a");
    line(12, 17, 17, 21, "#2c2640");
    line(11, 17, 11 + Math.round(spin), 21, "#625a7a");
    rect(11, 14, 2, 4, "#443d5a");
    rect(10, 17, 4, 1, "#f0b42c");
  });
  // 胴体
  layer(() => {
    poly([[X(-2), 4.5], [X(2), 4.5], [X(7), 6.5], [X(7), 9], [X(4.5), 12], [X(6), 16.5], [X(-6), 16.5], [X(-4.5), 12], [X(-7), 9], [X(-7), 6.5]],
      (x) => {
        const u = (x - 11.5) / (7 * sx);
        return u < -0.7 ? "#d0a978" : u < -0.2 ? "#fbeac4" : u < 0.4 ? "#ebcd9a" : "#d0a978";
      });
  });
  // 縫い目
  for (let y = 7; y <= 16; y++) put(X(spin * 4), y, y & 1 ? "#80583c" : "#ab8058");
  // 木の頭
  layer(() => {
    rect(10, 4, 4, 1, "#b27038");
    rect(11, 2, 2, 2, "#874d28");
    put(11, 2, "#d89a55");
  });
  // 黄色い巻き尺
  const sw = Math.round(Math.sin(ph * 2));
  layer(() => {
    path([[X(-3), 6], [X(-4), 9], [X(-3), 12], [X(-4) + sw, 16]], "#ffd84e");
    path([[X(3), 6], [X(4), 9], [X(3) - sw, 11], [X(4) - sw, 14]], "#f0b42c");
    path([[X(-3), 6], [11.5, 7], [X(3), 6]], "#ffd84e");
    put(X(-4), 8, "#3d2018"); put(X(-3), 11, "#3d2018"); put(X(4), 9, "#3d2018");
    rect(X(-4) + sw - 0.5, 17, 2, 1, "#c0c9da");
  }, "#c2841a");
  // 待ち針
  const pin = (a, y, c) => {
    if (Math.cos(a + ph) < -0.1) return;
    const x = Math.round(X(Math.sin(a + ph) * 5));
    put(x, y, "#e9eef6");
    put(x + 1, y - 1, c);
  };
  pin(0.8, 10, "#d42b34");
  pin(-0.9, 15, "#3670cc");
  pin(2.6, 13, "#35994a");
  pin(3.9, 9, "#e4628a");
  if (f % 24 < 8) sparkle(19, 4, f % 24 < 4 ? 1 : 0, "#ffffff");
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
return mannequin_torso_8bit;
},
function(){
const butter_tea_8bit = (() => {
  // バター茶　12fps・48コマ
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
  const WD = ["#64240f", "#943a14", "#c05a1e", "#e68434"];
  // 高台と椀
  layer(() => rect(8, 20, 8, 1, WD[1]));
  layer(() => poly([[2, 11.5], [21.5, 11.5], [20.5, 15.5], [17.5, 18.5], [14.5, 19.5], [8.5, 19.5], [5.5, 18.5], [2.5, 15.5]],
    (x) => x < 4 ? WD[1] : x < 7 ? WD[3] : x < 13 ? WD[2] : x < 18 ? WD[1] : WD[0]));
  // 模様の帯
  path([[3, 15], [7, 16], [11, 17], [12, 17], [16, 16], [20, 15]], "#ffd84e");
  for (const q of [[5, 16, "#d42b34"], [9, 17, "#2cb0a8"], [14, 17, "#d42b34"], [18, 16, "#2cb0a8"]]) put(q[0], q[1], q[2]);
  // 口縁とお茶
  layer(() => ell(11.5, 11.5, 10, 4.4, WD[2]), WD[0]);
  ell(11.5, 11.5, 9.2, 3.6, "#f0b42c");
  layer(() => ell(11.5, 11.5, 8, 2.8, "#d09c78"), WD[0]);
  ell(10, 12.5, 5, 1.4, "#e4bc96");
  // 渦
  for (let arm = 0; arm < 2; arm++) {
    for (let k = 0; k < 10; k++) {
      const r = 2 + k * 0.6, a = k * 0.4 + arm * Math.PI - ph;
      put(11.5 + Math.cos(a) * r, 11.5 + Math.sin(a) * r * 0.34, k < 5 ? "#ffe9a8" : "#f4d8b4");
    }
  }
  // 溶けるバター
  const melt = Math.sin(ph);
  const h = melt > 0.3 ? 1 : 0;
  ell(11.5, 12, 3.6 + melt * 1.2, 1.3, "#ffd84e");
  layer(() => {
    rect(10, 9 - h, 4, 2, "#fff3a0");
    rect(10, 11 - h, 4, 1 + h, "#ffd84e");
    put(13, 11 - h, "#f0b42c");
    put(10, 9 - h, "#ffffff");
  }, "#c2841a");
  // 湯気
  for (let w = 0; w < 3; w++) {
    const bx = 6 + w * 5;
    const t = (f / N * 2 + w * 0.37) % 1;
    for (let k = 0; k < 3; k++) {
      const y = 5 - t * 2 - k + 1;
      if (y >= 1) glint(bx + Math.round(Math.sin(k * 1.4 - ph * 2 + w * 2) * 0.8), y, k === 1 ? "#dde2ee" : "#ffffff");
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
return butter_tea_8bit;
},
function(){
const safety_mannequin_8bit = (() => {
  // 工事現場の誘導人形　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 9) x--;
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
    if (x > 9) x--;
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
  const th = -0.45 + 0.75 * Math.sin(ph * 2);
  const lit = f % 8 < 5;
  // 台
  layer(() => {
    rect(5, 19, 9, 1, "#625a7a");
    rect(4, 20, 11, 1, "#443d5a");
  });
  // 脚
  layer(() => {
    rect(6, 16, 3, 3, "#3670cc");
    rect(10, 16, 3, 3, "#27479a");
    rect(6, 18, 3, 1, "#f4f6fb");
    rect(10, 18, 3, 1, "#f4f6fb");
  });
  // 反射ベストの胴
  layer(() => {
    poly([[6, 11], [13.5, 11], [14.5, 17], [4.5, 17]], (x) => x < 7 ? "#ffad38" : x < 11 ? "#e8871f" : "#bd5a18");
    const shine = f % 16 < 4 ? "#ffffff" : "#fff3a0";
    rect(5, 14, 9, 1, shine);
    put(7, 11, shine); put(7, 12, shine); put(8, 13, shine);
    put(12, 11, shine); put(12, 12, shine); put(11, 13, shine);
    rect(9, 11, 2, 2, "#27479a");
  });
  // 下がった腕
  layer(() => {
    line(5, 12, 3, 15, "#3670cc");
    rect(2, 15, 2, 2, "#f4f6fb");
  });
  // 頭とヘルメット
  layer(() => ell(9.5, 8.5, 3.8, 2.8, "#f7c79c"));
  const blink = f === 15 || f === 16;
  for (const x of [8, 11]) {
    if (blink) put(x, 8, "#8a2c34");
    else { put(x, 8, K); put(x, 9, K); }
  }
  rect(9, 10, 2, 1, "#8a2c34");
  put(7, 10, "#ff90a8"); put(12, 10, "#ff90a8");
  layer(() => {
    rect(7, 3, 6, 1, "#ffd84e");
    rect(6, 4, 8, 2, "#ffd84e");
    rect(4, 6, 12, 1, "#f0b42c");
    rect(9, 2, 2, 3, "#fff3a0");
    rect(9, 5, 2, 1, "#35994a");
  });
  // 振る腕と誘導棒
  const hx = Math.round(13 + Math.cos(th) * 4), hy = Math.round(12 + Math.sin(th) * 4);
  const ba = th - 0.75;
  const ex = hx + Math.cos(ba) * 5.5, ey = hy + Math.sin(ba) * 5.5;
  layer(() => {
    line(hx, hy, ex, ey, lit ? "#f25445" : "#a3192e");
    line(hx + 1, hy, ex + 1, ey, lit ? "#ff8a6e" : "#6e0f24");
    if (lit) put(ex, ey, "#ffe0c0");
  });
  layer(() => {
    line(13, 12, hx, hy, "#56a2ec");
    line(13, 13, hx, hy + 1, "#3670cc");
    rect(hx, hy, 2, 2, "#f4f6fb");
  });
  if (lit) {
    for (let k = 0; k < 3; k++) {
      const a = ba - 1.3 + k * 1.3;
      glint(ex + Math.cos(a) * 2.8, ey + Math.sin(a) * 2.8, "#ff8a6e");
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
return safety_mannequin_8bit;
},
function(){
const aroma_candle_jar_8bit = (() => {
  // 瓶入りアロマキャンドル　12fps・48コマ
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
    if (y > 14) y--;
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
  // すりガラス瓶
  layer(() => poly([[5.5, 12], [17.5, 12], [17.5, 19], [15.5, 21.5], [7.5, 21.5], [5.5, 19]],
    (x, y) => {
      if (y >= 14 && y <= 20 && x > 6 && x < 17) return x < 9 ? "#c8aee6" : x < 14 ? "#ac8cd0" : "#8e6cb0";
      return x < 9 ? "#e8f0fa" : x < 15 ? "#cfdeee" : "#aec4de";
    }));
  line(7, 14, 7, 18, "#ffffff");
  // ラベル
  layer(() => {
    rect(9, 16, 6, 4, "#fbeac4");
    line(11, 17, 11, 19, "#35994a");
    put(10, 18, "#35994a"); put(12, 18, "#35994a");
    put(11, 16, "#8e6cb0"); put(10, 17, "#8e6cb0"); put(12, 17, "#8e6cb0");
  }, "#ab8058");
  // 口と蝋
  layer(() => ell(11.5, 12, 6.4, 2.4, "#e8f0fa"), "#8ea6c8");
  ell(11.5, 12.3, 5, 1.4, "#c8aee6");
  rect(8, 12, 4, 1, "#e4d2f6");
  // 乾燥花
  const flower = (x, y, c) => {
    for (const q of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(x + q[0], y + q[1], c);
    put(x, y, "#f0b42c");
  };
  flower(7, 12, "#ff90a8");
  flower(15, 12, "#fbeac4");
  put(9, 13, "#35994a"); put(14, 13, "#62c255");
  // 木芯と炎
  rect(11, 10, 2, 3, "#5e3320");
  const fl = [0, 1, 1, 1, 0, 0, 0, 0][(f >> 1) % 8];
  const sw = Math.round(Math.sin(ph * 4) * 0.7);
  layer(() => {
    put(11 + sw, 3 - fl, "#ffad38");
    rect(11 + sw, 4, 2, 1, "#ffad38");
    rect(10, 5, 4, 5, "#ffad38");
    rect(9, 6, 6, 3, "#ffad38");
    rect(11, 6, 2, 4, "#ffd84e");
    rect(11, 7, 2, 2, "#fff8d8");
    rect(11, 9, 2, 1, "#56a2ec");
  }, "#e8871f");
  // 香りの渦
  for (const m of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      const t = (k / 7 + f / N) % 1;
      const a = t * Math.PI * 4;
      glint(11.5 + m * (6 + t * 2.5 + Math.cos(a) * 1.4), 9 - t * 7 + Math.sin(a), t < 0.6 ? "#c8aee6" : "#ac8cd0");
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
return aroma_candle_jar_8bit;
},
function(){
const rubber_bands_8bit = (() => {
  // 輪ゴムの箱　12fps・48コマ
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
    g[y * S + x] = c;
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
  const AB = ["#7a4210", "#d28a26", "#eeb044", "#ffd884"];
  const band = (x, y, rx, ry) => layer(() => {
    for (let k = 0; k < 40; k++) {
      const a = k * Math.PI / 20;
      put(x + Math.cos(a) * rx, y + Math.sin(a) * ry, Math.sin(a) < -0.4 ? AB[3] : Math.cos(a) < 0 ? AB[2] : AB[1]);
    }
  }, AB[0]);
  // 箱の奥ふたと中
  layer(() => poly([[3, 10.5], [5, 4], [13.5, 4], [11.5, 10.5]], (x, y) => y < 6 ? "#fff3a0" : "#ffd84e"));
  layer(() => poly([[3, 11], [5.5, 8], [15.5, 8], [13, 11]], "#c2841a"));
  band(7, 9.5, 2.6, 1.4);
  band(10.5, 9, 2.6, 1.4);
  // 箱
  layer(() => {
    rect(3, 11, 10, 6, "#ffd84e");
    rect(3, 11, 10, 1, "#fff3a0");
    poly([[13, 11], [16, 8], [16, 14], [13, 17]], "#c2841a");
  });
  layer(() => {
    rect(4, 13, 8, 3, "#fbeac4");
    for (const q of [[5, 14], [6, 14], [5, 15], [6, 15]]) put(q[0], q[1], AB[1]);
    for (const q of [[8, 14], [9, 14], [8, 15], [9, 15]]) put(q[0], q[1], AB[2]);
  }, "#c2841a");
  // 伸びて弾ける輪ゴム
  if (f < 24) {
    const u = Math.sin(f / 24 * Math.PI / 2);
    const len = 2.4 + u * 2.6;
    band(13 + len, 9 - len * 0.2, len, Math.max(1.1, 2 - u));
    layer(() => rect(13 + len * 2, 8 - len * 0.4, 2, 2, "#c0c9da"));
  } else if (f < 36) {
    const u = (f - 24) / 12;
    const w = Math.sin(u * 14);
    band(18 - u * 1.5, 7 + u * u * 9 - Math.sin(u * Math.PI) * 3, 2.8 + w * 0.8, 2.2 - w * 0.7);
    if (u < 0.5) { glint(14, 5, AB[3]); glint(21, 3, AB[3]); glint(17, 2, AB[3]); }
  } else {
    const u = (f - 36) / 12;
    const y = 15 - Math.abs(Math.sin(u * Math.PI * 2)) * 3 * (1 - u) - u * 6;
    band(17 - u * 2, y, 2.8 - u * 0.4, 1.8 - u * 0.5);
  }
  // こぼれた輪
  band(18, 17, 3, 2.6);
  band(6, 19, 3.4, 2);
  band(13, 19.5, 3.2, 1.8);
  if (f % 24 < 8) sparkle(2, 12, f % 24 < 4 ? 1 : 0, "#ffffff");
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
return rubber_bands_8bit;
},
function(){
const harbor_fireworks_8bit = (() => {
  // 港の花火夜景　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  const SKY = ["#0e1030", "#151a48", "#202a64"];
  // 夜空と海
  for (let y = 3; y <= 20; y++) {
    for (let x = 3; x <= 20; x++) {
      if ((x === 3 || x === 20) && (y === 3 || y === 20)) continue;
      put(x, y, y < 8 ? SKY[0] : y < 11 ? SKY[1] : y < 14 ? SKY[2] : y < 17 ? "#1c3666" : "#12244c");
    }
  }
  for (let k = 0; k < 6; k++) {
    if ((f + k * 7) % 24 < 16) put(4 + (k * 7) % 16, 3 + (k * 5) % 7, "#9ed4ff");
  }
  // 花火
  const bursts = [[8, 7, 5.5, 30, ["#ff8a6e", "#f25445", "#d42b34"]], [15, 6, 5, 46, ["#fff3a0", "#ffd84e", "#e8871f"]], [13, 9, 4, 14, ["#c8fff0", "#7fe0d0", "#3670cc"]]];
  bursts.forEach(([cx, cy, size, off, col]) => {
    const t = (f - off + N) % N;
    if (t < 6) {
      put(cx, cy + 6 - t, col[0]);
      put(cx, cy + 7 - t, col[2]);
      return;
    }
    if (t >= 36) return;
    const u = (t - 6) / 30;
    const r = size * Math.min(1, 0.3 + Math.sqrt(u));
    const fall = u * u * 1.5;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      for (const [q, c] of [[0.35, col[2]], [0.65, col[1]], [1, col[0]]]) {
        if (u > 0.55 && q < 0.5) continue;
        if (u > 0.8 && q < 0.9) continue;
        const x = Math.round(cx + Math.cos(a) * r * q), y = Math.round(cy + Math.sin(a) * r * q + fall);
        if (x >= 3 && x <= 20 && y >= 3 && y <= 12) put(x, y, c);
      }
    }
    if (u < 0.3) put(cx, cy, "#ffffff");
    for (let k = 0; k < 3; k++) {
      const w = Math.round(size * 0.5 * (1 - u) - k * 0.5);
      const x = cx + Math.round(Math.sin(ph * 4 + k * 2));
      if (w >= 0) line(Math.max(3, x - w), 15 + k * 2, Math.min(20, x + w), 15 + k * 2, k < 1 ? col[1] : col[2]);
    }
  });
  // 対岸の街
  const hs = [2, 3, 1, 4, 2, 3, 1, 3, 2];
  hs.forEach((h, i) => {
    const x = 3 + i * 2;
    rect(x, 14 - h, 2, h, "#3a3260");
    if ((i + (f >> 4)) % 4) put(x, 13, "#ffd84e");
    if (h > 2 && i % 2) put(x + 1, 11, "#ffad38");
  });
  rect(3, 14, 18, 1, "#47508e");
  // 停泊する船
  const boat = (x, y, w, mast) => {
    const dy = Math.round(Math.sin(ph * 2 + x) * 0.6);
    const m = x + (w >> 1);
    line(m, y - mast + dy, m, y + dy, "#ebcd9a");
    put(m - 1, y - mast + 2 + dy, "#ab8058"); put(m + 1, y - mast + 2 + dy, "#ab8058");
    put(m, y - mast + dy, f % 24 < 12 ? "#f25445" : "#ffffff");
    rect(x, y + dy, w, 1, "#c0c9da");
    rect(x + 1, y + 1 + dy, w - 2, 1, "#05061a");
    put(m + 1, y - 1 + dy, "#fff3a0");
  };
  boat(4, 17, 8, 7);
  boat(13, 18, 7, 5);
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
return harbor_fireworks_8bit;
},
function(){
const referee_cards_8bit = (() => {
  // レッドとイエローカード　12fps・48コマ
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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
  const ease = (a) => Math.max(0, Math.min(1, a));
  const up = (s) => ease(s / 5) * ease((24 - s) / 5);
  const arm = (bx, x, u, ramp, m, flash) => {
    const hy = 14 - Math.round(u * 3);
    // 袖
    layer(() => {
      poly([[bx - 2, 21.5], [bx + 2.5, 21.5], [x + 2.5, hy + 2], [x - 1.5, hy + 2]], "#2c2640");
      line(bx - 1, 21, x - 1, hy + 3, "#625a7a");
      rect(x - 1, hy + 2, 4, 1, "#f4f6fb");
    });
    // カード
    layer(() => {
      rect(x - 2, hy - 8, 6, 9, ramp[1]);
      rect(x - 2, hy - 8, 6, 1, ramp[2]);
      rect(x - 2, hy - 8, 1, 9, ramp[2]);
      rect(x + 3, hy - 7, 1, 8, ramp[0]);
    });
    if (flash >= 0) {
      const k = Math.floor(flash / 2);
      line(x - 2 + k, hy - 2, x + k, hy - 6, "#ffffff");
    }
    // 指
    layer(() => {
      rect(x - 1, hy, 4, 2, "#f7c79c");
      rect(m < 0 ? x + 2 : x - 1, hy - 2, 1, 2, "#ffe0bc");
      put(x, hy + 1, "#c9825f");
    });
    if (u >= 1 && f % 24 < 18) sparkle(m < 0 ? x - 2 : x + 3, hy - 8, f % 24 < 12 ? 1 : 0, ramp[2], "#ffffff");
  };
  const ur = up(f), uy = up((f + 24) % 48);
  arm(4, 5, ur, ["#a3192e", "#d42b34", "#ff8a6e"], -1, f >= 5 && f < 12 ? f - 5 : -1);
  arm(19, 16, uy, ["#c2841a", "#ffd84e", "#fff3a0"], 1, f >= 29 && f < 36 ? f - 29 : -1);
  // 笛とひも
  const sw = Math.round(Math.sin(ph * 2) * 0.8);
  path([[9, 14], [10, 16], [11 + sw, 17]], "#dde2ee");
  path([[14, 14], [13, 16], [12 + sw, 17]], "#dde2ee");
  layer(() => {
    ell(11 + sw, 19.5, 2.4, 2, "#c0c9da");
    rect(11 + sw, 18, 5, 2, "#e9eef6");
    put(11 + sw, 20, "#2c2640");
    put(11 + sw, 17, "#f0b42c"); put(12 + sw, 17, "#ffd84e");
  });
  if (f % 24 > 6 && f % 24 < 16) {
    glint(17 + sw, 18, "#ffffff");
    glint(17 + sw, 20, "#ffffff");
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
return referee_cards_8bit;
},
function(){
const snow_cornice_8bit = (() => {
  // 雪庇の張り出し　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 8) x--;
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
    if (x > 8) x--;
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
  const SN = ["#6c82b8", "#94aad8", "#bed2f0", "#e2eefc", "#ffffff"];
  // 岩の尾根
  layer(() => {
    poly([[2, 13], [5, 10], [10, 9], [13, 11.5], [12, 14], [14, 16], [13.5, 18], [16, 21.5], [2, 21.5]], "#5e5470");
    poly([[2, 13], [5, 10], [5, 15], [7, 18], [4, 21.5], [2, 21.5]], "#7e7290");
    poly([[9, 11], [13, 11.5], [12, 14], [14, 16], [13.5, 18], [16, 21.5], [11, 21.5], [11, 16]], "#433a58");
    path([[5, 10], [6, 14], [9, 17], [8, 21]], "#2a2440");
    put(6, 13, "#a298ae"); put(7, 13, "#a298ae"); put(3, 17, "#a298ae");
  });
  put(4, 17, SN[2]); put(5, 16, SN[2]); put(6, 18, SN[2]); put(10, 16, SN[1]); put(11, 15, SN[1]);
  // 雪庇
  layer(() => {
    poly([[2, 12], [4, 9], [7, 6.5], [10, 4.5], [14, 4], [17, 5], [19.5, 7], [21, 10], [21, 12], [20, 13], [19, 11.5], [17, 10.5], [14, 10.5], [12.5, 12], [10.5, 10.5], [8, 10.5], [5, 12], [2, 14.5]],
      (x, y) => {
        const top = x < 10 ? 12 - (x - 2) * 0.9 : x < 15 ? 4.5 : 4.5 + (x - 15) * (x - 15) * 0.15;
        const d = y - top;
        return d < 1.8 ? SN[4] : d < 3 ? SN[3] : d < 4.4 ? SN[2] : d < 5.6 ? SN[1] : SN[0];
      });
  }, SN[0]);
  path([[15, 7], [17, 8], [19, 10], [20, 12]], SN[1]);
  // つらら
  for (const [x, y, h] of [[14, 11, 2], [17, 11, 1], [12, 12, 1]]) line(x, y, x, y + h, SN[3]);
  // 落ちる雪塊
  if (f >= 10 && f < 38) {
    const u = (f - 10) / 28;
    const x = 19, y = Math.round(14 + u * u * 6);
    const flip = Math.floor(u * 6) & 1;
    layer(() => {
      rect(x - 1, y - 1, 3, 3, SN[3]);
      rect(x - 1, flip ? y + 1 : y - 1, 3, 1, SN[4]);
      put(flip ? x - 1 : x + 1, flip ? y - 1 : y + 1, SN[1]);
    }, SN[0]);
    if (u > 0.2) { glint(x - 1, y - 3, SN[3]); glint(x + 1, y - 4, SN[2]); }
  } else {
    const s = f < 10 ? f / 10 : (f - 38) / 10;
    layer(() => ell(19.5, 13, 0.8 + s, 0.6 + s, SN[3]), SN[0]);
  }
  // 粉雪
  for (let k = 0; k < 11; k++) {
    const u = (k * 0.137 + f / N * (1 + (k % 2))) % 1;
    const x = 8 + u * 14;
    const y = 3 - (k % 3) * 0.7 + u * u * 6 * ((k % 3) * 0.5 + 0.4);
    glint(x, y, k % 3 ? "#ffffff" : SN[2]);
  }
  for (let k = 0; k < 3; k++) {
    const u = (k / 3 + f / N) % 1;
    glint(17 + Math.sin(k * 5) * 2 + u * 3, 15 + u * 6, SN[3]);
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
return snow_cornice_8bit;
},
function(){
const berimbau_8bit = (() => {
  // ビリンバウ　12fps・48コマ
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
    if (y > 6) y--;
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
    if (x > 17) x--;
    if (y > 6) y--;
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
  const WD = ["#754016", "#a86420", "#d28c34", "#f0b860"];
  const t = f % 24;
  const hit = t < 12 ? Math.exp(-t / 4) : 0;
  const bend = 4 + hit * 1.6;
  const bx = (u) => 9 - Math.sin(u * Math.PI) * bend + u * 1.5;
  const by = (u) => 2 + u * 19;
  // 弦
  const vib = hit > 0.15 ? (f & 1 ? 1 : 0) : 0;
  path([[9, 3], [10 + vib, 8], [11 + vib, 14], [11, 20]], "#e9eef6");
  // 弓
  layer(() => {
    for (let i = 0; i < 14; i++) {
      const u = i / 14, v = (i + 1) / 14;
      line(bx(u), by(u), bx(v), by(v), i % 4 === 1 ? WD[0] : WD[3]);
      line(bx(u) + 1, by(u), bx(v) + 1, by(v), i % 4 === 1 ? WD[0] : WD[1]);
    }
  });
  rect(8, 2, 3, 2, "#d42b34");
  rect(10, 20, 3, 2, "#d42b34");
  // ひょうたん
  layer(() => {
    ell(10, 16, 5 + hit * 0.4, 4.4, "#d07e20");
    ell(9, 14.5, 3, 2.4, "#eca436");
    put(7, 14, "#ffcf6a"); put(8, 13, "#ffcf6a");
    put(7, 18, "#7a3c10"); put(9, 19, "#7a3c10");
  });
  layer(() => {
    ell(13, 16, 2.2, 3.2, "#ebcd9a");
    ell(13.5, 16, 1.2, 2.2, "#3a1a10");
  }, "#7a3c10");
  line(8, 15, 14, 13, "#d42b34");
  // 小石と手
  const push = t < 4 ? 1 : 0;
  layer(() => {
    ell(7 + push, 9.5, 1.6, 1.6, "#929cb6");
    put(6 + push, 9, "#e9eef6");
  });
  layer(() => {
    rect(4 + push, 10, 3, 2, "#f7c79c");
    line(2, 13, 4, 11, "#e8a57c");
  });
  // 棒と手
  const sa = t < 12 ? Math.min(1, t / 6) : Math.max(0, Math.min(1, 1 - (t - 16) / 7));
  const tx = Math.round(12 + sa * 2), ty = Math.round(9 - sa * 2);
  layer(() => line(tx, ty, tx + 6, ty - 3, WD[2]));
  layer(() => {
    rect(tx + 4, ty - 4, 3, 3, "#f7c79c");
    rect(tx + 5, ty - 2, 3, 3, "#e8a57c");
  }, "#9c5a48");
  if (t < 3) sparkle(11, 8, 2 - t, "#ffd84e", "#ffffff");
  // 音の輪
  for (let k = 0; k < 2; k++) {
    const u = ((f + k * 12) % 24) / 24;
    const r = 6 + u * 3;
    for (let a = -0.6; a <= 0.6; a += 0.2) glint(12.5 + Math.cos(a) * r, 15.5 + Math.sin(a) * r, k ? "#2cb0a8" : "#7fe0d0");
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
return berimbau_8bit;
},
function(){
const penguin_slide_toy_8bit = (() => {
  // ペンギンの坂すべり玩具　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const post = [];
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (x > 15) x--;
    if (y > 4) y--;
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
  // 土台
  layer(() => {
    rect(3, 20, 18, 1, "#27479a");
    rect(2, 21, 20, 1, "#3670cc");
  });
  // 支柱
  layer(() => {
    rect(10, 6, 2, 15, "#929cb6");
    rect(16, 10, 2, 11, "#929cb6");
    rect(10, 6, 1, 15, "#c0c9da");
    rect(16, 10, 1, 11, "#c0c9da");
  });
  // 階段
  for (let k = 0; k < 5; k++) {
    const x = 2 + k, y = 18 - k * 3;
    layer(() => {
      rect(x, y, 3, 1, "#fff3a0");
      rect(x, y + 1, 3, 2, "#f0b42c");
    }, "#c2841a");
  }
  // 滑り台
  const slide = [[9, 7], [17, 8], [19, 10], [11, 13], [12, 14], [19, 16], [18, 18], [7, 20]];
  layer(() => {
    for (let i = 1; i < slide.length; i++) {
      const a = slide[i - 1], b = slide[i];
      line(a[0], a[1], b[0], b[1], "#f25445");
      line(a[0], a[1] + 1, b[0], b[1] + 1, "#a3192e");
    }
  }, "#6e0f24");
  // 旗
  rect(13, 2, 1, 5, "#c0c9da");
  poly([[14, 2], [18, 3.5], [14, 5]], f % 12 < 6 ? "#7fe0d0" : "#2cb0a8");
  // ペンギン
  const lens = [];
  let total = 0;
  for (let i = 1; i < slide.length; i++) {
    const d = Math.hypot(slide[i][0] - slide[i - 1][0], slide[i][1] - slide[i - 1][1]);
    lens.push(d);
    total += d;
  }
  const penguin = (x, y, m) => {
    layer(() => {
      rect(x - 1, y - 4, 3, 4, "#3670cc");
      rect(x - (m < 0 ? 1 : 0), y - 3, 2, 3, "#ffffff");
      put(x + (m > 0 ? 1 : -1), y - 3, K);
      put(x + m * 2, y - 2, "#ffad38");
      put(x - 1, y, "#ffad38"); put(x + 1, y, "#ffad38");
    });
  };
  for (let n = 0; n < 3; n++) {
    const u = (f / N + n / 3) % 1;
    if (u < 0.42) {
      const s = u / 0.42 * 5;
      const k = Math.floor(s), q = s - k;
      const hop = q < 0.5 ? Math.sin(q * 2 * Math.PI) : 0;
      const x = 3 + Math.min(4.5, s), y = 17 - k * 3 - Math.min(1, q * 2) * 3 - hop;
      penguin(Math.round(x), Math.round(Math.max(7, y)), 1);
    } else {
      let d = (u - 0.42) / 0.58 * total;
      let i = 0;
      while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
      const a = slide[i], b = slide[i + 1], q = Math.min(1, d / lens[i]);
      penguin(Math.round(a[0] + (b[0] - a[0]) * q), Math.round(a[1] + (b[1] - a[1]) * q) - 1, b[0] >= a[0] ? 1 : -1);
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
return penguin_slide_toy_8bit;
}
]);
