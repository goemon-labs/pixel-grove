window.pixelBatch("4641-8bit",[
function(){
const vietnamese_coffee_8bit = (() => {
  // ベトナム練乳コーヒー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff", K: "#251728", W: "#ffffff", c: "#d02432",
    f: "#7a2a14", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e",
    v: "#dea562", M: "#b4ecff", Y: "#e8d8b0", w: "#fffaf0"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, n, c) {
    glint(x, y, "W");
    for (let k = 1; k <= n; k++) {
      const col = k === n ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    part(() => { poly([[5.5, 10], [16.5, 10], [15.5, 21], [6.5, 21]], (x) => (x < 7 ? "M" : x > 14 ? "4" : "5")); });
    for (let x = 7; x <= 15; x++) {
      const milk = 16 + Math.round(Math.sin(x * 0.8 + ph) * 0.7);
      for (let y = 12; y <= 19; y++) put(x, y, y > milk + 1 ? (x > 13 ? "Y" : "w") : y > milk ? "v" : y > milk - 1 ? "u" : y > milk - 2 ? "s" : "r");
    }
    put(8, 13, "W"); put(8, 14, "W"); put(15, 11, "W");
    part(() => { rect(4, 9, 15, 2, "4"); rect(4, 10, 15, 1, "2"); });
    part(() => { rect(7, 5, 9, 4, "3"); rect(8, 5, 2, 4, "5"); rect(14, 5, 2, 4, "2"); rect(7, 6, 9, 1, "4"); put(11, 7, "1"); put(13, 7, "1"); });
    part(() => { rect(6, 4, 11, 1, "4"); rect(8, 3, 7, 1, "5"); });
    part(() => { rect(10, 2, 3, 1, "4"); put(10, 2, "5"); });
    for (const [i, x] of [[0, 9], [1, 13], [2, 11]]) {
      const u = (t + i * 4) % 12;
      if (u < 3) rect(x, 11, 1, 1 + (u > 1 ? 1 : 0), "s");
      else if (u < 6) put(x, 11 + (u - 3) / 2, "s");
      else if (u < 9) { glint(x - 1, 12, "v"); glint(x + 1, 12, "v"); }
    }
    if (t % 24 < 6) spark(8, 6, t % 24 < 3 ? 1 : 2, "M");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return vietnamese_coffee_8bit;
},
function(){
const tsurushi_bina_8bit = (() => {
  // つるし雛　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", n: "#c07e1c", o: "#f2ae2c",
    p: "#ffd548", D: "#1f6a3a", E: "#349a45", F: "#62c653", H: "#18285e", J: "#2f78d4", P: "#df4a88", Q: "#ff7faa",
    R: "#ffc0d4", w: "#fffaf0"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字の並びをそのままドットにする（flip で左右反転、alias で色の差し替え）
  function map(rows, x, y, flip, alias) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, (alias && alias[k]) || k);
      }
    });
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, n, c) {
    glint(x, y, "W");
    for (let k = 1; k <= n; k++) {
      const col = k === n ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    part(() => { line(11, 2, 11, 3, "o"); });
    part(() => {
      map(["....ccccccccc....", "dddd.........cccc", "cpcdcpcdcpcdcpcbc"], 3, 4);
    });
    line(11, 3, 5, 5, "n"); line(11, 3, 17, 5, "n");
    const peach = [["..R..", ".RQP.", "RQQQP", ".FPE."]];
    const rabbit = [".w.w.", ".w.w.", "wcwcw", ".wPw.", ".ccc."];
    const temari = [".aJF.", "aaJFF", "ppppp", "DDcHH", ".DcH."];
    const spin = [".JFa.", "JJFaa", "ppppp", "cHHDD", ".cHD."];
    const tassel = [".p.", "ppp", "cdc", "cdc"];
    const strands = [
      { x: 4, items: [[peach[0], 7], [temari, 11], [rabbit, 16]] },
      { x: 11, items: [[rabbit, 7], [peach[0], 13], [tassel, 17]] },
      { x: 18, items: [[temari, 7], [rabbit, 12], [peach[0], 17]] }
    ];
    strands.forEach((st, i) => {
      const off = y => Math.round(Math.sin(ph - i * 1.3 - y * 0.1) * Math.min(1, (y - 6) / 7));
      for (let y = 7; y <= st.items[2][1]; y++) put(st.x + off(y), y, "n");
      st.items.forEach(([art, y], k) => {
        const a = art === temari && Math.floor((t + i * 4 + k * 3) / 6) % 2 ? spin : art;
        const turn = Math.cos(ph + i * 2.1 + k * 1.7) < 0;
        part(() => map(a, st.x + off(y) - (a[0].length >> 1), y, turn));
      });
    });
    if (t % 16 < 5) spark(16, 3, t % 16 < 2 ? 1 : 2, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tsurushi_bina_8bit;
},
function(){
const climbing_chalk_bag_8bit = (() => {
  // クライミングのチョーク袋　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "7": "#e2ecfa", K: "#251728", W: "#ffffff", c: "#d02432",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766", n: "#c07e1c", o: "#f2ae2c", t: "#95512c",
    u: "#bd7a3e", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da", I: "#2447a0", Y: "#e8d8b0", w: "#fffaf0"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字の並びをそのままドットにする（flip で左右反転、alias で色の差し替え）
  function map(rows, x, y, flip, alias) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, (alias && alias[k]) || k);
      }
    });
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    const u = t % 24;
    const dip = u < 8 ? u / 8 : u < 13 ? 1 : u < 19 ? 1 - (u - 13) / 6 : 0;
    const sway = Math.round(Math.sin(ph * 2) * 0.8);
    part(() => { rect(2, 8, 19, 2, "1"); rect(2, 8, 19, 1, "2"); });
    part(() => { rect(3, 7, 3, 4, "4"); put(4, 8, "1"); put(4, 9, "1"); });
    part(() => { line(7, 9, 7 + sway, 12, "3"); line(15, 9, 15 + sway, 12, "3"); });
    part(() => { ell(11 + sway, 12, 6.5, 2.2, "B"); rect(7 + sway, 11, 9, 2, "W"); });
    part(() => {
      const hx = Math.round(15 - dip * 4), hy = Math.round(3 + dip * 5);
      line(hx + 2, hy - 1, hx + 4, hy - 2, "I"); line(hx + 1, hy - 1, hx + 4, hy - 1, "z");
      map([".AAAz", "AAAAz", "AAAA.", "A.z.z", "A.z.."], hx - 2, hy);
    });
    part(() => {
      poly([[4.5 + sway, 13], [11 + sway, 15], [17.5 + sway, 13], [18 + sway, 17], [15 + sway, 21], [7 + sway, 21], [4 + sway, 17]], (x, y) => (x - sway < 8 ? "j" : x - sway > 14 ? "g" : y > 18 ? "h" : "i"));
      map(["..W..", ".W1W.", "11111"], 9 + sway, 16);
    });
    part(() => { for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI; put(11 + sway - Math.cos(a) * 6.5, 12.5 + Math.sin(a) * 2, k % 3 ? "B" : "Y"); put(11 + sway - Math.cos(a) * 6.5, 13.5 + Math.sin(a) * 2, "w"); } });
    if (u >= 8 && u < 23) {
      const k = (u - 8) / 15;
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * (1 + i * 0.17);
        const x = 10 + Math.cos(a) * (3 + k * 5), y = 9 + Math.sin(a) * (2 + k * 5) + k * k * 3;
        if (k < 0.5) ell(x, y, 1.4 - k, 1.2 - k, "7"); else glint(x, y, i % 2 ? "4" : "3");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return climbing_chalk_bag_8bit;
},
function(){
const neon_tetra_8bit = (() => {
  // ネオンテトラの群れ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "5": "#eef4ff", "6": "#c3d3ea", K: "#251728", W: "#ffffff", k: "#17101c", d: "#ec3d3c", D: "#1f6a3a", L: "#55b4f0",
    M: "#b4ecff"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（flip で左右反転、alias で色の差し替え）
  function map(rows, x, y, flip, alias) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, (alias && alias[k]) || k);
      }
    });
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    function fish(x, y, lag, idx) {
      const u = (t - lag + 48) % 48;
      const flip = u >= 24 && u < 40;
      const thin = (u >= 22 && u < 24) || (u >= 40 && u < 42);
      const dx = Math.round(Math.sin(ph + idx)), dy = Math.round(Math.sin(ph * 2 + idx * 1.7) * 0.8);
      const blink = 2 + Math.floor((t + idx * 5) / 3) % 6;
      const rows = thin
        ? [".DD.", "LMMk", "ddd5", ".d5."]
        : ["...DDD..", "6.LLLLkL", "66dddd55", "6..dd55."];
      if (!thin) rows[1] = rows[1].split("").map((c, i) => (c === "L" && i === blink ? "W" : c)).join("");
      part(() => map(rows, x + dx + (thin ? 2 : 0), y + dy, flip));
    }
    fish(4, 3, 0, 0);
    fish(12, 7, 2, 1);
    fish(3, 12, 3, 2);
    fish(11, 17, 5, 3);
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      glint([17, 2, 18][i], [5, 11, 16][i] - u * 4, "L");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return neon_tetra_8bit;
},
function(){
const kyosoku_8bit = (() => {
  // 脇息　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3b3f5c", "3": "#8893b6", K: "#251728", W: "#ffffff", k: "#17101c", b: "#a3162a", c: "#d02432", d: "#ec3d3c",
    f: "#7a2a14", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", t: "#95512c", u: "#bd7a3e", F: "#62c653",
    L: "#55b4f0", P: "#df4a88", Q: "#ff7faa", w: "#fffaf0"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字の並びをそのままドットにする（flip で左右反転、alias で色の差し替え）
  function map(rows, x, y, flip, alias) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, (alias && alias[k]) || k);
      }
    });
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, n, c) {
    glint(x, y, "W");
    for (let k = 1; k <= n; k++) {
      const col = k === n ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    part(() => { poly([[3.5, 17], [18.5, 17], [21, 21], [1, 21]], (x, y) => (y < 18 ? "d" : y < 20 ? "c" : "b")); put(5, 19, "o"); put(11, 19, "o"); put(17, 19, "o"); });
    part(() => { rect(3, 16, 17, 2, "1"); rect(3, 16, 17, 1, "3"); put(5, 17, "o"); put(11, 17, "p"); put(17, 17, "o"); });
    for (const [x, f] of [[4, 0], [16, 1]]) {
      part(() => {
        map(f ? [".11", "11.", "11.", "11.", "11.", "11.", ".11"] : ["11.", ".11", ".11", ".11", ".11", ".11", "11."], x, 9);
        put(x + 1, 12, "p"); put(x + 1, 13, "o");
      });
    }
    part(() => { rect(2, 7, 19, 3, "1"); rect(2, 7, 19, 1, "3"); rect(2, 9, 19, 1, "k"); put(3, 8, "p"); put(4, 8, "o"); put(18, 8, "o"); put(19, 8, "p"); });
    part(() => {
      poly([[6.5, 4], [15.5, 4], [16, 13], [6, 13]], (x, y) => (y === 5 || y === 12 ? "p" : (x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? "o" : (x + y) % 8 < 4 ? "F" : "L"));
      ell(11, 8.5, 2.2, 2.2, "p"); put(11, 8, "c"); put(11, 9, "b"); put(10, 8, "w"); put(12, 9, "w");
    });
    for (const [x, f] of [[8, 0], [14, 1.4]]) {
      const sw = Math.round(Math.sin(ph * 2 + f));
      part(() => { put(x, 13, "p"); put(x, 14, "o"); put(x + sw, 15, "Q"); put(x + sw - 1, 15, "P"); put(x + sw, 14, "Q"); });
    }
    const spots = [[4, 8], [6, 16], [18, 8], [15, 16]];
    const k = Math.floor(t / 12);
    if (t % 12 < 7) spark(spots[k][0], spots[k][1], t % 12 < 2 || t % 12 > 4 ? 1 : 2, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kyosoku_8bit;
},
function(){
const deer_crossing_sign_8bit = (() => {
  // 動物注意の標識　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#5c6484", "3": "#8893b6", "5": "#eef4ff", K: "#251728", W: "#ffffff", k: "#17101c", n: "#c07e1c", o: "#f2ae2c",
    p: "#ffd548", M: "#b4ecff"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 文字の並びをそのままドットにする（flip で左右反転、alias で色の差し替え）
  function map(rows, x, y, flip, alias) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, (alias && alias[k]) || k);
      }
    });
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, n, c) {
    glint(x, y, "W");
    for (let k = 1; k <= n; k++) {
      const col = k === n ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t) {
    part(() => { rect(10, 17, 3, 4, "3"); put(10, 18, "5"); put(10, 19, "5"); rect(8, 20, 7, 1, "2"); });
    part(() => {
      for (let y = 2; y <= 18; y++) {
        for (let x = 2; x <= 20; x++) {
          const d = Math.abs(x - 11) + Math.abs(y - 10);
          if (d <= 9) put(x, y, d > 8 ? (y < 10 ? "o" : "n") : "p");
        }
      }
    });
    const u = t % 24;
    const j = u < 16 ? Math.round(Math.sin(u / 16 * Math.PI)) : 0;
    const deer = ["......k...k", ".......k.k.", "........k..", "........kk.", "........kkk", ".......kk..", "k.....kk...", ".kkkkkkk...", ".kkkkkkk..."];
    map(deer.concat(j > 0 ? [".k...kkk...", "k.......k.."] : [".k.k..k.k..", ".k.k..k.k.."]), 5, 5 - j);
    const corners = [[11, 2], [19, 10], [11, 18], [3, 10]];
    const i = Math.floor(t / 12) % 4, f = (t % 12) / 12;
    const a = corners[i], b = corners[(i + 1) % 4];
    spark(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, t % 4 < 2 ? 2 : 1, "M");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return deer_crossing_sign_8bit;
},
function(){
const night_market_lanterns_8bit = (() => {
  // 夜市の提灯通り　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", k: "#17101c", b: "#a3162a", c: "#d02432", d: "#ec3d3c", f: "#7a2a14", h: "#e8741f",
    i: "#ff9c32", j: "#ffc766", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", r: "#3f1f1c", s: "#6b3422", t: "#95512c",
    u: "#bd7a3e", v: "#dea562", A: "#ffdcb8", F: "#62c653", J: "#2f78d4", O: "#a82a6c", S: "#2a1c4e", T: "#4a3180",
    U: "#7250b4", X: "#d8c4ff", Y: "#e8d8b0", w: "#fffaf0"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字の並びをそのままドットにする（flip で左右反転、alias で色の差し替え）
  function map(rows, x, y, flip, alias) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, (alias && alias[k]) || k);
      }
    });
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    part(() => { rect(3, 2, 17, 19, "S"); rect(2, 3, 19, 17, "S"); });
    rect(2, 6, 19, 3, "T"); rect(2, 9, 19, 2, "U"); rect(2, 11, 19, 2, "O"); rect(2, 13, 19, 2, "h");
    put(9, 3, t % 12 < 6 ? "W" : "X"); put(14, 4, t % 12 < 6 ? "X" : "W");
    poly([[9, 14], [13, 14], [19, 21], [3, 21]], (x, y) => (y < 16 ? "j" : (x + y * 2) % 5 === 0 ? "u" : y < 18 ? "v" : "t"));
    for (const side of [0, 1]) {
      part(() => {
        map(["ccc....", "wcwcc..", "cwcwcwc", "Yssssss", "ujjjj.s", "uFdpj..", "uuuuu..", "ssss...", "rrr...."], side ? 14 : 2, 12, !!side, side ? { c: "J" } : null);
      });
    }
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48;
      if (u < 0.8) glint(7 + i * 8 + Math.sin(u * 7), 17 - u * 5, u < 0.4 ? "w" : "A");
    }
    function lantern(x, y, big, lag) {
      const sw = Math.round(Math.sin(ph * 2 - lag) * 0.8);
      line(x, 2, x + sw, y, "k");
      part(() => {
        if (big) map([".kkk.", "bdddb", "cdiic", "bdddb", ".kkk.", "..p.."], x + sw - 2, y);
        else map([".k.", "cic", "bdb", ".p."], x + sw - 1, y);
      });
    }
    lantern(5, 3, true, 0);
    lantern(17, 3, true, 2.5);
    lantern(11, 4, true, 1.2);
    lantern(8, 10, false, 0.8);
    lantern(14, 10, false, 1.8);
    if (t % 24 < 12) { glint(2, 6, "j"); glint(20, 6, "j"); glint(11, 11, "j"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return night_market_lanterns_8bit;
},
function(){
const rolling_boulder_slope_8bit = (() => {
  // 大岩が転がる坂　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff", K: "#251728", c: "#d02432", f: "#7a2a14",
    i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    Y: "#e8d8b0", Z: "#c4ac84"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t) {
    const top = x => 10 + (x - 2) * 0.45;
    part(() => {
      poly([[2, 2], [21, 2], [21, 21], [2, 11]], (x, y) => (y % 3 === 0 || (x + Math.floor(y / 3) * 3) % 6 === 0 ? "1" : "2"));
      for (let x = 2; x <= 20; x++) {
        for (let y = Math.round(top(x)); y <= 20; y++) {
          const d = y - Math.round(top(x));
          put(x, y, d === 0 ? "5" : d === 1 ? "4" : d % 3 === 1 || (x + (d > 4 ? 3 : 0)) % 6 === 0 ? "1" : "3");
        }
      }
    });
    rect(2, 2, 19, 1, "Y"); rect(2, 3, 19, 1, "Z");
    for (let x = 5; x < 20; x += 5) rect(x, 2, 1, 2, "s");
    const bx = 1 + ((t + 24) % 48) / 48 * 20;
    const by = top(bx) - 4.6 - Math.abs(Math.sin(t * Math.PI / 6));
    const rot = (bx - 1) / 4.5;
    part(() => {
      ell(bx, by, 4.6, 4.6, (x, y) => {
        const v = (x - bx) + (y - by);
        return v < -3 ? "v" : v < 2 ? "u" : "t";
      });
      for (const [r, a, c] of [[2.6, 0, "s"], [3.2, 2.3, "s"], [2.2, 4.2, "r"], [1, 4.2, "r"], [3, 5.3, "Z"]]) {
        put(bx + Math.cos(a + rot) * r, by + Math.sin(a + rot) * r, c);
      }
    });
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 3) % 12) / 12;
      const x = bx - 5 - k * 5;
      if (x >= 3 && x <= 18) glint(x, top(x) - 1 - k * 3, i % 2 ? "Y" : "Z");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return rolling_boulder_slope_8bit;
},
function(){
const talking_drum_8bit = (() => {
  // トーキングドラム　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", c: "#d02432", d: "#ec3d3c", f: "#7a2a14", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548",
    q: "#fff29a", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    J: "#2f78d4", Z: "#c4ac84", w: "#fffaf0"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字の並びをそのままドットにする（flip で左右反転、alias で色の差し替え）
  function map(rows, x, y, flip, alias) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, (alias && alias[k]) || k);
      }
    });
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    const u = t % 12;
    const hit = u < 2;
    const sq = 0.5 - 0.5 * Math.cos(ph * 2);
    const waist = 3.8 - sq * 1.8, cx = 9;
    const half = y => waist + (6.6 - waist) * ((y - 12.5) / 6.5) ** 2;
    part(() => { map([".c", "c.", "c.", "c.", "c.", "c.", "c.", "c.", "c.", "c.", ".c"], 2, 7); });
    part(() => {
      for (let y = 7; y <= 18; y++) {
        const w = half(y);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const v = (x - cx) / w;
          put(x, y, v < -0.5 ? "t" : v > 0.55 ? "s" : "u");
        }
      }
      for (const v of [-0.75, -0.25, 0.25, 0.75]) {
        for (let y = 7; y <= 18; y++) put(cx + v * half(y), y, v < 0 ? "q" : "o");
      }
      for (let x = Math.ceil(cx - half(12)); x <= Math.floor(cx + half(12)); x++) { put(x, 12, "d"); put(x, 13, "c"); }
    });
    part(() => { ell(cx, 19, 7, 1.8, "t"); rect(3, 19, 13, 1, "v"); });
    part(() => { ell(cx, 7, 7.2, 2.6, "t"); ell(cx, 6.5, 6, 1.8, "B"); if (hit) rect(cx, 7, 3, 1, "Z"); else rect(cx - 3, 6, 3, 1, "w"); });
    const lift = u < 2 ? 0 : u < 8 ? Math.min(1, (u - 1) / 5) : Math.max(0, 1 - (u - 7) / 5);
    const hx = Math.round(11 + lift * 2), hy = Math.round(5 - lift * 2);
    part(() => { line(hx, hy, hx + 2, hy - 2, "v"); line(hx + 2, hy - 2, hx + 4, hy - 2, "v"); line(hx + 4, hy - 1, hx + 5, hy, "u"); put(hx, hy + 1, "u"); put(hx - 1, hy, "u"); });
    part(() => { rect(hx + 4, hy, 3, 3, "A"); put(hx + 6, hy + 2, "z"); put(hx + 4, hy + 2, "z"); });
    if (u < 4) { glint(9 - u, 3, "p"); glint(14 + u, 8 + u / 2, "o"); glint(7 - u, 2 + u / 2, "o"); }
    if (sq > 0.5) {
      for (const s of [-1, 1]) {
        const x = Math.round(cx + s * (waist + 3));
        glint(x, 12, "J"); glint(x + s, 11, "J"); glint(x + s, 13, "J");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return talking_drum_8bit;
},
function(){
const hatching_egg_toy_8bit = (() => {
  // 水でふ化する恐竜卵　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "3": "#8893b6",
    "4": "#bcc8e4", "5": "#eef4ff", "8": "#fbfdff", K: "#251728", W: "#ffffff", k: "#17101c", a: "#6e0f1e", c: "#d02432",
    f: "#7a2a14", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", B: "#fff0da",
    C: "#12402f", E: "#349a45", F: "#62c653", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff", Q: "#ff7faa", Y: "#e8d8b0",
    Z: "#c4ac84", w: "#fffaf0"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字の並びをそのままドットにする（flip で左右反転、alias で色の差し替え）
  function map(rows, x, y, flip, alias) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, (alias && alias[k]) || k);
      }
    });
  }
  // 手前の部品は、下の絵との境目に縁取りを入れて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周の縁取り（白煙どうしの境目は青灰にする）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      if (!c) {
        const near = [g[i - 1], g[i + 1], g[i - S], g[i + S]].filter(Boolean);
        if (near.length) c = near.every(v => v === "6" || v === "7" || v === "8") ? "3" : "K";
      }
      if (c) { ctx.fillStyle = pal[c] || pal.K; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(t, ph) {
    const u = (t + 22) % 48;
    const rise = u < 14 ? 0 : u < 22 ? (u - 14) / 8 : u < 38 ? 1 : u < 46 ? 1 - (u - 38) / 8 : 0;
    const crack = u < 4 ? 0 : u < 14 ? (u - 4) / 10 : 1;
    part(() => { ell(11, 12.5, 9.4, 8.6, "4"); rect(5, 4, 13, 2, "5"); });
    ell(11, 12.5, 8.4, 7.6, (x, y) => (y < 7 ? "5" : y < 8 ? "M" : y < 15 ? "L" : "J"));
    part(() => { rect(4, 2, 15, 2, "4"); rect(4, 2, 15, 1, "8"); });
    for (const [x, c] of [[5, "Z"], [8, "u"], [15, "t"], [17, "Z"]]) rect(x, 19, 2, 1, c);
    const dy = Math.round(rise * 5);
    const lower = [
      "ww.ww.ww.",
      "wwwwwwwww",
      "BBEBBBBBB",
      "BBBBBBEEY",
      ".BBBBBEY.",
      "..YYYYY.."
    ];
    const upper = [
      "...www...",
      "..wwEww..",
      ".wEwwwwB.",
      "wwwwwEEBB",
      "wwwwwBBBB",
      "w.ww.ww.B"
    ];
    if (rise > 0) {
      const hy = Math.round(12 - rise * 4);
      part(() => {
        map([
          "...FFFFF...",
          "..FFFFFFF..",
          ".FWkFFFWkF.",
          ".FkkFFFkkF.",
          "oQFFCFCFFQo",
          ".FFaaaaaFF.",
          "..EEEEEEE.."
        ], 6, hy);
      });
    }
    part(() => map(lower, 7, 14));
    if (rise > 0) {
      part(() => { rect(6, 14, 2, 2, "F"); rect(15, 14, 2, 2, "E"); });
      part(() => map(upper.slice(0, 5), 7, 8 - dy - (rise > 0.5 ? 1 : 0)));
    } else {
      part(() => map(upper.slice(0, 5), 7, 9));
      line(7, 13, 15, 13, "w");
      const n = Math.round(crack * 9);
      for (let i = 0; i < n; i++) {
        const x = 11 + (i % 2 ? Math.ceil(i / 2) : -i / 2);
        put(x, 13 + (Math.abs(x) % 2), "s");
      }
    }
    for (let i = 0; i < 5; i++) {
      const k = ((t + i * 16 / 3) % 16) / 16;
      const x = [5, 17, 4, 18, 6][i] + Math.sin(k * 8 + i) * 0.6, y = 18 - (i % 3) * 2 - k * 8;
      if (y >= 8) glint(x, y, i % 2 ? "W" : "M");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hatching_egg_toy_8bit;
}
]);
