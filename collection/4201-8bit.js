window.pixelBatch("4201-8bit",[
function(){
const corn_dog_8bit = (() => {
  // アメリカンドッグ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8a3a12", b: "#c4691a", c: "#ee9a2c", d: "#ffc45e", s: "#8a5a2c", t: "#e6bd7e", R: "#e8332c", Y: "#ffe02a", q: "#fff6cf", u: "#aab4d8", U: "#8d99c4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  // 立ちのぼる湯気
  function steam(x, y, f, off, h) {
    const t = (f / 24 + off) % 1;
    const sy = y - Math.floor(t * h), sx = x + Math.round(Math.sin(t * Math.PI * 2));
    fx(sx, sy, "u"); fx(sx, sy - 1, "U");
    if (t < 0.7) fx(sx + 1, sy - 2, "u");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const dy = Math.round(Math.sin(ph));
    line(3, 19 + dy, 8, 14 + dy, "t");
    line(4, 19 + dy, 9, 14 + dy, "s");
    // 太い衣
    for (let y = 1; y < 22; y++) {
      for (let x = 1; x < 22; x++) {
        const t = Math.max(0, Math.min(1, ((x - 10) - (y - 13 - dy)) / 12));
        const ox = x - 10 - 6 * t, oy = y - 13 - dy + 6 * t;
        if (ox * ox + oy * oy > 13) continue;
        const side = ox + oy;
        put(x, y, side > 3 ? "a" : side > 1 ? "b" : side < -2 ? "d" : "c");
      }
    }
    // ケチャップとからしの波線
    for (const p of [[8, 13], [9, 13], [10, 12], [10, 11], [11, 11], [12, 10], [12, 9], [13, 9], [14, 8], [14, 7], [15, 7], [16, 6]]) put(p[0], p[1] + dy, "R");
    for (const p of [[10, 15], [11, 14], [11, 13], [12, 13], [13, 12], [13, 11], [14, 11], [15, 10], [15, 9], [16, 9], [17, 8], [17, 7]]) put(p[0], p[1] + dy, "Y");
    const g1 = Math.floor((f % 24) / 3);
    put(9 + g1, 10 - g1 + dy, "q");
    put(10 + g1, 9 - g1 + dy, "q");
    steam(4, 11, f, 0, 6);
    steam(19, 17, f, 0.5, 5);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return corn_dog_8bit;
},
function(){
const champon_noodles_8bit = (() => {
  // 長崎ちゃんぽん　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8d96bd", b: "#cdd4ec", w: "#f6f8ff", r: "#c8262c", B: "#3f57a8", y: "#f7e9c2", n: "#e6ac38", N: "#ffe38e", g: "#5f9a3a", G: "#97c954", l: "#d4ee8c", P: "#ff6f96", p: "#ffd8e2", e: "#ea6230", E: "#ff9e62", o: "#f47a24", s: "#e4d8ee", k: "#5a3a48", u: "#aab4d8", U: "#8d99c4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  // 立ちのぼる湯気
  function steam(x, y, f, off, h) {
    const t = (f / 24 + off) % 1;
    const sy = y - Math.floor(t * h), sx = x + Math.round(Math.sin(t * Math.PI * 2));
    fx(sx, sy, "u"); fx(sx, sy - 1, "U");
    if (t < 0.7) fx(sx + 1, sy - 2, "u");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    poly([[2.5, 13], [20.5, 13], [18, 18.5], [15.5, 19.5], [7.5, 19.5], [5, 18.5]], "w");
    for (let x = 4; x <= 19; x++) { put(x, 17, "r"); if (x % 3 === 0) put(x, 15, "B"); }
    line(6, 19, 17, 19, "b");
    rect(8, 20, 8, 1, "b");
    part(() => {
      ell(11.5, 13, 9, 2.6, "w");
      ell(11.5, 13, 7.6, 1.7, "y");
    });
    part(() => {
      ell(8, 10, 3.6, 2.8, "G");
      ell(15, 10.5, 3.4, 2.6, "G");
      ell(11.5, 8.5, 3.6, 2.8, "G");
    }, "g");
    map(["l.", ".l"], 7, 9);
    map(["ll.", "..l"], 10, 7);
    put(14, 11, "l"); put(10, 11, "o"); put(11, 11, "o"); put(13, 9, "o"); put(8, 12, "k"); put(16, 12, "k");
    // 海老と烏賊
    part(() => map([".EEE.", "eeeEE", "e..eE", "...eE", "...e."], 12, 6));
    part(() => map([".WW", "WsW", "Ws.", ".W."], 4, 8));
    // 太麺
    for (let x = 5; x <= 18; x++) {
      put(x, 13 + (x % 4 < 2 ? 0 : 1), "N");
      put(x, 13 + (x % 4 < 2 ? 1 : 0), "n");
    }
    part(() => map([".PP.", "PppP"], 5, 12), "k");
    part(() => map([".PP.", "PppP"], 12, 13), "k");
    steam(6, 6, f, 0, 4);
    steam(11, 5, f, 0.35, 4);
    steam(19, 7, f, 0.68, 5);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return champon_noodles_8bit;
},
function(){
const goya_champuru_8bit = (() => {
  // ゴーヤチャンプルー　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#5a3422", b: "#a5653a", c: "#c4a476", d: "#ecd6a0", q: "#2f5c9a", G: "#2f7a22", g: "#56a82e", l: "#d4f08c", y: "#ffd63a", Y: "#fff190", o: "#e89a10", t: "#fff6d8", T: "#d9b672", p: "#b05a3e", P: "#e6a07a", f: "#ffd9ae", F: "#d98c5c", u: "#aab4d8", U: "#8d99c4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  // 立ちのぼる湯気
  function steam(x, y, f, off, h) {
    const t = (f / 24 + off) % 1;
    const sy = y - Math.floor(t * h), sx = x + Math.round(Math.sin(t * Math.PI * 2));
    fx(sx, sy, "u"); fx(sx, sy - 1, "U");
    if (t < 0.7) fx(sx + 1, sy - 2, "u");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    ell(11.5, 17, 9.4, 3.8, (x, y) => y > 18 ? "a" : "b");
    ell(11.5, 16, 9.4, 3.6, "c");
    ell(11.5, 15.7, 7.4, 2.4, "d");
    for (let x = 4; x <= 19; x += 3) put(x, 18, "q");
    // 具の山
    part(() => {
      ell(7, 14, 3, 2.2, "y");
      ell(15.5, 14.5, 3.2, 2.2, "y");
      ell(12, 11.5, 2.8, 2.2, "y");
    }, "o");
    put(6, 13, "Y"); put(15, 13, "Y"); put(11, 11, "Y");
    part(() => map(["ttt.", "tttT", "TTTT"], 9, 9));
    part(() => map(["ppP", "Ppp"], 3, 13));
    part(() => map(["ppP.", ".Ppp"], 16, 12));
    const moon = ["GgggG", "glllg", ".g.g."];
    part(() => map([".ggg.", "glllg", "Gl.lG"], 4, 10));
    part(() => map([".ggg.", "glllg", "Gl.lG"], 13, 10));
    part(() => map(["Gl.lG", "glllg", ".GGG."], 9, 14));
    part(() => map(["tt.", "ttT", "TTT"], 5, 15));
    // 舞う鰹節
    [[7, 9, 0], [11, 7, 1.7], [16, 9, 3.1], [14, 14, 4.4]].forEach(([x, y, o]) => {
      const lift = Math.round(1 + Math.sin(ph * 2 + o));
      const tw = Math.sin(ph * 3 + o) > 0;
      part(() => map(tw ? ["ff.", ".Ff"] : [".ff", "fF."], x - 1, y - lift), "F");
    });
    steam(3, 9, f, 0.2, 5);
    steam(20, 8, f, 0.7, 5);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return goya_champuru_8bit;
},
function(){
const sata_andagi_8bit = (() => {
  // サーターアンダギー　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#5e2408", b: "#8c3c0e", c: "#b85a16", d: "#de8428", y: "#ffd062", Y: "#ffeaa0", w: "#f6f8ff", s: "#c7cfe6", r: "#d9605a", Z: "#ffd83a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    fx(x, y, "W");
    if (t >= 2 && t < 7) { fx(x - 1, y, "Z"); fx(x + 1, y, "Z"); fx(x, y - 1, "Z"); fx(x, y + 1, "Z"); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    poly([[2, 17], [11.5, 12.5], [21, 17], [11.5, 21.6]], "w");
    line(4, 17, 11, 20, "r"); line(12, 20, 19, 17, "r");
    
    function ball(cx, cy, rx, ry) {
      part(() => ell(cx, cy, rx, ry, (x, y, nx, ny) => {
        const v = nx * 0.6 + ny * 0.8;
        return v > 0.55 ? "a" : v > 0.05 ? "b" : v > -0.55 ? "c" : "d";
      }));
      const mx = Math.round(cx), my = Math.round(cy - ry * 0.4);
      map(["y...y", ".yYy.", "..y..", ".y.y."], mx - 2, my - 1);
      put(cx - 2, cy + 2, "d"); put(cx + 2, cy + 1, "Y");
    }
    ball(7.5, 13.5, 3.8, 3.6);
    ball(15.5, 13.5, 3.8, 3.6);
    const hop = Math.max(0, Math.sin(ph * 2));
    const sq = Math.sin(ph * 2) < -0.5 ? 1 : 0;
    ball(11.5 + Math.round(Math.sin(ph)), 8 - Math.round(hop * 2) + sq, 4.1 + sq * 0.5, 3.8 - sq * 0.4);
    sparkle(5, 14, f, 0);
    sparkle(18, 13, f, 8);
    sparkle(4, 7, f, 16);
    sparkle(19, 5, f, 12);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sata_andagi_8bit;
},
function(){
const sasa_dango_8bit = (() => {
  // 笹団子　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", d: "#1f5a26", g: "#3c9436", l: "#8fd058", S: "#f0d670", s: "#b8922c", m: "#8cb83c", n: "#5a8228", v: "#d8ee90", Z: "#ffd83a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    fx(x, y, "W");
    if (t >= 2 && t < 7) { fx(x - 1, y, "Z"); fx(x + 1, y, "Z"); fx(x, y - 1, "Z"); fx(x, y + 1, "Z"); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const sway = Math.sin(ph) * 1.4;
    const at = y => Math.round(sway * (y - 2) / 18);
    const hang = (rows, x, y, ol) => part(() => rows.forEach((r, j) => map([r], x + at(y + j), y + j)), ol);
    // 結び目といぐさ
    for (const [x1, y1] of [[5, 7], [17, 7], [11, 9]]) line(11, 3, x1 + at(y1), y1, "S");
    hang(["s.SSS.s", ".sSSSs.", "...s..."], 8, 2);
    const side = ["..g..", ".dlg.", "dglgd", "SSSSS", "dglgd", "dglgd", "dglgd", "SSSSS", "dglgd", ".dgd.", "..d.."];
    hang(side, 3, 7);
    hang(side, 15, 7);
    // 手前の開いた一本
    hang([
      "...g...",
      "..glg..",
      ".gmvmg.",
      "lmvWmml",
      "gmmmmng",
      "gmmmnng",
      ".gmnng.",
      "SSSSSSS",
      ".dglgd.",
      "..dgd..",
      "...d..."
    ], 8, 9);
    sparkle(12 + at(13), 13, f, 6);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sasa_dango_8bit;
},
function(){
const pumpkin_pie_8bit = (() => {
  // パンプキンパイ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8a4a14", b: "#bd7422", c: "#e39f3c", d: "#ffd27a", o: "#ee8018", O: "#ffa838", r: "#a8430c", k: "#6e3010", w: "#fdf7ee", s: "#d8c8c0", m: "#a8601c", u: "#aab4d8", U: "#8d99c4", Z: "#ffd83a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  // 立ちのぼる湯気
  function steam(x, y, f, off, h) {
    const t = (f / 24 + off) % 1;
    const sy = y - Math.floor(t * h), sx = x + Math.round(Math.sin(t * Math.PI * 2));
    fx(sx, sy, "u"); fx(sx, sy - 1, "U");
    if (t < 0.7) fx(sx + 1, sy - 2, "u");
  }
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    fx(x, y, "W");
    if (t >= 2 && t < 7) { fx(x - 1, y, "Z"); fx(x + 1, y, "Z"); fx(x, y - 1, "Z"); fx(x, y + 1, "Z"); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    ell(11.5, 18, 9.4, 3.4, "b");
    for (let x = 3; x <= 20; x += 2) put(x, Math.round(18 + 3 * Math.sqrt(Math.max(0, 1 - ((x - 11.5) / 9.4) ** 2))) - 1, "d");
    ell(11.5, 17.4, 7.6, 2.2, "O");
    line(5, 18, 8, 19, "o"); line(15, 19, 18, 18, "o");
    poly([[11.5, 16.5], [6.5, 21], [16.5, 21]], "k");
    const b = Math.round(Math.sin(ph));
    part(() => {
      poly([[2.5, 11 + b], [10, 8.5 + b], [20, 11 + b], [15.5, 13.5 + b]], "O");
      poly([[3, 11.5 + b], [15.5, 13 + b], [15.5, 15.6 + b], [3, 12.6 + b]], "r");
      line(3, 12 + b, 15, 15 + b, "c");
      poly([[15.5, 13 + b], [20.5, 10.6 + b], [20.5, 12.6 + b], [15.5, 15.6 + b]], "b");
      line(16, 13 + b, 20, 11 + b, "d");
    });
    const w = Math.round(Math.sin(ph * 4) * 0.8);
    part(() => {
      map(["..w..", ".www."], 9 + w, 5 + b);
      map([".wwws..", "wwwwwws", "sswwwss"], 8, 7 + b);
    }, "a");
    put(10 + w, 6 + b, "s"); put(10, 8 + b, "m"); put(13, 10 + b, "m");
    steam(3, 7, f, 0, 5);
    steam(19, 7, f, 0.5, 5);
    sparkle(6, 11 + b, f, 3);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pumpkin_pie_8bit;
},
function(){
const tajine_pot_dish_8bit = (() => {
  // タジン鍋料理　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#6e2a18", b: "#c4592c", c: "#f08a4a", t: "#17707e", T: "#23a89e", v: "#a0e8d0", y: "#ffc52e", Y: "#fff3a8", m: "#ac5a12", M: "#e89a30", g: "#5c741a", G: "#a8c440", h: "#f6ecd4", u: "#aab4d8", U: "#8d99c4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  // 立ちのぼる湯気
  function steam(x, y, f, off, h) {
    const t = (f / 24 + off) % 1;
    const sy = y - Math.floor(t * h), sx = x + Math.round(Math.sin(t * Math.PI * 2));
    fx(sx, sy, "u"); fx(sx, sy - 1, "U");
    if (t < 0.7) fx(sx + 1, sy - 2, "u");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    ell(11.5, 17.5, 9.4, 3.5, (x, y) => y > 18 ? "a" : "b");
    ell(11.5, 15.8, 9.4, 2.4, "c");
    ell(11.5, 15.8, 7.8, 1.6, "a");
    for (let x = 4; x <= 19; x += 3) put(x, 19, "y");
    part(() => ell(8, 14.5, 3, 2, "M"), "m");
    part(() => ell(14.5, 14, 3.2, 2.2, "M"), "m");
    part(() => ell(11.5, 13, 2.6, 2, "M"), "m");
    put(7, 14, "Y"); put(13, 13, "Y"); line(17, 13, 18, 12, "h");
    part(() => map([".yy.", "yYYy", ".yy."], 4, 14), "m");
    part(() => map([".yy.", "yYYy", ".yy."], 12, 15), "m");
    part(() => map(["GG", "gg"], 9, 15));
    part(() => map(["GG", "gg"], 17, 14));
    part(() => map(["GG", "gg"], 10, 12));
    // 持ち上がる三角帽子の蓋
    const up = Math.round(1 + Math.sin(ph));
    const t = Math.round(Math.sin(ph * 2) * 0.6);
    part(() => {
      const rows = [
        "........TT....",
        ".......vTTt...",
        "......vTTTtt..",
        "....yyyyyyyy..",
        "..vTTTTTTTTtt.",
        "yyYyYyYyYyYyyy",
        ".vTTTTTTTTTtt."
      ];
      rows.forEach((r, j) => map([r], 4 + (j < 3 ? t : 0), 5 - up + j));
    });
    part(() => map(["Yy", "yy"], 12 + t, 4 - up));
    steam(3, 11, f, 0, 5);
    steam(19, 11, f, 0.4, 5);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tajine_pot_dish_8bit;
},
function(){
const nasi_goreng_8bit = (() => {
  // ナシゴレン　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8d96bd", w: "#f6f8ff", s: "#d5dcf0", B: "#3f57a8", c: "#f4bd8a", C: "#ffdcae", D: "#d98c5c", r: "#a85c18", R: "#e29a34", q: "#ffcb68", e: "#d8342a", E: "#ff8060", g: "#2f7a2c", l: "#cdeb98", y: "#ffb81e", Y: "#fff08a", o: "#e06a0c", u: "#aab4d8", U: "#8d99c4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  // 立ちのぼる湯気
  function steam(x, y, f, off, h) {
    const t = (f / 24 + off) % 1;
    const sy = y - Math.floor(t * h), sx = x + Math.round(Math.sin(t * Math.PI * 2));
    fx(sx, sy, "u"); fx(sx, sy - 1, "U");
    if (t < 0.7) fx(sx + 1, sy - 2, "u");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    ell(11.5, 16, 9.4, 4.6, (x, y) => y > 18 ? "s" : "w");
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      put(11.5 + Math.cos(a) * 8.4, 16 + Math.sin(a) * 3.8, "B");
    }
    part(() => ell(5.8, 10, 2.8, 3.2, "c"), "D");
    part(() => ell(17.2, 10, 2.8, 3.2, "c"), "D");
    put(4, 9, "C"); put(6, 11, "D"); put(18, 9, "C"); put(17, 11, "D");
    part(() => ell(11.5, 13.5, 6.6, 4.6, (x, y) => {
      const v = (x * 7 + y * 13) % 11;
      return v === 0 ? "e" : v === 3 ? "g" : v === 5 || v === 8 ? "q" : v === 6 ? "r" : "R";
    }));
    const w = Math.round(Math.sin(ph * 4) * 0.7);
    part(() => {
      ell(11.5, 9.5, 5.4, 3.2, "w");
      ell(8, 10.5, 2, 1.8, "w");
    }, "r");
    part(() => map([".yy.", "yYyy", ".yy."], 10 + w, 8 + Math.abs(w)), "o");
    put(11 + w, 9 + Math.abs(w), "W");
    part(() => map([".ggg.", "glllg", ".ggg."], 3, 16));
    part(() => map([".ggg.", "glllg", ".ggg."], 7, 18));
    part(() => map(["..ee", "eEee", "eee."], 15, 15));
    part(() => map([".eee", "eEe.", "ee.."], 13, 18));
    steam(8, 6, f, 0, 4);
    steam(16, 5, f, 0.5, 4);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return nasi_goreng_8bit;
},
function(){
const raclette_cheese_8bit = (() => {
  // ラクレット　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#3c466e", b: "#7986b6", r: "#96521a", R: "#d09434", o: "#e09a0c", c: "#ffc928", C: "#ffe25c", q: "#fff6b0", p: "#bb8630", P: "#f0c862", h: "#ffeaa4", g: "#4a8226", G: "#96c648", u: "#aab4d8", U: "#8d99c4", Z: "#ffd83a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  // 立ちのぼる湯気
  function steam(x, y, f, off, h) {
    const t = (f / 24 + off) % 1;
    const sy = y - Math.floor(t * h), sx = x + Math.round(Math.sin(t * Math.PI * 2));
    fx(sx, sy, "u"); fx(sx, sy - 1, "U");
    if (t < 0.7) fx(sx + 1, sy - 2, "u");
  }
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    fx(x, y, "W");
    if (t >= 2 && t < 7) { fx(x - 1, y, "Z"); fx(x + 1, y, "Z"); fx(x, y - 1, "Z"); fx(x, y + 1, "Z"); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    ell(11.5, 18.4, 9, 2.4, (x, y) => y > 18 ? "a" : "b");
    part(() => ell(8, 18, 3.4, 2.4, "P"), "p");
    part(() => ell(16, 18, 4, 2.6, "P"), "p");
    part(() => ell(18.5, 16, 1.8, 2, "P"), "p");
    put(7, 17, "h"); put(18, 15, "h");
    part(() => map([".G", "Gg", "Gg", ".g"], 3, 16));
    // 傾いた半円のチーズ
    part(() => {
      poly([[2.5, 7], [3.5, 4], [7, 2.8], [12, 3.2], [17, 8.5], [5.5, 13.5]], "R");
      line(4, 4, 7, 3, "r"); line(7, 3, 11, 3, "r"); line(11, 3, 16, 8, "r");
    });
    part(() => poly([[2.8, 7.5], [11.5, 4.5], [17, 8.5], [5.5, 13.5]], "c"));
    line(4, 7, 11, 5, "q");
    for (const p of [[6, 8], [7, 8], [6, 9], [10, 7], [11, 7], [8, 11], [13, 8]]) put(p[0], p[1], "o");
    // とろける流れ
    const s = Math.sin(ph);
    part(() => {
      line(6, 12, 16, 8, "C");
      poly([[5.5, 13.5], [16.5, 8.5], [17.5, 11], [6, 15]], "c");
      rect(15, 10, 3, 7, "c");
      rect(14, 14, 3, 3, "c");
      ell(15.5, 17, 4 + s * 0.6, 1.8, "c");
      line(7, 13, 7, 14 + Math.round(1 + s), "c");
      line(11, 12, 11, 12 + Math.round(1.5 + Math.sin(ph + 2)), "c");
      line(12, 17, 12, 18 + Math.round(s * 0.6), "c");
      line(19, 17, 19, 18 - Math.round(s * 0.6), "c");
    }, "o");
    const t = (f % 24) / 24;
    const gy = 10 + Math.floor(t * 7);
    put(16, gy, "q"); put(16, gy + 1, "q");
    put(14, 17, "q");
    steam(19, 9, f, 0, 5);
    sparkle(9, 5, f, 2);
    sparkle(17, 17, f, 14);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return raclette_cheese_8bit;
},
function(){
const croquembouche_8bit = (() => {
  // クロカンブッシュ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8a4410", b: "#c8761e", c: "#f0ac3a", d: "#ffe394", y: "#ffd23a", q: "#fffbe0", P: "#ff6f9e", p: "#ffc0d4", m: "#c8d0ea", s: "#8d96bd", g: "#56a03a", Z: "#ffd83a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, later;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function map(rows, x, y) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 下の絵との境目に輪郭を引いて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol;
    }
  }
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) later.push([Math.round(x), Math.round(y), c]);
  }
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    fx(x, y, "W");
    if (t >= 2 && t < 7) { fx(x - 1, y, "Z"); fx(x + 1, y, "Z"); fx(x, y - 1, "Z"); fx(x, y + 1, "Z"); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
      if (c) dot(i % S, (i / S) | 0, c);
    }
    for (const q of later) dot(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    ell(11.5, 19.4, 9, 1.2, (x, y) => y > 19 ? "m" : "W");
    const puff = ["dca", "ccb", "bba"];
    [[1, 4], [2, 7], [3, 10], [4, 13], [5, 16]].forEach(([n, y]) => {
      for (let i = 0; i < n; i++) part(() => map(puff, Math.round(11.5 - n * 1.5) + i * 3, y), "a");
    });
    
    // 飴の糸
    [[[4, 17], [15, 12]], [[7, 13], [18, 17]], [[8, 9], [14, 14]], [[14, 8], [8, 6]], [[10, 4], [15, 11]]].forEach(([p, q], k) => {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        put(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, (i + k * 3 - Math.floor(f / 2) + 48) % 8 < 2 ? "q" : "y");
      }
    });
    const bloom = (x, y, c, d) => part(() => map([".o.", "oyo", ".o."].map(r => r.replace(/o/g, c).replace("y", d)), x - 1, y - 1), "a");
    bloom(12, 3, "W", "y");
    bloom(4, 17, "P", "y");
    bloom(19, 17, "p", "y");
    bloom(14, 14, "P", "y");
    bloom(8, 11, "p", "y");
    put(3, 19, "g"); put(20, 19, "g");
    sparkle(4, 11, f, 0);
    sparkle(18, 10, f, 8);
    sparkle(6, 5, f, 16);
    sparkle(17, 3, f, 5);
  }

  return function(frame = 0) {
    g = new Array(S * S);
    later = [];
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return croquembouche_8bit;
}
]);
