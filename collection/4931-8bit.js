window.pixelBatch("4931-8bit",[
function(){
const jollof_rice_8bit = (() => {
  // ジョロフライス　12fps・48コマ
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
    // 鍋
    ell(3, 13.5, 2, 1.5, "#5d5570"); ell(19, 13.5, 2, 1.5, "#5d5570");
    ell(11, 14, 8.5, 5.6, ball("#1b1424", "#423a52", "#5d5570"));
    ell(11, 12, 8.5, 2.8, "#8a82a0");
    // ご飯
    part(() => {
      ell(11, 12, 7.2, 2.4, "#ea6c1f");
      ell(11, 10.5, 5.5, 3, "#ff9330");
      [[6, 12], [9, 9], [11, 12], [13, 10], [15, 12], [8, 11], [12, 8]].forEach((q, i) => put(q[0], q[1], i % 3 === 0 ? "#d5282f" : i % 3 === 1 ? "#ffc266" : "#62c24a"));
    });
    // 焼き鶏
    part(() => {
      line(7, 9, 5, 7, "#fffaea"); put(4, 7, "#fffaea"); put(5, 6, "#fffaea");
      ell(8.5, 10, 2.6, 2.1, ball("#5e2e1d", "#8a4a26", "#dc9a55"));
    });
    // 揚げバナナ
    part(() => { ell(14.5, 10, 2.4, 1.6, "#ffd545"); put(14, 10, "#b97d1c"); put(15, 9, "#fff39c"); });
    part(() => { ell(13.5, 13, 2.4, 1.3, "#eaae2a"); put(13, 13, "#8a4a26"); put(14, 12, "#ffd545"); });
    // 湯気
    [[7, 6, 0], [12, 7, 8], [16, 7, 16]].forEach(q => {
      const t = ((f + q[2]) % 24) / 24;
      const y = q[1] - t * 5, x = q[0] + Math.sin(t * 6.28) * 1.2;
      glint(x, y, "#ffffff"); glint(x, y + 1, "#bcdcf6");
      if (t < 0.6) glint(x + 1, y, "#e0f3ff");
    });
    if (f % 12 < 6) spark([6, 11, 8, 15][Math.floor(f / 12)], 12, 0, "#ffd545");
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
return jollof_rice_8bit;
},
function(){
const remora_8bit = (() => {
  // コバンザメ　12fps・48コマ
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
    const wave = x => Math.round(Math.sin(ph * 4 + x * 0.35) * Math.max(0, 14 - x) * 0.14);
    const half = x => (x > 16 ? [2.6, 2.2, 1.4][x - 17] : x < 7 ? 1.2 : x < 9 ? 2 : x < 11 ? 2.6 : 3.1);
    // 尾びれ
    const ty = 13 + wave(3);
    poly([[5.5, ty], [2, ty - 4.5], [2, ty - 2], [3.5, ty], [2, ty + 2], [2, ty + 4.5]], "#423a52");
    rect(2, ty - 3, 1, 2, "#8a82a0"); rect(2, ty + 2, 1, 2, "#8a82a0");
    // 背びれ・尻びれ
    for (let x = 7; x < 11; x++) { put(x, 13 + wave(x) - Math.round(half(x)) - 1, "#423a52"); put(x, 13 + wave(x) + Math.round(half(x)) + 1, "#423a52"); }
    // 体
    for (let x = 5; x <= 19; x++) {
      const h = half(x), c = 13 + wave(x);
      for (let y = Math.round(c - h); y <= Math.round(c + h); y++) {
        const v = y - c;
        put(x, y, v <= -3 ? "#5d5570" : v === -2 ? "#ffffff" : v === -1 ? "#2d2538" : v === 0 ? "#2d2538" : v === 1 ? "#f2f3fb" : "#8b8ea3");
      }
    }
    // 小判形の吸盤
    part(() => {
      rect(11, 7, 7, 3, "#b4b7c8"); rect(10, 8, 9, 1, "#b4b7c8");
      rect(11, 7, 7, 1, "#dadce6");
      for (const x of [12, 14, 16]) rect(x, 8, 1, 2, "#66687f");
    });
    // 胸びれ
    const flap = Math.round(Math.sin(ph * 4));
    poly([[15.5, 14], [10.5, 17 + flap], [12, 18.5 + flap], [16, 15.5]], "#423a52");
    // 目と口
    rect(16, 11, 3, 3, "#ffffff"); rect(17, 12, 2, 2, "#d5282f"); put(18, 12, K);
    put(19, 14, K); put(18, 14, K);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const x = 18 - k * 9, y = 6 - t * 4;
      glint(x, y - 1, "#4aa6ee"); glint(x - 1, y, "#9fdcff"); glint(x + 1, y, "#4aa6ee"); glint(x, y + 1, "#4aa6ee");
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
return remora_8bit;
},
function(){
const nopperabo_8bit = (() => {
  // のっぺらぼう　12fps・48コマ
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
    const shake = (f < 16 || f >= 40) ? [0, 1, 0, -1][Math.floor(f / 2) % 4] : 0;
    const face = f >= 20 && f < 36;
    let hx = 17, hy = 14;
    if (f >= 16 && f < 24) { hx = 14; hy = 9 - Math.round((f - 16) / 2); }
    else if (f >= 24 && f < 32) { hx = 17; hy = 11; }
    else if (f >= 32 && f < 40) { hx = 14; hy = 4 + Math.round((f - 32) * 0.8); }
    // 下駄
    rect(8, 19, 3, 1, "#8a4a26"); rect(13, 19, 3, 1, "#8a4a26");
    // 浴衣
    poly([[8, 10], [16, 10], [17.5, 19], [6.5, 19]], "#2849a6");
    [[9, 16], [12, 17], [15, 16], [10, 18], [14, 18]].forEach(q => put(q[0], q[1], "#bcdcf6"));
    put(11, 11, "#f2f3fb"); put(12, 12, "#f2f3fb"); put(13, 11, "#f2f3fb");
    rect(8, 13, 9, 2, "#d5282f"); rect(8, 14, 9, 1, "#ffd545");
    // 頭
    part(() => {
      const s = shake;
      ell(12 + s, 6, 4.6, 4.8, ball("#eaa582", "#ffc9a0", "#ffe4c8"));
      put(10 + s, 3, "#ffffff");
      if (face) {
        for (const x of [10, 14]) { put(x + s, 5, "#5e2e1d"); put(x + s, 6, K); put(x + s, 7, K); }
        rect(11 + s, 9, 3, 1, "#a5182c");
      } else {
        put(9 + s, 8, "#ff9ab8"); put(15 + s, 8, "#ff9ab8");
      }
    });
    // 提灯
    const sw = Math.round(Math.sin(ph * 2) * 0.8);
    line(7, 11, 4, 9, "#b56d35"); line(4, 9, 4 + sw, 11, "#8a4a26");
    part(() => {
      ell(4.5 + sw, 15, 2.8, 3.2, f % 8 < 4 ? "#ff9330" : "#ffad42");
      rect(3 + sw, 12, 4, 1, "#2d2538"); rect(3 + sw, 18, 4, 1, "#2d2538");
      rect(4 + sw, 14, 2, 3, "#ffd545"); put(3 + sw, 15, "#ea6c1f"); put(7 + sw, 15, "#ea6c1f");
    });
    line(8, 11, 7, 12, "#2f74d4"); put(7, 11, "#ffc9a0");
    // なでる手
    part(() => {
      line(15, 11, Math.round((15 + hx) / 2) + 2, Math.round((12 + hy) / 2) + 1, "#2f74d4");
      line(Math.round((15 + hx) / 2) + 2, Math.round((12 + hy) / 2) + 1, hx + 1, hy + 1, "#2f74d4");
      rect(hx - 1, hy - 1, 3, 3, "#ffc9a0"); put(hx - 1, hy - 1, "#ffe4c8"); put(hx, hy, "#eaa582");
    });
    if (f < 16 || f >= 40) {
      const d = f % 4 < 2 ? 0 : 1;
      for (const x of [5 - d, 19 + d]) { glint(x, 6, "#8b8ea3"); glint(x, 7, "#8b8ea3"); }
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
return nopperabo_8bit;
},
function(){
const cape_coat_8bit = (() => {
  // ケープコート　12fps・48コマ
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
    const w = Math.sin(ph * 2), lift = (w + 1) / 2;
    const plaid = (x, y) => (x % 3 === 0 || y % 3 === 0 ? "#ffd545" : "#d5282f");
    const hem = x => 18 + Math.round(Math.sin(x * 0.7 - ph * 4) * 0.8);
    // 裏地（背面）
    for (let x = 5; x <= 17; x++) for (let y = 8; y <= hem(x); y++) if (x >= 7 - (y - 8) / 4 && x <= 15 + (y - 8) / 4) put(x, y, plaid(x, y));
    // 左右の前身頃
    part(() => {
      poly([[8, 4], [11, 5], [10.5, 14], [9 - lift, 19.5], [3, 18], [5, 10]], (x) => (x < 6 ? "#337f58" : "#236148"));
      line(7, 11, 6, 17, "#17463a");
    });
    const fx = 15 + lift * 4, fy = 18 - lift * 4;
    part(() => {
      poly([[14, 4], [11, 5], [11.5, 14], [12.5, 19.5], [15, 19], [fx, fy], [17, 10]], (x) => (x > 15 ? "#17463a" : "#236148"));
      if (lift > 0.25) poly([[13.5, 19.5], [fx, fy - 0.5], [19.5, 18.5 - lift * 3], [17, 19.5]], plaid);
    });
    // 肩掛け
    const d = Math.round(w * 0.7);
    part(() => {
      poly([[8, 3.5], [11, 6], [10.5, 12 + d], [3, 12.5 - d], [4, 8]], "#236148");
      poly([[15, 3.5], [12, 6], [12.5, 12 - d], [19.5, 12.5 + d], [18, 8]], "#236148");
      line(8, 5, 5, 8, "#58a872"); line(5, 8, 4, 10, "#58a872");
      line(15, 5, 17, 8, "#337f58"); line(17, 8, 18, 10, "#17463a");
    });
    // 襟と留め金
    rect(9, 2, 6, 2, "#337f58"); rect(10, 3, 4, 1, "#2d2538");
    put(9, 4, "#58a872"); put(10, 5, "#58a872"); put(14, 4, "#58a872"); put(13, 5, "#58a872");
    put(10, 7, "#ffd545"); put(13, 7, "#ffd545"); put(11, 8, "#b97d1c"); put(12, 8, "#b97d1c");
    put(10, 10, "#ffd545");
    if (f % 24 < 6) spark(10, 7, 1, "#fff39c");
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
return cape_coat_8bit;
},
function(){
const arepa_8bit = (() => {
  // アレパサンド　12fps・48コマ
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
    const hop = Math.round(Math.abs(Math.sin(ph * 3)) * 1.4);
    // 下の生地
    ell(11, 16, 8.5, 3.6, ball("#d9992f", "#f4bf48", "#ffd966"));
    put(7, 18, "#8a4a26"); put(12, 18, "#8a4a26"); put(16, 17, "#8a4a26");
    // 裂き肉
    part(() => {
      ell(11, 13 - hop * 0.5, 7.8, 2.4, "#a0412a");
      [[4, 13], [6, 12], [8, 14], [10, 13], [12, 14], [6, 14]].forEach(q => { put(q[0], q[1] - hop, "#eb9a60"); put(q[0] + 1, q[1] - hop, "#cc6a3c"); });
    });
    // 黒豆
    for (const q of [[7, 13], [10, 12]]) part(() => { const y = q[1] - hop; rect(q[0], y, 2, 2, "#2d2538"); put(q[0], y, "#8a82a0"); });
    // アボカド
    part(() => {
      const y = 12 - hop;
      poly([[11.5, y + 2], [14, y - 1.5], [16, y - 1], [14, y + 2.5]], "#94bf2c");
      poly([[15, y + 2], [17.5, y - 0.5], [19, y + 0.5], [17, y + 2.5]], "#c4e244");
      line(12, y + 2, 14, y - 1, "#236148"); line(16, y + 2, 18, y, "#3d5c1c");
    });
    // 上の生地
    part(() => {
      const y = 9 - hop;
      ell(11, y, 8, 3.6, (nx, ny) => (nx + ny < -0.7 ? "#fff0a8" : nx + ny > 0.6 ? "#d9992f" : "#ffd966"));
      [[7, -1], [11, -2], [14, 0], [10, 1]].forEach(q => { put(q[0], y + q[1], "#b56d35"); put(q[0] + 1, y + q[1], "#d9992f"); });
    });
    [[6, 0], [11, 8], [16, 16]].forEach(q => {
      const t = ((f + q[1]) % 24) / 24;
      const y = 4 - hop - t * 3, x = q[0] + Math.sin(t * 6.28);
      glint(x, y, "#ffffff"); glint(x, y + 1, "#bcdcf6");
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
return arepa_8bit;
},
function(){
const mime_artist_8bit = (() => {
  // パントマイマー　12fps・48コマ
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
    const stage = Math.floor(f / 12), s = f % 12, ease = Math.min(1, s / 5);
    const posL = [[4, 10], [4, 7]], posR = [[18, 8], [18, 12]];
    const lerp = (a, b) => [a[0] + (b[0] - a[0]) * ease, Math.round(a[1] + (b[1] - a[1]) * ease - Math.sin(ease * Math.PI))];
    const L = stage === 0 ? lerp(posL[1], posL[0]) : stage === 1 ? posL[0] : stage === 2 ? lerp(posL[0], posL[1]) : posL[1];
    const R = stage === 0 ? posR[1] : stage === 1 ? lerp(posR[1], posR[0]) : stage === 2 ? posR[0] : lerp(posR[0], posR[1]);
    const lean = stage % 2 ? 1 : 0;
    // 脚と靴
    rect(8, 15, 7, 2, "#2d2538"); rect(8, 17, 2, 2, "#2d2538"); rect(13, 17, 2, 2, "#2d2538");
    rect(7, 19, 3, 1, "#423a52"); rect(13, 19, 3, 1, "#423a52");
    // 胴
    for (let y = 11; y < 15; y++) rect(8 + lean, y, 6, 1, y % 2 ? "#423a52" : "#ffffff");
    rect(9 + lean, 11, 1, 4, "#1b1424"); rect(12 + lean, 11, 1, 4, "#1b1424");
    // 腕
    for (const q of [[8 + lean, L], [13 + lean, R]]) {
      const hx = q[1][0], hy = q[1][1];
      const ex = Math.round((q[0] + hx) / 2), ey = Math.max(11, hy) + 3;
      line(q[0], 12, ex, ey, "#f2f3fb"); line(ex, ey, hx, hy + 2, "#66687f");
    }
    // 頭
    part(() => {
      ell(11 + lean, 6.5, 4.2, 4, ball("#b9bbd6", "#f2f3fb", "#ffffff"));
      const blink = f % 24 === 20 || f % 24 === 21;
      for (const x of [9, 13]) { put(x + lean, 5, K); put(x + lean, 6, blink ? "#f2f3fb" : K); put(x + lean, 8, "#ff9ab8"); }
      rect(10 + lean, 9, 3, 1, "#d5282f");
    });
    // ベレー帽
    rect(7 + lean, 2, 8, 2, "#423a52"); rect(8 + lean, 1, 5, 1, "#423a52"); put(9 + lean, 2, "#8a82a0");
    // 開いた手のひら
    for (const q of [L, R]) {
      const hx = q[0], hy = q[1];
      part(() => {
        rect(hx - 2, hy, 4, 3, "#ffffff");
        put(hx - 2, hy - 1, "#ffffff"); put(hx - 2, hy - 2, "#ffffff"); put(hx, hy - 1, "#ffffff"); put(hx, hy - 2, "#ffffff");
        put(hx - 1, hy - 1, "#b9bbd6"); put(hx + 1, hy - 1, "#b9bbd6");
      });
    }
    if (s >= 5 && s < 10) {
      const q = stage % 2 === 0 ? L : R;
      glint(q[0] - 3, q[1] - 4, "#2f74d4"); glint(q[0], q[1] - 5, "#2f74d4"); glint(q[0] + 2, q[1] - 4, "#2f74d4");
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
return mime_artist_8bit;
},
function(){
const sprout_observation_8bit = (() => {
  // 発芽の観察ポット　12fps・48コマ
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
    const g2 = f < 30 ? 0.3 + 0.7 * f / 30 : f < 38 ? 1 : 1 - 0.7 * (f - 37) / 11;
    // 透明な容器
    rect(4, 10, 15, 9, "#bcdcf6"); rect(5, 19, 13, 1, "#8cb4e0");
    rect(5, 10, 13, 8, "#e0f3ff");
    rect(3, 9, 3, 1, "#ffffff"); rect(17, 9, 3, 1, "#ffffff");
    // 湿った綿
    ell(11, 16.5, 6.5, 2.6, (nx, ny) => (ny > 0.35 ? "#b9bbd6" : "#ffffff"));
    [[7, 17], [13, 18], [15, 16]].forEach(q => put(q[0], q[1], "#8cb4e0"));
    // 根
    const u = Math.min(1, g2 * 1.2);
    line(10, 15, 10 - u * 2, 15 + u * 2, "#c4a383"); line(10 - u * 2, 15 + u * 2, 10 - u, 15 + u * 3, "#c4a383");
    // 茎
    const top = Math.round(13 - g2 * 8), sway = Math.round(Math.sin(ph * 2) * 0.6 * g2);
    line(12, 14, 12, 11, "#679022"); line(12, 11, 11 + sway, top, "#94bf2c");
    // 割れた豆
    part(() => { ell(9.5, 14.5, 2.2, 1.8, "#dcab68"); put(9, 14, "#ffeabb"); });
    part(() => { ell(13.5, 14.5, 1.8, 1.5, "#b7824a"); });
    // 双葉
    const sz = 0.3 + g2 * 0.75, cx = 11 + sway;
    const up = Math.round((1 - g2) * 2);
    for (const s of [-1, 1]) {
      part(() => {
        ell(cx + s * 3 * sz, top - up * 0.5, 2.9 * sz, 1.8 * sz, s < 0 ? "#62c24a" : "#36983f");
        line(cx + s, top, cx + s * 4 * sz, top - up, "#aee86a");
      });
    }
    put(cx, top, "#c4e244");
    put(6, 11, "#ffffff"); put(6, 12, "#ffffff"); put(6, 13, "#ffffff");
    const t = (f % 24) / 24;
    glint(16, 11 + t * 4, "#4aa6ee"); glint(16, 10 + t * 4, "#9fdcff");
    if (f >= 28 && f < 40) spark(17, 5, f % 4 < 2 ? 2 : 1, "#ffd545");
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
return sprout_observation_8bit;
},
function(){
const audiometry_headset_8bit = (() => {
  // 聴力検査ヘッドホン　12fps・48コマ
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
    const left = f < 24, s = f % 24;
    const press = s >= 12 && s < 20;
    // ヘッドバンド
    for (let i = 0; i <= 30; i++) {
      const a = Math.PI + i * Math.PI / 30;
      const x = 11 + Math.cos(a) * 6, y = 8 + Math.sin(a) * 6;
      const c = i > 7 && i < 23 ? "#423a52" : "#b4b7c8";
      put(x, y, c); put(x, y + 1, c);
    }
    // コード
    line(5, 14, 5, 17, "#66687f"); line(5, 17, 8, 18, "#66687f");
    line(17, 14, 17, 17, "#66687f"); line(17, 17, 14, 18, "#66687f");
    // 耳当て
    for (const q of [[5, -1, "#2849a6", "#4aa6ee"], [17, 1, "#a5182c", "#f2493f"]]) {
      const x = q[0], d = q[1];
      part(() => {
        ell(x - d * 1.5, 11, 1.4, 3.5, "#2d2538");
        ell(x, 11, 2.3, 4.2, q[2]);
        rect(x + (d < 0 ? -1 : 0), 9, 2, 5, q[3]);
        put(x, 11, "#dadce6"); put(x - 1, 9, "#ffffff");
      });
      if ((d < 0) === left && s < 16) {
        const r = (s % 6) < 3 ? 0 : 1;
        const ox = x + d * (3 + r);
        glint(ox, 9, q[3]); glint(ox + d, 10, q[3]); glint(ox + d, 11, q[3]); glint(ox + d, 12, q[3]); glint(ox, 13, q[3]);
      }
    }
    // 応答ボタン
    const dy = press ? 1 : 0;
    part(() => { rect(9, 11 + dy, 5, 3, press ? "#ffd545" : "#d5282f"); put(10, 11 + dy, "#ffffff"); });
    part(() => {
      rect(9, 13, 5, 7, "#f2f3fb"); rect(9, 13, 5, 1, "#b4b7c8"); rect(13, 14, 1, 6, "#b9bbd6");
      put(11, 16, press ? "#ffd545" : "#423a52"); put(11, 17, press ? "#eaae2a" : "#2d2538");
    });
    if (press) { spark(8, 11, s % 4 < 2 ? 1 : 0, "#ffd545"); spark(14, 11, s % 4 < 2 ? 0 : 1, "#ffd545"); }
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
return audiometry_headset_8bit;
},
function(){
const lizard_tail_8bit = (() => {
  // トカゲのしっぽ　12fps・48コマ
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
    const hop = Math.round(Math.abs(Math.sin(ph * 4)));
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = 1 - u;
      const x = v * v * v * 6 + 3 * v * v * u * 13 + 3 * v * u * u * 22 + u * u * u * 11;
      const y = v * v * v * 15 + 3 * v * v * u * 21 + 3 * v * u * u * 8 + u * u * u * 3;
      const w = Math.sin(ph * 4 - u * 4.5) * 1.6 * u;
      pts.push([x + w, y + w * 0.4 - hop, 0.5 + 3 * Math.pow(v, 0.8)]);
    }
    pts.forEach((p, i) => ell(p[0], p[1], p[2], p[2], "#679022"));
    pts.forEach((p, i) => ell(p[0] - 0.5, p[1] - 0.6, p[2] * 0.7, p[2] * 0.7, Math.floor(i / 5) % 2 ? "#c4e244" : "#94bf2c"));
    pts.forEach((p, i) => { if (i < 34) put(p[0], p[1], i % 10 < 8 ? "#4aa6ee" : "#9fdcff"); });
    // 切り口
    const p = pts[0];
    part(() => {
      ell(p[0] - 1, p[1], 2.4, 2.9, "#ea6e98");
      rect(Math.round(p[0]) - 2, Math.round(p[1]) - 1, 2, 3, "#d5282f");
      put(p[0] - 1, p[1], "#fffaea");
    });
    const s = f % 12;
    spark(p[0] - 2, p[1] - 4, s < 6 ? 2 : 1, "#ffd545");
    if (s >= 4) spark(p[0] + 1, p[1] + 4, 1, "#ffd545");
    const d = Math.sin(ph * 4) > 0 ? 0 : 1;
    [[16 + d, 3], [18 + d, 5], [18 + d, 6], [2 + d, 8], [3 + d, 7]].forEach(q => glint(q[0], q[1], "#8b8ea3"));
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
return lizard_tail_8bit;
},
function(){
const senbon_kuji_8bit = (() => {
  // 千本引きのひもくじ　12fps・48コマ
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
    const p = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : 1 - (f - 35) / 13;
    const jump = f >= 16 && f < 36 ? Math.round(Math.abs(Math.sin((f - 16) * Math.PI / 10))) : 0;
    const up = Math.round(p * 3) + jump;
    const boxes = [[2, 13, 3, "#2f74d4"], [6, 12, 3, "#36983f"], [9, 12, 4, "#d5282f"], [14, 13, 3, "#7447ae"], [17, 12, 3, "#25998f"]];
    // 台
    rect(2, 16, 18, 1, "#f2cd8e"); rect(2, 17, 18, 3, "#8a4a26");
    for (let x = 3; x < 19; x += 4) rect(x, 18, 2, 1, x % 8 === 3 ? "#f2493f" : "#f2f3fb");
    // ひも
    const col = ["#4aa6ee", "#62c24a", "#f2493f", "#a06ad6", "#4cc7ad"];
    boxes.forEach((b, i) => {
      line(10, 6, b[0] + Math.floor(b[2] / 2), b[1] - (i === 2 ? up : 0) - 1, col[i]);
    });
    boxes.forEach((b, i) => {
      const win = i === 2, y = b[1] - (win ? up : 0);
      part(() => {
        rect(b[0], y, b[2], 16 - b[1], b[3]);
        rect(b[0] + 1, y, win ? 2 : 1, 16 - b[1], win ? "#ffd545" : "#f2f3fb");
      });
    });
    // 束ねた房
    for (const t of [[5, 7, "#4aa6ee"], [15, 7, "#a06ad6"]]) {
      const sx = Math.round(Math.sin(ph * 2 + t[0]) * 0.6);
      line(10, 6, t[0] + sx, t[1], t[2]); rect(t[0] + sx - 1, t[1], 2, 2, t[2]);
    }
    rect(8, 5, 5, 2, "#ffd545"); put(8, 6, "#b97d1c"); put(12, 6, "#b97d1c");
    // 引く手
    const hy = 4 - Math.round(p * 2);
    line(10, 5, 10, hy, "#f2493f");
    part(() => {
      rect(10, hy, 5, 3, "#ffc9a0"); put(10, hy + 2, "#eaa582"); put(12, hy + 2, "#eaa582");
      rect(15, hy, 4, 3, "#2f74d4"); rect(15, hy, 4, 1, "#4aa6ee");
    });
    if (f >= 16 && f < 36) {
      const r = f % 6 < 3 ? 1 : 0;
      spark(5, 9, 1 - r, "#ffd545"); spark(15, 9, r, "#ff9ab8");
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
return senbon_kuji_8bit;
}
]);
