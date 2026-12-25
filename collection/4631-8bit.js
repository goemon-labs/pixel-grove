window.pixelBatch("4631-8bit",[
function(){
const ibex_8bit = (() => {
  // アイベックス　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", K: "#251728", k: "#17101c", c: "#d02432", f: "#7a2a14", i: "#ff9c32",
    n: "#c07e1c", o: "#f2ae2c", r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562", B: "#fff0da",
    Y: "#e8d8b0", Z: "#c4ac84"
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

  function scene(t) {
    const u = t % 24;
    const hop = u < 12 ? Math.round(Math.sin(u / 12 * Math.PI)) : 0;
    part(() => {
      poly([[2, 21], [4, 20], [8, 19], [13, 20], [17, 19], [20, 21]], (x, y) => (y < 20 ? "4" : x < 10 ? "3" : "2"));
    });
    const y = -hop, tuck = hop;
    part(() => {
      for (const [x, x2] of [[5, 4 + tuck], [8, 8 + tuck], [11, 11 - tuck], [14, 15 - tuck]]) { line(x, 14 + y, x2, 18 + y - tuck, "u"); put(x2, 19 + y - tuck, "r"); }
    });
    part(() => map([
      "......YZYY.........",
      "....YYYYZYYZ.......",
      "...ZYY...YZYY......",
      "..YY.......YZY.....",
      "..Z........uZYu....",
      "..........uuuuuu...",
      "..........uuukvuuu.",
      ".........uuuuuuBBB.",
      ".s.......uuuuuBBBr.",
      ".suuuuuuuuuuu.ss...",
      "..ttttttttttts.....",
      "..tttttttttts......",
      "...sYYYYYYts......."
    ], 2, 3 + y));
    if (u === 20 || u === 21) put(15, 9 + y, "s");
    if (u >= 11 && u < 17) { glint(3 - (u - 11) / 4, 19, "Y"); glint(17 + (u - 11) / 2, 18, "Y"); }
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
return ibex_8bit;
},
function(){
const jiangshi_8bit = (() => {
  // 跳ねる僵尸キョンシー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff", K: "#251728", k: "#17101c", a: "#6e0f1e",
    c: "#d02432", o: "#f2ae2c", p: "#ffd548", H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", Q: "#ff7faa",
    S: "#2a1c4e", T: "#4a3180"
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
    const air = u < 16 ? Math.sin(u / 16 * Math.PI) : 0;
    const y = -Math.round(air * 2);
    const squash = u >= 17 && u < 21 ? 1 : 0;
    const by = y + squash;
    for (let x = 6 + Math.round(air * 2); x <= 14 - Math.round(air * 2); x++) put(x, 20, "S");
    part(() => map(["111..111", "111..111"], 6, 18 + y));
    part(() => map([
      "IIIIIIIII",
      "IIooIooII",
      "cccccccccc",
      "ITTTTTTTTH",
      "pLpLpLpLpL"
    ], 5, 13 + y));
    part(() => map([
      "......cc......",
      "....222222....",
      "..2111111112..",
      "..cccccccccc..",
      "...55555554...",
      "...5kk55kk4...",
      "...5Q5555Q4...",
      "...555aaa54...",
      "....444444...."
    ], 3, 4 + by));
    part(() => {
      const flap = Math.round(air + Math.sin(ph * 4) * 0.4);
      rect(9, 7 + by, 2, 3, "p"); rect(9 + flap, 10 + by, 2, 2, "p"); put(9, 8 + by, "c"); put(9 + flap, 10 + by, "o");
    });
    part(() => {
      rect(11, 14 + by, 7, 3, "J"); rect(11, 16 + by, 7, 1, "I"); rect(17, 14 + by, 1, 3, "p");
      rect(18, 14 + by, 2, 3, "4"); put(19, 17 + by - (air > 0.5 ? 1 : 0), "3"); put(18, 17 + by, "3");
    });
    if (u >= 16 && u < 21) { const d = (u - 16) / 2; glint(4 - d, 20, "4"); glint(16 + d, 20, "4"); glint(3 - d, 18, "5"); glint(17 + d, 18, "5"); }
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
return jiangshi_8bit;
},
function(){
const animal_onesie_8bit = (() => {
  // 着ぐるみパジャマ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", k: "#17101c", c: "#d02432", f: "#7a2a14", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c",
    p: "#ffd548", t: "#95512c", u: "#bd7a3e", B: "#fff0da", D: "#1f6a3a", E: "#349a45", F: "#62c653", Q: "#ff7faa",
    S: "#2a1c4e", Z: "#c4ac84", w: "#fffaf0"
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
    const wag = Math.round(Math.sin(ph * 2) * 1.4);
    const bob = Math.round(Math.max(0, Math.sin(ph * 4)));
    part(() => {
      line(14, 17, 17, 18, "E"); line(14, 18, 18, 18, "E"); line(17, 17, 19, 15 - wag, "F"); line(18, 17, 20, 15 - wag, "E");
      put(17, 16 - (wag > 0 ? 1 : 0), "p"); put(19, 13 - wag, "p"); put(19, 14 - wag, "o");
    });
    part(() => {
      ell(10.5, 16, 5, 4, "F");
      line(6, 14, 3, 16 + bob, "F"); line(6, 15, 3, 17 + bob, "E");
      line(15, 14, 17, 16 - bob, "E"); line(15, 15, 17, 17 - bob, "D");
    });
    part(() => { rect(5, 19, 4, 2, "F"); rect(13, 19, 4, 2, "E"); put(5, 20, "w"); put(7, 20, "w"); put(14, 20, "w"); put(16, 20, "w"); });
    part(() => { ell(10.5, 16.5, 2.8, 3, "B"); line(9, 16, 12, 16, "Z"); line(9, 18, 12, 18, "Z"); });
    for (const x of [5, 16]) part(() => { ell(x, 5 - bob, 2.3, 2.3, "F"); put(x, 5 - bob, "Q"); });
    part(() => { ell(10.5, 9 - bob, 7.6, 5.6, (x, y) => (x > 15 || y > 12 ? "E" : "F")); put(10, 3 - bob, "p"); put(11, 3 - bob, "p"); put(10, 2, "p"); });
    part(() => {
      ell(10.5, 11 - bob, 4.4, 3.2, "B");
      ell(10.5, 11.3 - bob, 3.4, 2.4, "S");
      put(8, 9 - bob, "W"); put(10, 9 - bob, "W"); put(11, 9 - bob, "W"); put(13, 9 - bob, "W");
    });
    for (const x of [7, 13]) { rect(x, 5 - bob, 2, 3, "k"); put(x, 5 - bob, "W"); }
    put(9, 14 - bob, "B"); put(12, 14 - bob, "B"); put(9, 15, "w"); put(12, 15, "w");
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
return animal_onesie_8bit;
},
function(){
const galette_des_rois_8bit = (() => {
  // 王様のパイ菓子　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", c: "#d02432", f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a", B: "#fff0da", F: "#62c653", J: "#2f78d4"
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

  function scene(t, ph) {
    const out = 1 + Math.round((0.5 - 0.5 * Math.cos(ph + 2.2)) * 2);
    const cx = 10, cy = 12;
    const has = (x, y) => ((x - cx) / 8.3) ** 2 + ((y - cy) / 4.6) ** 2 <= 1;
    const inCut = (x, y) => { const a = Math.atan2((y - cy) / 4.6, (x - cx) / 8.3); return a > 0.2 && a < 1.35; };
    function pie(dx, dy, slice) {
      part(() => {
        for (let y = 2; y <= 20; y++) {
          for (let x = 2; x <= 20; x++) {
            const px = x - dx, py = y - dy;
            if (has(px, py) && inCut(px, py) === slice) {
              const rim = ((px - cx) / 8.3) ** 2 + ((py - cy) / 4.6) ** 2 > 0.66;
              put(x, y, rim ? "h" : (px + py * 2) % 5 === 0 ? "g" : px < cx ? "j" : "i");
              continue;
            }
            for (let k = 1; k <= 3; k++) {
              if (has(px, py - k) && inCut(px, py - k) === slice) {
                put(x, y, slice && px <= cx + 3 ? (k === 2 ? "q" : "o") : k === 1 ? "o" : k === 2 ? "g" : "f");
                break;
              }
            }
          }
        }
      });
    }
    pie(0, 0, false);
    if (out > 1) {
      part(() => { rect(12, 15, 2, 2, "B"); rect(12, 17, 2, 2, "J"); put(12, 14, "c"); put(13, 14, "c"); });
      if (out > 2 && t % 8 < 5) spark(11, 15, 1, "p");
    }
    pie(out, Math.round(out * 0.6), true);
    part(() => map([
      "q...q...q",
      "p..ppp..p",
      "pp.ppp.pp",
      "ppppppppp",
      "oJooconoF"
    ], 6, 5, false, { n: "o" }));
    if (t % 16 < 6) spark(8, 8, t % 16 < 3 ? 2 : 1, "q");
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
return galette_des_rois_8bit;
},
function(){
const snake_charmer_8bit = (() => {
  // 笛の蛇使い　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "4": "#bcc8e4", K: "#251728", k: "#17101c", b: "#a3162a", c: "#d02432", d: "#ec3d3c", f: "#7a2a14", h: "#e8741f",
    i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a", r: "#3f1f1c", s: "#6b3422", t: "#95512c",
    u: "#bd7a3e", v: "#dea562", y: "#e0987a", z: "#f6c09a", D: "#1f6a3a", E: "#349a45", F: "#62c653", J: "#2f78d4",
    Q: "#ff7faa", T: "#4a3180", U: "#7250b4", w: "#fffaf0"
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
    const sw = Math.sin(ph);
    part(() => { rect(2, 19, 11, 2, "T"); rect(2, 19, 11, 1, "U"); put(3, 20, "p"); put(11, 20, "p"); });
    part(() => { ell(6.5, 17, 4.4, 2.2, "w"); put(3, 18, "z"); put(10, 18, "z"); });
    part(() => { ell(6, 14, 3, 3.4, (x) => (x < 6 ? "i" : "h")); rect(4, 16, 5, 1, "c"); });
    part(() => map([".zzzz.", "4zzkzk", "44zzzy", ".4444Q", "..44.."], 3, 7));
    part(() => map(["....w..", "..ddw..", ".dddddd", "ddddpdd", ".bbbbbb"], 3, 2));
    part(() => { line(9, 11, 13, 13, "u"); put(14, 14, "s"); put(14, 13, "v"); put(8, 14, "h"); line(8, 14, 10, 13, "i"); put(11, 12, "z"); });
    const hx = Math.round(16 + sw * 1.5), hy = Math.round(6 + Math.cos(ph * 2) * 0.7);
    part(() => {
      for (let k = 0; k <= 10; k++) {
        const s = k / 10;
        const x = Math.round(16 + (hx - 16) * s + Math.sin(s * Math.PI * 2 - ph * 2) * 1.3 * (1 - s * 0.6));
        const y = Math.round(15 - (15 - hy - 2) * s);
        rect(x, y, 2, 1, k % 3 ? "E" : "D"); put(x + 1, y, "q");
      }
      map([".FFF.", "kFFFk", "EFFFE", ".EqE."], hx - 2, hy - 1);
    });
    if (t % 12 < 5) { glint(hx, hy + 3, "d"); glint(hx - 1, hy + 4, "c"); glint(hx + 1, hy + 4, "c"); }
    part(() => {
      poly([[11.5, 16], [20.5, 16], [19, 21], [13, 21]], (x, y) => ((x + y) % 2 ? "u" : "v"));
      rect(12, 15, 9, 2, "t"); rect(14, 15, 5, 1, "r");
    });
    part(() => rect(16 + Math.round(Math.sin(-ph * 2) * 0.6), 14, 2, 2, "E"));
    const u = (t % 24) / 24;
    const nx = Math.round(11 + u * 2), ny = Math.round(8 - u * 5);
    glint(nx, ny, "J"); glint(nx - 1, ny, "J"); glint(nx, ny - 1, "J"); glint(nx, ny - 2, "J"); glint(nx + 1, ny - 2, "J");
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
return snake_charmer_8bit;
},
function(){
const dry_ice_fog_8bit = (() => {
  // ドライアイスの白煙　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff", "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff", K: "#251728", W: "#ffffff",
    c: "#d02432", f: "#7a2a14", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", t: "#95512c", u: "#bd7a3e", J: "#2f78d4",
    L: "#55b4f0", M: "#b4ecff"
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
    part(() => { ell(11, 20, 5, 1.2, "3"); });
    part(() => { ell(11, 14, 7.2, 6.4, "4"); rect(7, 7, 9, 3, "4"); });
    ell(11, 14, 6, 5.3, (x, y) => (y < 13 ? "M" : x > 13 || y > 17 ? "J" : "L"));
    for (let x = 6; x <= 16; x++) put(x, 11 + Math.round(Math.sin(x + ph * 4) * 0.5), "W");
    part(() => { poly([[7.5, 17], [10, 14.5], [13, 15.5], [15, 17], [13, 19], [9, 19]], (x, y) => (x + y < 27 ? "8" : "5")); });
    for (let i = 0; i < 4; i++) {
      const u = ((t * 2 + i * 12) % 48) / 48;
      put(8 + (i * 5) % 7 + Math.sin(u * 8 + i), 17 - u * 6, "W");
    }
    put(6, 13, "W"); put(6, 14, "W");
    part(() => { rect(6, 7, 11, 2, "5"); rect(6, 8, 11, 1, "3"); });
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const u = ((t + i * 16 + (side > 0 ? 8 : 0)) % 48) / 48;
        const x = 11 + side * (4 + Math.min(1, u * 2.2) * 3 + u * u);
        const y = 6 + Math.max(0, u - 0.15) * 14;
        const r = 2.4 - u * 1.2;
        ell(x, y, r + 0.3, r * 0.8, "7");
      }
    }
    for (const [dx, r, off] of [[-4, 2.6, 0], [4, 2.6, 2], [0, 3.2, 4]]) {
      const w = Math.sin(ph * 2 + off) * 0.5;
      ell(11 + dx, 6 - w, r + w * 0.4, r * 0.75 + w * 0.3, (x, y) => (y > 6 ? "6" : "8"));
    }
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48;
      ell(9 + i * 5 + Math.sin(u * 6), 4 - u * 2, 1.8 * (1 - u) + 0.5, 1.2 * (1 - u) + 0.4, "7");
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
return dry_ice_fog_8bit;
},
function(){
const dental_braces_8bit = (() => {
  // 歯の矯正ワイヤー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#5c6484", "5": "#eef4ff", K: "#251728", W: "#ffffff", i: "#ff9c32", F: "#62c653", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", V: "#a382da", Y: "#e8d8b0", w: "#fffaf0"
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

  function scene(t, ph) {
    const open = Math.round(0.5 - 0.5 * Math.cos(ph * 2));
    const xs = [2, 6, 10, 14, 18];
    const bands = ["P", "L", "F", "V", "i"];
    function jaw(upper) {
      const off = upper ? -open : open;
      part(() => {
        if (upper) map(["....QQQQQQQQQQQ....", "..QQPPPPPPPPPPPQQ..", "QQPPPPPPPPPPPPPPPQQ", "OOOOOOOOOOOOOOOOOOO"], 2, 4 + off);
        else map(["OOOOOOOOOOOOOOOOOOO", "PPPPPPPPPPPPPPPPPPP", "..PPPPPPPPPPPPPPP..", "....NNNNNNNNNNN...."], 2, 16 + off);
      });
      xs.forEach((x, i) => {
        const y = (upper ? 7 : 12) + off;
        const short = (i === 0 || i === 4) ? 1 : 0;
        part(() => {
          rect(x, y + (upper ? 0 : short), 3, 4 - short, "w");
          rect(x + 2, y + (upper ? 0 : short), 1, 4 - short, "Y");
        });
      });
      const wy = (upper ? 8 : 14) + off;
      rect(2, wy, 19, 1, "2");
      xs.forEach((x, i) => {
        const col = bands[(i + (upper ? 0 : 2)) % 5];
        put(x, wy, col); put(x + 2, wy, col); put(x + 1, wy, "5");
        put(x + 1, wy - 1, col); put(x + 1, wy + 1, col);
      });
    }
    jaw(true);
    jaw(false);
    const idx = Math.floor(t / 3) % 8;
    const k = idx < 5 ? idx : 8 - idx;
    spark(xs[k] + 1, (Math.floor(t / 24) % 2 ? 14 + open : 8 - open), t % 3 === 1 ? 2 : 1, "M");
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
return dental_braces_8bit;
},
function(){
const ram_curl_horns_8bit = (() => {
  // 羊の巻き角　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff", "6": "#c3d3ea", "7": "#e2ecfa", K: "#251728",
    W: "#ffffff", c: "#d02432", f: "#7a2a14", i: "#ff9c32", n: "#c07e1c", o: "#f2ae2c", q: "#fff29a", r: "#3f1f1c",
    s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562", x: "#b86a55", B: "#fff0da", Y: "#e8d8b0", Z: "#c4ac84"
  };
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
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

  function scene(t) {
    const hl = Math.floor(t / 3) % 8;
    const horn = [
      "...1111...",
      ".22111100.",
      ".221xx0000",
      "332xxxxx00",
      "33xx666xx.",
      "33x76x6x..",
      "44x77x6x..",
      "44xxxx6x..",
      ".4455xxx..",
      ".4455555..",
      "...5555..."
    ];
    const alias = { x: "r" };
    for (let i = 0; i < 8; i++) alias[i] = i === hl ? "q" : i % 2 ? "v" : "Y";
    part(() => { poly([[8, 7], [14, 7], [15, 12], [13, 19], [9, 19], [7, 12]], (x, y) => (y > 16 ? "s" : x > 12 ? "t" : "u")); put(9, 14, "s"); put(13, 14, "s"); line(10, 17, 12, 17, "s"); });
    part(() => map(horn, 2, 5, false, alias));
    part(() => map(horn, 11, 5, true, alias));
    part(() => { ell(11, 7, 3.2, 2.6, "B"); put(10, 6, "W"); put(12, 8, "Z"); put(9, 8, "Z"); });
    if (t % 6 < 4) {
      const pts = [[7, 7], [6, 5], [4, 6], [2, 9], [3, 13], [5, 14], [8, 11], [6, 10]];
      glint(pts[hl][0], pts[hl][1], "W"); glint(22 - pts[hl][0], pts[hl][1], "W");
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
return ram_curl_horns_8bit;
},
function(){
const paper_sumo_8bit = (() => {
  // 紙相撲　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", k: "#17101c", c: "#d02432", e: "#ff7a62", f: "#7a2a14", h: "#e8741f", i: "#ff9c32",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    B: "#fff0da", J: "#2f78d4", L: "#55b4f0", Q: "#ff7faa", Y: "#e8d8b0"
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
    const tap = t % 8 < 2 ? 1 : 0;
    const shake = t % 4 < 2 ? 1 : 0;
    const push = Math.round(Math.sin(ph));
    part(() => {
      poly([[3, 15 + tap], [20, 15 + tap], [21, 18 + tap], [1, 18 + tap]], "v");
      rect(2, 18, 19, 3, "t"); rect(2, 18, 19, 1, "u");
      for (let x = 4; x < 20; x += 4) put(x, 20, "s");
      line(5, 17 + tap, 17, 17 + tap, "Y");
    });
    const body = [
      "..kk....",
      ".kkkk...",
      ".kBBB...",
      ".kBkB...",
      "..BBQ...",
      ".hmmm...",
      "hmmmmmBB",
      "hmmm....",
      "ppppp...",
      "hmmmm...",
      "mm..mm..",
      "BB..BB.."
    ];
    part(() => map(body, 3 + push, 4 + tap + shake, false, { m: "c", h: "e" }));
    part(() => map(body, 12 + push, 5 + tap - shake, true, { m: "J", h: "L" }));
    if (t % 8 < 4) { const k = (t % 8) / 2; glint(3 - k, 9 - k, "o"); glint(19 + k, 9 - k, "o"); glint(2 - k, 12, "p"); glint(20 + k, 12, "p"); }
    if (t % 16 >= 8 && t % 16 < 13) spark(11 + push, 5, t % 16 < 10 ? 1 : 2, "p");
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
return paper_sumo_8bit;
},
function(){
const sensor_trash_bin_8bit = (() => {
  // 自動開閉ゴミ箱　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff", K: "#251728", W: "#ffffff", I: "#2447a0",
    J: "#2f78d4", L: "#55b4f0", M: "#b4ecff", T: "#4a3180", U: "#7250b4"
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
    const open = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
    const hand = t < 12 ? t / 12 : t < 28 ? 1 : t < 40 ? 1 - (t - 28) / 12 : 0;
    part(() => {
      rect(7, 10, 11, 11, "4"); rect(7, 10, 2, 11, "3"); rect(9, 10, 2, 11, "5"); rect(15, 10, 2, 11, "3"); rect(17, 10, 1, 11, "2");
      rect(7, 20, 11, 1, "1");
      if (open > 0) rect(8, 10, 9, 1, "J");
    });
    part(() => { rect(10, 12, 5, 4, "1"); rect(11, 13, 3, 2, open > 0 || hand > 0.7 ? "L" : "I"); put(11, 13, "M"); });
    const led = open > 0.3 ? (t % 4 < 2 ? "M" : "L") : "I";
    rect(10, 18, 5, 1, led);
    part(() => {
      const a = open * 0.52;
      for (let i = 0; i <= 11; i += 0.5) {
        const x = 18 - i * Math.cos(a), y = 9 - i * Math.sin(a);
        put(x, y, "4"); put(x, y - 1, i > 3 && i < 8 ? "W" : "5");
      }
    });
    if (open > 0.3) {
      for (let k = 0; k < 3; k++) glint(9 + k * 3, 8 - (t + k * 5) % 6 / 2, "L");
      if (t % 8 < 4) spark(12, 13, 2, "M");
    }
    if (hand > 0) {
      const d = Math.round((1 - hand) * -3);
      part(() => map(["TT.....", "TTT....", ".UUUU..", ".UUUUUU", ".UUU...", "..U.UU.", "..U...."], 2 + d, 2 + d));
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
return sensor_trash_bin_8bit;
}
]);
