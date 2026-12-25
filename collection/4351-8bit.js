window.pixelBatch("4351-8bit",[
function(){
const graduation_cap_8bit = (() => {
  // 角帽　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", n: "#c2821c", o: "#ffd24a", y: "#fff3a6", W: "#ffffff", k: "#2a2636", j: "#403b53", J: "#5d5878" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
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
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const lift = (k) => Math.round(4 * Math.max(0, Math.sin(k * TAU / N)));
    const cy = 11 - lift(f), lag = 11 - lift(f - 5);
    const a = ph + 0.5, tilt = 0.16 * Math.sin(ph);
    const pt = (ang, r = 1) => {
      const x = Math.cos(ang) * 8.6 * r, y = Math.sin(ang) * 4 * r;
      return [11 + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
    };
    const c = [0, 1, 2, 3].map((i) => pt(a + i * TAU / 4));
    poly([[7, cy + 1], [16, cy + 1], [16, cy + 6], [14, cy + 8], [9, cy + 8], [7, cy + 6]], (x) => x < 9 ? "J" : x < 13 ? "j" : "k");
    part(() => {
      poly(c.map((p) => [p[0], p[1] + 1]), "k");
      poly(c, (x, y) => (x - 11) + (y - cy) * 2 < -2 ? "J" : "j");
    });
    const e = pt(a + 0.7, 0.85);
    const ex = Math.max(4, Math.min(18, Math.round(e[0] + Math.sin(ph - 1.2))));
    const ey = Math.round(Math.max(e[1] + 3, lag + 5));
    part(() => {
      line(11, cy, e[0], e[1], "o");
      line(e[0], e[1], ex, ey, "o");
      rect(ex - 1, ey, 3, 1, "y");
      paint(["ono", "ono"], ex - 1, ey + 1);
      put(11, cy, "y");
    });
    if (f % 24 < 8) sparkle(18, cy - 5, f % 8 < 4 ? 1 : 0, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return graduation_cap_8bit;
},
function(){
const junihitoe_8bit = (() => {
  // 十二単　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#a3162a", R: "#d92a35", q: "#ff7a66", o: "#ffd24a", y: "#fff3a6", m: "#733828", t: "#dfae70", T: "#fff0c4", W: "#ffffff", s: "#cfd8ea", k: "#2a2636", l: "#5ab84c", L: "#a8e070", p: "#cf4a86", P: "#ffa4c6", u: "#5a2f9c", U: "#ab72f4", f: "#ffe0c4" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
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
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const sw = Math.round(Math.sin(ph));
    const lit = Math.floor(f / 6) % 4;
    const mid = ["s", "p", "o", "l"], hi = ["W", "P", "y", "L"];
    const tone = (i) => lit === i ? hi[i] : mid[i];
    // 長い裾
    poly([[8, 12], [15, 12], [19 + sw, 17], [4 + sw, 17]], (x) => x < 9 ? "q" : x > 14 ? "r" : "R");
    rect(4 + sw, 17, 15, 1, tone(0));
    rect(3 + sw, 18, 17, 1, tone(1));
    rect(3 + sw, 19, 17, 1, tone(2));
    // 黒髪
    part(() => poly([[9, 3], [14, 3], [15, 7], [16, 13], [7, 13], [8, 7]], "k"));
    // 袖と重ね色
    part(() => {
      paint([
        "..UU", ".UUU", ".UUU", "UUUU", "UUUU"
      ], 3, 10);
      paint([
        "uu..", "uuu.", "uuu.", "uuuu", "uuuu"
      ], 16, 10);
      for (const x of [3, 16]) {
        rect(x, 15, 4, 1, tone(3));
        rect(x, 16, 4, 1, tone(1));
      }
      put(5, 13, "o"); put(17, 13, "o");
    });
    // 胴と重ね襟
    part(() => {
      rect(8, 10, 7, 5, "u");
      paint(["WRRRW", ".PRP.", "..o.."], 9, 10);
    });
    // 顔
    part(() => {
      rect(9, 5, 5, 4, "f");
      rect(10, 9, 3, 1, "f");
      rect(9, 4, 5, 1, "k");
      put(9, 5, "k"); put(13, 5, "k");
      put(10, 6, "K"); put(12, 6, "K");
      if (f % 24 >= 2) { put(10, 7, "K"); put(12, 7, "K"); }
      put(9, 8, "P"); put(13, 8, "P"); put(11, 8, "R");
    });
    paint(["o.o", "oRo"], 10, 2);
    // 檜扇
    part(() => {
      paint([".TTTTT.", "TtTpTtT", ".TtTtT.", "..tTt.."], 8, 12);
      put(11, 16, "m");
    });
    sparkle(4 + lit * 5, 7 - (lit % 2) * 3, f % 6 < 3 ? 1 : 0, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return junihitoe_8bit;
},
function(){
const wetsuit_8bit = (() => {
  // ウェットスーツ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", M: "#a1552c", w: "#c8793e", s: "#cfd8ea", S: "#9fa9c4", d: "#6f7999", k: "#2a2636", j: "#403b53", J: "#5d5878", B: "#356ccc", c: "#4d9eee", C: "#a4daff", a: "#48bccb", A: "#d6fffa" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    // ハンガー
    for (const q of [[11, 5], [11, 4], [12, 3], [11, 2], [10, 2], [9, 3]]) put(q[0], q[1], "s");
    line(4, 8, 10, 5, "w");
    line(12, 5, 18, 8, "M");
    part(() => paint([
      ".....BBBBB.....",
      "...JJjjsjjkk...",
      "..JJcjjsjjBkk..",
      "..JJJcjsjBkkk..",
      ".JJ.JcjsjBk.kk.",
      ".JJ.JcjjjBk.kk.",
      ".CC.JjcjBjk.cc.",
      "....JjcjBjk....",
      "....JcjjjBk....",
      "....Jcj.jBk....",
      "....Jcj.jBk....",
      "....Jcj.jBk....",
      "...BBBB.BBBB..."
    ], 4, 6));
    // 走る光沢
    const band = Math.floor(((f * 2) % 96) * 0.34);
    for (let y = 7; y < 18; y++) {
      const x = band + 12 - y;
      for (let k = 0; k < 2; k++) {
        const i = y * S + x + k;
        if (x + k > 0 && x + k < S - 1 && (g[i] === "j" || g[i] === "k" || g[i] === "J")) g[i] = k ? "S" : "d";
      }
    }
    for (const d of [[8, 8, 0], [14, 10, 17], [9, 13, 31], [13, 14, 9], [5, 9, 24], [17, 9, 39]]) {
      const t = (f + d[2]) % N;
      const y = d[1] + Math.floor(Math.max(0, t - 16) / 8);
      glint(d[0], y, "A");
      glint(d[0], y + 1, "a");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wetsuit_8bit;
},
function(){
const playing_card_tower_8bit = (() => {
  // トランプタワー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", R: "#d92a35", q: "#ff7a66", o: "#ffd24a", W: "#ffffff", B: "#356ccc", c: "#4d9eee" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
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
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const lift = f >= 28 && f < 42 ? Math.round(2 * Math.sin((f - 28) * Math.PI / 14)) : 0;
    const since = (f - 42 + N) % N;
    const amp = since < 30 ? 1.4 * (1 - since / 30) * Math.sin(since * TAU / 10) : 0;
    const sx = (y) => Math.round(amp * Math.max(0, 19 - y) / 15);
    const house = (cx, y0, red, dy) => {
      const L = red ? "R" : "B", M = red ? "B" : "R";
      const rows = ["..W..", "." + L + "W" + M + ".", "." + L + "." + M + ".", L + "W.W" + M, L + "...." .slice(1) + M];
      rows.forEach((row, j) => paint([row], cx - 2 + sx(y0 + j - dy), y0 + j - dy));
    };
    house(5, 15, true, 0);
    house(11, 15, false, 0);
    house(17, 15, true, 0);
    for (let x = 5; x <= 17; x++) put(x + sx(14), 14, x < 11 ? "c" : x > 11 ? "q" : "W");
    house(8, 9, false, 0);
    house(14, 9, true, 0);
    for (let x = 8; x <= 14; x++) put(x + sx(8), 8, x === 11 ? "W" : "q");
    house(11, 3, false, lift);
    if (lift > 0) {
      for (const s of [-1, 1]) { glint(11 + s * 4, 5 - lift, "o"); glint(11 + s * 5, 4 - lift, "o"); }
    }
    if (f % 16 < 6) sparkle(18, 4, f % 16 < 3 ? 1 : 0, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return playing_card_tower_8bit;
},
function(){
const hopping_pogo_8bit = (() => {
  // ホッピング　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#a3162a", R: "#d92a35", q: "#ff7a66", t: "#dfae70", s: "#cfd8ea", S: "#9fa9c4", d: "#6f7999", j: "#403b53", J: "#5d5878" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = (f % 24) / 24;
    const air = t > 0.45 ? Math.sin((t - 0.45) / 0.55 * Math.PI) : 0;
    const comp = t <= 0.45 ? Math.round(3 * Math.sin(t / 0.45 * Math.PI)) : 0;
    const h = Math.round(2 * air);
    const tip = 19 - h;
    const foot = tip - 8 + comp;
    const top = foot - 8;
    part(() => {
      rect(10, top + 1, 1, foot - top, "q");
      rect(11, top + 1, 1, foot - top, "R");
      rect(12, top + 1, 1, foot - top, "r");
    });
    part(() => {
      rect(6, top + 1, 11, 1, "R");
      rect(3, top, 3, 3, "j");
      rect(17, top, 3, 3, "j");
      put(3, top, "J"); put(17, top, "J");
      rect(10, top, 3, 2, "q");
    });
    // ばね
    const a = foot + 2, len = tip - 3 - a;
    for (let i = 0; i <= len; i++) {
      const y = a + i;
      if (i % 2) line(10, y, 12, y, "d");
      else line(7, y, 15, y, (x) => x < 10 ? "s" : "S");
    }
    part(() => {
      rect(5, foot, 13, 2, "R");
      rect(5, foot, 13, 1, "q");
      for (const x of [6, 8, 14, 16]) put(x, foot, "j");
    });
    part(() => {
      rect(10, tip - 2, 3, 1, "s");
      rect(9, tip - 1, 5, 2, "j");
    });
    if (h > 0) for (const x of [5, 17]) glint(x, 19, "S");
    if (t < 0.12) for (const s of [-1, 1]) { glint(11 + s * 6, 18, "t"); glint(11 + s * 7, 17, "t"); glint(11 + s * 8, 19, "t"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hopping_pogo_8bit;
},
function(){
const amidakuji_8bit = (() => {
  // あみだくじ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", R: "#d92a35", q: "#ff7a66", o: "#ffd24a", y: "#fff3a6", M: "#a1552c", W: "#ffffff", s: "#cfd8ea", S: "#9fa9c4", J: "#5d5878", c: "#4d9eee", l: "#5ab84c", U: "#ab72f4", e: "#f07a24", h: "#eca020" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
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
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = (f + 22) % N;
    rect(3, 2, 17, 18, "W");
    rect(19, 3, 1, 14, "s");
    paint(["..s", ".ss", "sss"], 17, 17);
    const xs = [5, 9, 13, 17];
    for (const x of xs) line(x, 5, x, 14, "J");
    for (const r of [[0, 6], [2, 7], [1, 9], [0, 11], [2, 12], [1, 13]]) line(xs[r[0]], r[1], xs[r[0] + 1], r[1], "J");
    ["c", "l", "e", "U"].forEach((c, i) => rect(xs[i] - 1, 3, 2, 2, c));
    const way = [[5, 5], [5, 6], [9, 6], [9, 9], [13, 9], [13, 12], [17, 12], [17, 14]];
    let dist = Math.min(t, 34) / 34 * 21, pos = way[0];
    for (let i = 1; i < way.length; i++) {
      const a = way[i - 1], b = way[i];
      const l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
      const u = Math.min(1, dist / l);
      pos = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      line(a[0], a[1], pos[0], pos[1], "R");
      dist -= l;
      if (dist <= 0) break;
    }
    const win = t >= 34;
    if (win && t % 4 < 2) rect(14, 14, 6, 6, "y");
    part(() => paint([".RRR.", "RqRRR", "ooooo", "MMoMM", "MMMMM"], 14, 15));
    paint([".o.", "ooo", "o.o"], 8, 16);
    for (const x of [5, 12]) paint(["S.S", ".S.", "S.S"], x - 1, 16);
    if (!win) part(() => paint([".R.", "RqR", ".R."], Math.round(pos[0]) - 1, Math.round(pos[1]) - 1));
    else {
      sparkle(15, 13, t % 4 < 2 ? 1 : 0, "h");
      sparkle(19, 14, t % 4 < 2 ? 0 : 1, "h");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return amidakuji_8bit;
},
function(){
const electric_blanket_8bit = (() => {
  // 電気毛布　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#a3162a", R: "#d92a35", q: "#ff7a66", n: "#c2821c", o: "#ffd24a", t: "#dfae70", T: "#fff0c4", W: "#ffffff", s: "#cfd8ea", d: "#6f7999", J: "#5d5878", e: "#f07a24", E: "#ffa23c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const plaid = (x, y) => x % 5 === 3 ? "t" : y % 4 === 1 ? "q" : x % 5 < 2 ? "r" : "R";
    const fold = (x, y, w, h) => part(() => {
      rect(x + 1, y, w - 2, h, plaid);
      rect(x, y + 1, w, h - 2, plaid);
    });
    fold(2, 15, 14, 5);
    fold(3, 11, 13, 5);
    fold(2, 8, 13, 4);
    part(() => rect(3, 10, 11, 1, (x) => x % 2 ? "T" : "t"));
    part(() => {
      line(15, 18, 17, 19, "J");
      line(17, 19, 19, 17, "J");
    });
    const on = f % 16 < 12;
    part(() => {
      paint([".WW.", "WWWW", "WWWW", "WddW", "WWWs", "WWss", ".ss."], 16, 10);
      rect(17, 11, 2, 2, on ? "e" : "n");
      if (on) put(17, 11, "o");
    });
    if (on) { glint(16, 9, "E"); glint(19, 9, "E"); }
    for (let i = 0; i < 3; i++) {
      const rise = Math.floor(((f + i * 5) % 12) / 6);
      for (let k = 0; k < 5; k++) {
        const y = 6 - k - rise;
        const dx = Math.round(0.8 * Math.sin((k + f / 6) * 1.6 + i));
        glint(5 + i * 4 + dx, y, k < 2 ? "e" : k < 4 ? "E" : "o");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return electric_blanket_8bit;
},
function(){
const mosquito_zapper_8bit = (() => {
  // 電撃殺虫灯　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", S: "#9fa9c4", k: "#2a2636", j: "#403b53", J: "#5d5878", c: "#4d9eee", C: "#a4daff", u: "#5a2f9c", U: "#ab72f4", v: "#d8b8ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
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
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const p = Math.sin(ph * 4) > 0;
    paint([".SS.", "S..S", ".SS."], 9, 1);
    part(() => {
      rect(5, 7, 13, 10, "u");
      rect(p ? 6 : 7, 8, p ? 11 : 9, 8, "U");
    });
    part(() => {
      for (const x of [7, 13]) {
        rect(x, 8, 3, 8, p ? "v" : "U");
        rect(x + 1, 8, 1, 8, p ? "W" : "v");
      }
    });
    for (const x of [5, 11, 17]) line(x, 7, x, 16, "k");
    line(5, 12, 17, 12, "j");
    part(() => {
      poly([[9, 3], [14, 3], [20, 7], [3, 7]], (x, y) => x < 9 ? "J" : "j");
      rect(3, 6, 17, 1, "J");
    });
    part(() => {
      rect(4, 17, 15, 2, "j");
      rect(4, 17, 15, 1, "J");
      rect(7, 19, 9, 1, "k");
    });
    const s = f % 12;
    if (s < 4) {
      const n = Math.floor(f / 12);
      const bx = [7, 15, 8, 14][n], by = [10, 13, 14, 9][n];
      for (const q of [[-1, -3], [0, -2], [0, -1], [-1, 0], [0, 0], [1, 1], [0, 2], [1, 3]]) glint(bx + q[0], by + q[1], s < 2 ? "W" : "C");
      sparkle(bx, by, s < 2 ? 3 : 1, "c");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mosquito_zapper_8bit;
},
function(){
const water_flosser_8bit = (() => {
  // 口腔洗浄器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", s: "#cfd8ea", S: "#9fa9c4", d: "#6f7999", b: "#27449a", B: "#356ccc", c: "#4d9eee", C: "#a4daff", a: "#48bccb", A: "#d6fffa", G: "#2f8a44", L: "#a8e070" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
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
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    // 水タンク
    part(() => {
      rect(3, 5, 7, 8, "C");
      const wl = 7 + Math.round(Math.sin(f * TAU / 24) * 0.6 + 0.2);
      rect(3, wl, 7, 13 - wl, (x, y) => y === wl ? "A" : x > 7 ? "B" : "c");
      rect(4, 6, 1, 5, "W");
      for (let i = 0; i < 2; i++) {
        const y = 12 - Math.floor(((f + i * 24) % 48) / 10);
        if (y > wl) put(6 + i * 2, y, "A");
      }
    });
    part(() => rect(3, 3, 7, 2, "W"));
    part(() => {
      rect(2, 13, 9, 7, "W");
      rect(2, 18, 9, 2, "s");
      rect(3, 14, 7, 1, "c");
      paint([".SS.", "SbbS", ".SS."], 4, 15);
      put(9, 16, f % 16 < 10 ? "L" : "G");
    });
    // ホースとノズル
    line(11, 18, 12, 19, "S"); line(12, 19, 13, 19, "d"); line(13, 19, 14, 18, "S");
    part(() => {
      rect(13, 10, 3, 8, (x) => x === 13 ? "W" : x === 14 ? "s" : "S");
      rect(13, 12, 3, 1, "B");
      put(14, 15, "d");
    });
    part(() => {
      rect(13, 8, 3, 2, "S");
      line(14, 8, 14, 5, "s");
      line(14, 5, 15, 4, "s");
      put(16, 4, "S");
    });
    const jet = [4, 4, 5, 6];
    for (let i = 0; i < 4; i++) {
      const k = (i - f + 96) % 3;
      glint(17 + i, jet[i], k ? "a" : "c");
      glint(17 + i, jet[i] + 1, k === 1 ? "C" : "a");
    }
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 4) % 12;
      const x = [18, 18, 19][i], y = [10, 14, 17][i];
      if (t < 4) sparkle(x, y, 1, "a");
      else if (t < 8) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) glint(x + q[0], y + q[1], "c");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return water_flosser_8bit;
},
function(){
const coconut_water_8bit = (() => {
  // ココナッツジュース　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", R: "#d92a35", o: "#ffd24a", t: "#dfae70", T: "#fff0c4", W: "#ffffff", a: "#48bccb", A: "#d6fffa", g: "#1d6038", G: "#2f8a44", l: "#5ab84c", L: "#a8e070", p: "#cf4a86", P: "#ffa4c6" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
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
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const d = Math.round(0.8 * Math.sin(ph * 2));
    part(() => {
      ell(11 + d, 13.5, 7.5, 6, (nx, ny) => nx + ny < -0.7 ? "L" : nx + ny > 0.6 ? "G" : "l");
      line(8 + d, 13, 7 + d, 17, "G");
      line(14 + d, 13, 15 + d, 17, "g");
      rect(8 + d, 19, 7, 1, "G");
    });
    part(() => {
      ell(11 + d, 9, 5, 2, "T");
      rect(8 + d, 9, 7, 1, "A");
      rect(9 + d, 10, 5, 1, "t");
    });
    // 縞ストロー
    const run = (f * 2) % 24;
    part(() => {
      const path = [[11, 9], [12, 8], [12, 7], [13, 6], [13, 5], [14, 4], [15, 3], [16, 2], [17, 2], [18, 2]];
      path.forEach((q, i) => {
        const u = i * 2.4;
        const c = Math.abs(u - run) < 3 ? "a" : i % 3 === 0 ? "W" : "R";
        put(q[0] + d, q[1], c);
        if (i < 7) put(q[0] + 1 + d, q[1], c);
      });
    });
    // 蘭の花
    part(() => {
      paint(["..l", ".lL", "lG."], 2 + d, 12);
      paint([
        "..PP..",
        ".PPPP.",
        "PPpoPP",
        "PPooPP",
        ".PpPp.",
        ".PP.PP"
      ].map((r) => r.slice(0, 6)), 2 + d, 6);
    });
    if (f % 16 < 8) sparkle(8 + d, 15, f % 16 < 4 ? 1 : 0, "L");
    if (run > 16) sparkle(19 + d, 4, 1, "a");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return coconut_water_8bit;
}
]);
