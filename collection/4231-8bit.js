window.pixelBatch("4231-8bit",[
function(){
const ice_castle_8bit = (() => {
  // 氷の城　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#2c5a9c", b: "#3f86c4", c: "#62b4e4", d: "#92d8f4", e: "#c4f0ff", W: "#ffffff", m: "#1b3a80", n: "#2a60bc", o: "#4f8ee8", u: "#e8f4ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const sweep = ((f % 24) / 24) * 46 - 8;
    const ice = (x, y, c) => {
      const d = x + y * 0.7 - sweep;
      put(x, y, d >= 0 && d < 2 ? "W" : c);
    };
    const tower = (x, top, w, roof) => {
      part(() => {
        for (let y = top; y <= 19; y++) for (let i = 0; i < w; i++) ice(x + i, y, i === 0 ? "e" : i === w - 1 ? "c" : "d");
      });
      part(() => {
        for (let j = 0; j < roof; j++) {
          const inset = w > 3 ? (j > roof / 2 ? 1 : 0) : (j > 0 ? 1 : 0);
          for (let i = inset; i < w - inset; i++) ice(x + i, top - 1 - j, i < w / 2 ? "c" : "b");
        }
      });
      put(x + 1, top + 2, "n"); put(x + 1, top + 3, "n");
    };
    // 旗
    const flag = (x, y, dir) => {
      line(x, y, x, y + 2, "m");
      const w = Math.round(Math.sin(t * 3 + x));
      rect(x + (dir > 0 ? 1 : -1), y, 1, 2, "o");
      put(x + dir * 2, y + (w > 0 ? 1 : 0), "o");
      put(x + dir * 3, y + (w < 0 ? 1 : 0), "n");
    };
    flag(11, 2, 1);
    flag(4, 6, 1);
    flag(19, 6, -1);
    tower(10, 9, 4, 4);
    tower(3, 12, 3, 3);
    tower(18, 12, 3, 3);
    tower(7, 13, 2, 3);
    tower(15, 13, 2, 3);
    // 城壁と扉
    part(() => {
      for (let x = 6; x <= 17; x++) {
        for (let y = (x % 4 < 2 ? 14 : 15); y <= 19; y++) ice(x, y, y < 16 ? "u" : x < 12 ? "e" : "d");
      }
    });
    part(() => { paint([".nn.", "nono", "nnnn", "nono"], 10, 16); });
    part(() => { rect(3, 20, 18, 1, "u"); rect(6, 20, 3, 1, "c"); rect(15, 20, 3, 1, "c"); });
    // 雪片
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 17) % 48) / 48;
      const x = 2 + (k * 11) % 20 + Math.sin(t * 2 + k) * 0.7;
      const y = 1 + u * 15 + (k % 3) * 2;
      glint(x, y, k % 2 ? "W" : "c");
    }
    const p = f % 24;
    if (p < 6) spark(f < 24 ? 12 : 4, f < 24 ? 7 : 11, p < 2 || p > 3 ? 0 : 1, "W", "e");
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ice_castle_8bit;
},
function(){
const yakatabune_8bit = (() => {
  // 屋形船　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4a2418", b: "#733820", c: "#a2562a", d: "#c87a38", e: "#eaa858", m: "#23304a", n: "#37486c", o: "#56709a", y: "#ffd860", Y: "#fff2a8", r: "#b81f28", q: "#ec3a30", w: "#1f5a9c", x: "#3488cc", z: "#72c4ec", W: "#eefaff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t) {
    const b = Math.round(Math.sin(t));
    // 屋根
    part(() => { rect(7, 4 + b, 10, 1, "e"); rect(7, 5 + b, 10, 1, "c"); });
    part(() => { rect(5, 6 + b, 14, 1, "o"); rect(4, 7 + b, 16, 1, "n"); rect(3, 8 + b, 18, 1, "m"); });
    // 船室と障子窓
    part(() => {
      rect(4, 10 + b, 16, 5, "b");
      for (const x of [5, 8, 11, 14, 17]) { rect(x, 10 + b, 2, 1, "Y"); rect(x, 11 + b, 2, 1, "y"); }
    });
    // 瞬く提灯
    rect(4, 12 + b, 16, 1, "a");
    [5, 8, 11, 14, 17].forEach((x, i) => {
      const on = ((f + i * 4) % 16) < 10;
      rect(x, 13 + b, 2, 2, on ? "q" : "r");
      if (on) put(x, 13 + b, "Y");
    });
    // 船体
    part(() => {
      rect(3, 15 + b, 18, 1, "e"); rect(4, 16 + b, 16, 1, "d"); rect(5, 17 + b, 14, 1, "c");
      put(20, 14 + b, "e"); put(3, 14 + b, "e");
    });
    // 水面
    part(() => {
      for (let x = 3; x <= 20; x++) {
        const top = 18 + Math.round(Math.sin(x * 0.7 - t * 2) * 0.6);
        for (let y = top; y <= (x === 3 || x === 20 ? 19 : 20); y++) put(x, y, y === top ? "z" : y < 20 ? "x" : "w");
      }
    });
    for (let k = 0; k < 3; k++) glint(5 + k * 6 + Math.round(Math.sin(t + k)), 20, "W");
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return yakatabune_8bit;
},
function(){
const aerial_work_platform_8bit = (() => {
  // 高所作業車　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#a84410", b: "#e06a14", c: "#ff9424", d: "#ffc25a", s: "#8890a8", t: "#c4ccdc", u: "#eef2fa", W: "#ffffff", m: "#2c2c40", n: "#4a4a62", g: "#2f74b8", h: "#8ad0f4", y: "#ffd830", f: "#f6c090", r: "#d83028" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }

  function scene(f, t) {
    const e = (1 - Math.cos(t)) / 2;
    const bx = 6 - Math.round(e * 2), by = 10 - Math.round(e * 4);
    const elbow = [19 - Math.round(e), 10 - Math.round(e * 2)];
    // 荷台
    part(() => { rect(9, 15, 12, 1, "u"); rect(9, 16, 12, 1, "c"); rect(9, 17, 12, 1, "s"); put(20, 15, "r"); });
    // 旋回台と関節腕
    part(() => { rect(14, 13, 5, 2, "c"); rect(17, 13, 2, 2, "b"); });
    part(() => {
      line(16, 13, elbow[0], elbow[1], "c"); line(15, 13, elbow[0] - 1, elbow[1], "b");
      line(elbow[0], elbow[1], bx + 5, by + 1, "c"); line(elbow[0], elbow[1] + 1, bx + 5, by + 2, "b");
    });
    put(elbow[0], elbow[1], "t");
    // かごと作業員
    part(() => { rect(bx - 1, by, 7, 1, "d"); rect(bx - 1, by + 1, 7, 1, "c"); rect(bx - 1, by + 2, 7, 1, "a"); put(bx + 1, by + 1, "b"); put(bx + 3, by + 1, "b"); });
    paint([".yyy.", "yyyyy", ".KfK.", ".ggg."], bx, by - 4);
    // 運転席
    part(() => {
      paint(["..WWWW", ".uuuuu", ".hhuut", "uhguut", "uuuuut", "cccccc", "ssssss"], 3, 12);
    });
    put(3, 17, "y");
    part(() => rect(6, 11, 2, 1, f % 12 < 6 ? "y" : "a"));
    // 車輪と支え脚
    for (const x of [12, 19]) part(() => { rect(x, 18, 1, 2, "t"); rect(x - 1, 20, 3, 1, "n"); });
    for (const x of [4, 14]) part(() => { paint([".mm.", "mttm", "mtsm", ".mm."], x, 17); });
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return aerial_work_platform_8bit;
},
function(){
const ice_axe_8bit = (() => {
  // ピッケル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4a5470", b: "#7d8aa8", c: "#b4c0da", d: "#e4ecfa", W: "#ffffff", n: "#2e2b3e", o: "#57556e", r: "#a81c2a", q: "#e8343a", h: "#8fd8ff", i: "#3c8ed4" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    // ゆっくり振り上げて素早く打ち込む
    let ang;
    if (f < 18) ang = 0.3 * Math.sin((f / 18) * Math.PI / 2);
    else if (f < 24) ang = 0.3 - 0.42 * ((f - 17) / 7);
    else if (f < 36) ang = -0.12;
    else ang = -0.12 * (1 - (f - 35) / 13);
    const R = (x, y) => {
      const dx = x - 15, dy = y - 18, c = Math.cos(ang), s = Math.sin(ang);
      return [15 + dx * c - dy * s, 18 + dx * s + dy * c];
    };
    const seg = (p, q, k) => { const a = R(p[0], p[1]), b = R(q[0], q[1]); line(a[0], a[1], b[0], b[1], k); };
    // 赤い手首紐
    const sw = Math.round(Math.sin(t * 3));
    const h = R(15, 17);
    part(() => {
      line(h[0], h[1], h[0] + 4, h[1] - 1, "q"); line(h[0] + 4, h[1] - 1, h[0] + 4 + sw * 0.5, h[1] + 2, "q");
      line(h[0] + 4 + sw * 0.5, h[1] + 2, h[0] + 1, h[1] + 1, "r");
    });
    // 柄と黒い握り
    part(() => {
      seg([9, 7], [12, 12], "c"); seg([10, 7], [13, 12], "b");
      seg([12, 12], [16, 19], "o"); seg([13, 12], [17, 19], "n");
    });
    // 鋭い刃と平刃の頭
    part(() => {
      seg([8, 4], [5, 5], "d"); seg([8, 5], [5, 6], "c"); seg([8, 6], [6, 6], "b");
      seg([5, 5], [3, 8], "d"); seg([5, 6], [4, 8], "c"); seg([3, 8], [3, 10], "c");
      seg([10, 4], [13, 3], "d"); seg([10, 5], [13, 4], "c"); seg([10, 6], [12, 5], "b");
      seg([13, 3], [15, 5], "c"); seg([13, 4], [14, 6], "b");
    });
    part(() => { const c = R(9, 5); rect(c[0] - 1, c[1] - 1, 3, 3, "c"); put(c[0], c[1], "a"); put(c[0] - 1, c[1] - 1, "W"); });
    // 氷片
    if (f >= 23 && f < 36) {
      const u = (f - 23) / 12;
      const o = R(3, 10);
      [[-1, -6], [3, 4], [1, 8], [5, -3], [4, 9]].forEach(([vx, vy], i) => {
        const x = o[0] + vx * u + 1, y = o[1] + vy * u + u * u * 3;
        glint(x, y, i % 2 ? "h" : "W");
        if (u < 0.5) glint(x + 1, y, "i");
      });
      if (f < 27) spark(o[0] + 1, o[1] + 1, 2, "W", "h");
    }
    if (f < 6) { const s = R(6, 4); spark(s[0], s[1], f < 2 || f > 3 ? 0 : 1, "W", "h"); }
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ice_axe_8bit;
},
function(){
const gold_panning_dish_8bit = (() => {
  // 砂金採りの皿　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#17141f", b: "#2c2a3a", c: "#47465e", d: "#6e708c", e: "#a4a8c4", n: "#b98a40", o: "#dcb468", w: "#2a6ea8", x: "#4aa0d8", z: "#9adcf4", W: "#ffffff", g: "#b87808", h: "#f4b414", i: "#ffe04c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const cx = 11.5 + Math.round(Math.cos(t * 2)), cy = 11 + Math.round(Math.sin(t * 2) * 0.7);
    // 黒い円皿
    part(() => { ell(cx, cy + 3, 8.4, 5.8, "b"); });
    part(() => { ell(cx, cy, 8.4, 6.6, "d"); ell(cx, cy + 0.4, 7, 5.2, "a"); });
    // 水と流れる砂
    ell(cx, cy + 1, 6.4, 4.4, "w");
    const sx = Math.round(Math.cos(t * 2 - 1.3) * 1.4);
    ell(cx + sx, cy + 2.6, 4.2, 2.4, "n");
    ell(cx + sx - 1, cy + 2, 2.4, 1.4, "o");
    for (let i = 0; i < 6; i++) {
      const a = t * 2 + 3.4 + i * 0.22;
      put(cx + Math.cos(a) * 5.6, cy + 1 + Math.sin(a) * 3.6, i < 4 ? "z" : "x");
    }
    put(cx - 6, cy - 3, "e"); put(cx - 5, cy - 4, "e"); put(cx - 4, cy - 5, "e");
    // 砂金
    [[-3, 2], [1, 3], [3, 1]].forEach(([dx, dy], k) => {
      const p = (f + k * 16) % 48;
      if (p > 38) return;
      const x = Math.round(cx + dx), y = Math.round(cy + dy);
      rect(x, y, 2, 1, "h"); put(x, y, "i"); put(x + 1, y + 1, "g");
      const q = (f + k * 8) % 24;
      if (q < 6) spark(x, y - 1, q < 2 || q > 3 ? 0 : 1, "W", "i");
    });
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return gold_panning_dish_8bit;
},
function(){
const kitchen_makisu_8bit = (() => {
  // 巻きすと太巻き　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#2e5a24", b: "#4c8a30", c: "#74b440", d: "#a6d85c", e: "#d4f48c", s: "#fff4d8", n: "#12241c", m: "#2a4434", o: "#48664c", u: "#fffdf4", v: "#e4dccc", y: "#ffc42c", Y: "#ffe878", r: "#e0402c", g: "#3ea43c", w: "#8a4a22", p: "#f47ca0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const ease = u => u * u * (3 - 2 * u);
    const k = f < 8 ? 0 : f < 22 ? ease((f - 8) / 14) : f < 34 ? 1 : f < 46 ? 1 - ease((f - 34) / 12) : 0;
    const press = f >= 23 && f < 33 && Math.floor((f - 23) / 3) % 2 === 0 ? 1 : 0;
    const mat = (x0, x1, y, c) => {
      for (let x = x0; x <= x1; x++) put(x, y, x % 4 === 1 ? "s" : c);
    };
    // 下に敷いた巻きす
    part(() => {
      mat(3, 19, 16, "d"); mat(3, 19, 17, "c"); mat(2, 20, 18, "d"); mat(2, 20, 19, "b");
      if (k < 0.5) mat(3, 19, 20, "a");
    });
    const top = 7 + press;
    // 太巻きの胴
    part(() => {
      rect(4, top, 10, 16 - top + 1, "m");
      rect(3, top + 1, 1, 15 - top, "n");
      rect(4, top + 1, 10, 1, "o");
      rect(4, 15, 10, 2, "n");
    });
    // 断面
    part(() => { ell(15.5, (top + 16) / 2, 4.8, (16 - top) / 2 + 0.6, "n"); });
    const cy = Math.round((top + 16) / 2);
    ell(15.5, (top + 16) / 2, 3.6, (16 - top) / 2 - 0.6, "u");
    rect(13, cy - 2, 2, 2, "y"); put(13, cy - 2, "Y");
    rect(16, cy - 2, 2, 2, "g");
    rect(13, cy + 1, 2, 2, "w");
    rect(16, cy + 1, 2, 2, "r");
    rect(15, cy, 2, 1, "p");
    // 手前から巻き上がる巻きす
    if (k > 0.04) {
      const edge = Math.round(17 - k * (17 - top));
      part(() => {
        for (let y = edge; y <= 17; y++) mat(3, 10, y, y === edge ? "e" : (y - edge) % 3 === 2 ? "a" : (y - edge) % 3 === 1 ? "c" : "d");
      });
    }
    if (press) for (const x of [5, 8, 11]) { glint(x, 4, "c"); glint(x, 5, "c"); }
    if (f < 8 || f >= 46) spark(19, 5, f % 4 < 2 ? 2 : 1, "y", "y");
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kitchen_makisu_8bit;
},
function(){
const night_noctiluca_8bit = (() => {
  // 青く光る波　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#171a38", b: "#262a50", c: "#3a3c66", m: "#0c1c4c", n: "#14307a", o: "#1c4ca8", p: "#2474d4", g: "#1cb4f4", h: "#54e4ff", i: "#b8fbff", W: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const surge = (1 - Math.cos(t)) / 2;
    const shore = x => 12 + surge * 4 + Math.sin(x * 0.6 + 1) * 0.8 + Math.sin(x * 1.3 - t * 2) * 0.4 - (x - 11) * 0.1;
    const isle = (x, y) => ((x - 11.5) / 9) ** 2 + ((y - 12) / 8.2) ** 4 < 1;
    // 暗い砂浜と海
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!isle(x, y)) continue;
        const s = Math.round(shore(x));
        if (y > s) put(x, y, y < s + 2 ? "a" : (x * 7 + y * 5) % 9 === 0 ? "c" : "b");
        else {
          const v = y + Math.sin(x * 0.9 + t * 2) * 0.7;
          put(x, y, v < 8 ? "m" : v < 10.5 ? "n" : v < 12.5 ? "o" : "p");
        }
      }
    }
    // 盛り上がる波頭
    const wx = 9 + Math.round(surge), wy = 8 + Math.round(surge * 2);
    part(() => {
      paint([
        "....iii...",
        "..hhhhhh..",
        ".hhggg.hh.",
        "hggppg....",
        "gpppppg..."
      ], wx - 4, wy - 2);
    });
    glint(wx + 6, wy - 2 + (f % 8 < 4 ? 0 : 1), "W");
    glint(wx + 8, wy + (f % 12 < 6 ? 0 : -1), "h");
    // 波打ちぎわの光る泡
    for (let x = 3; x <= 20; x++) {
      const s = Math.round(shore(x));
      if (!isle(x, s)) continue;
      put(x, s - 1, (x + f) % 9 < 3 ? "W" : "i");
      put(x, s, "h");
      if ((x * 3 + f) % 11 < 4 && isle(x, s + 1)) put(x, s + 1, "g");
    }
    // 砂に残る青い粒
    [[6, 15], [10, 17], [15, 16], [18, 14], [8, 18], [13, 19], [17, 18], [5, 17]].forEach(([x, y], k) => {
      const p = (f + k * 11) % 24;
      if (p < 16 && y > shore(x) + 1) put(x, y, p < 4 ? "i" : p < 10 ? "h" : "g");
    });
    [[6, 7], [17, 8]].forEach(([x, y], k) => {
      const p = (f + k * 12) % 24;
      if (p < 6) spark(x, y, p < 2 || p > 3 ? 0 : 1, "i", "g");
    });
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return night_noctiluca_8bit;
},
function(){
const jade_vine_flower_8bit = (() => {
  // ヒスイカズラ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#0c6a6c", b: "#10968c", c: "#22c4aa", d: "#60e4c4", e: "#b4fae0", W: "#f0fffa", h: "#328a38", i: "#5cb446", j: "#98d858", x: "#8a5c30", y: "#b88448" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const sway = y => Math.round(Math.sin(t) * 1.6 * Math.max(0, (y - 5) / 15));
    const wig = Math.sin(t * 2) > 0 ? 1 : 0;
    // 葉とつる
    part(() => {
      paint([".ii.", "ijji", ".hhi"], 3, 6 - wig);
      paint([".ii.", "ijji", "ihh."], 17, 5 + wig);
    });
    part(() => { paint(["iij.", ".hij"], 6, 2 + wig); paint([".jii", "jih."], 14, 2); });
    part(() => {
      line(3, 5, 7, 4, "y"); line(7, 4, 13, 5, "y"); line(13, 5, 20, 4, "y");
      line(3, 6, 7, 5, "x"); line(7, 5, 13, 6, "x"); line(13, 6, 20, 5, "x");
    });
    // 花房の軸
    part(() => { for (let y = 7; y <= 18; y++) put(11 + sway(y), y, "h"); });
    // 爪形の花 (順に光る)
    [[-1, 7], [1, 8], [-1, 11], [1, 12], [-1, 15], [1, 16], [0, 18]].forEach(([dir, y], n) => {
      const lit = ((f - n * 6 + 48) % 48) < 10;
      const hi = lit ? "W" : "d", mid = lit ? "e" : "c", lo = lit ? "d" : "b";
      part(() => {
        if (dir < 0) paint([".." + mid + mid + lo, "." + mid + mid + lo + "a", hi + mid + "...", hi + "...."], 7 + sway(y), y);
        else if (dir > 0) paint([lo + mid + mid + "..", "a" + lo + mid + mid + ".", "..." + mid + hi, "...." + hi], 11 + sway(y), y);
        else paint([mid + mid + lo, "." + mid + lo, "." + hi + "."], 10 + sway(y), y);
      });
      if (lit) spark(12 + dir * 4 + sway(y), y + (dir ? 3 : 2), 0, "W", "e");
    });
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return jade_vine_flower_8bit;
},
function(){
const insulin_pen_8bit = (() => {
  // ペン型注射器　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#173a86", b: "#2462c0", c: "#3c90e8", d: "#80c4ff", s: "#8e94ac", t: "#c0c8dc", u: "#eef2fc", W: "#ffffff", m: "#3a3a54", h: "#7ad8ff", i: "#2a88d0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t) {
    const turn = f < 30 ? Math.floor(f / 2) : 15;
    // 斜め軸に沿って筒を組む (u: 軸方向, v: 直交方向)
    const tube = (u0, u1, r, col) => part(() => {
      for (let y = 2; y <= 21; y++) {
        for (let x = 2; x <= 21; x++) {
          const u = (x - 3) - (y - 20), v = (x - 3) + (y - 20);
          if (u >= u0 && u <= u1 && Math.abs(v) <= r) put(x, y, col(u, v));
        }
      }
    });
    tube(0, 2, 2, (u, v) => (v < 0 ? "c" : "b"));
    tube(3, 9, 4, (u, v) => ((u - turn + 48) % 3 === 0 ? "m" : v < -1 ? "u" : v < 2 ? "t" : "s"));
    tube(10, 11, 3, (u, v) => (v < 0 ? "c" : "b"));
    tube(12, 25, 3, (u, v) => (v < -1 ? "W" : v < 2 ? "u" : "t"));
    tube(13, 19, 3, (u, v) => (v < -1 ? "d" : v < 2 ? "c" : "b"));
    put(14, 9, "W"); put(15, 8, "W");
    tube(26, 29, 2, (u, v) => (v < 0 ? "c" : "a"));
    // 針
    line(18, 5, 20, 3, "t");
    // ダイヤル操作の矢印
    if (f < 28) {
      const s = f % 8 < 4 ? 0 : 1;
      for (const [x, y] of [[2, 15 - s], [2, 14 - s], [3, 13 - s], [4, 12 - s], [5, 12 - s]]) glint(x, y, "c");
      glint(6, 11 - s, "b"); glint(6, 13 - s, "b"); glint(7, 12 - s, "b");
    }
    // 針先の一滴
    if (f >= 28) {
      const y = 4 + (f > 40 ? Math.round((f - 40) * (f - 40) * 0.2) : 0);
      glint(20, y, "h");
      if (f > 32) { glint(20, y + 1, "h"); glint(19, y + 1, "i"); }
      if (f > 36) { glint(19, y + 2, "i"); glint(20, y + 2, "i"); glint(21, y + 1, "i"); }
      if (f > 33 && f < 40) { glint(21, 7, "W"); glint(17, 3, "h"); }
    }
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return insulin_pen_8bit;
},
function(){
const walking_frame_8bit = (() => {
  // 歩行器　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4c5672", b: "#77839e", c: "#a8b4cc", d: "#d4def0", W: "#ffffff", m: "#3c3a4c", n: "#62607a", o: "#8e8ca6", y: "#ffe890" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    // 持ち上げず少し進んで止まる
    const c = f % 24;
    const move = c < 10 ? Math.sin((c / 10) * Math.PI / 2) : 1;
    const raw = f < 24 ? 3 - move * 4 : f < 36 ? -1 - Math.sin(((f - 24) / 12) * Math.PI / 2) * 3 : -4 + 7 * (1 - Math.cos(((f - 36) / 12) * Math.PI)) / 2;
    const ox = Math.round(raw / 3.5);
    const bob = c > 2 && c < 8 && f < 36 ? -1 : 0;
    const R = (x, y, w, h, k) => rect(x + ox, y + bob, w, h, k);
    const wheel = x => part(() => {
      paint([".mm.", "mddm", "mddm", ".mm."], x + ox, 17);
    });
    // 奥側の脚
    part(() => { R(17, 5, 2, 13, "b"); R(16, 18, 4, 2, "n"); });
    // 左右をつなぐ横棒
    part(() => { line(14 + ox, 8 + bob, 17 + ox, 6 + bob, "c"); R(8, 12, 10, 1, "b"); });
    // 手前側の枠
    part(() => {
      R(5, 8, 11, 1, "W"); R(5, 9, 11, 1, "c");
      R(5, 10, 1, 8, "d"); R(6, 10, 1, 8, "b");
      R(14, 10, 1, 9, "d"); R(15, 10, 1, 9, "b");
      R(7, 14, 7, 1, "d");
    });
    // 握り
    for (const [x, y] of [[7, 5], [15, 3]]) part(() => { R(x, y, 5, 2, "n"); R(x, y, 4, 1, "o"); });
    wheel(4);
    part(() => { R(13, 19, 4, 1, "o"); R(13, 20, 4, 1, "m"); });
    // 進む線と金属の光
    if (c > 1 && c < 9) for (const y of [11, 15]) { glint(21 + ox, y, "b"); glint(20 + ox, y, "c"); }
    const s = (f % 24) / 24;
    spark(5 + ox, 10 + s * 7 + bob, s < 0.2 || s > 0.8 ? 0 : 1, "W", "y");
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return walking_frame_8bit;
}
]);
