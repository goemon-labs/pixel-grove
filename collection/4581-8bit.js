window.pixelBatch("4581-8bit",[
function(){
const hammered_dulcimer_8bit = (() => {
  // ハンマーダルシマー　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  // 台形の胴
  part(() => {
    poly([[3, 18], [21, 18], [20, 21], [4, 21]], (x, y) => y < 19 ? "#a85a28" : x < 12 ? "#7a3a1e" : "#4a2016");
  });
  part(() => {
    poly([[7, 9], [17, 9], [21, 19], [2.5, 19]], (x, y) => y % 4 === 0 ? "#cd7e38" : "#eaa656");
    line(3, 18, 20, 18, "#ffd08a");
  });
  // サウンドホール
  put(8, 14, "#3a1810"); put(9, 14, "#3a1810"); put(15, 14, "#3a1810"); put(16, 14, "#3a1810");
  // 弦と流れるきらめき
  [[11, 7, 16, "#ffe39a"], [13, 6, 17, "#e8e4f4"], [15, 5, 18, "#ffe39a"], [17, 4, 19, "#e8e4f4"]].forEach((s, i) => {
    const y = s[0], l = s[1], r = s[2];
    line(l, y, r, y, s[3]);
    const gx = l + Math.floor(((t * 2 + i * 11) % 48) * (r - l) / 48);
    put(gx, y, "#ffffff"); put(gx + 1, y, "#ffffff");
  });
  // 駒
  for (let y = 10; y <= 16; y += 2) { put(10, y, "#3a1810"); put(13, y, "#3a1810"); }
  // 交互に踊る撥
  [-1, 1].forEach((s, n) => {
    const lift = Math.round((0.5 - 0.5 * Math.cos(p * 4 + n * Math.PI)) * 4);
    const c = 11.5 + s * 0.5;
    const hx = c + s * 3, hy = 13 - lift;
    const ex = c + s * 7, ey = 5 - Math.round(lift / 2);
    part(() => {
      line(hx, hy, ex, ey, "#fff0cc");
      rect(Math.round(ex - 0.5), ey - 1, 2, 2, "#e65a52");
      put(hx - s, hy, "#ffffff"); put(hx - s, hy + 1, "#e9b469");
    });
    if (lift < 1) { fx(hx - s * 3, hy - 1, "#fff3a0"); fx(hx + s, hy - 2, "#ffffff"); }
  });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hammered_dulcimer_8bit;
},
function(){
const toy_train_track_8bit = (() => {
  // ぐるぐるレール汽車　12fps・60コマ
  const S = 24;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const lift = a => { const d = Math.sin(a); return d > 0.7 ? Math.round((d - 0.7) / 0.3 * 2) : 0; };
  const pos = a => [11.5 + Math.cos(a) * 6.6, 13.8 + Math.sin(a) * 5.2 - lift(a)];
  // 中の芝と木
  ell(11.5, 14, 4.5, 3, "#74b84a");
  // 小さな橋
  part(() => {
    for (let x = 8; x <= 15; x++) for (let y = 18; y <= 20; y++) {
      put(x, y, y >= 19 && x >= 10 && x <= 13 ? "#4aa0d8" : x < 12 ? "#f08a48" : "#d46434");
    }
    line(10, 20, 13, 20, "#a8e0ff");
  });
  // レール
  part(() => {
    for (let i = 0; i < 90; i++) {
      const q = pos(i * Math.PI * 2 / 90);
      rect(Math.round(q[0] - 0.5), Math.round(q[1]), 2, 2, "#e8b468");
    }
    for (let i = 0; i < 24; i++) {
      const q = pos(i * Math.PI * 2 / 24);
      put(q[0], q[1] + 1, "#a86a30");
    }
  });
  part(() => {
    put(11, 12, "#b4e870"); line(10, 13, 11, 13, "#5cae48"); put(12, 13, "#2f7a3a");
    line(10, 14, 13, 14, "#2f7a3a"); put(11, 15, "#8a5024");
  });
  // 赤い機関車と二両の客車
  [0, 1, 2].map(i => ({ i, a: p - i * 0.9 })).sort((m, n) => pos(m.a)[1] - pos(n.a)[1]).forEach(c => {
    const q = pos(c.a);
    const d = -Math.sin(c.a) >= 0 ? 1 : -1;
    const x = Math.round(q[0]), y = Math.round(q[1]);
    part(() => {
      if (c.i === 0) {
        rect(x - 1, y - 2, 4, 2, "#ee4438");
        rect(d > 0 ? x - 1 : x + 1, y - 4, 2, 2, "#d82c34");
        put(d > 0 ? x - 1 : x + 1, y - 4, "#ffcf3d"); put(d > 0 ? x : x + 2, y - 4, "#ffcf3d");
        put(d > 0 ? x + 2 : x - 1, y - 3, "#3c3450"); put(d > 0 ? x + 2 : x - 1, y - 2, "#ffe96a");
      } else {
        rect(x - 1, y - 2, 3, 2, c.i === 1 ? "#4c9ae4" : "#48b466");
        line(x - 1, y - 3, x + 1, y - 3, "#f4e4c0");
        put(x, y - 2, "#fff2a8");
      }
      put(x - 1, y, "#3c3450"); put(x + 1, y, "#3c3450");
    });
    if (c.i === 0) {
      const u = (t % 15) / 15;
      const sx = x + d - d * Math.round(u * 3), sy = Math.max(3, y - 6 - Math.round(u * 2));
      fx(sx, sy, "#ffffff"); if (u > 0.3) { fx(sx + 1, sy, "#c8c4dc"); fx(sx, sy - 1, "#ffffff"); }
    }
  });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return toy_train_track_8bit;
},
function(){
const monster_truck_8bit = (() => {
  // モンスタートラック　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  let h = 0, sq = 0;
  if (t < 24) h = Math.round(Math.sin(t / 24 * Math.PI) * 2);
  else if (t < 30) sq = [1, 1, 1, 0, 0, 0][t - 24];
  const by = -h + sq, wy = -Math.min(h, 2);
  // サスペンション
  part(() => {
    line(7, 17 + wy, 10, 13 + by, "#c8ccda"); line(16, 17 + wy, 13, 13 + by, "#9aa0b4");
    line(7, 17 + wy, 16, 17 + wy, "#6a6c84");
  });
  // 炎模様の車体
  part(() => {
    poly([[3, 10 + by], [6, 9 + by], [8, 5 + by], [16, 5 + by], [18, 9 + by], [22, 10 + by], [22, 14 + by], [3, 14 + by]], (x, y) => y >= 13 + by ? "#8a1830" : y < 10 + by ? "#f2503a" : "#d62c34");
    // 炎
    line(3, 11 + by, 6, 11 + by, "#ff8a20"); line(3, 12 + by, 10, 12 + by, "#ffd63a");
    line(9, 11 + by, 11, 11 + by, "#ff8a20"); line(11, 12 + by, 14, 12 + by, "#ff8a20");
    put(3, 13 + by, "#ff8a20"); line(5, 13 + by, 7, 13 + by, "#ff8a20");
    // 窓
    rect(9, 6 + by, 3, 3, "#7ac8f0"); rect(13, 6 + by, 3, 3, "#4a98d0");
    put(9, 7 + by, "#e8fbff"); put(10, 6 + by, "#e8fbff");
    put(20, 11 + by, "#ffd63a");
  });
  part(() => {
    for (let k = 0; k < 3; k++) put(10 + k * 2, 4 + by, (t + k * 4) % 12 < 6 ? "#fff6a0" : "#ffb020");
  });
  // 巨大タイヤ
  [6.5, 17].forEach(x => {
    const y = 17 + wy;
    part(() => {
      ell(x, y, 3.7, 3.7, "#2a2234");
      const s = Math.floor(t / 2) % 4;
      const tread = [[-3, -1], [1, -3], [3, 1], [-1, 3]];
      const q = tread[s];
      put(x + q[0], y + q[1], "#5a5270"); put(x - q[0], y - q[1], "#5a5270");
      ell(x, y, 1.8, 1.8, "#d8dcea");
      put(x, y, "#d62c34");
    });
  });
  // 土煙
  if (t >= 24 && t < 36) {
    const u = Math.floor((t - 24) / 4);
    [[3, 19, 0], [19, 19, 0], [11, 20, -1], [13, 20, 1]].forEach((d, i) => {
      const x = d[0] + d[2] * (i < 2 ? 0 : u), y = d[1] - (i < 2 ? u : 0);
      fx(x, y, "#e8d0a8"); fx(x + 1, y, "#c8a47c"); if (u < 2) { fx(x, y - 1, "#fff0d4"); fx(x + 1, y, "#a07a58"); }
    });
  }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return monster_truck_8bit;
},
function(){
const dagashiya_8bit = (() => {
  // 駄菓子屋　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  // 店構え
  part(() => {
    rect(5, 9, 14, 12, "#a8683a"); rect(6, 11, 12, 8, "#5a3028");
    line(5, 9, 5, 20, "#c8884a"); line(18, 9, 18, 20, "#7a4428");
  });
  // 菓子瓶
  [[7, "#ff6a70", "#ffd44a"], [11, "#62c8f0", "#8ae070"], [15, "#ffa040", "#ff9ad0"]].forEach(j => {
    part(() => {
      rect(j[0], 16, 3, 3, "#cdeaf6");
      put(j[0], 17, j[1]); put(j[0] + 1, 18, j[1]); put(j[0] + 2, 17, j[2]); put(j[0] + 1, 17, j[2]);
      line(j[0], 15, j[0] + 2, 15, "#d8343c");
    });
  });
  // 台
  part(() => { rect(5, 19, 14, 2, "#b87a40"); line(5, 19, 18, 19, "#e8b468"); put(9, 20, "#8a5428"); put(14, 20, "#8a5428"); });
  // のれん
  part(() => {
    for (let i = 0; i < 3; i++) {
      const x = 6 + i * 4;
      for (let y = 0; y < 3; y++) {
        const o = y === 2 ? Math.round(Math.sin(p * 2 - i * 1.6)) : 0;
        rect(x + o, 11 + y, 3, 1, y === 0 ? "#5a70c0" : "#3c4a94");
      }
      put(x + 1, 12, "#f4f0e8");
    }
  });
  // 色の日除け
  part(() => {
    for (let x = 4; x <= 19; x++) {
      const s = Math.floor((x - 4) / 2) % 3;
      rect(x, 9, 1, 2, ["#e8443c", "#fff0d8", "#48a860"][s]);
      if ((x - 4) % 2 === 0) put(x, 11, ["#a82830", "#d8c4b0", "#2c7448"][s]);
    }
  });
  // 瓦屋根
  part(() => {
    poly([[6, 4], [18, 4], [21.5, 9], [2.5, 9]], (x, y) => y === 8 ? (x % 2 ? "#8490b4" : "#3e486a") : x % 3 === 0 ? "#3e486a" : "#6c78a0");
    line(6, 3, 17, 3, "#a8b4d4");
    put(5, 3, "#5c6890"); put(18, 3, "#5c6890");
  });
  // 吊り風船
  const sw = Math.round(Math.sin(p));
  line(5, 9, 4 + sw, 12, "#f4f0e8");
  part(() => { rect(3 + sw, 12, 3, 3, "#e04870"); put(3 + sw, 12, "#ffc0d0"); });
  part(() => { rect(3 + sw, 15, 3, 3, "#2c98d0"); put(3 + sw, 15, "#c0ecff"); });
  // 風車
  part(() => { line(19, 15, 19, 20, "#d8a860"); });
  part(() => {
    const cols = ["#ff5a60", "#ffd44a", "#48b4e8", "#70d060"];
    const rot = Math.floor(t / 3) % 2;
    const dirs = rot ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const shift = Math.floor(t / 6) % 4;
    dirs.forEach((d, k) => {
      const c = cols[(k + 4 - shift) % 4];
      put(19 + d[0], 14 + d[1], c);
      put(19 + d[0] + (rot ? 0 : -d[1]), 14 + d[1] + (rot ? 0 : d[0]), c);
      if (rot) put(19 + d[0], 14 + d[1] * 2, c);
    });
    put(19, 14, "#ffffff");
  });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return dagashiya_8bit;
},
function(){
const halo_sundog_8bit = (() => {
  // 幻日と光の輪　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const pulse = 0.5 + 0.5 * Math.sin(p * 2);
  // 淡い空
  ell(11.5, 11.5, 9.5, 9.5, (nx, ny, x, y) => y < 6 ? "#6fa8e0" : y < 9 ? "#8ac0ec" : y < 14 ? "#a8d6f4" : y < 18 ? "#c8e8fa" : "#e8f4fa");
  line(3, 12, 20, 12, "#e8f6ff");
  // 虹色の輪
  ell(11.5, 11.5, 8, 8, (nx, ny) => {
    const d = Math.sqrt(nx * nx + ny * ny) * 8;
    if (d < 5.2 - pulse * 0.3) return "";
    return d < 6.2 ? "#f0707a" : d < 7.1 ? "#ffe766" : "#62b8f4";
  });
  // 太陽
  const len = pulse > 0.5 ? 4 : 3;
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(d => {
    for (let k = 2; k <= len; k++) put(11.5 + d[0] * (k + 0.5), 11.5 + d[1] * (k + 0.5), "#fff6bc");
  });
  part(() => {
    ell(11.5, 11.5, 2.6, 2.6, "#ffe668");
    rect(11, 11, 2, 2, "#ffffff"); put(13, 13, "#ffc83c"); put(12, 13, "#ffc83c"); put(13, 12, "#ffc83c");
  }, "#e8982c");
  // 左右の偽の太陽
  [-1, 1].forEach(s => {
    const x = s < 0 ? 4 : 18;
    const q = 0.5 + 0.5 * Math.sin(p * 2 + s * 1.3);
    part(() => { rect(x, 11, 2, 2, q > 0.5 ? "#ffea80" : "#ffbc48"); put(x, 11, "#ffffff"); }, "#e8784c");
    fx(x + (s < 0 ? -1 : 2), 11, "#ffffff");
    if (q > 0.6) { fx(x, 9, "#fffbe0"); fx(x + 1, 14, "#fffbe0"); fx(x + (s < 0 ? -2 : 3), 11, "#ffffff"); }
  });
  // またたく氷粒
  [[7, 5], [16, 4], [19, 8], [5, 16], [15, 19], [9, 19], [17, 16]].forEach((c, i) => {
    const k = (t + i * 7) % 24;
    if (k < 8) fx(c[0], c[1], "#ffffff");
    if (k > 2 && k < 5) spark(c[0], c[1], 1, "#ffffff", "#ffffff");
  });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return halo_sundog_8bit;
},
function(){
const dugong_8bit = (() => {
  // ジュゴン　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const tail = Math.round(Math.sin(p) * 1.4);
  const bob = Math.round(Math.sin(p) * 0.6);
  const chew = Math.floor(t / 4) % 2;
  // 尾と三日月の尾びれ
  part(() => {
    poly([[13, 8 + bob], [18, 10 + bob + tail], [18, 13 + bob + tail], [13, 14 + bob]], "#7b8098");
  });
  part(() => {
    const y = 11 + bob + tail;
    line(18, y - 1, 20, y - 4, "#9ca2b6"); line(19, y - 1, 20, y - 3, "#9ca2b6");
    line(18, y, 19, y + 1, "#7b8098"); line(18, y + 1, 20, y + 4, "#5c6078"); line(19, y + 1, 20, y + 3, "#5c6078");
  });
  // 丸い体
  part(() => {
    ell(12, 10.5 + bob, 6, 5.2, (nx, ny) => ny > 0.5 ? "#d8ccd4" : nx + ny < -0.6 ? "#d8dce8" : ny > 0 ? "#7b8098" : "#9ca2b6");
  });
  // 頭と下向きの口
  part(() => { ell(8, 10 + bob, 4.5, 4.4, (nx, ny) => nx + ny < -0.5 ? "#d8dce8" : "#9ca2b6"); });
  part(() => {
    ell(5.5, 13.5 + bob, 3, 2.5, "#bcc2d2");
    put(4, 14 + bob, "#70748c"); put(6, 14 + bob, "#70748c"); put(5, 13 + bob, "#3c3c58"); put(7, 12 + bob, "#3c3c58");
    line(4, 16 + bob, 6, 16 + bob, "#6a3450");
  });
  // 目とほっぺ
  put(8, 9 + bob, "#1c1428"); put(8, 10 + bob, "#1c1428");
  if (t > 40 && t < 44) put(8, 9 + bob, "#9ca2b6"); else put(9, 9 + bob, "#ffffff");
  put(9, 11 + bob, "#f0a0a8"); put(10, 11 + bob, "#f0a0a8");
  // 前ひれ
  const fl = Math.round(Math.sin(p * 2));
  part(() => { line(10, 14 + bob, 11 + fl, 18 + bob, "#7b8098"); line(11, 14 + bob, 12 + fl, 18 + bob, "#5c6078"); });
  // 緑の海草と砂
  part(() => { line(3, 20, 11, 20, "#e8cc88"); line(5, 19, 9, 19, "#c8a464"); });
  part(() => {
    [[3, 4, 0, "#46a850"], [8, 2, 1.4, "#94dc68"]].forEach(w => {
      for (let k = 0; k <= w[1]; k++) put(w[0] + Math.round(Math.sin(p * 2 + w[2] - k) * k / w[1]), 19 - k, w[3]);
    });
  });
  part(() => { line(4, 16 + bob, 3 + chew, 18 + bob, "#6cc85c"); });
  // 昇る泡
  [[4, 9, 0], [16, 9, 17], [18, 19, 31]].forEach(b => {
    const k = (t + b[2]) % 48;
    const y = b[1] - Math.floor(k * 6 / 48), x = b[0] + Math.round(Math.sin(k * Math.PI / 12) * 0.6);
    fx(x, y, "#6cc0ec"); if (k > 20) { fx(x + 1, y, "#e8fbff"); fx(x, y - 1, "#6cc0ec"); }
  });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return dugong_8bit;
},
function(){
const mango_sticky_rice_8bit = (() => {
  // マンゴーともち米の甘味　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  // 皿
  part(() => {
    ell(11.5, 17, 8.8, 3.6, "#4f8cc8");
    ell(11.5, 16.3, 7.8, 2.6, (nx, ny) => ny < -0.2 ? "#e4e8f4" : "#ffffff");
  });
  line(4, 17, 13, 19, "#46984a"); line(5, 16, 9, 17, "#62b44c");
  // 白いもち米の山
  part(() => {
    ell(15, 14.5, 5, 4, (nx, ny, x, y) => (x * 3 + y * 5) % 7 === 0 ? "#dcd8e0" : nx + ny > 0.7 ? "#dcd8e0" : "#ffffff");
  });
  // とろりとかかる白いソース
  const flow = (t % 24) < 12 ? 0 : 1;
  part(() => {
    line(13, 11, 17, 11, "#fff7dc"); line(12, 12, 18, 12, "#fff7dc");
    line(13, 13, 13, 14 + flow, "#fff7dc"); line(17, 13, 17, 15 - flow, "#fff7dc");
    put(15, 13, "#fff7dc");
  }, "#d8b878");
  // マンゴーの切り身
  part(() => {
    [[3, 13], [6, 14], [9, 15]].forEach(m => {
      const x = m[0], y = m[1];
      line(x, y, x + 2, y + 3, "#fff6a8");
      line(x + 1, y, x + 3, y + 3, "#ffd63a");
      line(x + 2, y, x + 3, y + 1, "#e8800c");
    });
  }, "#a85408");
  put(14, 12, "#8a5a20"); put(16, 11, "#8a5a20");
  // 緑の葉
  const sw = Math.round(Math.sin(p));
  part(() => {
    line(18, 11, 18 + sw, 8, "#2c7a3c");
    line(16 + sw, 7, 18 + sw, 7, "#74d058"); line(17 + sw, 8, 17 + sw, 8, "#46a848");
    line(19 + sw, 9, 19 + sw, 9, "#46a848"); put(15 + sw, 8, "#b0ee80");
  });
  // ソース差し
  part(() => {
    poly([[5, 3], [11, 3], [12, 4], [10, 8], [7, 8], [5, 6]], (x, y) => x < 7 ? "#ffffff" : x < 9 ? "#e4e8f4" : "#b4bcd4");
    line(5, 3, 10, 3, "#fff7dc");
    line(6, 6, 10, 6, "#4f8cc8");
    put(11, 6, "#c8d0e4"); put(12, 6, "#e4e8f4");
  });
  // 注がれる筋
  [[12, 7], [13, 7], [13, 8], [14, 9], [14, 10]].forEach((q, i) => {
    put(q[0], q[1], (i + 48 - t) % 4 === 0 ? "#ffffff" : "#fff7dc");
  });
  if (t % 24 < 6) spark(5, 12, 1, "#fffbd0", "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return mango_sticky_rice_8bit;
},
function(){
const rakugo_teller_8bit = (() => {
  // 落語家　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const c = t % 24;
  const up = c < 8 ? c / 8 : c < 18 ? 1 : (24 - c) / 6;
  const slurp = c >= 8 && c < 18;
  const lean = up > 0.6 ? 1 : 0;
  // 座布団
  part(() => {
    poly([[4, 18], [20, 18], [22, 20], [2.5, 20]], "#d04a58");
    line(4, 18, 19, 18, "#ff8a84"); line(3, 20, 20, 20, "#7a1c38");
    put(3, 20, "#ffd24a"); put(20, 20, "#e8a82c"); put(11, 20, "#ffd24a"); put(12, 20, "#ffd24a");
  });
  // 正座の脚と胴
  part(() => { ell(11.5, 17, 7.5, 2.2, "#2c3a74"); line(6, 16, 17, 16, "#40529a"); });
  part(() => {
    poly([[8, 11], [16, 11], [18, 17], [6, 17]], (x, y) => x < 9 ? "#5c72c0" : x < 14 ? "#40529a" : "#2c3a74");
    line(10, 11, 13, 11, "#f4f0e8"); line(11, 12, 12, 12, "#f4f0e8"); put(11, 13, "#f4f0e8");
    line(9, 15, 14, 15, "#c89a3c");
  });
  // 頭
  const y = lean;
  part(() => {
    ell(11.5, 7 + y, 4.6, 4.2, "#f8c89c");
    put(6, 7 + y, "#e8aa7c"); put(17, 7 + y, "#e8aa7c");
  });
  part(() => {
    line(9, 2 + y, 14, 2 + y, "#3c3048"); line(8, 3 + y, 15, 3 + y, "#3c3048");
    line(7, 4 + y, 16, 4 + y, "#3c3048");
    put(7, 5 + y, "#3c3048"); put(16, 5 + y, "#241a30");
    put(10, 3 + y, "#6a5c78"); put(9, 4 + y, "#6a5c78");
  }, "#241a30");
  // 顔
  if (slurp) { line(8, 7 + y, 9, 7 + y, "#1c1428"); line(14, 7 + y, 15, 7 + y, "#1c1428"); }
  else { line(9, 6 + y, 9, 7 + y, "#1c1428"); line(14, 6 + y, 14, 7 + y, "#1c1428"); }
  put(8, 9 + y, "#f49088"); put(15, 9 + y, "#f49088");
  if (slurp) { rect(11, 9 + y, 2, 2, "#7a2030"); } else line(11, 9 + y, 12, 9 + y, "#7a2030");
  // 手ぬぐいを持つ左手
  part(() => { line(7, 12, 4, 15, "#40529a"); line(7, 13, 5, 15, "#2c3a74"); });
  part(() => { rect(5, 13, 4, 3, "#ffffff"); line(5, 14, 8, 14, "#4f8cc8"); line(5, 16, 7, 16, "#f8c89c"); });
  // 扇子を箸に見立てる右手
  const hx = Math.round(15 - up), hy = Math.round(14 - up * 2);
  const tx = Math.round(9 + up * 3), ty = Math.round(13 - up * 3) + (up > 0.9 ? 0 : 0);
  part(() => { line(16, 12, 19, 15, "#2c3a74"); line(19, 15, hx + 1, hy + 1, "#40529a"); });
  part(() => { line(tx, ty, hx, hy, "#e8c47c"); put(tx, ty, "#8a5a2c"); });
  part(() => { rect(hx, hy, 2, 2, "#f8c89c"); });
  // すする気配と湯気
  if (slurp) {
    const o = c % 4 < 2 ? 0 : 1;
    fx(19, 6 + o, "#ffb84a"); fx(20, 5 + o, "#ffb84a"); fx(19, 9, "#ffb84a"); fx(20, 9, "#ffb84a");
  } else {
    const u = t % 12;
    fx(4 + (u < 6 ? 0 : 1), 11 - Math.floor(u / 3), "#9aa8cc");
  }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return rakugo_teller_8bit;
},
function(){
const daphnia_8bit = (() => {
  // ミジンコ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const c = t % 24;
  const hop = c < 6 ? -c / 3 : -2 + (c - 6) / 9;
  const dy = Math.round(hop) + 1;
  const beat = c < 6 ? c / 6 : 1 - (c - 6) / 18;
  // 尾の棘
  part(() => { line(16, 17 + dy, 19, 19 + dy, "#84ccd8"); line(15, 17 + dy, 17, 19 + dy, "#aee6e8"); });
  // 透明な丸い体
  part(() => {
    ell(13, 13 + dy, 6, 6.4, (nx, ny) => nx * nx + ny * ny > 0.65 ? (nx + ny < 0 ? "#d4f6f2" : "#84ccd8") : "#c4eeee");
  }, "#2c6c8c");
  // 頭と口先
  part(() => {
    ell(8.5, 9.5 + dy, 3.8, 3.6, "#c4eeee");
    line(5, 12 + dy, 4, 14 + dy, "#aee6e8"); put(6, 12 + dy, "#aee6e8");
  }, "#2c6c8c");
  // 緑の腸
  const pts = [[9, 12], [11, 10], [14, 10], [16, 12], [16, 15], [14, 17], [12, 17]];
  for (let i = 0; i < pts.length - 1; i++) {
    line(pts[i][0], pts[i][1] + dy, pts[i + 1][0], pts[i + 1][1] + dy, "#64b450");
    line(pts[i][0], pts[i][1] + dy + 1, pts[i + 1][0], pts[i + 1][1] + dy + 1, "#2c6c48");
  }
  const q = pts[Math.floor(t / 4) % pts.length];
  put(q[0], q[1] + dy, "#c8ec70");
  // 心臓と卵
  put(15, 9 + dy, "#f0606c"); if (t % 6 < 3) { put(16, 9 + dy, "#f0606c"); put(15, 8 + dy, "#ffc0c4"); }
  put(10, 15 + dy, "#f8cc60"); put(11, 16 + dy, "#d8a040"); put(12, 14 + dy, "#fff0a0");
  // 脚
  for (let i = 0; i < 3; i++) {
    const o = Math.round(Math.sin(p * 6 + i * 1.3));
    line(8 + i, 14 + i + dy, 8 + i + o, 17 + i + dy, "#3c8ca8");
  }
  // 黒い一つ目
  part(() => { ell(7.5, 8.5 + dy, 1.8, 1.8, "#1c1430"); put(7, 8 + dy, "#ffffff"); }, "#2c6c8c");
  // 打つ枝状の触角
  const ang = -1.85 + beat * 1.2;
  const ox = 12, oy = 9 + dy;
  const ex = Math.round(ox + Math.cos(ang) * 3.2), ey = Math.round(oy + Math.sin(ang) * 3.2);
  part(() => {
    line(ox, oy, ex, ey, "#5aa8c0");
    [-0.8, 0.1, 1].forEach((d, i) => {
      line(ex, ey, ex + Math.cos(ang + d) * 3, Math.max(2, ey + Math.sin(ang + d) * 3), i === 1 ? "#d4f6f2" : "#84ccd8");
    });
  }, "#2c6c8c");
  // 水の粒
  [[3, 19], [20, 6], [4, 4], [20, 13]].forEach((b, i) => {
    const y = b[1] - Math.floor(((t + i * 11) % 24) / 8);
    fx(b[0], y, "#8cd0f0");
  });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return daphnia_8bit;
},
function(){
const height_meter_8bit = (() => {
  // 身長計　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const top = 4, low = 11;
  let y;
  if (t < 6) y = top;
  else if (t < 20) { const u = (t - 6) / 14; y = top + (low - top) * u * u; }
  else if (t < 24) y = low - [1, 1, 0, 0][t - 20];
  else if (t < 32) y = low;
  else { const u = (t - 32) / 16; y = low - (low - top) * (0.5 - 0.5 * Math.cos(u * Math.PI)); }
  y = Math.round(y);
  // 白い台
  part(() => {
    rect(3, 19, 18, 1, "#ffffff"); rect(3, 20, 18, 1, "#b4bcd0");
    line(6, 19, 8, 19, "#2c8c84"); line(10, 19, 12, 19, "#2c8c84");
  });
  // 目盛りの支柱
  part(() => {
    rect(15, 4, 4, 15, "#fff0b8"); line(15, 4, 15, 18, "#ffffff"); line(18, 4, 18, 18, "#e8c468");
    for (let k = 5; k < 18; k += 2) line(15, k, k % 4 === 1 ? 17 : 16, k, "#3c3450");
  });
  part(() => { rect(14, 2, 6, 2, "#48a8d8"); line(14, 2, 19, 2, "#8cd4f4"); });
  part(() => { rect(14, 18, 6, 2, "#48a8d8"); line(18, 19, 19, 19, "#2c78a8"); });
  // 頭当て板
  part(() => {
    line(4, y + 1, 14, y + 1, "#ff8a70"); line(4, y + 2, 14, y + 2, "#e8484c");
    line(5, y + 1, 12, y + 1, "#ffc4a8");
  });
  part(() => {
    rect(14, y, 6, 4, "#d8dee8"); line(14, y, 19, y, "#ffffff");
    line(15, y + 1, 17, y + 1, "#2c3450"); line(15, y + 2, 17, y + 2, "#8ce8a0"); put(19, y + 2, "#e8484c");
  });
  // こつん
  if (t >= 20 && t < 28) {
    const r = (t - 20) >> 2;
    [[4 - r, 15 + r], [8, 16 + r], [12 + r, 15 + r]].forEach(q => spark(q[0], q[1], t < 24 ? 1 : 0, "#ffa820", "#ffd838"));
  }
  if (t >= 6 && t < 20) [5, 9, 12].forEach((x, i) => { fx(x, y - 2 - (i === 1 ? 1 : 0), "#68a8e8"); fx(x, y - 1 - (i === 1 ? 1 : 0), "#9cc8f0"); });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return height_meter_8bit;
}
]);
