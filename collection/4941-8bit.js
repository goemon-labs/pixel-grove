window.pixelBatch("4941-8bit",[
function(){
const food_waste_dryer_8bit = (() => {
  // 生ごみ処理機　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const open = f < 14, dry = f >= 32;
    // 開いた蓋
    if (open) poly([[14, 6], [17, 1.5], [20, 4], [18, 8]], "#36983f");
    // 本体
    rect(5, 7, 12, 12, "#f2f3fb"); rect(4, 8, 14, 10, "#f2f3fb");
    rect(5, 7, 12, 1, "#62c24a"); rect(4, 8, 14, 2, "#36983f"); rect(5, 10, 12, 1, "#236148");
    rect(15, 11, 3, 7, "#dcdff0"); rect(5, 18, 12, 1, "#b9bbd6");
    rect(6, 19, 2, 1, "#423a52"); rect(14, 19, 2, 1, "#423a52");
    if (open) rect(7, 7, 8, 1, "#2d2538");
    else {
      rect(6, 4, 10, 3, "#36983f"); rect(5, 5, 12, 2, "#36983f"); rect(7, 4, 5, 1, "#aee86a");
      rect(9, 2, 4, 2, "#236148");
    }
    // 中が見える丸窓
    part(() => { ell(10.5, 14.5, 4.2, 4.2, "#8b8ea3"); ell(10.5, 14.5, 3.1, 3.1, "#2d2538"); });
    if (f >= 8 && !dry) {
      const a0 = f * Math.PI / 6;
      ["#ff9330", "#c4e244", "#ffd545", "#62c24a"].forEach((c, i) => {
        const a = a0 + i * Math.PI / 2;
        const x = Math.round(10 + Math.cos(a) * 1.7), y = Math.round(14 + Math.sin(a) * 1.7);
        rect(x, y, 2, i % 2 ? 2 : 1, c);
      });
    } else {
      rect(9, 16, 4, 2, "#8a4a26"); rect(8, 16, 6, 1, "#b7824a");
      [[9, 17], [11, 16], [12, 17], [10, 16]].forEach(q => put(q[0], q[1], "#f2cd8e"));
      if (dry) for (let i = 0; i < 3; i++) put(9 + i * 2 - (i === 2 ? 1 : 0), 12 + ((f + i * 3) % 4), "#dcab68");
    }
    const lamp = dry ? "#62c24a" : open ? "#4aa6ee" : f % 6 < 3 ? "#ff9330" : "#ffd545";
    rect(14, 8, 2, 2, lamp); put(14, 8, "#ffffff");
    put(6, 12, "#ffffff"); put(6, 13, "#ffffff");
    // 落ちる野菜くず
    if (f < 12) {
      const y = 1 + Math.round(f * 0.45), d = Math.round(f / 6);
      rect(6 + d, y, 2, 2, "#ff9330"); put(5 + d, y, "#62c24a");
      rect(11 - d, y + 1, 3, 1, "#c4e244"); put(12 - d, y, "#aee86a");
    }
    if (dry && f % 8 < 4) { spark(2, 5, 1, "#62c24a"); spark(19, 15, 1, "#62c24a"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return food_waste_dryer_8bit;
},
function(){
const makgeolli_8bit = (() => {
  // マッコリ　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  // 左上から光が当たる3段階の陰影
  const ball = (dark, mid, light) => (nx, ny) => (nx + ny < -0.6 ? light : nx + ny > 0.55 ? dark : mid);
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    // 浅い椀
    ell(13, 16, 6.8, 3.6, (nx, ny) => (ny < 0 ? "" : nx < -0.3 ? "#ffdb48" : nx > 0.5 ? "#c28c18" : "#edba28"));
    ell(13, 16, 6.8, 1.6, "#fff6a6"); ell(13, 16, 5.4, 0.8, "#fbf6e6");
    // 持ち手
    line(3, 8 + bob, 4, 4 + bob, "#8b8ea3"); line(4, 4 + bob, 6, 3 + bob, "#8a4a26"); line(6, 3 + bob, 9, 3 + bob, "#8a4a26"); line(9, 3 + bob, 11, 7 + bob, "#8b8ea3");
    // 注ぎ口
    line(11, 11 + bob, 15, 8 + bob, "#edba28"); line(11, 10 + bob, 14, 8 + bob, "#ffdb48");
    // やかん本体
    part(() => {
      ell(7.5, 10 + bob, 5.6, 4.2, ball("#c28c18", "#edba28", "#ffdb48"));
      rect(4, 6 + bob, 7, 1, "#ffdb48"); rect(7, 5 + bob, 2, 1, "#8a4a26");
      put(4, 9 + bob, "#fff6a6"); put(5, 8 + bob, "#fff6a6"); put(5, 12 + bob, "#8a5a10"); put(9, 11 + bob, "#8a5a10");
    });
    // 注ぐ流れ
    rect(15, 9 + bob, 2, 1, "#ffffff"); rect(16, 10 + bob, 2, 6 - bob, "#efe6cf");
    put(16, 10 + ((f * 2) % 24) / 4, "#ffffff"); put(17, 10 + ((f * 2 + 12) % 24) / 4, "#ffffff");
    put(16, 16, "#ffffff"); put(17, 16, "#ffffff"); if (f % 4 < 2) { put(15, 16, "#ffffff"); put(18, 16, "#ffffff"); }
    // はじける泡
    [[9, 16, 0], [12, 15, 8], [11, 17, 16]].forEach(q => {
      const t = (f + q[2]) % 24;
      if (t < 14) put(q[0], q[1], "#ffffff");
      else if (t < 18) { glint(q[0] - 1, q[1] - 1, "#d9ccb0"); glint(q[0] + 1, q[1] - 1, "#d9ccb0"); }
    });
    if (f % 16 < 6) spark(18, 5, f % 16 < 3 ? 0 : 1, "#ffd545");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return makgeolli_8bit;
},
function(){
const obidome_netsuke_8bit = (() => {
  // 根付の飾り　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  // 左上から光が当たる3段階の陰影
  const ball = (dark, mid, light) => (nx, ny) => (nx + ny < -0.6 ? light : nx + ny > 0.55 ? dark : mid);
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const sw = Math.round(Math.sin(ph) * 1.2);
    const tw = f >= 20 && f < 32 ? [0, 1, 2, 1, 0, 1, 2, 1, 0, 0, 0, 0][f - 20] : 0;
    // 組紐
    const bx = 14 + sw;
    line(bx, 6, bx - 3, 4, "#d5282f"); line(bx - 3, 4, bx - 1, 2, "#f2493f"); line(bx - 1, 2, bx + 2, 2, "#d5282f"); line(bx + 2, 2, bx + 3, 4, "#d5282f"); line(bx + 3, 4, bx, 6, "#a5182c");
    line(bx, 7, 13, 12, "#d5282f"); line(bx + 1, 7, 18 + sw, 10, "#d5282f");
    rect(17 + sw, 10, 3, 2, "#ffd545"); rect(17 + sw, 12, 3, 3, "#d5282f"); put(18 + sw, 13, "#a5182c");
    part(() => { ell(bx, 7, 1.8, 1.8, "#25998f"); put(bx - 1, 6, "#ffffff"); put(bx, 8, "#ffd545"); });
    // 体
    ell(11.5, 15.5, 7.5, 4.2, ball("#c4a383", "#f4e4c4", "#fffaea"));
    put(17, 14, "#fffaea"); put(16, 17, "#c4a383"); put(15, 18, "#c4a383"); put(14, 17, "#c4a383");
    // 耳（斜め後ろに寝かせ気味）
    part(() => { poly([[3.5, 12], [6, 6.5 + tw], [8.5, 6 + tw], [8, 12]], "#e2c9a4"); });
    part(() => {
      poly([[6.5, 12], [11.5, 7 + tw], [14.5, 7.5 + tw], [10.5, 13.5]], "#f4e4c4");
      line(8, 12, 12, 8 + tw, "#ff9ab8");
    });
    // 頭
    part(() => {
      ell(6.5, 14.5, 4.4, 4, ball("#e2c9a4", "#f4e4c4", "#fffaea"));
      put(4, 14, "#5e2e1d"); put(5, 15, "#5e2e1d"); put(6, 15, "#5e2e1d"); put(7, 14, "#5e2e1d");
      put(3, 16, "#c2477a"); put(7, 16, "#ff9ab8");
    });
    rect(6, 19, 3, 1, "#e2c9a4"); rect(10, 19, 3, 1, "#e2c9a4");
    const z = f % 24;
    if (z < 16) {
      const x = 2, y = 7 - Math.round(z * 0.3);
      [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]].forEach(q => glint(x + q[0], y + q[1], "#2f74d4"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return obidome_netsuke_8bit;
},
function(){
const baseball_base_8bit = (() => {
  // 滑り込みのベース　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const off = f < 12 ? Math.round(-2 + 2 * Math.sin(f / 12 * Math.PI / 2)) : f < 36 ? 0 : Math.round(-2 * (f - 36) / 12);
    const bump = f >= 11 && f < 23 && (f < 14 || (f > 17 && f < 21)) ? -1 : 0;
    // 土
    ell(11, 16, 9, 3.6, (nx, ny, x, y) => ((x * 3 + y * 5) % 11 === 0 ? "#f0bb74" : (x * 5 + y) % 9 === 0 ? "#95542a" : "#bd7438"));
    // 塁
    poly([[8, 15 + bump], [14, 12 + bump], [20, 15 + bump], [14, 18 + bump]], "#ffffff");
    line(9, 16 + bump, 13, 18 + bump, "#b9bbd6"); line(14, 19 + bump, 19, 16 + bump, "#8f8db0"); line(14, 18 + bump, 19, 16 + bump, "#b9bbd6");
    // 足
    part(() => {
      poly([[2 + off, 3], [6 + off, 2], [8.5 + off, 7], [5 + off, 9]], "#f2f3fb");
      line(3 + off, 3, 6 + off, 8, "#d5282f");
    });
    part(() => { poly([[5 + off, 8], [8.5 + off, 6.5], [11 + off, 10], [8 + off, 12]], "#2849a6"); });
    part(() => {
      poly([[7 + off, 10.5], [10.5 + off, 9], [14 + off, 11], [13.5 + off, 13.5], [8 + off, 13]], "#2d2538");
      put(11 + off, 11, "#ffffff");
      line(8 + off, 13, 13 + off, 14, "#b4b7c8");
      for (const x of [9, 11, 13]) put(x + off, 15, "#dadce6");
    });
    // 土煙
    const t = f < 12 ? f / 12 * 0.4 : (f - 12) / 36;
    [[4, 15, 2.2, -1, -2], [7, 17, 1.8, -1, -1], [18, 9, 1.4, 1, -3]].forEach((q, i) => {
      if (i === 2 && (f < 11 || f > 34)) return;
      const s = Math.sin(Math.min(1, t * 1.1 + 0.25) * Math.PI);
      const r = q[2] * (0.45 + 0.65 * s), x = q[0] + q[3] * t, y = q[1] + q[4] * t;
      ell(x, y, r, r * 0.8, "#e6c69a"); put(x - 1, y - 1, "#f4ddb8");
      glint(x - r - 1, y - 2, "#cfa678");
    });
    if (f >= 11 && f < 18) spark(18, 6, 2, "#ffd545");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return baseball_base_8bit;
},
function(){
const finless_porpoise_8bit = (() => {
  // スナメリ　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const mid = "#a3b1c9", dk = "#7b89a6", lt = "#c6d2e2", wh = "#e6eef7";
    const bob = Math.round(Math.sin(ph * 2));
    let sx = 1;
    if (f >= 30) {
      const c = Math.cos((f - 30) / 18 * Math.PI * 2);
      sx = Math.abs(c) < 0.45 ? (c < 0 ? -0.45 : 0.45) : c;
    }
    const flip = Math.round(Math.sin(ph * 4));
    const X = x => 10 + (x - 10) * sx;
    const P = a => a.map(q => [X(q[0]), q[1] + bob]);
    // 尾びれ
    poly(P([[5, 12], [1.5, 7 + flip], [4, 8 + flip], [7, 11]]), mid);
    poly(P([[5, 12], [1.5, 17 + flip], [4.5, 16.5 + flip], [7, 13]]), dk);
    // 体
    ell(X(7), 12 + bob, 3 * Math.abs(sx), 2.2, mid);
    ell(X(12), 11.5 + bob, 6.4 * Math.abs(sx), 5.4, (nx, ny) => (ny > 0.55 ? wh : ny > 0.2 ? lt : nx + ny < -0.7 ? lt : mid));
    // 顔
    if (sx > 0) {
      const ex = X(15), blink = f % 24 === 14 || f % 24 === 15;
      put(ex, 10 + bob, K); put(ex, 9 + bob, blink ? mid : K); put(ex - 1, 10 + bob, blink ? K : mid);
      put(X(17), 13 + bob, K); put(X(16), 14 + bob, K); put(X(15), 14 + bob, K);
      put(X(13), 12 + bob, "#ff9ab8"); put(X(14), 12 + bob, "#ff9ab8");
      put(X(10), 7 + bob, wh); put(X(11), 7 + bob, wh);
    }
    // 胸びれ
    part(() => { poly(P([[10, 14], [13, 14], [9 - flip, 19], [7.5 - flip, 18]]), dk); });
    // 水の輪
    if (f < 30) {
      for (let k = 0; k < 2; k++) {
        const t = (f - k * 10) / 20;
        if (t < 0 || t > 1) continue;
        const x = 18 + t, y = 10 - t * 6 + bob, r = t < 0.5 ? 1 : 2;
        for (let i = -r + 1; i < r; i++) {
          glint(x + i, y - r, "#9fdcff"); glint(x + i, y + r, "#4aa6ee");
          glint(x - r, y + i, "#4aa6ee"); glint(x + r, y + i, "#4aa6ee");
        }
      }
    }
    [[3, 4, 0], [16, 19, 17], [8, 3, 31]].forEach(q => {
      const t = ((f + q[2]) % 48) / 48;
      glint(q[0], q[1] - t * 2, "#4aa6ee");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return finless_porpoise_8bit;
},
function(){
const water_bed_8bit = (() => {
  // ウォーターベッド　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const surf = x => Math.round(11 + Math.sin(ph * 3 - x * 0.65) * 1.2 * Math.sin(Math.max(0, Math.min(1, (x - 4) / 14)) * Math.PI));
    // ヘッドボードと足板
    rect(2, 6, 3, 14, "#8a4a26"); rect(2, 6, 3, 1, "#dc9a55"); rect(3, 8, 1, 5, "#dcab68");
    rect(18, 10, 2, 10, "#8a4a26"); rect(18, 10, 2, 1, "#dc9a55");
    // 水のマット
    for (let x = 5; x < 18; x++) {
      const t = surf(x);
      for (let y = t; y <= 16; y++) {
        const d = y - t;
        put(x, y, d === 0 ? "#c4ecff" : d === 1 ? "#6cc0f6" : y === 16 ? "#1b3f94" : Math.sin(x * 0.9 + y * 1.3 - ph * 4) > 0.8 ? "#6cc0f6" : "#3b93e6");
      }
    }
    // 泡
    [[8, 0], [12, 13], [15, 29], [10, 31]].forEach(q => {
      const t = ((f + q[1]) % 48) / 48;
      const y = 15 - t * (15 - surf(q[0]) - 1);
      put(q[0], y, "#c4ecff");
    });
    // 枠
    rect(5, 17, 13, 2, "#b56d35"); rect(5, 18, 13, 1, "#5e2e1d");
    for (const x of [7, 11, 15]) put(x, 17, "#ffd545");
    // 枕
    const py = surf(7) - 3;
    part(() => {
      rect(5, py, 6, 3, "#ffffff"); put(11, py + 1, "#ffffff");
      rect(6, py + 2, 5, 1, "#b9bbd6");
    });
    // 跳ねるしずく
    [[12, 0], [14, 16], [15, 32]].forEach(q => {
      const t = ((f + q[1]) % 24) / 24;
      if (t < 0.7) {
        const u = t / 0.7;
        const x = q[0] + u * 2, y = 9 - Math.sin(u * Math.PI) * 4;
        glint(x, y, "#6cc0f6"); glint(x, y - 1, "#c4ecff");
      }
    });
    if (f % 16 < 8) spark(9, 4, f % 16 < 4 ? 0 : 1, "#9fdcff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return water_bed_8bit;
},
function(){
const sos_emergency_post_8bit = (() => {
  // 非常通報ポール　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const glow = f % 12 < 6;
    // 土台
    rect(5, 19, 13, 1, "#b4b7c8"); rect(7, 18, 9, 1, "#423a52");
    // 柱
    rect(7, 8, 9, 10, "#ffd828"); rect(7, 8, 1, 10, "#fff07a"); rect(14, 8, 2, 10, "#c48a0c");
    for (let x = 7; x < 16; x++) put(x, 17, x % 2 ? "#2d2538" : "#f0b814");
    // 赤い押しボタン
    rect(9, 9, 5, 5, "#ffffff"); rect(10, 8, 3, 1, "#ffffff");
    rect(10, 10, 3, 3, glow ? "#ff5a48" : "#d5282f"); rect(10, 12, 3, 1, "#a5182c");
    put(10, 10, "#ffd0b0");
    // 受話口
    rect(9, 14, 5, 3, "#8b8ea3"); rect(10, 14, 3, 1, "#2d2538"); rect(10, 16, 3, 1, "#2d2538");
    // 青い灯
    rect(7, 7, 9, 1, "#8b8ea3");
    for (let y = 2; y <= 6; y++) {
      for (let x = 8; x <= 14; x++) {
        if (y === 2 && (x < 10 || x > 12)) continue;
        if (y === 3 && (x < 9 || x > 13)) continue;
        const d = (((x - 8) / 7 - (f % 12) / 12) % 1 + 1) % 1;
        put(x, y, d < 0.15 ? "#c8ecff" : d < 0.3 ? "#54b0ff" : x > 12 ? "#1e48c0" : "#2a78ee");
      }
    }
    put(9, 4, "#ffffff");
    // 広がる波
    for (let k = 0; k < 2; k++) {
      const r = Math.floor(((f + k * 6) % 12) / 4);
      for (const s of [-1, 1]) {
        const x = 11 + s * (5 + r * 1.5);
        glint(x, 3, "#54b0ff"); glint(x + s, 4, "#54b0ff"); glint(x, 5, "#54b0ff");
      }
    }
    if (glow) for (const s of [-1, 1]) { glint(11 + s * 7, 10, "#f2493f"); glint(11 + s * 8, 10, "#f2493f"); glint(11 + s * 7, 8, "#f2493f"); glint(11 + s * 7, 12, "#f2493f"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sos_emergency_post_8bit;
},
function(){
const mine_tunnel_rails_8bit = (() => {
  // 灯りの灯る坑道　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const r1 = "#54475f", r2 = "#716279", r0 = "#3a3048";
    // 岩肌
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((x < 4 || x > 17) && y < 4) continue;
        put(x, y, (x * 7 + y * 11) % 13 < 3 ? r2 : (x * 5 + y * 3) % 11 < 3 ? r0 : r1);
      }
    }
    // 奥へ続く坑道
    rect(5, 8, 12, 12, "#241c30"); rect(7, 6, 8, 2, "#241c30");
    rect(8, 8, 6, 8, "#160f22"); rect(9, 10, 4, 4, "#0c0814");
    // 地面と線路
    poly([[5, 20], [9.5, 13], [12.5, 13], [17, 20]], "#5e432c");
    for (const q of [[19, 6, 16], [16, 8, 14], [14, 9, 13]]) rect(q[1], q[0], q[2] - q[1] + 1, 1, "#8a4a26");
    line(7, 19, 10, 13, "#b4b7c8"); line(15, 19, 12, 13, "#b4b7c8");
    // 木の支柱
    part(() => {
      rect(3, 6, 2, 14, "#8a4a26"); rect(17, 6, 2, 14, "#8a4a26");
      rect(3, 6, 1, 14, "#b56d35"); rect(17, 6, 1, 14, "#b56d35");
      rect(2, 4, 18, 2, "#8a4a26"); rect(2, 4, 18, 1, "#dc9a55");
      put(5, 6, "#8a4a26"); put(16, 6, "#8a4a26");
    });
    // 青い鉱石
    [[2, 10, 0], [19, 13, 12], [5, 17, 24], [15, 9, 36]].forEach(o => {
      const x = o[0], y = o[1];
      put(x, y, "#4aa6ee"); put(x, y - 1, "#9fdcff"); put(x + (x < 11 ? 1 : -1), y, "#2f74d4");
      const t = (f + o[2]) % 24;
      if (t < 8) spark(x, y - 1, t > 2 && t < 6 ? 1 : 0, "#9fdcff");
    });
    // 吊り灯
    const a = Math.round(Math.sin(ph * 2) * 1.6);
    line(11, 6, 11 + a, 8, "#b4b7c8");
    part(() => {
      rect(10 + a, 8, 3, 1, "#2d2538");
      rect(10 + a, 9, 3, 3, f % 8 < 4 ? "#ffd545" : "#ffe668"); put(11 + a, 10, "#fffbd0");
      rect(10 + a, 12, 3, 1, "#2d2538");
    });
    const d = f % 8 < 4 ? 0 : 1;
    [[-3 - d, 0], [3 + d, 0], [-2 - d, 2 + d], [2 + d, 2 + d]].forEach(q => glint(11 + a + q[0], 10 + q[1], "#eaae2a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mine_tunnel_rails_8bit;
},
function(){
const raised_bog_8bit = (() => {
  // 苔の高層湿原　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    // 泥炭の土台
    ell(11, 15.5, 9, 4.4, "#5e2e1d"); ell(11, 14, 9, 4, "#406622");
    const mound = (x, y, rx, ry, c) => part(() => {
      ell(x, y, rx, ry, (nx, ny, px, py) => ((px * 3 + py * 5) % 7 === 0 ? c[2] : (px + py * 3) % 5 === 0 ? c[0] : c[1]));
    });
    const red = ["#8a2c34", "#b4463c", "#f39a68"], moss = ["#406622", "#62902c", "#c6e25a"];
    mound(5.5, 12.5, 3.6, 2.8, red);
    mound(10.5, 11, 3.6, 2.8, moss);
    mound(16, 11.5, 3.8, 3, red);
    // 小池
    part(() => { ell(8, 16.5, 5, 2.4, "#2849a6"); ell(8, 16.5, 4, 1.5, "#2f74d4"); });
    const t2 = (f % 24) / 24;
    const rx = Math.round(1 + t2 * 2);
    put(8 - rx, 16, "#9fdcff"); put(8 + rx, 17, "#9fdcff");
    put(6, 16, "#ffffff"); put(7, 16, "#e0f3ff");
    // 木道
    [[17, 18], [15, 16], [13, 14]].forEach(q => part(() => {
      rect(q[0] - 1, q[1], 4, 1, "#f2cd8e"); rect(q[0] - 1, q[1] + 1, 3, 1, "#8a4a26");
    }));
    // 綿毛の草
    [[4, 12, 6, 0], [9, 10, 7, 1], [14, 10, 5, 2], [18, 12, 6, 3]].forEach(q => {
      const s = Math.round(Math.sin(ph * 2 + q[3] * 0.9) * 0.9);
      const x = q[0] + s, y = q[1] - q[2];
      line(q[0], q[1], x, y + 1, "#c4e244");
      part(() => { rect(x - 1, y, 3, 2, "#ffffff"); put(x, y - 1, "#f2f3fb"); put(x + 1, y + 1, "#b9bbd6"); });
    });
    const t = (f % 48) / 48;
    glint(2 + t * 17, 2 + Math.sin(t * 19), "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return raised_bog_8bit;
},
function(){
const quena_8bit = (() => {
  // ケーナ　12fps・48コマ
  const S = 22, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭の外に載せる光の点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
    const X = y => 14 - (y - 2) * 0.34;
    // 竹の管（斜め）
    for (let y = 2; y <= 19; y++) {
      const x = Math.round(X(y));
      put(x - 1, y, "#ffdc80"); put(x, y, "#f2b445"); put(x + 1, y, "#d98f28"); put(x + 2, y, "#ad6518");
    }
    // 切り欠きと節
    put(14, 2, K); put(15, 2, K); put(14, 3, "#5e2e1d");
    for (const y of [7, 18]) rect(Math.round(X(y)) - 1, y, 4, 1, "#7a3f10");
    // 織り紐
    for (const y of [4, 5]) {
      const x = Math.round(X(y));
      for (let i = -1; i <= 2; i++) put(x + i, y, (i + y) % 2 ? "#d5282f" : "#36983f");
    }
    // 指穴とふさぐ指
    const step = Math.floor(f / 4) % 12;
    const closed = step <= 6 ? step : 12 - step;
    [8, 10, 12, 14, 16, 17].forEach((y, i) => {
      const x = Math.round(X(y));
      put(x, y, "#3a1c18");
      if (i < closed) { put(x, y, "#ffe4c8"); put(x + 1, y, "#ffc9a0"); put(x + 2, y, "#eaa582"); }
    });
    // 房
    const s = Math.round(Math.sin(ph * 2) * 0.8);
    const kx = Math.round(X(5)) - 2;
    line(kx, 5, kx - 4, 6, "#d5282f"); line(kx - 4, 6, kx - 5 + s, 11, "#d5282f");
    line(kx, 6, kx - 2, 8, "#36983f"); line(kx - 2, 8, kx - 2 + s, 10, "#36983f");
    for (const q of [[kx - 5 + s, 12, "#f2493f"], [kx - 2 + s, 11, "#62c24a"]]) {
      put(q[0], q[1] - 1, "#ffd545"); rect(q[0], q[1], 1, 3, q[2]); rect(q[0] - 1, q[1] + 1, 3, 2, q[2]);
    }
    // 風の音符
    [[0, "#25998f"], [16, "#7447ae"], [32, "#2f74d4"]].forEach(q => {
      const t = ((f + q[0]) % 48) / 48;
      const x = 15 + t * 2 + Math.sin(t * 9), y = 4 + t * 11;
      glint(x, y + 3, q[1]); glint(x + 1, y + 3, q[1]); glint(x, y + 2, q[1]); glint(x + 1, y + 2, q[1]);
      glint(x + 1, y + 1, q[1]); glint(x + 1, y, q[1]); glint(x + 2, y, q[1]); glint(x + 3, y + 1, q[1]);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return quena_8bit;
}
]);
