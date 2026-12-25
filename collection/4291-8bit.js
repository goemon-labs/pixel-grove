window.pixelBatch("4291-8bit",[
function(){
const tabla_drums_8bit = (() => {
  // タブラ　12fps・24コマ
  const S = 24, N = 24;
  const pal = { K: "#251728", W: "#ffffff", U: "#ffe9cc", T: "#f6cda0", k: "#151322", g: "#4a4a63", h: "#6f7590", t: "#9aa4bd", s: "#c6d0e2", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c", n: "#cf8d1e", o: "#ffcb3d", c: "#d02432", x: "#3579cc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const hitL = f % 12 < 4, hitR = f % 12 >= 6 && f % 12 < 10;
    // 布の輪の台
    for (const [cx, rx] of [[7, 4.6], [16.5, 4]]) {
      grp(() => { ell(cx, 19, rx, 1.6, (nx, ny, x) => ["c", "o", "x"][Math.floor(x / 2) % 3]); });
    }
    const drum = (cx, rx, ty, rows, ramp, hit) => {
      const d = hit && f % 2 ? 1 : 0;
      grp(() => {
        rows.forEach((w, j) => {
          const y = ty + 1 + j;
          for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
            const u = (x - cx) / w;
            put(x, y, u < -0.6 ? ramp[2] : u < -0.25 ? ramp[3] : u < 0.45 ? ramp[1] : ramp[0]);
          }
        });
        // 締め紐
        for (let x = Math.ceil(cx - rx) + 1; x < cx + rx; x++) put(x, ty + 3 + (Math.floor(x) % 2 ? 0 : 2), "U");
      });
      grp(() => {
        ell(cx, ty + d, rx + 0.3, 2.2, "n");
        ell(cx, ty + d, rx - 0.7, 1.4, hit ? "W" : "U");
        ell(cx, ty + d, rx * 0.4, 0.7, "k");
      });
      if (hit) {
        const u = Math.floor((f % 6) / 2);
        for (const s of [-1, 1]) {
          const x = cx + s * (rx - 1.5);
          glint(x + s * u, ty - 4 - u, "o"); glint(x + s * (u + 1), ty - 5 - u, "n");
        }
        glint(cx, ty - 4 - u, "o"); glint(cx, ty - 5 - u, "n");
      }
    };
    drum(7, 4.4, 11, [4.2, 4.6, 4.8, 4.6, 4, 3.2, 2.4], ["g", "t", "h", "s"], hitL);
    drum(16.5, 3.6, 9, [3.2, 3.6, 3.8, 4, 4, 3.8, 3.4, 3, 2.6], ["M", "O", "N", "P"], hitR);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tabla_drums_8bit;
},
function(){
const hand_crank_organ_8bit = (() => {
  // 手回しオルガン　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", M: "#6b3620", N: "#9a5529", O: "#c67c3a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", a: "#6e0f1e", c: "#d02432", e: "#ff7a64", s: "#3a9e42", y: "#5cb4ee", J: "#f4a6d8", I: "#c46cc0", t: "#9aa4bd", g: "#4a4a63" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    // 金の管
    [3, 4, 5, 6, 5, 4].forEach((h, i) => {
      const x = 5 + i * 2;
      rect(x, 11 - h, 1, h, "o"); rect(x + 1, 11 - h, 1, h, "n");
      put(x, 11 - h, "p"); put(x + 1, 11 - h, "m");
    });
    // 赤い箱
    grp(() => {
      rect(4, 11, 14, 6, "c"); rect(4, 11, 14, 1, "o"); rect(4, 16, 14, 1, "n");
      rect(4, 12, 1, 4, "e"); rect(17, 12, 1, 4, "a");
      [[7, "J", "o"], [11, "p", "c"], [15, "y", "o"]].forEach(([x, a, b]) => {
        put(x - 1, 14, a); put(x + 1, 14, a); put(x, 13, a); put(x, 15, a); put(x, 14, b);
      });
      put(9, 15, "s"); put(13, 13, "s");
    });
    // 車輪
    for (const x of [7, 15]) {
      grp(() => {
        map(x - 2, 17, [".OOO.", "ONoNO", ".OOO."]);
        put(x, 18, f % 12 < 6 ? "o" : "p");
      });
    }
    // ハンドル
    const a = f * Math.PI / 12;
    const kx = Math.round(18.5 + Math.cos(a) * 1.2), ky = Math.round(13.5 + Math.sin(a) * 2);
    grp(() => { line(18, 13, kx, ky, "t"); put(18, 13, "g"); rect(kx, ky, kx < 20 ? 2 : 1, 2, "N"); });
    // 音符
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const left = i % 2 === 0;
      const x = (left ? 3 : 16) + (Math.sin(u * 7) > 0 ? 1 : 0);
      const y = 7 - Math.round(u * 5);
      const c = ["y", "c", "s", "I"][i];
      grp(() => { map(x, y, ["..c", "..c", "cc.", "cc."].map((r) => r.replace(/c/g, c))); });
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
return hand_crank_organ_8bit;
},
function(){
const tape_reel_deck_8bit = (() => {
  // オープンリールデッキ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", U: "#ffe9cc", k: "#151322", g: "#4a4a63", h: "#6f7590", t: "#9aa4bd", s: "#c6d0e2", M: "#6b3620", N: "#9a5529", c: "#d02432", u: "#6cca48", o: "#ffcb3d" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    rect(3, 3, 18, 17, "h");
    rect(3, 3, 18, 1, "s"); rect(3, 4, 1, 16, "t"); rect(20, 4, 1, 16, "g");
    rect(4, 20, 3, 1, "g"); rect(17, 20, 3, 1, "g");
    // テープの経路
    line(4, 9, 6, 13, "N"); line(19, 9, 17, 13, "N"); line(6, 13, 17, 13, "N");
    rect(10, 12, 4, 2, "s"); rect(11, 13, 2, 1, "k");
    // 巻取り輪
    const rot = f * Math.PI / 12;
    [7.5, 15.5].forEach((cx, n) => {
      grp(() => {
        ell(cx, 7.5, 3.6, 3.6, (nx, ny) => {
          const d = Math.hypot(nx, ny);
          if (d > 0.74) return "W";
          let q = ((Math.atan2(ny, nx) - rot - n) * 3 / (Math.PI * 2)) % 1;
          if (q < 0) q += 1;
          return q < 0.5 ? "M" : "W";
        });
      });
      rect(cx - 0.5, 7, 2, 2, "s"); put(cx, 7, "c");
    });
    // 針の計器
    [4, 13].forEach((x, n) => {
      grp(() => { rect(x, 15, 7, 3, "U"); });
      const sw = Math.sin(f * Math.PI / 6 + n * 1.7) + 0.6 * Math.sin(f * Math.PI / 4 + n);
      line(x + 3, 17, x + 3 + Math.max(-2, Math.min(2, Math.round(sw * 1.6))), 15, "c");
      put(x + 3, 17, "k");
    });
    // つまみ
    for (const x of [5, 8, 15, 18]) put(x, 19, "s");
    put(11, 19, "k"); put(12, 19, "c");
    put(11, 4, Math.floor(f / 6) % 2 ? "u" : "g"); put(12, 4, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tape_reel_deck_8bit;
},
function(){
const barcode_scanner_gun_8bit = (() => {
  // バーコードリーダー　12fps・24コマ
  const S = 24, N = 24;
  const pal = { K: "#251728", W: "#ffffff", Y: "#ffd0da", k: "#151322", g: "#2e2a3e", h: "#4a4a63", i: "#6f7590", t: "#9aa4bd", s: "#c6d0e2", a: "#a3162a", d: "#ec3d3c", e: "#ff7a64", r: "#23703a", u: "#b6ee6a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    // バーコードの札
    grp(() => {
      rect(18, 6, 3, 13, "W"); rect(20, 6, 1, 13, "s");
      for (const y of [8, 10, 11, 13, 15, 16]) rect(18, y, 2, 1, "k");
    });
    // 握りと引き金
    grp(() => {
      map(3, 11, [
        "..hhhggg",
        "..hhggg.",
        "..hhggg.",
        ".hhggg..",
        ".hhggg..",
        "hhggg...",
        "hhggg...",
        "gggggg..",
        "gggggg.."
      ]);
    });
    const pull = f >= 6 && f < 14 ? 1 : 0;
    grp(() => { line(11 - pull, 12, 10 - pull, 14, "a"); });
    line(12, 12, 12, 15, "i"); line(12, 15, 9, 16, "i");
    // 頭部
    grp(() => {
      map(3, 5, [
        "..sssssss..",
        ".sttttttth.",
        "ttttttttthh",
        "tktktttsshh",
        "tktktttiihh",
        "iiiiiiiiih.",
        ".hhhhhhhh.."
      ]);
      rect(12, 8, 1, 3, f >= 6 && f < 16 ? "e" : "a");
    });
    // 緑の灯
    const pip = f >= 14 && f < 20;
    grp(() => { rect(8, 4, 3, 1, pip ? "u" : "r"); });
    if (pip) { glint(9, 2, "u"); glint(7, 2, "u"); glint(11, 2, "u"); }
    // 扇形の赤い光
    const sweep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1][(f + 5) % 24];
    const ty = 7 + sweep * 0.85;
    for (let x = 14; x < 18; x++) {
      const q = (x - 13) / 4;
      glint(x, 9 - 3 * q, "a"); glint(x, 9 + 9 * q, "a");
    }
    for (let x = 14; x <= 20; x++) glint(x, 9 + (ty - 9) * Math.min(1, (x - 13) / 4), "d");
    glint(14, 9, "Y");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barcode_scanner_gun_8bit;
},
function(){
const silicon_wafer_8bit = (() => {
  // シリコンウエハー　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", g: "#4a4a63", h: "#6f7590", s: "#c6d0e2", H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", x: "#3579cc", y: "#5cb4ee", D: "#55d6c4", u: "#b6ee6a", p: "#fff09a", i: "#ffab3d", X: "#ff9ab0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const th = f * Math.PI / 24;
    const dir = 0.7 + 0.5 * Math.sin(th);
    const ux = Math.cos(dir), uy = Math.sin(dir);
    const bands = ["H", "x", "y", "D", "u", "p", "i", "X", "I", "J", "H", "x"];
    ell(11.5, 12.2, 8.6, 8.3, "h");
    ell(11.5, 11.2, 8.6, 8.3, (nx, ny, x, y) => {
      if (nx * nx + ny * ny > 0.8) return nx + ny < -0.4 ? "W" : "s";
      if (x % 3 === 2 || y % 3 === 1) return "g";
      const q = (x - 11.5) * ux + (y - 11.5) * uy;
      return bands[Math.floor((((q / 2 + f / 4) % 12) + 12) % 12)];
    });
    put(11, 20, ""); put(12, 20, "");
    const t = f % 24;
    if (t < 8) sparkle(6, 6, "s");
    if (t >= 12 && t < 20) sparkle(17, 17, "s");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return silicon_wafer_8bit;
},
function(){
const beeswax_cakes_8bit = (() => {
  // 蜜蝋の塊　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", g: "#c4551a", h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const block = (x, y, phase) => {
      grp(() => {
        map(x, y, [
          "..pppppp..",
          ".pooooooo.",
          "poojjjjooi",
          "noooooooog",
          "nnhhhhhggg",
          "nnhhhhhggg",
          "nnhhhhhggg",
          ".nhhhhhgg."
        ]);
        const s = x - 3 + ((f + phase) % 48) / 2;
        for (let dy = 1; dy < 7; dy++) {
          const lx = Math.round(s - dy * 0.5);
          if (lx >= x + 1 && lx < x + 9) put(lx, y + dy, dy < 4 ? "p" : "i");
        }
      });
    };
    block(3, 11, 8);
    block(11, 12, 0);
    block(7, 4, 16);
    // 蜂の巣片
    for (const x of [5, 17]) {
      grp(() => { map(x - 2, 17, [".ppo.", "oghgo", ".ooo."]); put(x, 18, "g"); });
    }
    // 蜜のしずく
    const t = f % 24;
    rect(9, 7, 5, 1, "h"); put(10, 8, "h"); put(12, 8, "h"); put(12, 9, "h");
    put(12, 10, "i"); put(9, 7, "i"); put(10, 7, "p");
    if (t < 8) { put(12, 11, "h"); if (t > 3) put(12, 12, "i"); }
    else {
      const y = 12 + Math.round((t - 8) * (t - 8) * 0.025);
      grp(() => { rect(11, y, 2, 2, "h"); put(11, y, "j"); });
    }
    if (t < 8) sparkle(8, 5, "p");
    if (t >= 12 && t < 20) sparkle(19, 9, "p");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return beeswax_cakes_8bit;
},
function(){
const hunger_gauge_meat_8bit = (() => {
  // 満腹度ゲージ　12fps・60コマ
  const S = 24, N = 60;
  const pal = { K: "#251728", W: "#ffffff", T: "#f6cda0", k: "#151322", g: "#4a4a63", h: "#6f7590", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c", Q: "#fbd891", d: "#ec3d3c", t: "#6cca48", u: "#b6ee6a", o: "#ffcb3d", p: "#fff09a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
        // 暗い表示枠に並べる
    rect(3, 6, 19, 10, "k");
    rect(3, 6, 19, 1, "h"); rect(3, 15, 19, 1, "g");
    let filled = 0;
    for (let i = 0; i < 5; i++) {
      // 右から順に減り、左から順に満ちる
      const gone = 4 + (4 - i) * 5, back = 33 + i * 5;
      const empty = f >= gone && f < back;
      const flash = empty && f < gone + 2;
      const u = f - back;
      const jump = u >= 0 && u < 6 ? [1, 2, 3, 2, 1, 0][u] : 0;
      if (!empty) filled++;
      const x = 3 + i * 4, y = 7 - jump;
      {
        const rows = [".PP", "PPO", "POO", "OO.", ".W.", "WW."];
        const tint = flash ? "W" : empty ? "g" : "";
        map(x, y + 1, tint ? rows.map((r) => r.replace(/[^.]/g, tint)) : rows);
      }
      if (!empty) put(x + 1, y + 2, "Q");
      if (jump > 1) { glint(x + 1, y - 1, "o"); }
      if (flash) { glint(x, y - 1, "d"); glint(x + 2, y - 1, "d"); }
    }
    // 下の残量灯
    for (let i = 0; i < 5; i++) {
      grp(() => { rect(3 + i * 4, 17, 3, 2, i < filled ? (filled < 3 ? "d" : "t") : "g"); });
      if (i < filled) put(3 + i * 4, 17, filled < 3 ? "P" : "u");
    }
    if (filled === 5 && f % 12 < 6) { sparkle(4, 4, "o"); sparkle(19, 3, "o"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hunger_gauge_meat_8bit;
},
function(){
const music_note_flurry_8bit = (() => {
  // 音符の舞　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", c: "#ec3d3c", y: "#5cb4ee", t: "#6cca48", o: "#ffcb3d", G: "#59307e", H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    // 湧き出す光
    ell(11.5, 19.5, 6, 1.2, "H"); ell(11.5, 19, 3, 0.6, "J");
    for (let i = 0; i < 8; i++) {
      const u = ((f + i * 6 + 3) % 48) / 48;
      const x = 11.5 - Math.sin(u * Math.PI * 2) * (3 + u * 4), y = 18 - u * 14;
      if ((i + Math.floor(f / 3)) % 4 === 0) sparkle(x, y, ["o", "y", "J", "t"][i % 4]);
      else glint(x, y, ["o", "y", "J", "t"][i % 4]);
    }
    const shapes = [
      ["..c.", "..cc", "..c.", "ccc.", "cc.."],
      [".cccc", ".c..c", ".c..c", "cc.cc", "cc.cc"]
    ];
    ["c", "y", "o", "t"].forEach((col, i) => {
      const u = ((f + i * 12) % 48) / 48;
      const sh = shapes[i % 2];
      const x = Math.round(11.5 + Math.sin(u * Math.PI * 2) * 6 - sh[0].length / 2);
      const y = Math.round(15 - u * 11 - Math.abs(Math.sin(u * Math.PI * 8)));
      grp(() => { map(x, Math.max(3, y), sh.map((r) => r.replace(/c/g, col))); });
    });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return music_note_flurry_8bit;
},
function(){
const kongo_jitte_8bit = (() => {
  // 十手　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", k: "#151322", g: "#4a4a63", h: "#6f7590", t: "#9aa4bd", s: "#c6d0e2", a: "#6e0f1e", b: "#a3162a", c: "#d02432", e: "#ff7a64", n: "#cf8d1e", o: "#ffcb3d", z: "#b4e8ff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const sw = Math.round(Math.sin(f * Math.PI / 12));
    // 房紐
    grp(() => {
      line(6, 18, 4, 16 + (sw > 0 ? 1 : 0), "c"); line(4, 17, 5 + sw, 18, "c");
      rect(4 + sw, 17, 3, 1, "o");
      map(3 + sw, 18, [".cc.", "ecbc", "ecbc"]);
    });
    // 鉤
    grp(() => {
      map(9, 5, ["...s", "..st", ".st.", "st..", "st..", ".tg.", "..tg"]);
    });
    // 棒身
    grp(() => {
      line(12, 12, 19, 5, "s"); line(13, 12, 20, 5, "t"); line(13, 13, 20, 6, "g");
      put(20, 4, "t"); put(19, 4, "s");
    });
    // 巻き柄
    grp(() => {
      for (let i = 0; i < 6; i++) {
        const x = 7 + i, y = 17 - i;
        const c = i % 3 === 0 ? "k" : i % 3 === 1 ? "c" : "b";
        put(x, y, i % 3 === 1 ? "e" : c); put(x + 1, y, c); put(x + 1, y + 1, i % 3 ? "a" : "k");
      }
    });
    grp(() => { line(11, 11, 14, 14, "o"); put(14, 14, "n"); });
    grp(() => { rect(6, 17, 3, 3, "o"); put(8, 19, "n"); put(7, 18, "k"); });
    // 走る光
    if (f < 20) {
      const x = 13 + Math.round(f / 19 * 6);
      glint(x, 24 - x, "W"); glint(x - 1, 25 - x, "z");
      if (f > 14) sparkle(20, 4, "z");
    }
    if (f >= 26 && f < 34) sparkle(12, 4, "z");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kongo_jitte_8bit;
},
function(){
const back_scratcher_8bit = (() => {
  // 孫の手　12fps・24コマ
  const S = 24, N = 24;
  const pal = { K: "#251728", W: "#ffffff", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c", Q: "#fbd891", a: "#6e0f1e", b: "#a3162a", c: "#d02432", e: "#ff7a64", o: "#ffcb3d", g: "#6f7590" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const dy = [0, 0, 1, 1, 0, 0, 0, 0, -1, -1, 0, 0][f % 12];
    const sw = Math.round(Math.sin(f * Math.PI / 6 - 1));
    // 赤い紐飾り
    grp(() => {
      line(5, 17 + dy, 10 + sw, 15 + dy, "c"); line(10 + sw, 15 + dy, 11 + sw, 17 + dy, "c");
      map(10 + sw, 17 + dy, [".c.", "ebc", "e.c"]);
    });
    // 柄と指
    grp(() => {
      line(4, 17 + dy, 12, 9 + dy, "O"); line(5, 17 + dy, 13, 9 + dy, "P"); line(5, 18 + dy, 13, 10 + dy, "N");
      map(10, 4 + dy, [
        "..QQQQ.....",
        ".QPPPPQQ...",
        "QPPPPPPPPQ.",
        "PPPPPPPPPPP",
        ".PPPPNMPMPN",
        "..PPP.N.N.N",
        "..PP......."
      ]);
      put(7, 14 + dy, "M"); put(8, 15 + dy, "M"); put(10, 11 + dy, "Q"); put(11, 12 + dy, "M");
      put(5, 16 + dy, "L");
    });
    // こする線
    if (dy) { glint(20, 12, "g"); glint(19, 14, "g"); glint(17, 13, "g"); glint(15, 14, "g"); }
    if (f % 24 < 6) sparkle(7, 6, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return back_scratcher_8bit;
}
]);
