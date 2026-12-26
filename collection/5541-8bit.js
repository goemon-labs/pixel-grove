window.pixelBatch("5541-8bit",[
function(){
const fufu_soup_8bit = (() => {
  // もちもちフフと辛味スープ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#4a2014", b: "#74341c", c: "#9c4c26", d: "#c46c36", e: "#e8985a", r: "#8c1c10", s: "#c23a18", t: "#e8601e", u: "#ff9436", m: "#c9b896", n: "#e8dcbc", o: "#fbf3da", h: "#8a4a30", i: "#b06a44", j: "#d08c60", g: "#3f8a3a", v: "#c8d4e8", w: "#eef2fa", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      ell(10.5, 12.5, 8.6, 6.8, (nx, ny, x, y) => (y < 13 ? "" : nx < -0.5 ? "d" : nx < 0.35 ? "c" : "b"));
      for (let x = 4; x < 18; x += 3) put(x, 17 - (x > 6 && x < 15 ? 0 : 1), "a");
    });
    part(() => ell(10.5, 12.8, 8.6, 3.2, "e"));
    ell(10.5, 12.8, 7.4, 2.2, "s");
    for (let x = 4; x < 18; x++) {
      const w = Math.sin(x * 0.9 + ph * 2);
      if (w > 0.6) put(x, 14, "u");
      else if (w < -0.7) put(x, 14, "r");
      if (Math.sin(x * 0.7 - ph) > 0.7) put(x, 12, "t");
    }
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    part(() => { ell(7, 11 + bob, 3.6, 3, "o"); put(6, 9 + bob, "W"); put(5, 10 + bob, "W"); rect(8, 12 + bob, 2, 1, "n"); });
    part(() => { ell(12, 13 - bob, 2.8, 2.2, "o"); put(11, 12 - bob, "W"); rect(12, 14 - bob, 2, 1, "n"); });
    put(15, 13, "g"); put(5, 14, "g");
    const t = f % 48;
    const dip = t < 12 ? 0 : t < 22 ? (t - 12) / 10 : t < 30 ? 1 : t < 40 ? 1 - (t - 30) / 10 : 0;
    const hx = 15, hy = Math.round(7 + dip * 5);
    part(() => {
      rows(["oo", "on"], hx - 1, hy);
      if (dip > 0.95 || (t >= 30 && t < 40)) rect(hx - 1, hy + 1, 2, 1, "t");
    });
    part(() => rows(["..ii", ".jji", "j.j.", "j..."], hx - 1, hy - 4));
    if (dip > 0.9) {
      const q = f % 3;
      dot(hx - 3 - q, hy + 1 - q / 2, "u"); dot(hx + 3 + q / 2, hy + 1 - q / 2, "u");
    }
    for (const [x, off] of [[4, 0], [9, 16]]) {
      const k = ((f + off) % 48) / 48;
      const len = 2 + Math.sin(k * Math.PI) * 3;
      for (let i = 0; i < len; i++) {
        const y = 7 - k * 3 - i;
        if (y >= 1) dot(x + Math.sin(y * 1.1 + ph * 2), y, i % 2 ? "v" : "w");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return fufu_soup_8bit;
},
function(){
const knife_sharpener_electric_8bit = (() => {
  // 電動の包丁研ぎ器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#22283c", b: "#3a4462", c: "#586488", d: "#8894b4", m: "#7e88a2", n: "#b4bed0", o: "#dce4f0", r: "#c4222f", s: "#ff5a48", y: "#ffc22c", z: "#fff08a", g: "#3fe070", t: "#8a7a6a", u: "#b8a894", v: "#3a86e0", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const slide = Math.sin(ph * 2);
    const bx = Math.round(slide * 2);
    part(() => {
      rect(3, 11, 16, 8, "c");
      rect(3, 11, 16, 1, "d");
      rect(3, 17, 16, 2, "b");
    });
    part(() => { rect(4, 19, 3, 1, "a"); rect(15, 19, 3, 1, "a"); });
    part(() => {
      const x = 4 + bx;
      rect(x + 1, 5, 10, 5, "o");
      rect(x, 8, 1, 2, "W");
      rect(x + 1, 6, 10, 1, "n");
      rect(x + 1, 9, 10, 1, "W");
      put(x + 1, 5, "n");
    });
    part(() => {
      rect(15 + bx, 6, 3, 3, "a");
      put(15 + bx, 6, "c"); put(16 + bx, 7, "o");
      rect(14 + bx, 5, 1, 5, "m");
    });
    part(() => { rect(3, 10, 8, 2, "n"); rect(12, 10, 7, 2, "n"); rect(3, 10, 8, 1, "o"); rect(12, 10, 7, 1, "o"); });
    part(() => {
      ell(7.5, 15, 2.8, 2.8, "u");
      const a = ph * 6 * (slide > -0.5 ? 1 : -1);
      put(7.5 + Math.cos(a) * 1.6, 15 + Math.sin(a) * 1.6, "t");
      put(7.5 - Math.cos(a) * 1.6, 15 - Math.sin(a) * 1.6, "t");
      rect(7, 15, 2, 1, "n");
    });
    rect(12, 13, 5, 2, "v"); rect(12, 13, 1 + Math.floor((f % 24) / 5), 1, "W");
    put(13, 17, f % 16 < 10 ? "g" : "a"); put(16, 17, "s");
    for (let i = 0; i < 7; i++) {
      const k = ((f * 2 + i * 5) % 12) / 12;
      const dir = i % 2 ? 1 : -1;
      const x = 7.5 + dir * (1 + k * (3 + (i % 3) * 1.5));
      const y = 10 - Math.sin(k * 2.4) * (2 + (i % 4) * 1.4) + k;
      dot(x, y, k < 0.35 ? "z" : k < 0.7 ? "y" : "s");
    }
    const gx = 5 + bx + (f % 12) * 0.8;
    if (gx < 14 + bx) spark(gx, 8, 0, "z", "W");
    if (f % 6 < 3) spark(7, 10, 1, "y", "W");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return knife_sharpener_electric_8bit;
},
function(){
const tape_glue_roller_8bit = (() => {
  // ころがすテープのり　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#3f7fb0", b: "#5cc4ec", c: "#98e2fa", d: "#d4f4ff", m: "#1d4a8c", n: "#2e6cc4", o: "#56a0ee", p: "#d8d0c0", q: "#f2ede2", r: "#fffdf6", s: "#e0567a", t: "#ff90a8", u: "#c4c9d8", v: "#8890a8", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    const pull = f < 32 ? (1 - Math.cos(f / 31 * Math.PI)) / 2 : f < 38 ? 1 : (1 - Math.cos((48 - f) / 10 * Math.PI)) / 2;
    const lift = f < 34 ? 0 : Math.round(Math.sin((f - 34) / 14 * Math.PI) * 2);
    const dx = Math.round(pull * 4);
    part(() => { rect(2, 16, 18, 4, "q"); rect(2, 16, 18, 1, "r"); rect(2, 19, 18, 1, "p"); });
    const end = f < 34 ? 5 + dx : 10;
    part(() => { rect(3, 17, end - 3, 2, "b"); rect(3, 17, end - 3, 1, "c"); });
    const X = dx, Y = -lift;
    part(() => rows(["..v", ".vu", "vuv"], 3 + X, 14 + Y));
    part(() => {
      ell(10 + X, 9 + Y, 5.4, 5.4, (nx, ny) => (nx + ny < -0.6 ? "W" : nx + ny > 0.7 ? "c" : "d"));
      line(5 + X, 14 + Y, 7 + X, 10 + Y, "d");
      line(6 + X, 14 + Y, 12 + X, 13 + Y, "c");
    });
    const spin = pull * TAU * 2.5;
    part(() => {
      ell(11 + X, 8 + Y, 3.3, 3.3, "n");
      for (let i = 0; i < 3; i++) {
        const k = spin + i * TAU / 3;
        put(11 + X + Math.cos(k) * 2, 8 + Y + Math.sin(k) * 2, "o");
      }
      put(11 + X, 8 + Y, "W");
    });
    part(() => {
      rows(["bbb", "bWb", "bbb"], 6 + X, 11 + Y);
      put(7 + X + Math.round(Math.cos(spin * 1.6)), 12 + Y + Math.round(Math.sin(spin * 1.6)), "a");
    });
    part(() => rows(["ttt..", "..sst", "....s", "....s", "....s"], 11 + X, 3 + Y));
    put(6 + X, 7 + Y, "W"); put(6 + X, 8 + Y, "W");
    if (f < 32 && f % 8 < 4) spark(3, 15, 0, "b", "W");
    if (f >= 30 && f < 40) spark(5 + dx, 14, f % 4 < 2 ? 1 : 0, "o", "W");
    if (f < 32 && pull > 0.1) { dot(2 + dx / 2, 7, "o"); dot(1 + dx / 2, 7, "o"); dot(2 + dx / 2, 10, "c"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return tape_glue_roller_8bit;
},
function(){
const speed_bump_8bit = (() => {
  // 道路の減速帯　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#3a4054", b: "#545c72", c: "#6e788e", d: "#8e98ac", e: "#b8c2d2", m: "#b47a10", n: "#eaa818", o: "#ffd42c", p: "#fff08a", s: "#1c1824", t: "#34303e", u: "#565264", r: "#c4222f", q: "#ff6a4a", v: "#dce4f0", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      rect(3, 14, 16, 1, "d");
      rect(2, 15, 18, 3, "c");
      rect(2, 18, 18, 2, "a");
      rect(2, 18, 18, 1, "e");
      for (const x of [3, 17]) rect(x, 16, 2, 1, "v");
    });
    const bumpH = (x) => {
      const h = [1, 2, 3, 4, 4, 4, 4, 4, 3, 2, 1];
      return x >= 6 && x < 17 ? h[x - 6] : 0;
    };
    part(() => {
      for (let x = 6; x < 17; x++) {
        const h = bumpH(x), black = Math.floor((x - 6) / 2) % 2;
        rect(x, 17 - h, 1, h + 1, black ? "t" : "o");
        put(x, 17 - h, black ? "u" : "p");
        put(x, 17, black ? "s" : "n");
      }
    });
    const wx = 11 - 6 * Math.cos(ph);
    const dir = Math.sin(ph) >= 0 ? 1 : -1;
    const past = (wx - 11) * dir;
    const hop = past > 2 && past < 6 ? Math.sin((past - 2) / 4 * Math.PI) * 2 : 0;
    const climb = Math.max(0, 1 - Math.abs(wx - 11) / 6.5) * 4;
    const cx = Math.round(wx);
    const cy = Math.round(13 - climb - hop);
    const rot = wx / 1.6;
    part(() => ell(cx, cy, 2.9, 2.9, "t"));
    part(() => {
      ell(cx, cy, 1.6, 1.6, "v");
      put(cx + Math.round(Math.cos(rot) * 1.4), cy + Math.round(Math.sin(rot) * 1.4), "a");
      put(cx - Math.round(Math.cos(rot) * 1.4), cy - Math.round(Math.sin(rot) * 1.4), "a");
      put(cx, cy, "r");
    });
    part(() => rows([".qqq.", "qrrrr"], cx - 2, cy - 4));
    part(() => { line(cx, cy - 4, cx, cy - 5, "e"); put(cx, cy - 6, "p"); put(cx - 1, cy - 6, "o"); });
    if (Math.abs(Math.sin(ph)) > 0.4) {
      for (let i = 0; i < 2; i++) {
        dot(cx - dir * 5, cy - 1 + i * 3, "d"); dot(cx - dir * 6, cy - 1 + i * 3, "d");
      }
    }
    if (hop > 1) spark(cx - dir * 3, 14, 1, "p", "W");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return speed_bump_8bit;
},
function(){
const roc_bird_8bit = (() => {
  // 象をつかむ巨鳥ロック　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#3a1c14", b: "#5e2e1a", c: "#854422", d: "#ac622e", e: "#d28c46", h: "#f0bc70", u: "#fff2d8", m: "#c4700e", n: "#f2a51c", o: "#ffd956", r: "#565a68", s: "#80869a", q: "#aab0c0", v: "#9cc4e8", w: "#d8ecfc", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const flap = Math.sin(ph * 2);
    const bob = Math.round(-Math.cos(ph * 2) * 0.6);
    for (const sign of [-1, 1]) {
      const X = (x) => Math.round(10.5 + sign * x);
      part(() => {
        for (let x = 3; x <= 9; x++) {
          const k = (x - 3) / 6;
          const top = Math.round(8 + bob - flap * 5 * k - k);
          const len = x === 9 ? 3 : x % 2 ? 4 : 5;
          for (let y = top; y <= top + len; y++) put(X(x - 0.5), y, y === top ? "h" : y === top + 1 ? (sign < 0 ? "e" : "d") : (x + y) % 3 === 0 ? "b" : "c");
        }
      });
    }
    part(() => rows(["cccccc", ".cbbc.", "c.cc.c"], 8, 13 + bob));
    part(() => {
      ell(10.5, 10.5 + bob, 3.4, 4, "d");
      put(9, 10 + bob, "h"); put(12, 10 + bob, "h"); put(10, 12 + bob, "h"); put(11, 12 + bob, "h");
    });
    part(() => {
      rows(["d......d", "dd.dd.dd", ".dddddd.", "dddddddd", "dddddddd", ".dddddd."], 7, 2 + bob);
    });
    rect(8, 5 + bob, 2, 2, "o"); rect(12, 5 + bob, 2, 2, "o");
    put(9, 6 + bob, "K"); put(12, 6 + bob, "K");
    rect(8, 4 + bob, 2, 1, "a"); rect(12, 4 + bob, 2, 1, "a");
    rows(["nn", "nn", "m."], 10, 6 + bob);
    put(10, 6 + bob, "o");
    part(() => {
      rows([".qqss.", "qqssss", "qssrrs", ".srrr."], 8, 15 + bob);
      put(11, 16 + bob, "r");
    });
    rect(8, 14 + bob, 1, 2, "n"); rect(13, 14 + bob, 1, 2, "n");
    put(8, 16 + bob, "o"); put(13, 16 + bob, "o");
    for (const [cx, cy, sg] of [[4, 17, 1], [17, 17, -1]]) {
      for (let i = 0; i < 9; i++) {
        const a = sg * (i * 0.5 + ph * 4);
        const rad = 1 + i * 0.18;
        dot(cx + Math.cos(a) * rad * 1.2, cy + Math.sin(a) * rad * 0.8, i < 5 ? "w" : "v");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return roc_bird_8bit;
},
function(){
const yodeler_8bit = (() => {
  // 山に響くヨーデル歌手　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#a8603c", b: "#d8885c", c: "#f4b080", d: "#ffd4a8", i: "#b86c28", g: "#1f4f2c", l: "#2f7a40", m: "#54a854", r: "#8e1424", s: "#d02432", u: "#c9c2b0", v: "#f2ede0", n: "#4a2a1c", o: "#73452a", y: "#ffcc3c", q: "#ff8aa0", w: "#3a86e0", z: "#8cd0ff", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const sing = Math.floor(f / 6) % 4;
    const open = [2, 3, 1, 2][sing];
    const bob = sing % 2 ? -1 : 0;
    part(() => { rect(5, 17, 2, 2, "b"); rect(10, 17, 2, 2, "b"); rect(4, 19, 3, 1, "n"); rect(10, 19, 3, 1, "n"); });
    part(() => { rows(["oooooooo", "ooo..ooo"], 4, 15); });
    part(() => {
      rect(5, 11 + bob, 7, 4 - bob, "v");
      rect(6, 11 + bob, 1, 4 - bob, "l"); rect(10, 11 + bob, 1, 4 - bob, "l");
      rect(6, 12 + bob, 5, 2, "l");
      put(8, 12 + bob, "y");
      rect(5, 15, 7, 1, "n"); put(8, 15, "y");
    });
    part(() => { line(4, 12 + bob, 3, 14, "v"); put(4, 15, "c"); });
    part(() => {
      ell(8.5, 7.5 + bob, 3.8, 3.6, "c");
      put(5, 6 + bob, "i"); put(5, 7 + bob, "i"); put(5, 8 + bob, "i"); put(6, 5 + bob, "i");
    });
    if (f % 48 > 20 && f % 48 < 34) { put(8, 7 + bob, "K"); put(11, 7 + bob, "K"); }
    else { rect(8, 6 + bob, 1, 2, "K"); rect(11, 6 + bob, 1, 2, "K"); }
    put(7, 8 + bob, "q"); put(12, 8 + bob, "q");
    rect(9, 9 + bob, 2, open, "r");
    part(() => {
      rows([".lllll..", ".mmllll.", "yyyyyyy.", "ggggggggg"], 4, 2 + bob);
    });
    const sw = Math.round(Math.sin(ph * 4));
    part(() => { line(5, 3 + bob, 3 + sw, 1 + bob, "v"); put(4, 2 + bob, "s"); });
    part(() => { line(12, 12 + bob, 14, 13 + bob, "v"); line(14, 13 + bob, 14, 10 + bob, "c"); put(13, 9 + bob, "d"); });
    for (let i = 0; i < 2; i++) {
      const k = ((f + i * 12) % 24) / 24;
      const r = 2 + k * 5;
      for (let a = -0.8; a <= 0.8; a += 0.2) dot(13 + Math.cos(a) * r, 9 + Math.sin(a) * r, k < 0.5 ? "y" : "i");
      const r2 = 6 - k * 4;
      for (let a = -0.6; a <= 0.6; a += 0.3) dot(20 - Math.cos(a) * r2, 16 + Math.sin(a) * r2, k > 0.5 ? "z" : "w");
    }
    const ny = Math.round(5 - (f % 24) / 8);
    part(() => rows([".ww", ".w.", "ww.", "ww."], 17, ny - 1));
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return yodeler_8bit;
},
function(){
const payment_terminal_8bit = (() => {
  // 店頭の決済端末　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", a: "#22283c", b: "#3a4462", c: "#545f84", d: "#7c88ac", e: "#b4c0dc", s: "#10303c", t: "#1d5060", g: "#149a50", h: "#3fe070", i: "#b6ffc8", m: "#b47a10", o: "#ffd956", p: "#fff2a8", u: "#1f55a8", v: "#3a86e0", w: "#8cc8ff", r: "#e8413a", y: "#ffc22c", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    const near = f < 14 ? f / 14 : f < 34 ? 1 : f < 44 ? 1 - (f - 34) / 10 : 0;
    const ease = near * near * (3 - 2 * near);
    const ok = f >= 20 && f < 40;
    part(() => {
      rect(3, 3, 9, 16, "c");
      rect(4, 2, 7, 18, "c");
      rect(3, 3, 1, 15, "d");
      rect(11, 3, 1, 15, "b");
      rect(4, 2, 7, 1, "e");
    });
    part(() => rect(4, 4, 7, 7, ok ? "i" : "s"));
    if (ok) {
      part(() => ell(7, 7, f < 22 ? 2 : 3.2, f < 22 ? 2 : 3.2, "h"));
      rows(["....W", "W..W.", ".WW.."], 5, 6);
    } else {
      rect(5, 5, 4, 1, "w"); rect(5, 7, 5, 1, "t");
      for (let i = 0; i < 3; i++) put(5 + i * 2, 9, Math.floor(f / 4) % 3 === i ? "h" : "t");
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const press = !ok && near === 0 && r === 1 && c === (f % 4 > 1 ? 1 : 0);
        const col = r === 2 ? ["r", "y", "h"][c] : press ? "W" : "e";
        put(5 + c * 2, 13 + r * 2, col);
      }
    }
    const cx = Math.round(16 - ease * 2), cy = Math.round(11 - ease * 4);
    part(() => {
      for (let j = 0; j < 8; j++) {
        const sk = Math.round((7 - j) / 4);
        rect(cx - 1 + sk - 1, cy - 1 + j, 5, 1, j === 0 ? "w" : j === 2 || j === 3 ? "a" : "v");
      }
      rect(cx - 1, cy + 4, 3, 2, "o"); put(cx, cy + 4, "p");
    });
    if (f >= 12 && f < 36) {
      for (let k = 0; k < 2; k++) {
        const t = ((f - 12 + k * 6) % 12) / 12;
        const r = 2 + t * 5;
        for (let a = -1.4; a <= 0; a += 0.25) dot(13 + Math.cos(a) * r, 7 + Math.sin(a) * r, ok ? (t < 0.5 ? "h" : "g") : (t < 0.5 ? "v" : "w"));
      }
    }
    if (ok && f < 30) {
      for (const [x, y, o] of [[2, 2, 0], [14, 18, 3], [1, 12, 5]]) {
        if ((f + o) % 8 < 5) spark(x, y, (f + o) % 8 < 2 ? 0 : 1, "h", "W");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return payment_terminal_8bit;
},
function(){
const subway_platform_8bit = (() => {
  // 地下鉄のホーム　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", a: "#8c96ac", b: "#b8c4d8", c: "#dce6f2", d: "#f6faff", n: "#0e0a18", m: "#221c34", s: "#4e586e", t: "#737e96", u: "#9ea8bc", v: "#d4dcea", y: "#e8a812", z: "#ffd83c", p: "#fff6b0", r: "#c4222f", g: "#1f8a62", h: "#38b888", q: "#1d3a68", w: "#4a86c8", x: "#a8dcff", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    part(() => {
      for (let y = 2; y < 15; y++) {
        for (let x = 2; x < 20; x++) put(x, y, y < 4 ? "s" : y % 3 === 0 || (x + (Math.floor(y / 3) % 2) * 2) % 5 === 0 ? "b" : "c");
      }
      rect(2, 5, 7, 3, "g"); rect(2, 5, 7, 1, "h"); put(3, 6, "W"); rect(5, 6, 3, 1, "d");
      for (let y = 4; y < 15; y++) {
        const inset = y === 4 ? 3 : y === 5 ? 1 : 0;
        rect(10 + inset, y, 10 - inset * 2, 1, y < 7 ? "m" : "n");
      }
    });
    const t = (f + 32) % 48;
    let tx = 99;
    if (t >= 12 && t < 28) { const k = (t - 12) / 16; tx = 20 - (1 - (1 - k) * (1 - k)) * 16; }
    else if (t >= 28 && t < 38) tx = 4;
    else if (t >= 38) { const k = (t - 38) / 10; tx = 4 - k * k * 18; }
    if (t < 16) {
      const lx = Math.round(16 - t * 0.1);
      put(lx - 2, 11, "p"); put(lx + 1, 11, "p");
      if (t > 7) { spark(lx - 2, 11, 1, "z", "W"); spark(lx + 1, 11, t > 11 ? 1 : 0, "z", "W"); }
    }
    if (tx < 20) {
      const X = Math.round(tx);
      const open = t >= 28 && t < 38 ? Math.min(1, t - 28, 37 - t) : 0;
      part(() => {
        for (let y = 6; y < 15; y++) {
          for (let x = Math.max(2, X); x < 20; x++) {
            const u = x - X;
            if (u < 2 && y < 8 - u) continue;
            let c = y < 7 ? "u" : y === 7 ? "W" : y === 12 ? "r" : y > 13 ? "s" : "v";
            if (y > 7 && y < 11 && u > 0 && u < 3) c = y === 8 && u === 1 ? "x" : "q";
            const du = (u - 4) % 7;
            if (u >= 4 && du < 3 && y > 8 && y < 14) c = open && du === 1 ? "p" : y < 11 ? "w" : "u";
            if (u >= 4 && du >= 4 && du < 6 && y > 8 && y < 11) c = "q";
            put(x, y, c);
          }
        }
      });
      put(X + 1, 11, "p");
    }
    part(() => {
      rect(2, 15, 18, 1, "v");
      rect(2, 16, 18, 1, "z");
      for (let x = 3; x < 20; x += 2) put(x, 16, "y");
      rect(2, 17, 18, 2, "u");
      rect(2, 19, 18, 1, "t");
      for (let x = 5; x < 20; x += 5) { put(x, 17, "a"); put(x - 1, 18, "a"); }
    });
    part(() => { rect(4, 2, 1, 13, "a"); rect(3, 14, 3, 2, "t"); });
    put(18, 3, t >= 28 && t < 38 && t % 4 < 2 ? "p" : "r");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return subway_platform_8bit;
},
function(){
const braided_river_8bit = (() => {
  // 網目の礫の川　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#4a3a34", b: "#6e5848", c: "#8c7460", r: "#6c7080", s: "#8c909e", t: "#a8acb8", u: "#c8ccd4", m: "#2a78b4", n: "#46a8dc", o: "#78d0f4", p: "#baf0ff", g: "#3f6b34", h: "#649a44", i: "#9cc85c", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  const inside = (x, y) => Math.pow(Math.abs((x - 10.5) / 9), 2.4) + Math.pow(Math.abs((y - 9.5) / 8), 2.4) <= 1;
  const chans = [
    (y) => 10.5 + Math.sin(y * 0.55 + 0.3) * 5.5,
    (y) => 10.5 - Math.sin(y * 0.55 + 0.6) * 5,
    (y) => 11 + Math.sin(y * 0.4 + 3.6) * 7
  ];
  const water = (x, y) => inside(x, y) && chans.some((fn, i) => Math.abs(x - fn(y)) <= (i < 2 ? 1.05 : 0.5));

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          if (inside(x, y)) {
            const hs = (x * 37 + y * 91 + x * y * 7) % 17;
            put(x, y, hs < 2 ? "r" : "s");
          } else if (inside(x, y - 1) || inside(x, y - 2)) put(x, y, (x * 3 + y) % 5 === 0 ? "a" : "b");
        }
      }
    });
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!water(x, y)) continue;
        const k = (((y - f + Math.floor(x / 2) * 2) % 8) + 8) % 8;
        put(x, y, k < 2 ? "p" : k < 4 ? "o" : "n");
      }
    }
    for (let x = 2; x < 20; x++) {
      let low = 0;
      for (let y = 1; y < S - 1; y++) if (inside(x, y)) low = y;
      if (low && water(x, low)) {
        for (let y = low + 1; y <= low + 2; y++) put(x, y, (((y - f + x) % 4) + 4) % 4 < 1 ? "p" : "o");
      }
    }
    part(() => { rows(["ih", "hg"], 2, 8); });
    part(() => { rows(["ih", "hg"], 17, 5); });
    part(() => { rows(["ih.", "hgg"], 12, 14); });
    chans.forEach((fn, i) => {
      const y = 2 + Math.floor(((f + i * 16) % 48) / 3);
      const x = Math.round(fn(y));
      if (inside(x, y)) spark(x, y, (f + i * 13) % 6 < 3 ? 1 : 0, "p", "W");
    });
    for (let i = 0; i < 4; i++) {
      const k = ((f * 2 + i * 6) % 24) / 24;
      dot(6 + i * 3 + Math.sin(ph + i), 17 + k * 3, i % 2 ? "o" : "p");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return braided_river_8bit;
},
function(){
const honeycomb_pom_8bit = (() => {
  // 蜂の巣紙のぽんぽん　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#8c1c5c", b: "#c02c78", c: "#ec4c94", d: "#ff7cb0", e: "#ffaccc", h: "#ffdcea", m: "#b47a10", n: "#eaa818", o: "#ffd956", p: "#fff2a8", w: "#3a86e0", g: "#38b888", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    let o = 1;
    if (f >= 24 && f < 30) o = 1 - (f - 23) / 6;
    else if (f >= 30 && f < 34) o = 0;
    else if (f >= 34 && f < 44) {
      const k = (f - 33) / 10;
      o = 1 - Math.pow(1 - k, 2);
    }
    const sway = Math.round(Math.sin(f * TAU / 24));
    const cx = 10.5 + sway, cy = 11.5;
    const R = 7, rx = Math.max(1.5, R * o), ry = R - (1 - o) * 0.6;
    line(10, 2, Math.round(cx - 0.5), cy - ry, "n");
    part(() => rect(10, 1, 2, 2, "o"));
    if (o > 0.08) {
      part(() => {
        ell(cx, cy, rx, ry, (nx, ny, x, y) => {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let tone = v > 0.85 ? 4 : v > 0.55 ? 3 : v > 0.2 ? 2 : v > -0.15 ? 1 : 0;
          const u = x - sway;
          if (y % 2 === 0 && (u + (y % 4 ? 2 : 0)) % 4 < 2) tone = Math.max(0, tone - 2);
          else if (y % 2 && (u + (y % 4 > 1 ? 1 : 3)) % 4 === 0) tone = Math.min(5, tone + 1);
          return "abcdeh"[tone];
        });
      });
    }
    if (o < 0.5) {
      part(() => {
        const gap = o < 0.1 ? 2 : rx;
        for (const s of [-1, 1]) rect(cx - 0.5 + s * gap + (s < 0 ? -1 : 1), cy - ry + 1, 2, 2 * ry - 1, s < 0 ? "o" : "n");
        if (o < 0.1) for (let y = Math.round(cy - ry) + 1; y < cy + ry; y++) rect(cx - 1.5, y, 4, 1, ["d", "c", "b"][y % 3]);
      });
    }
    part(() => rect(cx - 2, cy - ry - 0.5, 4, 1, "o"));
    part(() => rect(cx - 1.5, cy + ry, 3, 1, "n"));
    put(cx - 0.5 + Math.round(Math.sin(f * TAU / 24 - 1)), cy + ry + 1, "m");
    if (f >= 40 || f < 3) {
      const r = f >= 40 ? f - 39 : f + 9;
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.5;
        const x = cx + Math.cos(a) * (8 + r * 0.15), y = cy + Math.sin(a) * (8 + r * 0.1);
        spark(x, y, r < 4 ? 1 : 0, ["o", "w", "g", "d"][i % 4], "W");
      }
    } else {
      for (const [x, y, off] of [[3, 4, 0], [18, 6, 8], [3, 17, 14], [18, 17, 4]]) {
        if ((f + off) % 20 < 6) spark(x, y, (f + off) % 20 < 3 ? 0 : 1, "o", "W");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return honeycomb_pom_8bit;
}
]);
