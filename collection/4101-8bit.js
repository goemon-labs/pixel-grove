window.pixelBatch("4101-8bit",[
function(){
const chicken_nuggets_8bit = (() => {
  // チキンナゲット　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, n: "#e08c28", o: "#f9b443", h: "#ffd978", d: "#b9631a", r: "#d02432", R: "#ff6a58", m: "#7c1220", y: "#ffc531", Y: "#fff09a", w: "#ffffff", s: "#c8d0e2" };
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
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    const nug = (x, y) => paint([".hoo.", "hoonn", "onnnd", ".ndd."], x, y);
    rect(3, 10, 8, 2, "m");
    nug(2, 7); nug(7, 8); nug(4, 5);
    poly([[2, 11], [4, 13], [9, 13], [11.5, 11], [10, 19.4], [3.5, 19.4]], "r");
    line(4, 13, 4, 18, "R");
    rect(3, 16, 8, 1, "y");
    paint([".yYYyy.", "wyyyyyw", ".sssss."], 6, 17);
    paint([".rRRrrr.", "wrrrrrrw", ".ssssss."], 12, 17);
    put(12, 17, "K");
    const L = (1 - Math.cos(t + 2.2)) / 2, ny = Math.round(13 - 8 * L);
    paint([".hoo.", "hoonn", "orrrd", ".rRr."], 13, ny);
    if (L > 0.3) {
      const q = f % 12;
      if (ny + 5 + q / 3 < 15) fx(15, ny + 5 + q / 3, "#d02432");
    } else {
      fx(12, 14, "#ff6a58"); fx(20, 14, "#ff6a58");
    }
    glint(17, 3, Math.sin(t * 2), "#ffb52e");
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
return chicken_nuggets_8bit;
},
function(){
const subuta_plate_8bit = (() => {
  // 酢豚　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, w: "#ffffff", s: "#c8d0e2", a: "#b85a16", b: "#8f3a14", c: "#d07a28", h: "#ffd48a", d: "#64240f", o: "#ff7e22", O: "#ffb060", g: "#3a9a44", G: "#8ad860", y: "#ffc531", Y: "#fff09a" };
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
  function paint(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  function steam(x, y, f, off) {
    const q = (f + off) % 24;
    if (q >= 20) return;
    const top = y - Math.floor(q / 6);
    const wig = [0, 1, 1, 0][Math.floor((f + off) / 6) % 4];
    fx(x + wig, top, "#ffffff");
    fx(x + 1 - wig, top - 1, "#aebbd6");
    if (q < 14) fx(x + wig, top - 2, "#ffffff");
  }
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    ell(10.5, 14, 8.6, 5.4, "w");
    ell(10.5, 15.6, 8.6, 4, "s");
    ell(10.5, 13.6, 8, 4.4, "w");
    ell(10.5, 13.8, 6.6, 3.4, "a");
    const meat = (x, y) => paint([".KKK.", "KchcK", "KccbK", "KcbbK", ".KKK."], x, y);
    paint(["oOo.", "Oooo", ".oo."], 4, 9);
    paint([".GG", "GgK", "g.."], 12, 9);
    paint(["..y..", ".yYy.", "yyKyy"], 13, 11);
    meat(8, 7);
    paint([".gG", "gg.", "g.."], 3, 12);
    meat(4, 11);
    meat(11, 12);
    paint(["oO", "oo"], 9, 12);
    paint(["yYy", ".yy"], 9, 15);
    glint(10, 11, Math.sin(t * 2), "#ffd48a");
    glint(7, 14, Math.sin(t * 2 + 2.2), "#ffd48a");
    glint(14, 15, Math.sin(t * 2 + 4.4), "#ffd48a");
    steam(6, 7, f, 0); steam(11, 6, f, 8); steam(16, 8, f, 16);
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
return subuta_plate_8bit;
},
function(){
const ebi_chili_8bit = (() => {
  // エビチリ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, w: "#ffffff", s: "#c8d0e2", u: "#3d72c8", r: "#9a1410", R: "#d0301c", o: "#ff8a32", p: "#ffd8b0", e: "#ffe466", g: "#8ad860", d: "#7a0e14" };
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
  function steam(x, y, f, off) {
    const q = (f + off) % 24;
    if (q >= 20) return;
    const top = y - Math.floor(q / 6);
    const wig = [0, 1, 1, 0][Math.floor((f + off) / 6) % 4];
    fx(x + wig, top, "#ffffff");
    fx(x + 1 - wig, top - 1, "#aebbd6");
    if (q < 14) fx(x + wig, top - 2, "#ffffff");
  }

  function scene(f, t) {
    poly([[2, 11.5], [19, 11.5], [17, 17], [14, 19.4], [7, 19.4], [4, 17]], "w");
    ell(10.5, 11.5, 8.6, 5, "w");
    ell(10.5, 11.3, 7.8, 4.2, "r");
    line(5, 17, 16, 17, "u"); put(7, 18, "u"); put(10, 18, "u"); put(13, 18, "u");
    rect(8, 19, 6, 1, "s");
    const shrimp = (x, y, flip) => paint(["..ooo.", ".popop", "oo..oo", "po..pR", "oo...R", ".R...."], x, y, flip);
    shrimp(3, 6, false);
    shrimp(12, 6, true);
    paint([".ooo.", "popop", "oo.RR"], 8, 10);
    put(4, 12, "e"); put(5, 13, "e"); put(16, 12, "e"); put(8, 12, "g"); put(14, 13, "g"); put(7, 14, "g"); put(13, 12, "e"); put(10, 14, "e");
    for (const [x, y, o] of [[6, 13, 0], [15, 11, 9], [12, 14, 17]]) {
      const q = (f + o) % 24;
      if (q < 8) put(x, y, "o");
      else if (q < 15) { put(x, y, "p"); put(x + 1, y, "R"); put(x, y - 1, "o"); }
      else if (q < 18) { fx(x - 1, y - 2, "#ff7a3c"); fx(x + 1, y - 2, "#ff7a3c"); }
    }
    steam(6, 4, f, 3); steam(11, 5, f, 11); steam(16, 4, f, 19);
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
return ebi_chili_8bit;
},
function(){
const nikujaga_bowl_8bit = (() => {
  // 肉じゃが　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, b: "#7b8c8a", B: "#9dafa6", d: "#5b6a6e", h: "#d0ddd0", s: "#6e3812", y: "#f7c848", Y: "#ffe27a", q: "#dca02c", o: "#ff7e22", O: "#ffa23c", m: "#86402a", M: "#ad6040", g: "#3a9a44", G: "#8ad860", f: "#8a6a52" };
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
  function steam(x, y, f, off) {
    const q = (f + off) % 24;
    if (q >= 20) return;
    const top = y - Math.floor(q / 6);
    const wig = [0, 1, 1, 0][Math.floor((f + off) / 6) % 4];
    fx(x + wig, top, "#ffffff");
    fx(x + 1 - wig, top - 1, "#aebbd6");
    if (q < 14) fx(x + wig, top - 2, "#ffffff");
  }
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    poly([[2, 12.5], [19, 12.5], [17, 17], [14, 19], [7, 19], [4, 17]], "b");
    ell(10.5, 12.5, 8.6, 3.8, "B");
    ell(10.5, 12.5, 7.3, 2.8, "s");
    put(5, 16, "h"); put(6, 17, "h"); put(9, 17, "d"); put(14, 16, "d"); put(12, 18, "h"); put(16, 15, "d");
    rect(8, 19, 6, 1, "f");
    const imo = (x, y) => paint([".KKK.", "KYYyK", "KYyyqK", "KyyqqK", ".KKKK."], x, y);
    imo(4, 7);
    imo(10, 7);
    paint([".oO", "ooO", "oo."], 9, 6);
    paint(["MMm.", ".mMM"], 8, 12);
    imo(7, 10);
    paint(["oO", "oo"], 14, 12); paint(["Oo", "oo"], 4, 12);
    paint(["..GG", "Ggg.", "g..."], 12, 10);
    paint(["Gg.", ".gg"], 4, 10);
    glint(6, 8, Math.sin(t * 2), "#ffd48a");
    glint(13, 8, Math.sin(t * 2 + 2.1), "#ffd48a");
    glint(9, 14, Math.sin(t * 2 + 4.2), "#ffd48a");
    steam(6, 5, f, 0); steam(11, 4, f, 9); steam(16, 6, f, 17);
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
return nikujaga_bowl_8bit;
},
function(){
const tsukemen_set_8bit = (() => {
  // つけ麺　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, z: "#a48038", Z: "#5e421c", y: "#ffd23c", Y: "#fff0a0", q: "#c88a10", b: "#5e3a30", B: "#84523c", s: "#5c2a0c", t: "#c49440", w: "#d99a52", g: "#67c24e" };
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
  function steam(x, y, f, off) {
    const q = (f + off) % 24;
    if (q >= 20) return;
    const top = y - Math.floor(q / 6);
    const wig = [0, 1, 1, 0][Math.floor((f + off) / 6) % 4];
    fx(x + wig, top, "#ffffff");
    fx(x + 1 - wig, top - 1, "#aebbd6");
    if (q < 14) fx(x + wig, top - 2, "#ffffff");
  }
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    ell(6.5, 15.5, 5, 3.6, "z");
    for (let x = 3; x <= 11; x += 2) line(x, 15, x, 18, "Z");
    paint(["..yyyy..", ".yYqqYy.", "yqyyyyqy", "yYyqqyYy", ".qyyyyq."], 2, 12);
    poly([[11.5, 14], [19.4, 14], [18, 18], [16.5, 19.4], [14, 19.4], [12.5, 18]], "b");
    line(12, 16, 19, 16, "t");
    ell(15.5, 14, 4, 1.6, "B");
    rect(13, 14, 6, 1, "s"); put(14, 14, "g");
    const p = (1 - Math.cos(t)) / 2;
    const hx = Math.round(7 + 8 * p), hy = Math.round(6 + 2 * p - 2 * Math.sin(Math.PI * p));
    const end = p > 0.6 ? 13 : 12;
    const sway = Math.round(Math.sin(t * 3));
    for (let y = hy + 1; y <= end; y++) {
      put(hx - 1, y, y > hy + 2 && sway < 0 ? "q" : "y");
      put(hx, y, "Y");
      put(hx + 1, y, y > hy + 2 && sway > 0 ? "y" : "q");
    }
    line(hx - 1, hy, hx + 1, hy, "y");
    line(hx - 1, hy + 1, hx + 4, hy - 3, "w");
    line(hx - 1, hy - 1, hx + 3, hy - 4, "w");
    if (p <= 0.6) {
      const d = hy + 8 + (f % 12) / 3;
      if (d < 14) fx(hx, d, "#e4a040");
    } else {
      fx(hx - 3, 12, "#e4bc62"); fx(hx + 3, 12, "#e4bc62");
    }
    glint(18, 13, Math.sin(t * 3), "#c49440");
    steam(19, 10, f, 4);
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
return tsukemen_set_8bit;
},
function(){
const pirozhki_bun_8bit = (() => {
  // ピロシキ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, c: "#de8a26", C: "#f6b23c", h: "#ffd66e", d: "#b9601a", e: "#ffeab8", m: "#5e2812", M: "#a85a24", w: "#ffffff", y: "#ffb520", g: "#67c24e" };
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
  function steam(x, y, f, off) {
    const q = (f + off) % 24;
    if (q >= 20) return;
    const top = y - Math.floor(q / 6);
    const wig = [0, 1, 1, 0][Math.floor((f + off) / 6) % 4];
    fx(x + wig, top, "#ffffff");
    fx(x + 1 - wig, top - 1, "#aebbd6");
    if (q < 14) fx(x + wig, top - 2, "#ffffff");
  }
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    ell(8.5, 9.5, 6.8, 4.3, "c");
    line(4, 8, 8, 6, "h"); put(9, 6, "h"); put(5, 9, "C"); line(5, 7, 10, 7, "C");
    line(3, 11, 7, 13, "d");
    paint([
      "....KKKKKKK....",
      "..KKeeeeeeeKK..",
      ".KceMmMMmMMecK.",
      "KCcemwwMmMmecdK",
      "KCceMwyywgMecdK",
      "KccceMmwwmecddK",
      ".KccceeeeecccK.",
      "..KKdddddddKK..",
      "....KKKKKKK...."
    ], 5, 11);
    line(8, 18, 16, 18, "d");
    steam(9, 9, f, 0); steam(13, 8, f, 8); steam(16, 9, f, 16);
    glint(3, 4, Math.sin(t * 2), "#ffb52e");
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
return pirozhki_bun_8bit;
},
function(){
const stollen_cake_8bit = (() => {
  // シュトレン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, w: "#ffffff", s: "#c9d2e8", v: "#aab4d0", c: "#e0a444", C: "#ffd98a", y: "#ffc531", Y: "#fff09a", r: "#d02432", g: "#3a9a44", b: "#8a4a24", B: "#b46e34" };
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
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    ell(10.5, 18, 8.6, 1.6, "b");
    line(4, 18, 17, 18, "B");
    poly([[2, 16.4], [2, 12], [4, 9], [7, 7], [12, 7.5], [10, 17.4], [4, 17.4]], "w");
    line(3, 12, 6, 9, "s"); put(4, 14, "s"); put(6, 12, "s"); put(7, 15, "s"); put(3, 15, "v");
    line(3, 17, 9, 17, "B");
    paint([
      "....KKKK....",
      "..KKwwwwKK..",
      ".KwwCCCCwwK.",
      "KwCCrCCgCCwK",
      "KwCgCyyCCrwK",
      "KwCCyYyyCCwK",
      "KwrCyyyyCgwK",
      "KwCCCyyCrCwK",
      "KwCgCCCCCCwK",
      "KwwccccccwwK",
      "Kssssssssssk".replace("k", "K")
    ], 8, 8);
    for (let i = 0; i < 8; i++) {
      const y = 2 + Math.floor(((i * 7 + f / 2) % 24) / 2);
      const x = 2 + (i * 7) % 18;
      if (y < (x > 8 ? 7 : 6)) fx(x, y, i % 2 ? "#ffffff" : "#c9d2e8");
    }
    glint(6, 8, Math.sin(t * 2), "#8fb8ff");
    glint(16, 10, Math.sin(t * 2 + 2.1), "#8fb8ff");
    glint(4, 13, Math.sin(t * 2 + 4.2), "#8fb8ff");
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
return stollen_cake_8bit;
},
function(){
const buche_de_noel_8bit = (() => {
  // ブッシュドノエル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, c: "#6e361c", C: "#925028", d: "#4e2416", e: "#ffd890", E: "#c98a50", w: "#ffffff", s: "#c8d0e2", r: "#d02432", R: "#ff6a58", g: "#3a9a44", G: "#8ad860", o: "#ff9c32", y: "#fff6b0" };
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
    ell(10.5, 17.5, 8.6, 2, "w");
    line(5, 19, 16, 19, "s");
    rect(3, 11, 11, 7, "c");
    rect(2, 12, 1, 5, "c");
    line(3, 12, 7, 12, "C"); line(9, 13, 13, 13, "d"); line(4, 14, 9, 14, "d"); line(6, 16, 12, 16, "d"); line(10, 15, 13, 15, "C"); line(3, 17, 8, 17, "d");
    paint(["KEEK.", "KecK.", ".KcCK", "..Kcc"], 2, 8);
    paint([
      "..KKKK..",
      ".KeeeeK.",
      "KeccccEK",
      "KeceeecK",
      "KecececK",
      "KececcEK",
      "KeceeeeK",
      ".KeeeeK.",
      "..KKKK.."
    ], 11, 10);
    line(4, 11, 13, 11, "w"); put(5, 12, "w"); put(10, 12, "w");
    paint(["GgK.KgG", "KggrggK", "..rRr.."], 9, 8);
    rect(7, 7, 2, 4, "w"); put(8, 9, "r"); put(7, 8, "r");
    const sway = [0, 1, 0, -1][Math.floor(f / 3) % 4], tall = [0, 1, 0, 0, 1, 1][Math.floor(f / 2) % 6];
    put(7 + sway, 3 - tall, "o"); put(7 + sway, 3, "o"); put(7, 4, "y"); put(8, 4, "o"); put(7, 5, "y"); put(8, 5, "o");
    put(6, 19, "r"); put(15, 19, "R");
    glint(17, 5, Math.sin(t * 2), "#ffb52e");
    glint(3, 4, Math.sin(t * 2 + 2.5), "#ffb52e");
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
return buche_de_noel_8bit;
},
function(){
const mooncake_geppei_8bit = (() => {
  // 月餅　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, m: "#bc6416", M: "#dd8a24", h: "#f8b848", d: "#94460f", D: "#6a2c0a", y: "#f79e14", Y: "#ffda58", a: "#cc8a3c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けない効果
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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
    paint([
      "...KK.KK.KK...",
      ".KKhhKhhKhhKK.",
      "KhhMMMMMMMMMMK",
      "KhMddhhhhddMMK",
      ".KMdhMddMhdMK.",
      "KhMhMdhhdMhMmK",
      "KhMdhMddMhdMmK",
      ".KMMddhhddMMK.",
      "KmmMMMMMMMMmmK",
      "KDmmmmmmmmmmDK",
      ".KDDmDDmDDmDK.",
      "..KKKKKKKKKK.."
    ], 2, 3);
    paint([
      "..KKKKKKK..",
      ".KhMMMMMmK.",
      "KMaaaaaaamK",
      "KMaayyyaamK",
      "KMayYYyyamK",
      "KMayYyyyamK",
      "KmaayyyaamK",
      ".KmmmmmmmK.",
      "..KKKKKKK.."
    ], 9, 11);
    for (let i = 0; i < 2; i++) {
      const q = t + i * Math.PI;
      fx(8.5 + Math.cos(q - 0.35) * 6, 8 + Math.sin(q - 0.35) * 4, "#ffd878");
      glint(8.5 + Math.cos(q) * 6, 8 + Math.sin(q) * 4, 1, "#fff09a");
    }
    glint(18, 5, Math.sin(t * 2), "#ffb52e");
    glint(4, 17, Math.sin(t * 2 + 3), "#ffb52e");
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
return mooncake_geppei_8bit;
},
function(){
const annin_tofu_8bit = (() => {
  // 杏仁豆腐　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K, b: "#dce6f6", B: "#ffffff", v: "#b8c6e0", u: "#2c4a94", U: "#5ea4ea", s: "#8edbe4", S: "#d8fbf8", w: "#ffffff", e: "#d0dcf0", a: "#5c8aa8", r: "#d02432" };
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
  function glint(x, y, v, c) {
    if (v < 0.35) return;
    fx(x, y, "#ffffff");
    if (v > 0.8) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }

  function scene(f, t) {
    poly([[2, 10.5], [19, 10.5], [18, 15], [15, 18], [6, 18], [3, 15]], "b");
    ell(10.5, 10.5, 8.6, 5, "B");
    ell(10.5, 10.5, 7.4, 3.9, "s");
    line(4, 16, 17, 16, "u");
    for (const x of [6, 10, 14]) { put(x, 17, "U"); put(x + 1, 17, "U"); }
    rect(8, 19, 6, 1, "v");
    const tofu = (x, y, ph) => {
      const j = Math.round(Math.sin(t * 3 + ph));
      paint(["..aa..", ".awwa.", "awwwwa", "aeeeea", ".aeea.", "..aa.."], x, y + (j > 0 ? 1 : 0));
      put(x + 2 + j, y + (j > 0 ? 1 : 0), "w");
    };
    tofu(8, 4, 0);
    tofu(4, 7, 1.6);
    tofu(12, 7, 3.1);
    tofu(8, 9, 4.5);
    const goji = (x, y, ph) => { const by = y + Math.round(0.6 * Math.sin(t * 2 + ph)); put(x, by, "r"); put(x + 1, by, "r"); };
    goji(10, 8, 0); goji(4, 12, 2); goji(15, 12, 4); goji(16, 9, 1);
    const q = Math.floor(f / 8) % 3;
    fx(5 + q, 13, "#ffffff"); fx(16 - q, 7 + (q > 1 ? 1 : 0), "#ffffff");
    glint(3, 6, Math.sin(t * 2), "#3ab0d0");
    glint(16, 4, Math.sin(t * 2 + 1.8), "#3ab0d0");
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
return annin_tofu_8bit;
}
]);
