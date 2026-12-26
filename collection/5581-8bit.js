window.pixelBatch("5581-8bit",[
function(){
const nazar_amulet_8bit = (() => {
  // 青い目玉の魔除けガラス　12fps・48コマ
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
    const a = Math.sin(f / N * TAU) * 0.22;
    const cx = Math.round(12 + Math.sin(a) * 11), cy = 14;
    rect(11, 3, 3, 2, "#f4cc58");
    line(12, 4, cx, 7, "#d8343a");
    rect(Math.round((12 + cx) / 2) - 1, 5, 3, 1, "#40c0e0");
    ell(cx, cy, 7.2, 7.2, "#2036ae");
    ell(cx, cy, 5, 5, "#ffffff");
    ell(cx, cy + 0.3, 3.3, 3.3, "#62c8f4");
    ell(cx, cy + 0.6, 1.5, 1.5, "#100c1e");
    rect(cx - 1, 6, 3, 1, "#f0b832");
    line(cx - 6, cy - 1, cx - 2, cy - 6, "#8fb0ff");
    put(cx - 4, cy - 3, "#ffffff");
    put(cx + 5, cy + 3, "#3458d6"); put(cx + 3, cy + 5, "#3458d6");
    put(cx - 1, cy, "#ffffff");
    const gl = f % 24;
    if (gl < 8) spark(cx - 1, cy, [1, 1, 2, 3, 2, 2, 1, 1][gl], "#a4e8ff");
    if (gl > 11 && gl < 17) spark(4, 8, 1, "#62c8f4");
    if (gl > 17) spark(20, 19, 1, "#62c8f4");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return nazar_amulet_8bit;
},
function(){
const janggu_8bit = (() => {
  // 砂時計形の杖鼓チャング　12fps・48コマ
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
    const t = f % 12, left = Math.floor(f / 12) % 2 === 0;
    const hitL = left && t < 3, hitR = !left && t < 3;
    const up = hit => hit ? 0 : Math.round(Math.sin(Math.max(0, Math.min(1, (t - 3) / 9)) * Math.PI) * 2) + 1;
    const vib = t < 3 ? [1, -1, 1][t] : 0;
    // 台
    rect(4, 21, 4, 1, "#7c3218"); rect(17, 21, 4, 1, "#7c3218");
    // くびれた胴
    for (let x = 6; x <= 18; x++) {
      const h = x === 12 ? 2 : Math.abs(x - 12) < 3 ? 3 : Math.abs(x - 12) < 5 ? 4 : 5;
      rect(x, 15 - h, 1, h * 2 + 1, "#ad5024");
      put(x, 15 - h, "#f4ac5c"); put(x, 16 - h, "#d67a34"); put(x, 15 + h, "#4a1c10");
    }
    // 締め紐
    line(6, 10, 12, 18, "#f4504a"); line(12, 18, 18, 10, "#f4504a");
    line(6, 20, 12, 12, "#c4202c"); line(12, 12, 18, 20, "#c4202c");
    rect(11, 13, 3, 5, "#ffd040");
    // 皮の面
    for (const [x, sh] of [[4, hitL ? vib : 0], [20, hitR ? vib : 0]]) {
      ell(x + sh, 15, 1.4, 6, "#f0d8ac");
      rect(x + sh, 13, 1, 5, "#d6b483");
      put(x + sh, 9, "#6c6a86"); put(x + sh, 21, "#6c6a86");
    }
    // 左手
    const ly = 8 - up(hitL) + (left ? 0 : 1);
    line(3, ly - 2, 4, ly, "#2a5ca4");
    rect(4, ly, 3, 2, "#f4b786");
    put(5, ly + 2, "#f4b786"); put(7, ly + 1, "#ffd9ac");
    // 右手と撥
    const l2 = up(hitR);
    line(19, 8 - l2, 16, 10 - l2 * 2 + (left ? 0 : 1), "#fff0c0");
    line(21, 4, 20, 7 - l2, "#2a5ca4");
    rect(19, 8 - l2, 2, 2, "#f4b786");
    if (hitL || hitR) spark(hitL ? 10 : 14, 5, t > 1 ? 1 : 2, "#ffe36b");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return janggu_8bit;
},
function(){
const cardboard_sheets_8bit = (() => {
  // 波芯の段ボール板　12fps・48コマ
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

  function sheet(x, y) {
    rect(x + 2, y - 2, 14, 1, "#f6dca8");
    rect(x + 1, y - 1, 14, 1, "#e4bc7e");
    rect(x, y, 14, 1, "#f6dca8");
    for (let i = 0; i < 14; i++) {
      put(x + i, y + 1, i % 4 < 2 ? "#e4bc7e" : "#5a3618");
      put(x + i, y + 2, i % 4 < 2 ? "#5a3618" : "#e4bc7e");
    }
    rect(x, y + 3, 14, 1, "#ac7740");
    put(x + 14, y, "#ac7740"); put(x + 14, y + 1, "#86552a"); put(x + 14, y + 2, "#86552a");
    put(x + 15, y - 1, "#ac7740"); put(x + 15, y, "#86552a"); put(x + 15, y + 1, "#86552a");
  }
  function scene(f) {
    const t = (f + 30) % N;
    sheet(4, 18);
    sheet(3, 14);
    const fall = ease(2, 24, t), away = ease(40, 48, t);
    const y = 8 - Math.round((1 - fall) * 3 + away * 3);
    const x = 4 + Math.round(Math.sin(t / 24 * TAU) * 1.4 * (1 - fall));
    sheet(x, y);
    // 紙の繊維
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 9) % 24) / 24;
      fx(k % 2 ? 4 - u * 2 : 20 + u * 2, 9 + (k * 5) % 14 - u * 5, u < 0.6 ? "#ac7740" : "#ca985a");
    }
    if (t >= 24 && t < 30) { fx(2, 10, "#e4bc7e"); fx(3, 8, "#ca985a"); fx(21, 9, "#e4bc7e"); fx(22, 11, "#ca985a"); }
    if (f % 24 < 6) spark(19, 5, 1, "#f5bb32");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cardboard_sheets_8bit;
},
function(){
const airboat_8bit = (() => {
  // 湿地のエアボート　12fps・48コマ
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
    const p = f / N, bob = Math.round(Math.sin(p * TAU * 4) * 0.6);
    // 葦
    for (let k = 0; k < 3; k++) {
      const x = 14 + Math.round((((k * 5 - f * 0.5) % 8) + 8) % 8);
      line(x, 17, x - 1, 8 + k * 2, "#6a9a34");
      rect(x - 1, 6 + k * 2, 1, 3, "#8a5428");
    }
    // 推進器の籠
    ell(7, 9 + bob, 3.8, 5.8, "#98a0bc");
    ell(7, 9 + bob, 2.6, 4.6, "#232840");
    const v = Math.floor(f / 2) % 4;
    const d = [[0, 4], [2, 3], [2, 0], [2, -3]][v];
    line(7 - d[0], 9 + bob - d[1], 7 + d[0], 9 + bob + d[1], "#fff0b0");
    line(7 - Math.round(d[1] * 0.6), 9 + bob + d[0], 7 + Math.round(d[1] * 0.6), 9 + bob - d[0], "#d8a050");
    put(7, 9 + bob, "#ffffff");
    line(7, 15 + bob, 9, 16 + bob, "#646c8c");
    // 操縦者
    rect(11, 10 + bob, 2, 5, "#c22a30");
    rect(13, 11 + bob, 3, 4, "#ffa630");
    rect(14, 14 + bob, 4, 2, "#35488a");
    ell(14.5, 8.5 + bob, 1.6, 1.8, "#f4b786");
    rect(12, 6 + bob, 5, 1, "#f0cc70"); rect(17, 7 + bob, 1, 1, "#c89c44");
    put(15, 9 + bob, K);
    line(16, 12 + bob, 18, 13 + bob, "#f4b786"); line(19, 13 + bob, 19, 11 + bob, "#ccd2e6");
    // 船体
    poly([[3, 15.5 + bob], [22, 14.5 + bob], [19, 19 + bob], [5, 19 + bob]], "#2c8460");
    line(3, 16 + bob, 21, 16 + bob, "#ccd2e6");
    rect(7, 18 + bob, 11, 1, "#f4d35a");
    // 水面としぶき
    for (let x = 3; x <= 21; x++) {
      put(x, 20, (x + Math.floor(f / 2)) % 4 < 2 ? "#d8fbff" : "#62c8e4");
      put(x, 21, "#2684b8");
    }
    for (let k = 0; k < 7; k++) {
      const u = ((f + k * 5) % 16) / 16;
      fx(5 - u * 3, 19 - Math.sin(u * Math.PI) * (1 + (k * 3) % 4), k % 2 ? "#62c8e4" : "#2684b8");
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
return airboat_8bit;
},
function(){
const turf_house_8bit = (() => {
  // 草屋根の芝土の家　12fps・48コマ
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
    const p = f / N, sw = Math.sin(p * TAU * 2);
    // 煙突
    rect(16, 6, 3, 8, "#9a9aae"); rect(16, 6, 3, 1, "#c4c4d4");
    // 壁
    poly([[5, 22], [5, 14], [12.5, 7], [20, 14], [20, 22]], "#bd7c3c");
    for (let x = 7; x < 20; x += 3) line(x, 14, x, 21, "#96582a");
    rect(11, 16, 4, 6, "#6e3c1c"); put(13, 19, "#ffe36b");
    for (const x of [6, 17]) { rect(x, 16, 3, 3, "#ffc83a"); put(x + 1, 17, "#fff09a"); }
    rect(11, 11, 3, 3, "#ffc83a"); put(12, 12, "#fff09a");
    // 草屋根
    for (let i = 0; i <= 9; i++) {
      for (const s of [-1, 1]) {
        const x = 12 + s * i, y = 5 + i;
        rect(x, y, 1, 4, s < 0 ? "#70c23c" : "#4a9a30");
        put(x, y + 3, "#2f7028");
        if (i % 3 === 1) put(x, y - 1, "#a8e458");
      }
    }
    for (let i = 1; i <= 9; i += 3) {
      const s = Math.round(sw * 0.6);
      put(12 - i + s, 4 + i, "#e0fa90"); put(12 + i + s, 4 + i, "#e0fa90");
    }
    // 花
    for (const [x, y, c] of [[6, 13, "#ff6a8a"], [9, 9, "#ffffff"], [15, 9, "#ffe36b"], [19, 13, "#ff9ad0"]]) put(x, y, c);
    // 地面の草
    rect(3, 21, 8, 1, "#4a9a30"); rect(15, 21, 7, 1, "#4a9a30");
    for (const x of [4, 9, 16, 21]) put(x + Math.round(sw * 0.7), 20, "#a8e458");
    // 煙
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % N) / N;
      const x = Math.round(17 + Math.sin(u * TAU * 1.3) * 1.5 + u * 2), y = Math.round(4 - u * 2);
      fx(x, y, "#9a9ab4"); fx(x + 1, y, "#c4c4d4"); if (u > 0.3) fx(x, y - 1, "#c4c4d4");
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
return turf_house_8bit;
},
function(){
const markhor_8bit = (() => {
  // ねじれ角のマーコール　12fps・48コマ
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

  function horn(bx, by, dir) {
    // 2段ごとにねじれる太いらせん角
    [0, 1, 0, 1, 2, 3, 2].forEach((o, i) => {
      rect(bx + o * dir, by - i, i < 5 ? 2 : 1, 1, i % 2 ? "#66442a" : "#c8a470");
    });
  }
  function scene(f) {
    const p = f / N, up = Math.round((Math.sin(p * TAU) + 1) * 0.55), w = Math.round(Math.sin(p * TAU * 3));
    // 岩
    poly([[2.5, 22], [5, 19], [10, 18.5], [18, 18.5], [21.5, 22]], "#666e86");
    rect(6, 19, 5, 1, "#bcc6d4"); rect(14, 19, 4, 1, "#8e98ac"); put(12, 21, "#454a60");
    // 脚と尾
    rect(4, 16, 2, 3, "#d0b896"); rect(7, 16, 1, 3, "#7a604c"); rect(11, 16, 1, 3, "#7a604c"); rect(13, 16, 2, 3, "#d0b896");
    for (const x of [4, 7, 11, 13]) put(x, 18, "#3a2418");
    put(3, 11 - w, "#d0b896"); put(3, 12, "#a88c70");
    // 胴と首
    ell(8.5, 14, 5, 2.8, "#a88c70");
    rect(5, 12, 7, 1, "#d0b896");
    poly([[10, 13], [13, 9 - up], [17, 12 - up], [15, 17]], "#a88c70");
    // 胸毛
    for (let k = 0; k < 3; k++) line(13 + k, 14, 13 + k - w, 17 - (k % 2), k % 2 ? "#eee0c4" : "#fffaf0");
    // 角
    horn(13, 8 - up, -1);
    horn(17, 8 - up, 1);
    // 頭と首の境目、顔、あごひげ
    line(12, 9 - up, 12, 11 - up, "#4e3a30"); line(13, 12 - up, 16, 13 - up, "#4e3a30");
    rect(13, 9 - up, 6, 3, "#eee0c4"); rect(14, 8 - up, 4, 1, "#eee0c4");
    rect(19, 10 - up, 2, 3, "#d0b896"); put(21, 11 - up, "#4e3a30"); put(21, 12 - up, "#4e3a30");
    line(19, 13 - up, 19 - w, 16 - up, "#fffaf0"); put(18, 13 - up, "#fffaf0");
    put(16, 9 - up, K); put(16, 10 - up, K); put(17, 9 - up, "#ffd23a");
    line(11, 8 - up, 12, 9 - up, "#d0b896");
    // 風
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 16) % 24) / 24;
      line(6 - u * 4, 5 + k * 4, 6 - u * 4 + 2 * Math.sin(u * Math.PI), 5 + k * 4, "#8ab8e8", fx);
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
return markhor_8bit;
},
function(){
const sharps_box_8bit = (() => {
  // 注射針の回収ボックス　12fps・48コマ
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
    const t = (f + 6) % 24;
    const open = t < 15 ? 1 : 1 - ease(15, 18, t) + ease(22, 24, t);
    // 本体
    rect(5, 13, 13, 9, "#ffd93c");
    rect(5, 13, 1, 9, "#fff08c");
    poly([[17.5, 13], [21, 11], [21, 19], [17.5, 22]], "#c48c0c");
    rect(8, 15, 7, 6, "#ffffff");
    for (const [x, y] of [[11, 16], [10, 17], [12, 17], [11, 18], [9, 19], [13, 19], [10, 20], [12, 20]]) put(x, y, "#c4202c");
    // ふた
    poly([[3, 11], [6, 8.5], [21.5, 8.5], [18, 11]], "#f04a3c");
    rect(4, 11, 15, 2, "#cc2428");
    rect(19, 10, 3, 2, "#94141e");
    rect(8, 9, 9, 2, "#22040c");
    const h = Math.round(open * 2);
    if (h > 0) { rect(9, 9 - h, 9, h, "#cc2428"); rect(9, 9 - h, 9, 1, "#ff8a70"); }
    else rect(8, 9, 9, 2, "#ff8a70");
    // 使い終えた針
    if (t < 13) {
      const y = 3 + Math.round(t * t / 144 * 6);
      if (y <= 6) rect(9, y - 1, 3, 1, "#d0d6e8");
      rect(10, y, 1, 1, "#d0d6e8");
      for (let j = y + 1; j <= Math.min(10, y + 3); j++) rect(9, j, 3, 1, j % 2 ? "#a8e4f4" : "#ecfcff");
      if (y + 4 <= 10) rect(10, y + 4, 1, 1, "#e8761c");
      if (y + 5 <= 10) line(10, y + 5, 10, 10, "#c8cee0");
      if (t > 3 && t < 11) { line(6, y, 6, y + 2, "#8ab8e8", fx); line(14, y + 1, 14, y + 3, "#8ab8e8", fx); }
    }
    if (t >= 18 && t < 22) { spark(20, 5, t - 17 > 2 ? 2 : t - 17, "#f5bb32"); spark(5, 5, 1, "#f5bb32"); }
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sharps_box_8bit;
},
function(){
const night_light_8bit = (() => {
  // 足元の常夜灯　12fps・48コマ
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
    const p = f / N;
    const glow = 1 - (ease(0.6, 0.72, (p + 0.25) % 1) - ease(0.86, 0.98, (p + 0.25) % 1));
    const on = glow > 0.6, half = glow > 0.2;
    const M = on ? ["#f8bc2c", "#ffdc4c", "#fff28c"] : half ? ["#c09a40", "#dcbc5c", "#f0da8c"] : ["#64688a", "#8286a6", "#a4a8c4"];
    // コンセント板と差し込み部
    rect(6, 15, 12, 7, "#d4d8ea");
    rect(6, 15, 12, 1, "#ffffff"); rect(6, 21, 12, 1, "#aab0ca");
    rect(9, 18, 1, 2, "#2a2c44"); rect(14, 18, 1, 2, "#2a2c44");
    rect(9, 14, 6, 3, "#aab0ca"); rect(10, 15, 4, 1, "#7c80a0");
    // 三日月
    for (let y = 3; y <= 14; y++) {
      for (let x = 4; x <= 18; x++) {
        const d = Math.hypot(x - 11, y - 8.5), e = Math.hypot(x - 15, y - 6.5);
        if (d > 5.7 || e < 4.4) continue;
        put(x, y, d > 4.5 ? (x + y < 19 ? M[1] : M[0]) : e < 5.4 ? M[2] : M[1]);
      }
    }
    // 寝顔
    put(7, 8, "#6a3a14"); put(8, 9, "#6a3a14"); put(9, 8, "#6a3a14");
    put(10, 12, "#6a3a14"); put(11, 12, "#6a3a14");
    if (on) put(7, 11, "#ff8a6a");
    // 光の輪(輪郭線の外側だけ)
    if (glow > 0.2) {
      const r = 8 + Math.round(Math.sin(p * TAU * 4) * 0.6 + glow);
      for (let y = 2; y <= 13; y++) {
        for (let x = 2; x <= 21; x++) {
          const i = y * S + x, d = Math.hypot(x - 11, y - 9);
          if (d > r || d < r - 2.5 || (x + y) % 2 || g[i] || g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) continue;
          fx(x, y, "#f8c848");
        }
      }
    }
    // 星の粒
    for (const [x, y, o] of [[18, 7, 0], [20, 13, 7], [4, 18, 13], [20, 19, 19], [16, 3, 4]]) {
      const t = (f + o) % 24;
      if (t < 12 && glow > 0.4) spark(x, y, t > 3 && t < 9 ? 1 : 0, "#ffc83a");
      else fx(x, y, "#c9922c");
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
return night_light_8bit;
},
function(){
const shrink_light_8bit = (() => {
  // 体が縮む縮小光　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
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
    const t = (f + 4) % 24, u = t / 24;
    // 同心の輪
    for (let k = 0; k < 2; k++) {
      const r = 10 - ((u + k / 2) % 1) * 6;
      for (let a = 0; a < 64; a++) {
        if (Math.floor((a + k * 5 + f) / 6) % 4 === 0) continue;
        fx(12 + Math.cos(a / 64 * TAU) * r, 12 + Math.sin(a / 64 * TAU) * r, r > 7 ? "#7434cc" : "#a864f4");
      }
    }
    // 内向きの矢じり
    const d = Math.round(ease(0, 0.8, u) * 2);
    const tri = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]];
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const x = 12 - sx * (8 - d), y = 12 - sy * (8 - d);
      for (const [i, j] of tri) put(x + sx * (2 - i), y + sy * (2 - j), i + j ? "#a864f4" : "#f8ecff");
    }
    // 光の球
    const rad = t < 18 ? 4.2 - ease(0, 17, t) * 3.4 : t < 21 ? 0.6 : 0.6 + (t - 20) * 1.2;
    if (rad > 1) {
      ell(12, 12, rad, rad, "#a864f4");
      ell(12, 12, rad * 0.7, rad * 0.7, "#d4a8ff");
      ell(11.5, 11.5, rad * 0.35, rad * 0.35, "#ffffff");
    } else {
      put(12, 12, "#ffffff");
    }
    if (t >= 17 && t < 21) spark(12, 12, [3, 4, 3, 2][t - 17], "#a864f4");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shrink_light_8bit;
},
function(){
const bleeding_heart_8bit = (() => {
  // ハート形のケマンソウ　12fps・48コマ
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
    const p = f / N;
    // 葉
    poly([[3, 20], [7, 16], [8, 19], [12, 18], [9, 22]], "#46943a");
    line(4, 20, 9, 19, "#2c6c30");
    poly([[3, 14], [6, 15], [6, 18], [3, 17]], "#72bc4a");
    // 弓なりの茎
    const stem = [[4, 21], [3, 12], [5, 7], [9, 4], [15, 4], [19, 6], [21, 10]];
    for (let i = 0; i < stem.length - 1; i++) line(stem[i][0], stem[i][1], stem[i + 1][0], stem[i + 1][1], "#72bc4a");
    // ハートの花(順に揺れる)
    [[7, 5, 7], [13, 4, 11], [19, 6, 14]].forEach(([bx, by, y], k) => {
      const x = bx + Math.round(Math.sin(p * TAU * 2 - k * 0.9) * 1.2);
      line(bx, by, x, y - 1, "#46943a");
      rect(x - 2, y, 2, 1, "#ff80b0"); rect(x + 1, y, 2, 1, "#ec4c8c");
      rect(x - 2, y + 1, 5, 2, "#ec4c8c");
      put(x - 2, y + 1, "#ff80b0"); put(x - 1, y + 1, "#ffc0d8"); put(x + 2, y + 2, "#c02868");
      rect(x - 1, y + 3, 3, 1, "#c02868");
      put(x, y + 4, "#ffffff"); put(x, y + 5, "#e4ecff");
    });
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      fx(12 + k * 4 + Math.sin(u * TAU * 2), 18 + u * 4, "#ff80b0");
    }
    if (f % 24 < 6) spark(20, 3, 1, "#ff80b0");
  }

  return function(frame = 0) {
    g.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bleeding_heart_8bit;
}
]);
