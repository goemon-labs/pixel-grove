window.pixelBatch("4541-8bit",[
function(){
const bei_goma_8bit = (() => {
  // ベーゴマの対戦桶　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", w: "#fff4dc", x: "#ecd6b8", y: "#c9a98f", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", M: "#ff7a1e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 桶の側面
    for (let x = 2; x <= 18; x++) {
      const nx = (x - 10) / 8.4, e = Math.sqrt(1 - nx * nx) * 4;
      const bottom = Math.round(13 + e);
      for (let y = 10; y <= bottom + 1; y++) put(x, y, y >= bottom ? "H" : x % 4 === 1 ? "g" : x < 7 ? "h" : x < 14 ? "i" : "h");
    }
    // 張った布
    ell(10, 9.5, 8.4, 5, "j");
    ell(10, 9.5, 7.2, 4, "w");
    ell(10, 10, 5, 2.6, "x");
    // 二つの鉄独楽
    const t = (f % 24) / 24;
    const d = 2.6 + 2 * Math.sin(t * Math.PI);
    const a = Math.sin(ph) * 0.45;
    [[-1, ["G", "I", "F"]], [1, ["n", "p", "m"]]].forEach(([s, c]) => {
      const x = Math.round(10 + s * Math.cos(a) * d - 0.5), y = Math.round(7 + s * Math.sin(a) * d * 0.6);
      layer(() => {
        rect(x - 1, y, 4, 2, c[0]);
        rect(x - 1, y, 4, 1, c[1]);
        rect(x, y + 2, 2, 1, c[2]);
        put(x + (s > 0 ? 1 : 0), y + 3, c[2]);
        put(x - 1 + (Math.floor(f / 2) + (s > 0 ? 2 : 0)) % 4, y, "W");
      });
    });
    // ぶつかる火花
    if (t < 0.3 || t > 0.95) {
      const k = t > 0.95 ? 0 : t / 0.3;
      spark(10, 6, k < 0.4 ? 2 : 1, "M");
      dot(10, 6, "p");
      for (let i = 0; i < 4; i++) {
        const u = -0.4 - i * 0.8, r = 3 + k * 4;
        dot(10 + Math.cos(u) * r, 6 + Math.sin(u) * r + k * k * 2, i % 2 ? "o" : "M");
      }
    }
    spark(3, 3, (f + 6) % 24 < 8 ? 1 : -1, "o");
    spark(17, 3, (f + 18) % 24 < 8 ? 1 : -1, "o");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bei_goma_8bit;
},
function(){
const auto_cat_litter_8bit = (() => {
  // 自動ねこトイレ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", X: "#171120", Y: "#3d2f4a", R: "#2fc0b4", T: "#b4fbe8", s: "#1f7040", u: "#74c850", v: "#c2ee78", x: "#ecd6b8", y: "#c9a98f", D: "#63bdf0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  const get = (x, y) => g[y * S + x];
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 土台
    art([
      "..IJJJJJJJJJJII..",
      ".HIJJJJJJJJJIIHH.",
      "HHIIGGGGGGGGIIHHH",
      "HHHHHHHHHHHHHHGGG"
    ], 2, 15);
    // 白い球形の回転槽
    layer(() => {
      ell(10, 9, 7.6, 7.4, (nx, ny) => {
        const v = nx + ny;
        return v < -0.5 ? "W" : v < 0.5 ? "J" : v < 1.05 ? "I" : "H";
      });
    });
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 4; i++) {
        const a = (k + f / N) / 4 * TAU + i * 0.14;
        put(10 + Math.cos(a) * 6.3, 9 + Math.sin(a) * 6.1, k % 2 ? "R" : "H");
      }
    }
    // 丸い入口と砂
    ell(10, 10, 4.8, 4.8, "G");
    ell(10, 10.2, 3.8, 3.8, "Y");
    ell(10, 10.4, 2.8, 2.8, "X");
    for (let x = 7; x <= 13; x++) {
      const top = 12 + Math.round(Math.sin(x * 1.1 + ph) * 0.45);
      for (let y = top; y <= 13; y++) if (get(x, y) === "X" || get(x, y) === "Y") put(x, y, (x * 5 + y * 3 + Math.floor(f / 4)) % 7 === 0 ? "y" : "x");
    }
    // 緑の表示灯
    rect(8, 16, 5, 2, "F");
    const on = f % 16 < 11;
    put(9, 16, on ? "v" : "s"); put(9, 17, on ? "u" : "s");
    put(11, 17, "D");
    if (on && f % 16 < 6) { dot(8, 16, "u"); dot(10, 16, "u"); }
    rect(7, 2, 7, 1, "I"); put(7, 2, "H"); put(13, 2, "H");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return auto_cat_litter_8bit;
},
function(){
const coffee_float_8bit = (() => {
  // コーヒーフロート　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", X: "#171120", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff", D: "#63bdf0", E: "#b8ecff", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", b: "#a3162a", c: "#d02432", d: "#ec3d3c", P: "#ff9a8a", s: "#1f7040" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const t = f / N;
    // グラス
    for (let y = 9; y <= 17; y++) {
      const l = y < 13 ? 4 : y < 16 ? 5 : 6, r = 20 - l;
      for (let x = l; x <= r; x++) put(x, y, x === l || x === r ? "E" : y === 10 ? "h" : x === l + 1 ? "g" : x >= r - 2 ? "f" : "X");
    }
    rect(6, 18, 9, 1, "D");
    // 氷
    [[7, 12, 0], [10, 14, 2]].forEach((q) => {
      const by = Math.round(Math.sin(t * TAU + q[2]) * 0.6);
      rect(q[0], q[1] + by, 3, 3, "g");
      rect(q[0], q[1] + by, 3, 1, "i");
      put(q[0], q[1] + 1 + by, "h");
    });
    line(5, 11, 6, 15, "W");
    // 長い匙
    layer(() => { line(13, 9, 16, 4, "I"); rect(16, 2, 3, 3, "I"); put(16, 2, "J"); put(18, 4, "H"); });
    // 丸いアイス
    layer(() => {
      ell(9.5, 7.5, 5, 3.6, (nx, ny) => (nx + ny < -0.6 ? "W" : nx + ny > 0.6 ? "x" : "w"));
      rect(5, 9, 10, 1, "w"); put(5, 10, "w"); put(8, 10, "w"); put(9, 10, "w"); put(12, 10, "x");
    }, "h");
    // 溶けて落ちる筋
    [[6, 0], [13, 0.5]].forEach((q) => {
      const u = (t + q[1]) % 1;
      const len = Math.round(Math.min(1, u * 1.5) * 4);
      line(q[0], 10, q[0], 10 + len, "w");
      put(q[0], 11 + len, "W");
      if (u > 0.67) put(q[0], 13 + len + Math.round((u - 0.67) * 8), "x");
    });
    // 赤い実
    layer(() => { art([".cc.", "cWdc", "cddc", ".bb."], 7, 2); });
    line(11, 2, 13, 2, "s");
    spark(3, 5, f % 24 < 10 ? 1 : -1, "D");
    spark(18, 13, (f + 12) % 24 < 10 ? 1 : -1, "D");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return coffee_float_8bit;
},
function(){
const senbazuru_8bit = (() => {
  // 千羽鶴　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", M: "#ff7a1e", t: "#3aa04a", u: "#74c850", C: "#2f88d8", D: "#63bdf0", V: "#8b5ad0", Z: "#e66ab0", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const cols = [["d", "c"], ["o", "M"], ["p", "n"], ["u", "t"], ["D", "C"], ["Z", "V"]];
    const xs = [4, 10, 16];
    const sway = (i, y) => Math.round(Math.sin(ph + i * 0.9) * 1.1 * (y - 5) / 13);
    for (let i = 0; i < 3; i++) {
      line(10, 4, xs[i], 7, "n");
      for (let y = 7; y <= 17; y++) put(xs[i] + sway(i, y), y, "n");
    }
    const hot = Math.floor(f / 4) % 12;
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 3; k++) {
        const y = 8 + k * 4 + (i === 1 ? 1 : 0);
        const x = xs[i] + sway(i, y);
        const lit = (k * 4 + i) % 12 === hot;
        const c = cols[(k * 2 + i) % 6];
        const s = (i + k) % 2 ? 1 : -1;
        const a = lit ? "W" : c[0], b = lit ? "p" : c[1];
        put(x - 2, y - 1, a); put(x + 2, y - 1, a);
        put(x - 1, y, a); put(x, y, b); put(x + 1, y, a);
        put(x, y + 1, b); put(x + s, y - 1, b);
        if (lit) dot(x - s, y - 2, "o");
      }
    }
    for (let i = 0; i < 3; i++) put(xs[i] + sway(i, 18), 18, "o");
    // 上の房
    layer(() => {
      art(["...cc...", "..c..c..", "..nppo..", ".nooonn.", "cdbcdbcd"], 6, 2);
    });
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return senbazuru_8bit;
},
function(){
const olympic_torch_8bit = (() => {
  // 聖火トーチ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec3d3c", M: "#ff7a1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0", m: "#8a5412", n: "#cf8d1e", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const ph = f / N * TAU;
    // なびく橙赤の炎
    for (let y = 2; y <= 10; y++) {
      const u = (10 - y) / 8;
      const sway = Math.sin(ph * 3 - u * 4) * 1.3 * u + u * u * 1.6;
      const w = (u < 0.35 ? 4.4 : 4.4 * (1 - u) / 0.65 + 0.3) + Math.sin(y * 1.7 + ph * 4) * 0.5;
      const cx = 9.5 + sway;
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
        const r = Math.abs(x - cx) / Math.max(0.6, w);
        put(x, y, r > 0.7 ? (u > 0.6 ? "c" : "d") : r > 0.38 || u > 0.6 ? "M" : u > 0.3 ? "o" : r > 0.2 ? "p" : "q");
      }
    }
    // 金の受け皿と銀の持ち手
    layer(() => {
      rect(5, 11, 11, 1, "p");
      rect(5, 12, 11, 1, "o");
      rect(6, 13, 9, 1, "n");
      put(5, 12, "p"); put(15, 12, "n");
      art(["HJWJIHG", "HJWIIHG", ".JWIHG.", ".JWIHG.", ".omonm."], 7, 14);
      put(10, 15, "o"); put(11, 16, "o"); put(10, 17, "o");
      rect(8, 18, 5, 1, "n");
    });
    // 火の粉と輝き
    for (let k = 0; k < 5; k++) {
      const u = (f / N * 2 + k * 0.29) % 1;
      dot(10 + Math.sin(k * 2.4) * (4 + u * 3) + u, 8 - u * 6 + (k % 3), u < 0.5 ? "o" : "M");
    }
    spark(3, 6, f % 24 < 10 ? 1 : -1, "o");
    spark(17, 14, (f + 12) % 24 < 10 ? 1 : -1, "o");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return olympic_torch_8bit;
},
function(){
const crowned_crane_8bit = (() => {
  // カンムリヅル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", X: "#171120", Y: "#3d2f4a", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", f: "#4a2620", g: "#733828", h: "#a55a30", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", c: "#d02432", d: "#ec3d3c", s: "#1f7040", t: "#3aa04a", u: "#74c850" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const ph = f / N * TAU;
    const br = Math.round(Math.sin(ph * 2) * 0.6);
    const flap = Math.round(Math.sin(ph * 2) * 1.4);
    const nod = Math.round(Math.sin(ph) * 0.6);
    // 地面
    rect(7, 18, 8, 1, "t"); rect(8, 18, 3, 1, "u");
    // 尾羽
    layer(() => { line(14, 12 + br, 18, 14 + br, "h"); line(14, 13 + br, 17, 16 + br, "g"); line(14, 14 + br, 16, 16 + br, "h"); });
    // 脚(片足立ち)
    line(10, 15, 10, 17, "G"); put(9, 17, "H"); put(8, 18, "H"); put(10, 18, "H");
    line(12, 15, 14, 16, "G"); put(13, 17, "F");
    // 胴
    layer(() => { ell(11.5, 13 + br, 4.2, 2.6, (nx, ny) => (ny < -0.4 ? "G" : ny < 0.5 ? "F" : "Y")); });
    // 広げる翼
    layer(() => {
      const ty = 5 + br - flap;
      line(12, 11 + br, 15, ty + 1, "W"); line(13, 11 + br, 16, ty + 1, "W");
      line(13, 12 + br, 17, ty + 3, "J");
      line(14, 12 + br, 18, ty + 5, "o");
      put(15, ty, "W"); put(17, ty + 2, "J"); put(18, ty + 4, "n");
      line(12, 12 + br, 15, 12 + br, "W");
    });
    // 長い首
    const hx = 5 + nod, hy = 7 + br;
    layer(() => { line(hx + 1, hy + 2, 8, 12 + br, "H"); line(hx + 2, hy + 2, 9, 12 + br, "G"); });
    // 金色の扇の冠羽
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI + k * Math.PI / 4;
      const x = hx + 1 + Math.cos(a) * 3.2, y = hy - 2 + Math.sin(a) * 3.2;
      line(hx + 1, hy - 2, x, y, "n");
      put(x, y, (k + Math.floor(f / 6)) % 3 ? "o" : "p");
    }
    // 頭とくちばし
    layer(() => { art([".XXX.", "XWWWX", "XWKWF", ".FFF."], hx - 1, hy - 2); });
    put(hx - 2, hy, "I"); put(hx - 3, hy + 1, "H");
    // 赤い喉袋
    rect(hx - 1, hy + 2, 2, 2, "d"); put(hx, hy + 3, "c");
    spark(3, 15, f % 24 < 10 ? 1 : -1, "o");
    spark(17, 3, (f + 12) % 24 < 10 ? 1 : -1, "o");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crowned_crane_8bit;
},
function(){
const wood_stove_8bit = (() => {
  // 薪ストーブ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", X: "#171120", Y: "#3d2f4a", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", a: "#6e0f1e", g: "#733828", h: "#a55a30", j: "#efb878", M: "#ff7a1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0", A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff", n: "#cf8d1e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 煙突
    rect(12, 2, 3, 7, "G"); rect(12, 2, 1, 7, "H"); rect(14, 2, 1, 7, "F");
    rect(11, 4, 5, 1, "H");
    // 猫脚
    for (const s of [-1, 1]) {
      const x = 10 + s * 6;
      put(x, 16, "F"); put(x + s, 17, "F"); put(x, 17, "G"); put(x + s, 18, "H"); put(x, 18, "F");
    }
    // 黒い鋳鉄の本体
    rect(3, 9, 15, 7, "F");
    rect(3, 9, 1, 7, "G"); rect(16, 9, 2, 7, "Y");
    rect(2, 8, 17, 2, "G");
    rect(2, 8, 17, 1, "I");
    // ガラス扉の炎
    rect(5, 10, 11, 6, "G");
    rect(6, 11, 9, 4, "a");
    [[7, 0], [10, 2], [13, 4]].forEach((q) => {
      const h = Math.round(2.6 + Math.sin(ph * 4 + q[1]) + (q[0] === 10 ? 0.6 : 0));
      const sw = Math.round(Math.sin(ph * 3 + q[1]) * 0.8);
      for (let i = 0; i < h && i < 4; i++) {
        const x = q[0] + (i > 1 ? sw : 0);
        put(x, 14 - i, i === 0 ? "p" : i === 1 ? "o" : "M");
        if (i < h - 1) { put(x - 1, 14 - i, "M"); put(x + 1, 14 - i, "M"); }
      }
    });
    line(7, 14, 10, 13, "h"); line(11, 13, 14, 14, "g"); put(7, 14, "j"); put(14, 14, "j");
    put(16, 11, "I"); put(16, 12, "H");
    // やかん
    layer(() => {
      art([".HHH.", "H...H"], 4, 3);
      ell(6, 6, 3.2, 2, (nx, ny) => (nx + ny < -0.6 ? "D" : nx + ny < 0.4 ? "C" : "B"));
      put(6, 4, "o"); put(2, 5, "C"); put(3, 6, "C");
    });
    // 湯気と火の粉
    for (let k = 0; k < 2; k++) {
      const u = (f / N * 2 + k / 2) % 1;
      dot(2 + k * 8 + Math.sin(u * TAU) * 0.8, 4 - u * 3, "I");
    }
    for (let k = 0; k < 3; k++) {
      const u = (f / N * 2 + k / 3) % 1;
      dot(7 + (k * 13) % 7 + Math.sin(u * 7 + k) * 0.6, 13 - u * 3, u < 0.5 ? "q" : "o");
    }
    spark(17, 4, f % 24 < 8 ? 1 : -1, "M");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wood_stove_8bit;
},
function(){
const footbath_station_8bit = (() => {
  // 街角の足湯　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8", D: "#63bdf0", E: "#b8ecff", c: "#d02432", d: "#ec3d3c", n: "#cf8d1e", p: "#ffe878" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 奥の板塀と柱
    for (let x = 4; x <= 16; x++) rect(x, 7, 1, 7, x % 3 === 0 ? "h" : "i");
    rect(4, 7, 13, 1, "g");
    for (const x of [3, 16]) { rect(x, 7, 2, 9, "h"); rect(x, 7, 1, 9, "i"); }
    // 東屋の瓦屋根
    for (let y = 3; y <= 6; y++) {
      for (let x = 8 - y; x <= 12 + y; x++) put(x, y, y === 6 ? "F" : (x + y) % 3 === 0 ? "I" : (x + y) % 3 === 1 ? "H" : "G");
    }
    rect(5, 2, 11, 1, "G"); put(5, 2, "I"); put(15, 2, "H");
    // 提灯
    const by = Math.round(Math.sin(ph) * 0.6);
    layer(() => { rect(6, 8, 3, 1, "n"); rect(6, 9 + by, 3, 2, "d"); put(8, 10 + by, "c"); put(7, 9 + by, "p"); rect(6, 11 + by, 3, 1, "n"); });
    // 木の腰掛け
    layer(() => { rect(3, 13, 15, 1, "j"); rect(3, 14, 15, 1, "h"); });
    // 浅い湯船
    layer(() => {
      rect(3, 15, 15, 1, "J");
      rect(2, 16, 17, 3, "J");
      rect(2, 18, 17, 1, "H");
      rect(3, 16, 15, 2, "R");
    });
    for (let y = 16; y <= 17; y++) {
      for (let x = 3; x <= 17; x++) if (Math.sin(x * 1.3 - ph * 2 + y * 2) > 0.75) put(x, y, "T");
    }
    rect(3, 16, 15, 1, "Q");
    for (let x = 3; x <= 17; x++) if (Math.sin(x * 1.1 - ph * 2) > 0.8) put(x, 16, "R");
    // 湯口と流れる湯
    layer(() => { rect(14, 11, 4, 2, "H"); rect(14, 11, 4, 1, "I"); rect(12, 11, 2, 1, "i"); });
    for (let y = 12; y <= 16; y++) put(11, y, (y - f + 480) % 4 === 0 ? "W" : "E");
    const sp = Math.floor((f % 8) / 4);
    put(10 - sp, 16, "W"); put(12 + sp, 16, "W");
    // 湯気
    [[5, 0], [9, 0.45], [15, 0.75]].forEach((q) => {
      const u = (f / N + q[1]) % 1;
      const x = q[0] + Math.sin(u * TAU) * 0.8, y = 15 - u * 6;
      dot(x, y, "W"); dot(x, y - 1, "J");
    });
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return footbath_station_8bit;
},
function(){
const grand_library_hall_8bit = (() => {
  // 大図書館の吹き抜け　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878", Y: "#3d2f4a", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", w: "#fff4dc", D: "#63bdf0", E: "#b8ecff", B: "#2653a8", C: "#2f88d8", c: "#d02432", d: "#ec3d3c", t: "#3aa04a", u: "#74c850", V: "#8b5ad0", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const ph = f / N * TAU;
    // アーチの石壁
    for (let y = 2; y <= 18; y++) {
      for (let x = 2; x <= 18; x++) {
        const dx = (x - 10) / 8.4, dy = (y - 8.5) / 6.8;
        if (y < 8.5 && dx * dx + dy * dy > 1) continue;
        put(x, y, x === 2 || x === 18 || y < 4 ? "g" : "h");
      }
    }
    // 天井まで届く本棚
    const spine = "dtCoVuc";
    for (let y = 4; y <= 16; y++) {
      for (let x = 3; x <= 17; x++) {
        const dx = (x - 10) / 7.4, dy = (y - 8.5) / 5.8;
        if (y < 8.5 && dx * dx + dy * dy > 1) continue;
        put(x, y, y % 3 === 0 ? "j" : spine[(x * 3 + Math.floor(y / 3) * 5) % spine.length]);
      }
    }
    // 中央の吹き抜けと丸窓
    rect(7, 9, 7, 8, "Y");
    layer(() => {
      ell(10, 6, 3.2, 3.2, "o");
      ell(10, 6, 2.2, 2.2, "E");
      line(10, 4, 10, 8, "n"); line(8, 6, 12, 6, "n"); put(9, 5, "W");
    }, "g");
    // 差し込む光
    for (let y = 10; y <= 15; y += 2) dot(9 - Math.floor((y - 10) / 3), y, "q");
    // 螺旋階段
    rect(10, 9, 1, 8, "I");
    for (let i = 0; i < 8; i++) {
      const y = 16 - i, a = i * 1.15 + 0.4;
      const x = Math.round(10 + Math.cos(a) * 2.6);
      line(10, y, x, y, Math.sin(a) >= 0 ? "j" : "i");
      put(x, y - 1, "p");
    }
    // 床
    for (let x = 2; x <= 18; x++) { put(x, 17, "j"); put(x, 18, Math.floor(x / 3) % 2 ? "i" : "h"); }
    // ふわりと浮く本
    [[5, 11, 0, "c"], [15, 9, 2, "C"], [15, 14, 4, "t"]].forEach((b) => {
      const y = b[1] + Math.round(Math.sin(ph + b[2]));
      const tilt = Math.sin(ph * 2 + b[2]) > 0 ? 1 : 0;
      layer(() => {
        put(b[0] - 2, y - tilt, b[3]); put(b[0] - 1, y, "w"); put(b[0], y + 1, b[3]); put(b[0] + 1, y, "w"); put(b[0] + 2, y - tilt, b[3]);
        put(b[0] - 1, y + 1, b[3]); put(b[0] + 1, y + 1, b[3]); put(b[0], y, "W");
      });
    });
    // 舞う埃
    for (let k = 0; k < 6; k++) {
      const u = (f / N + k * 0.173) % 1;
      dot(7 + (k * 13) % 7 + Math.sin(u * TAU + k), 16 - u * 6 - (k % 3), u < 0.5 ? "W" : "p");
    }
    spark(9, 5, f % 24 < 10 ? 1 : -1, "q");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return grand_library_hall_8bit;
},
function(){
const sea_cave_8bit = (() => {
  // 海食洞　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", X: "#171120", Y: "#3d2f4a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78", B: "#2653a8", Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8", E: "#b8ecff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 切り立つ灰色の崖
    const tops = [6, 5, 4, 3, 3, 2, 3, 3, 2, 2, 3, 3, 2, 3, 4, 5, 7];
    tops.forEach((top, i) => {
      const x = i + 2;
      for (let y = top; y <= 16; y++) {
        const m = (x + Math.round(Math.sin(y * 0.6))) % 4;
        put(x, y, m === 0 ? "G" : x > 14 ? (m < 3 ? "H" : "G") : m < 2 ? "H" : "I");
      }
      // 崖の上の草
      put(x, top, i % 3 === 0 ? "v" : "u");
      put(x, top + 1, i % 2 ? "t" : "s");
    });
    // 波が削った丸い洞
    ell(10, 12, 6, 6.2, "F");
    ell(10, 12.5, 4.8, 5, "Y");
    ell(10, 13, 3.4, 3.8, "X");
    put(5, 9, "I"); put(6, 7, "I"); put(7, 6, "H");
    // 出入りする波
    const swell = Math.sin(ph);
    const surf = (x) => Math.round(14.5 + Math.sin(x * 0.8 - ph * 2) * 0.6 - swell);
    for (let x = 2; x <= 18; x++) {
      const top = surf(x), bottom = x < 3 || x > 17 ? 17 : 18;
      for (let y = top; y <= bottom; y++) {
        const v = y - top;
        put(x, y, v < 1 ? "T" : v < 2 ? "R" : Math.sin(x * 0.9 + y * 1.7 - ph) > 0.55 ? "R" : v < 3 ? "Q" : "B");
      }
      if (Math.sin(x * 1.2 + ph * 2) > 0.2) put(x, top, "W");
    }
    // 砕ける白波
    const burst = swell > 0.3 ? 1 : 0;
    for (const cx of [5, 16]) {
      ell(cx, surf(cx), 1.6 + burst * 0.5, 0.8 + burst, "W");
      for (let i = 0; i < 3; i++) {
        const u = (f / N * 2 + i / 3) % 1;
        dot(cx + (i - 1) * (1 + u), surf(cx) - 1 - Math.sin(u * Math.PI) * 3, i % 2 ? "W" : "E");
      }
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sea_cave_8bit;
}
]);
