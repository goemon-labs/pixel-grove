window.pixelBatch("4111-8bit",[
function(){
const echidna_animal_8bit = (() => {
  // ハリモグラ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, f: "#764628", F: "#996234", d: "#4a2a1c", t: "#d29a5e", T: "#b07442", s: "#f8e094", S: "#fff6cc", q: "#a87838", w: "#ffffff", p: "#ff8d69", r: "#ec5c80", n: "#1c1014" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    const b = Math.sin(t * 2) > 0.3 ? 1 : 0;
    for (const [x, y] of [[2, 14], [2, 11], [3, 8], [5, 6], [8, 5], [11, 5], [14, 6]]) {
      put(x, y - (y < 9 ? b : 0), "S"); put(x + 1, y + 1 - (y < 9 ? b : 0), "s");
    }
    ell(8.5, 13, 6.2, 5.2 + b * 0.4, "f");
    for (const [x, y] of [[5, 9], [8, 8], [11, 8], [3, 12], [6, 12], [9, 11], [12, 11], [4, 15], [7, 15], [10, 14]]) {
      put(x, y - b, "S"); put(x + 1, y + 1 - b, "s"); put(x + 2, y + 2 - b, "q");
    }
    for (const x of [5, 11]) { rect(x, 17, 3, 2, "d"); put(x, 19, "s"); put(x + 2, 19, "s"); }
    const tw = (f % 24) < 12 ? [0, 0, 0, 1][Math.floor(f / 3) % 4] : 0;
    paint([".KTK...", "KTtttK.", "KtwKtTK", "KtKKtttT", "KTpptTTT", ".KTTTK.."], 11, 8);
    rect(17, 12 + tw, 2, 2, "T"); put(19, 12 + tw, "n"); put(19, 13 + tw, "n");
    const q = f % 24;
    if (q > 8 && q < 22) {
      const L = Math.round(Math.sin((q - 8) / 14 * Math.PI) * 4);
      for (let i = 1; i <= L; i++) put(18 - (i > 2 ? i - 2 : 0), 13 + tw + Math.min(i, 3), "r");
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return echidna_animal_8bit;
},
function(){
const kinkajou_8bit = (() => {
  // キンカジュー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, h: "#d4842a", H: "#ffc866", d: "#a95e1c", c: "#ffdca0", C: "#fff0c8", b: "#8a4a24", B: "#5e2e1e", g: "#3a9a44", G: "#8ad860", w: "#ffffff", r: "#ec5c80", n: "#8a3440", p: "#ff9c88" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    rect(2, 3, 18, 2, "b"); line(3, 4, 8, 4, "B"); line(13, 3, 18, 3, "B");
    paint(["Gg.", "ggg"], 2, 5); paint(["gG", "gg."], 17, 2);
    const s = Math.round(Math.sin(t));
    paint([".HHh.", "Hh.hh", "hK..hh", "hh..hh", ".h..hd", "....hd", "...hd."], 9, 2);
    const bx = 7 + s;
    paint([".KKKKK.", "KhhhhhK", "KhcccdK", "KhcccdK", "KhhcddK"], bx, 8);
    put(bx - 1, 10, "h"); put(bx - 2, 11, "c"); put(bx + 7, 10, "h"); put(bx + 8, 11, "c");
    paint([
      "..KKKKKKK..",
      "KKHhhhhhhKK",
      "KpHhhhhhhpK",
      "KHhKKhKKhhK",
      "KhhKwhKwhdK",
      ".KccKKKcdK.",
      ".KcccnccdK.",
      "..KKKKKKK.."
    ], 5 + s, 11);
    if (f % 24 > 20) for (const x of [8, 11]) { put(x + s, 14, "K"); put(x + 1 + s, 14, "K"); put(x + s, 15, "h"); put(x + 1 + s, 15, "h"); }
    const q = (f % 24) / 24, L = Math.sin(q * TAU);
    if (L > 0.2) { put(10 + s, 18, "r"); if (L > 0.7) put(11 + s, 19, "r"); }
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return kinkajou_8bit;
},
function(){
const slow_loris_8bit = (() => {
  // スローロリス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, l: "#bb9068", L: "#dab48a", d: "#93684a", e: "#5a2e1c", c: "#fff0d8", C: "#e8c8a0", p: "#eaa084", b: "#8a4a24", B: "#5e2e1e", g: "#3a9a44", G: "#8ad860", w: "#ffffff", o: "#ffb52e", n: "#8a3a44" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    rect(2, 17, 18, 2, "b"); line(2, 18, 9, 18, "B"); line(13, 17, 19, 17, "B");
    paint(["Gg.", ".gg"], 2, 19); paint(["gG", "g."], 18, 15);
    const br = Math.sin(t * 2) > 0.5 ? 1 : 0;
    ell(10.5, 13.5 - br * 0.3, 6, 4.4 + br * 0.3, "l");
    ell(10.5, 14.5, 3, 3, "C");
    for (const x of [4, 14]) { rect(x, 13, 3, 4, "d"); rect(x, 17, 3, 1, "p"); put(x, 18, "p"); put(x + 2, 18, "p"); }
    const s = Math.round(1.3 * Math.sin(t));
    const hx = 4 + s;
    paint([
      ".KK.......KK.",
      "KlpKKKKKKKplK",
      "KlLLLLcLLLLlK",
      ".KeeeLcLeeeK.",
      "KeeeeecceeeeK",
      "KeeeeecceeeeK",
      "KLeeecccceeLK",
      "KlLcccnccclLK",
      ".KlccKcKcclK.",
      "..KKKKKKKKK.."
    ], hx, 2);
    const blink = f >= 20 && f < 30;
    for (const x of [hx + 2, hx + 9]) {
      if (!blink) { put(x, 6, "w"); put(x + 1, 6, "K"); put(x, 7, "K"); put(x + 1, 7, "o"); }
      else if (f > 21 && f < 28) { put(x - 1, 6, "c"); put(x, 7, "c"); put(x + 1, 7, "c"); put(x + 2, 6, "c"); }
      else { put(x, 7, "K"); put(x + 1, 7, "K"); }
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return slow_loris_8bit;
},
function(){
const african_wild_dog_8bit = (() => {
  // リカオン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, t: "#d89830", T: "#f0bc50", d: "#9a6a20", k: "#2e2028", K2: "#46323a", w: "#ffffff", p: "#b07868", y: "#ffe070", r: "#ff80a0", n: "#000000" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    const wag = Math.round(1.4 * Math.sin(t * 3));
    paint([".tt", "tt.", "tk.", "kk."], 2, 9);
    put(2 + Math.max(0, wag), 13, "w"); put(3 + Math.max(0, wag), 13, "w"); put(2 + Math.max(0, wag), 14, "w"); put(2 + wag, 15, "w");
    for (const x of [7, 12]) { rect(x, 15, 2, 4, "d"); put(x + 2, 18, "d"); }
    ell(8.5, 12.5, 5.2, 3.2, "t");
    paint([".kk..w", "kkk.ww", ".k..tk", "..kk.k"], 4, 10);
    for (const x of [3, 15]) { rect(x, 15, 2, 2, "t"); put(x, 16, "k"); rect(x, 17, 2, 2, "t"); put(x + 2, 18, "t"); put(x, 17, "w"); }
    const b = Math.sin(t * 2) > 0.5 ? 1 : 0;
    const q = f % 24;
    const l = q < 8 ? Math.round(Math.sin(q / 8 * Math.PI)) : 0;
    const r = q >= 12 && q < 20 ? Math.round(Math.sin((q - 12) / 8 * Math.PI)) : 0;
    const ear = (x, y) => paint([".KK.", "KppK", "KppK", "KkpK"], x, y);
    ear(8 - l, 2 + b + l); ear(15 + r, 2 + b + r);
    paint([
      "..KKKKKK...",
      ".KTTkkTTK..",
      "KTttkktttK.",
      "KTtKyttttKK",
      "KtttkkkkknK",
      "KwttkkkkkkK",
      ".KwttKKKKK.",
      "..KKKK....."
    ], 9, 5 + b);
    put(13, 8 + b, "w"); put(14, 8 + b, "n");
    if (q > 14) put(18, 11 + b, "r");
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return african_wild_dog_8bit;
},
function(){
const flying_fox_bat_8bit = (() => {
  // オオコウモリ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, w: "#3a2c46", W: "#6c567a", b: "#633a30", B: "#82503c", d: "#2a1618", o: "#fa9422", O: "#ffd878", r: "#e03458", R: "#ff8a8a", m: "#8a4a24", g: "#3a9a44", e: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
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
        if (inside) put(x, y, c);
      }
    }
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    rect(2, 2, 18, 2, "m");
    paint(["gg", ".g"], 2, 4); paint(["gg", "g."], 18, 4);
    const o = (1 - Math.cos(t)) / 2;
    if (o >= 0.25) {
      const w = 6 + Math.round(3 * o);
      for (const d of [-1, 1]) {
        const X = (v) => 10.5 + d * v;
        poly([[X(1), 5], [X(w - 1), 5], [X(w + 0.4), 14], [X(w - 2), 11.5], [X(w - 3), 13.5], [X(1), 11]], "w");
        line(X(2), 6, X(w - 1), 6, "W"); line(X(w - 2), 7, X(w - 1), 12, "W"); line(X(3), 7, X(w - 3), 11, "W");
      }
    }
    put(8, 4, "b"); put(8, 5, "b"); put(13, 4, "b"); put(13, 5, "b");
    ell(10.5, 8, 2.6, 3.4, "b");
    rect(8, 9, 6, 3, "o"); put(9, 9, "O"); put(10, 9, "O");
    if (o < 0.25) for (const x of [5, 14]) { paint([".w.", "wWw", "wWw", "wWw", "wWw", "wwW", ".ww", ".w."], x, 6, x > 10); }
    const bite = f % 12 < 6 ? 0 : 1;
    paint([
      ".KooooooK.",
      "KoBBBBBBoK",
      "KBeKBBeKBK",
      "KBKKBBKKBK",
      ".KBBddBBK.",
      "KRKBddBKRK",
      "KK.KKKK.KK"
    ], 6, 10 + bite);
    paint([".rrr.", "rRrrr", ".rrr."], 8, 17);
    if (f >= 6) put(9, 17, "O");
    if (bite) { fx(6, 18, "#ffb844"); fx(15, 18, "#ffb844"); }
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return flying_fox_bat_8bit;
},
function(){
const cassowary_8bit = (() => {
  // ヒクイドリ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, k: "#1e1a2c", j: "#48445e", h: "#66627e", n: "#2a86e8", N: "#a0dcff", r: "#d02432", c: "#a87034", C: "#d09c54", g: "#8e8070", G: "#6a5e50", y: "#ffb52e", b: "#8a8088", d: "#c4ac88" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    const dx = Math.round(1.4 * Math.sin(t));
    const step = Math.max(0, Math.sin(t * 2));
    const sx = Math.round(step * 2), sy = Math.round(step * 2);
    line(10, 15, 11 + sx, 19 - sy, "G"); line(11, 15, 12 + sx, 19 - sy, "G"); put(13 + sx, 19 - sy, "G");
    line(6, 15, 6, 19, "g"); line(7, 15, 7, 19, "g"); put(8, 19, "g"); put(9, 19, "g"); put(5, 19, "g");
    ell(7.5, 12, 5.5, 4.4, "k");
    put(2, 13, "k"); put(2, 14, "k"); put(3, 16, "k");
    for (const [x, y] of [[4, 10], [7, 9], [5, 13], [9, 11], [3, 12], [8, 14]]) { put(x, y, "h"); put(x - 1, y + 1, "j"); }
    const hx = 14 + dx;
    line(11, 10, hx - 1, 7, "n"); line(12, 11, hx, 7, "n"); line(11, 9, hx - 1, 6, "n");
    paint([".CC.", "CccK", "KccK"], hx - 2, 2);
    paint(["nNnK..", "nKynbb", "nnnnKbb"], hx - 2, 5);
    const w = Math.round(0.8 * Math.sin(t * 2));
    put(hx, 8, "r"); put(hx + 1, 8, "r"); put(hx + 1 + w, 9, "r"); put(hx + 1 + w, 10, "r"); put(hx + w, 9, "r");
    if (step > 0.1 && step < 0.5) { fx(16, 19, "#c4ac88"); fx(18, 18, "#c4ac88"); fx(3, 19, "#c4ac88"); }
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return cassowary_8bit;
},
function(){
const albatross_8bit = (() => {
  // アホウドリ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, w: "#ffffff", s: "#c4cee6", v: "#9aa6c6", k: "#262032", j: "#564c66", p: "#ffa8b4", P: "#e87890", t: "#f0d0a0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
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
        if (inside) put(x, y, c);
      }
    }
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    const by = Math.round(1.4 * Math.sin(t));
    const roll = Math.round(Math.sin(t + 1));
    const flap = Math.round(Math.sin(t * 2) * 0.6);
    const y = 9 + by;
    for (const d of [-1, 1]) {
      const X = (v) => 10.5 + d * v;
      const tip = d * roll + flap;
      poly([[X(1), y - 1], [X(4), y - 3], [X(7), y - 2 + tip], [X(9.4), y + 2 + tip], [X(6), y + 1 + tip * 0.5], [X(1), y + 4]], "w");
      line(X(2), y + 2, X(5), y, "s");
      poly([[X(6), y - 2.4 + tip * 0.8], [X(7), y - 2 + tip], [X(9.4), y + 2 + tip], [X(6.5), y + 1 + tip * 0.6]], "j");
    }
    paint(["wwwww", "swwws", ".www.", "kkkkk", "k.k.k"], 8, y + 4);
    ell(10.5, y + 2.5, 2.8, 3.4, "w");
    paint([
      ".KKKK.",
      "KwwwwK",
      "wKwwKw",
      "KwwppK",
      ".KswPPK",
      "..KKKtK"
    ], 8, y - 4);
    const q = (f * 2) % 24;
    for (const [x0, wy, o] of [[19, 2, 0], [8, 3, 12], [18, 19, 6], [6, 18, 18]]) {
      const x = x0 - ((q + o) % 24) / 4;
      fx(x, wy, "#7fb4e8"); fx(x + 1, wy, "#7fb4e8"); fx(x + 2, wy, "#b8d8f8");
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return albatross_8bit;
},
function(){
const rock_ptarmigan_8bit = (() => {
  // ライチョウ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, w: "#ffffff", p: "#ecedf8", v: "#a4a8c4", s: "#d8e6fa", S: "#8fa8d4", r: "#d02432", k: "#2e2238", e: "#000000" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f, t) {
    ell(10.5, 18, 8.6, 1.8, "s");
    ell(6, 17.5, 3.5, 1.5, "s");
    const q = f % 24, sh = q < 12 ? (q % 2 ? 1 : 0) : 0, puff = q < 16 ? Math.sin(q / 16 * Math.PI) : 0;
    paint(["kk.", ".kk", "..k"], 2 + sh, 10);
    ell(8.5 + sh, 13 - puff * 0.3, 5.5 + puff * 0.7, 4.2 + puff * 0.5, "w");
    ell(12 + sh, 11.5, 3.6 + puff * 0.5, 4 + puff * 0.5, "w");
    const hy = 4 - Math.round(puff);
    ell(13 + sh, hy + 3.5, 3.4, 3.2, "w");
    paint(["KKKKK", "vvvvv.", ".pvvp"], 5 + sh, 11);
    line(7 + sh, 15, 11 + sh, 15, "v"); put(12 + sh, 14, "p"); put(9 + sh, 9, "p");
    put(13 + sh, hy + 2, "r"); put(14 + sh, hy + 1, "r"); put(15 + sh, hy + 2, "r"); put(14 + sh, hy + 2, "r");
    put(14 + sh, hy + 3, "e"); put(13 + sh, hy + 3, "k"); put(12 + sh, hy + 4, "k");
    put(16 + sh, hy + 3, "k"); put(17 + sh, hy + 4, "k"); put(16 + sh, hy + 4, "k");
    ell(8, 17.5, 3, 1, "s"); ell(14, 17.5, 3, 1, "s"); put(9, 16, "w"); put(13, 16, "w");
    line(4, 19, 16, 19, "S");
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 4) % 24) / 24, d = i % 2 ? 1 : -1;
      fx(10.5 + d * (6 + p * 3), 14 - Math.sin(p * Math.PI) * (3 + i / 2) + p * 2, i % 3 ? "#ffffff" : "#8fa8d4");
    }
    for (let i = 0; i < 4; i++) {
      const x = [2, 6, 18, 3][i], y = 1 + ((f / 4 + i * 5) % 9);
      fx(x, y, "#b4c8ea");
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return rock_ptarmigan_8bit;
},
function(){
const comb_jelly_8bit = (() => {
  // クシクラゲ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, 0: "#ff4a6a", 1: "#ff9a28", 2: "#ffe438", 3: "#58e060", 4: "#28d8e8", 5: "#4a80ff", 6: "#b060ff", 7: "#ff60c8", a: "#98d6e8", b: "#b8ecf2", c: "#dcfafa", p: "#ffc4d4", P: "#f298b8", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    const by = Math.round(Math.sin(t));
    const cy = 9.5 + by;
    const sw = Math.round(Math.sin(t));
    for (const d of [-1, 1]) {
      fx(10.5 + d * 2.5, cy + 8, "#9cc8f0"); fx(10.5 + d * 3.5 + sw, cy + 9, "#9cc8f0"); fx(10.5 + d * 3.5 - sw, cy + 10, "#9cc8f0");
    }
    ell(10.5, cy, 6.2, 7.2, "a");
    ell(10.5, cy + 0.5, 4.8, 5.8, "b");
    ell(10.5, cy + 1, 2.6, 3.8, "c");
    rect(10, cy + 1, 2, 4, "P"); rect(10, cy + 2, 2, 2, "p");
    const cols = [[-5, -2.5], [-2, -0.9], [2, 0.9], [5, 2.5]];
    cols.forEach(([far, near], r) => {
      for (let i = 0; i < 11; i++) {
        const v = (i - 5) / 5.6;
        const k = Math.min(1, Math.sqrt(Math.max(0, 1 - v * v)) * 1.15);
        const x = Math.round(10.5 + (far > 0 ? 1 : -1) * Math.abs(far) * k + (far > 0 ? -0.1 : 0.1));
        const y = Math.round(cy + i - 5);
        const hue = String((i + Math.floor(f / 2) + r * 2) % 8);
        if ((i * 2 + f + r * 3) % 12 < 8) put(x, y, hue);
      }
    });
    put(7, 5 + by, "w"); put(8, 4 + by, "w");
    rect(10, cy - 7, 2, 1, "c");
    const gl = [[3, 3], [18, 5], [3, 16], [18, 15]];
    gl.forEach(([x, y], i) => glint(x, y, Math.sin(t * 2 + i * 1.6), "#28d8e8"));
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return comb_jelly_8bit;
},
function(){
const orchid_mantis_8bit = (() => {
  // ハナカマキリ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, K: "#b4507e", a: "#ffaec6", A: "#ec80a4", b: "#ffd8e4", w: "#ffffff", v: "#f0c4d4", m: "#c23c74", M: "#8a2c58", g: "#3a9a44", y: "#ffc531" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    const s = Math.round(1.3 * Math.sin(t));
    ell(4.5, 14.5, 2.8, 1.8, "a"); ell(16.5, 14.5, 2.8, 1.8, "a");
    ell(5.5, 17.5, 3, 1.7, "a"); ell(15.5, 17.5, 3, 1.7, "a");
    ell(10.5, 17.8, 3.2, 1.6, "b");
    line(3, 14, 8, 16, "A"); line(18, 14, 13, 16, "A"); line(5, 18, 8, 17, "A"); line(16, 18, 13, 17, "A");
    rect(9, 16, 4, 1, "y"); put(10, 19, "g"); put(11, 19, "g");
    const bx = Math.round(s / 2);
    paint(["a....", "aaa..", ".Aaa.", "..Aaa"], 3 + bx, 8);
    for (const d of [-1, 1]) {
      const X = (v) => (d < 0 ? 10 - v : 11 + v);
      line(X(1) + bx, 12, X(4) + bx, 11, "w"); line(X(4) + bx, 11, X(4) + bx, 12, "a"); line(X(4), 13, X(6), 15, "v");
    }
    ell(10.5 + bx, 12.5, 2.6, 2.8, "w"); rect(10 + bx, 14, 2, 2, "v"); put(10 + bx, 12, "a"); put(11 + bx, 13, "a");
    for (const d of [-1, 1]) {
      paint(["ww..", "wwv.", ".avw", "..aa"], d < 0 ? 5 + s : 13 + s, 10, d > 0);
    }
    const tip = Math.round(Math.sin(t * 2));
    line(9 + s, 4, 7 + s + tip, 2, "M"); line(12 + s, 4, 14 + s + tip, 2, "M");
    paint([
      ".....a.....",
      ".mm.waw.mm.",
      "mwmwwwwwmwm",
      "mMmwwwwwmMm",
      "....wMw....",
      "....www...."
    ], 5 + s, 4);
    glint(3, 4, Math.sin(t * 2), "#ec80a4");
    glint(18, 8, Math.sin(t * 2 + 2.6), "#ec80a4");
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
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return orchid_mantis_8bit;
}
]);
