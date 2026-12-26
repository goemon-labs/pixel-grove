window.pixelBatch("5911-8bit",[
function(){
const candle_snuffer_8bit = (() => {
  // ろうそくの火消し鐘　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", y: "#453049", b: "#a3162a", f: "#4a2418", h: "#9c5630", i: "#c67c42",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", t: "#d8cbc6", u: "#f3e9da",
    v: "#fffaf0", B: "#636b85", C: "#939db5", D: "#c3ccdc", k: "#f4761c"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const down = ease(f, 8, 18) - ease(f, 24, 32);
    const out = f >= 18 && f < 42;
    // 燭台
    part(() => art(13, 15, [".nnn.", "n...n", "n..on", ".onn."]));
    part(() => { rect(5, 16, 7, 1, "p"); rect(3, 17, 11, 1, "o"); rect(4, 18, 9, 1, "n"); });
    part(() => { rect(6, 11, 5, 5, "u"); rect(6, 11, 1, 5, "v"); rect(10, 11, 1, 5, "t"); put(7, 12, "v"); put(7, 13, "v"); });
    put(8, 10, out ? (f < 30 ? "k" : "y") : "f");
    if (!out) {
      const sway = Math.floor(f / 2) % 4;
      if (f >= 42 && f < 45) part(() => art(7, 8, [".o.", "kpk"]), "b");
      else part(() => art(7, 5, sway === 1 ? ["k..", "kk.", "kok", "opo", "kpk"] : sway === 3 ? ["..k", ".kk", "kok", "opo", "kpk"] : [".k.", ".k.", "kok", "opo", "kpk"]), "b");
    }
    // 煙
    if (f >= 25 && f < 43) {
      const k = f - 25;
      const len = Math.min(8, 2 + k);
      over(() => {
        for (let n = 0; n < len; n++) {
          if (k > 11 && n % 3 < (k - 11) / 3) continue;
          put(8 - Math.sin(n / 1.6 - k / 3) * (n / 4), 9 - n - k / 8, n < 3 ? "B" : n < 6 ? "C" : "D");
        }
      });
    }
    // 火消し
    const bx = Math.round(14 - down * 6), by = Math.round(4 + down * 2);
    part(() => { line(bx + 1, by, bx + 4, by - 2, "n"); put(bx + 4, by - 2, "i"); put(bx + 4, by - 1, "h"); });
    part(() => art(bx - 3, by, ["..pon..", ".ppoon.", ".poonm.", ".poonm.", "pppoonm"]));
    if (f >= 18 && f < 22) over(() => { const d = f - 18; put(3 - (d > 1 ? 1 : 0), 10 - d, "o"); put(14 + d, 11 - d, "o"); });
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return candle_snuffer_8bit;
},
function(){
const tractor_beam_8bit = (() => {
  // 吸い上げる光線　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", f: "#4a2418", h: "#9c5630", i: "#c67c42", j: "#e8ab68", m: "#8a5412",
    n: "#cf8d1e", p: "#fff09a", W: "#ffffff", B: "#636b85", C: "#939db5", E: "#e9eff8",
    X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc", l: "#6f9a1c", q: "#b6dc2c", r: "#eaff7c"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  // 輪郭を付けずに背面へ
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }

  function scene(f) {
    const half = (y) => 3 + (y - 7) * 0.45;
    under(() => {
      for (let y = 7; y <= 18; y++) {
        const h = half(y);
        for (let x = 0; x < S; x++) {
          const u = Math.abs(x - 10.5) / h;
          if (u > 1) continue;
          if (u > 0.78) put(x, y, "q");
          else put(x, y, (x + y) % 2 ? "r" : u < 0.4 ? "p" : "");
        }
      }
      rect(4, 19, 14, 1, "q");
    });
    // 上へ流れる輪
    for (let n = 0; n < 2; n++) {
      const y = Math.round(18 - ((f + n * 12) % 24) * 0.42);
      const h = Math.floor(half(y));
      over(() => { for (let x = Math.ceil(10.5 - h); x <= 10.5 + h; x++) put(x, y + (Math.abs(x - 10.5) > h - 2 ? -1 : 0), "l"); });
    }
    // くるくる回る箱
    const t = ((f + 20) % 48) / 48;
    const bx = 8 + Math.round(Math.sin(t * Math.PI * 4)), by = Math.round(15 - t * 7);
    const turn = Math.floor(f / 4) % 4;
    part(() => art(bx, by, [
      [".jjjj.", "jjjjjj", "iinhhh", "iinhhh", "iinhhh"],
      ["..jj..", "jjjjjj", "iiifhh", "nnnfmm", "iiifhh"],
      [".jjjj.", "jjjjjj", "iiinhh", "iiinhh", "iiinhh"],
      ["...jj.", ".jjjj.", "iiiiif", "nnnnnf", "iiiiif"]
    ][turn]));
    // 光の装置
    part(() => art(7, 2, ["..ZZZZ..", ".ZZYYYY.", ".YYYYYX."]));
    part(() => { rect(5, 5, 12, 1, "E"); rect(3, 6, 16, 1, "C"); rect(6, 7, 10, 1, "B"); });
    for (let k = 0; k < 4; k++) put(5 + k * 4, 6, (Math.floor(f / 4) + k) % 3 === 0 ? "r" : "l");
    over(() => {
      rect(8, 8, 6, 1, "r"); rect(9, 8, 4, 1, "W");
      for (let n = 0; n < 4; n++) {
        const y = 18 - ((f + n * 12) % 24) * 0.45;
        put(10.5 + Math.sin(n * 2.4) * (half(y) - 1.5), y, "W");
      }
    });
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tractor_beam_8bit;
},
function(){
const fulgurite_8bit = (() => {
  // 稲妻の化石フルグライト　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "9": "#72bdf2", K: "#251728", c: "#d02432", f: "#4a2418", g: "#733828",
    h: "#9c5630", i: "#c67c42", j: "#e8ab68", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    t: "#d8cbc6", u: "#f3e9da", W: "#ffffff"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    const p = (f % 24) / 18;
    const branches = [
      [[10, 16, 0], [9, 12, 0.25], [11, 9, 0.45], [9, 6, 0.7], [10, 2, 0.95]],
      [[11, 9, 0.45], [15, 8, 0.7], [17, 3, 0.95]],
      [[9, 12, 0.25], [5, 10, 0.55], [3, 5, 0.95]],
      [[11, 14, 0.15], [15, 13, 0.4], [18, 11, 0.6]]
    ];
    const glow = (d) => {
      const q = p - d;
      return q > -0.08 && q < 0.14 ? 2 : q >= 0.14 && q < 0.3 ? 1 : 0;
    };
    part(() => {
      branches.forEach((pts, b) => {
        for (let k = 0; k < pts.length - 1; k++) {
          const a = pts[k], c = pts[k + 1];
          const n = Math.max(Math.abs(c[0] - a[0]), Math.abs(c[1] - a[1])) * 2;
          for (let m = 0; m <= n; m++) {
            const t = m / n;
            const x = Math.round(a[0] + (c[0] - a[0]) * t), y = Math.round(a[1] + (c[1] - a[1]) * t);
            const g = glow(a[2] + (c[2] - a[2]) * t);
            const knot = (x * 3 + y * 5) % 7;
            put(x, y, g === 2 ? "W" : g === 1 ? "0" : knot === 0 ? "u" : "j");
            if (b === 0 || k === 0) put(x + 1, y, g === 2 ? "0" : g === 1 ? "9" : knot === 3 ? "g" : "i");
            else put(x, y + 1, g === 2 ? "0" : g === 1 ? "9" : knot === 3 ? "g" : "h");
          }
        }
      });
      put(8, 10, "i"); put(12, 11, "t"); put(8, 5, "t"); put(16, 6, "i");
    }, "g");
    // 先端の輝き
    [[10, 2, 0.95], [17, 3, 0.95], [3, 5, 0.95], [18, 11, 0.6]].forEach(([x, y, d]) => {
      const g = glow(d);
      put(x, y, g ? "W" : "t");
      if (g === 2) spark(x, y, 1, "9");
    });
    // 砂
    part(() => {
      poly([[2, 18], [5, 16], [9, 14.5], [13, 15], [16, 16], [20, 18], [19, 20], [3, 20]], (x, y) => ((x * 5 + y * 11) % 13 === 0 ? "i" : y > 17 || x > 13 ? "j" : "p"));
      put(5, 17, "h"); put(15, 18, "h"); put(16, 18, "i");
    }, "g");
    if (p < 0.2) over(() => { put(6, 14, "9"); put(5, 13, "0"); put(14, 13, "9"); });
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fulgurite_8bit;
},
function(){
const vein_viewer_8bit = (() => {
  // 血管を映す光の装置　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72", "6": "#1d2a5e",
    K: "#251728", W: "#ffffff", B: "#636b85", C: "#939db5", D: "#c3ccdc", E: "#e9eff8",
    H: "#f2a877", I: "#ffcda0", J: "#ffe8cc", r: "#eaff7c"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  // 輪郭を付けずに背面へ
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    const lx = Math.round(9.5 + 3 * Math.sin(f * Math.PI / 24));
    const lit = (x) => Math.abs(x - lx) <= 4;
    // 腕
    part(() => {
      const spans = { 13: [[4, 9]], 14: [[2, 14], [17, 18]], 15: [[2, 19]], 16: [[2, 19]], 17: [[2, 18]], 18: [[2, 15]] };
      for (const y in spans) {
        for (const [a, b] of spans[y]) {
          for (let x = a; x <= b; x++) {
            const k = y < 15 ? 0 : y > 16 ? 2 : 1;
            put(x, Number(y), lit(x) ? "543"[k] : "JIH"[k]);
          }
        }
      }
    });
    put(17, 16, "H"); put(18, 16, "H");
    // 血管
    for (const [x, y] of [[2, 16], [3, 16], [4, 16], [5, 15], [6, 15], [7, 16], [8, 16], [9, 16], [10, 15], [11, 15], [12, 16], [13, 16], [14, 15], [15, 15],
      [5, 14], [6, 14], [8, 17], [9, 18], [11, 14], [12, 14], [13, 17], [14, 18]]) {
      if (lit(x)) put(x, y, "1");
    }
    // 緑の光
    under(() => {
      for (let y = 9; y <= 12; y++) {
        const h = 2 + (y - 8) * 0.7;
        for (let x = 0; x < S; x++) {
          const d = Math.abs(x - lx);
          if (d > h) continue;
          if (d > h - 1) put(x, y, "4");
          else if ((x + y) % 2) put(x, y, "5");
        }
      }
    });
    // スタンドと装置
    part(() => { rect(lx + 4, 3, 19 - (lx + 4), 1, "D"); rect(18, 3, 1, 9, "C"); rect(17, 11, 2, 2, "B"); });
    part(() => { rect(lx - 3, 2, 7, 1, "W"); rect(lx - 4, 3, 9, 4, "E"); rect(lx + 3, 3, 2, 4, "D"); rect(lx - 3, 7, 7, 1, "B"); });
    rect(lx - 3, 3, 5, 3, "6");
    put(lx - 2, 5, "4"); put(lx - 1, 4, "4"); put(lx, 5, "4"); put(lx + 1, 4, "4");
    put(lx + 3, 4, f % 12 < 6 ? "4" : "2");
    rect(lx - 2, 8, 5, 1, "5");
    spark(lx + Math.round(Math.sin(f / 3) * 2), 13, f % 12 < 6 ? 1 : 0, "r");
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return vein_viewer_8bit;
},
function(){
const rosin_lump_8bit = (() => {
  // 琥珀色の松やに塊　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", c: "#d02432", f: "#4a2418", g: "#733828", h: "#9c5630", i: "#c67c42",
    n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#a99aa8", t: "#d8cbc6", u: "#f3e9da",
    v: "#fffaf0", W: "#ffffff", D: "#c3ccdc", k: "#f4761c", w: "#ffa62e"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    // 樹脂の塊（面ごとに色分け）
    part(() => {
      poly([[2.5, 12], [4.5, 6], [8.5, 2.5], [13.5, 3.5], [16.5, 8], [18, 14], [15, 17.5], [6, 17.5]], "k");
      poly([[4, 6.5], [9, 2.5], [9.5, 8], [5, 10]], "o");
      poly([[9, 2.5], [13.5, 3.5], [13, 8.5], [9.5, 8]], "p");
      poly([[2.5, 12], [5, 7], [5.5, 14], [6, 17]], "w");
      poly([[5, 10], [9.5, 8], [13, 8.5], [12, 14], [6, 14]], "w");
      poly([[13, 8.5], [16.5, 8.5], [18, 14], [12, 14]], "h");
      poly([[12, 14], [18, 14], [15, 17.5], [10, 17.5]], "h");
      poly([[6, 14], [12, 14], [10, 17.5], [6, 17.5]], "n");
    }, "g");
    line(5, 10, 9, 8, "p"); line(9, 8, 13, 9, "p"); line(13, 9, 12, 14, "p"); line(9, 8, 9, 3, "p");
    put(7, 12, "p"); put(10, 12, "o"); put(15, 11, "i"); put(7, 7, "W");
    // 走る光
    const s = (f % 24) - 6;
    over(() => {
      for (let y = 4; y <= 15; y++) {
        const x = s + 12 - Math.round(y * 0.6);
        if (x > 4 + Math.max(0, 8 - y) && x < 16 - Math.max(0, 7 - y)) put(x, y, "W");
      }
    });
    // ぱきりと落ちる小片
    const fall = f >= 20 && f < 44;
    const k = f - 20;
    const x = fall ? 15 + Math.min(2, Math.round(k * 0.3)) : 15;
    const y = fall ? 3 + Math.min(12, Math.round(k * k * 0.14)) : 3;
    if (f < 44 || f >= 46) {
      const turn = fall && k < 10 ? Math.floor(k / 2) % 2 : 0;
      part(() => art(x, y, turn ? [".oo", "wwk", "w.."] : ["oo.", "owk", ".kk"]), "g");
    }
    if (f >= 19 && f < 23) spark(15, 6, f < 21 ? 1 : 0, "o");
    // 白い粉
    part(() => art(2, 15, ["..WW....", ".WWvv...", "WWvvvvt.", "vvvtttt."]), "s");
    over(() => { put(11, 19, "D"); put(13, 19, "D"); put(17, 18, "D"); });
    if (f % 16 < 6) spark(3, 4, f % 16 < 3 ? 1 : 0, "o");
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rosin_lump_8bit;
},
function(){
const glass_bottom_boat_8bit = (() => {
  // 海中をのぞく遊覧船　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "3": "#379a52", "4": "#6cc656", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2",
    K: "#251728", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", g: "#733828", h: "#9c5630",
    j: "#e8ab68", n: "#cf8d1e", o: "#ffcb3d", u: "#f3e9da", v: "#fffaf0", W: "#ffffff",
    C: "#939db5", I: "#ffcda0", Q: "#df5c8c", R: "#ff94b4", V: "#7d52b8", M: "#b792e8",
    k: "#f4761c", w: "#ffa62e"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    const b = Math.round(Math.sin(f * Math.PI / 24));
    part(() => { rect(4, 6 + b, 1, 4, "C"); rect(17, 6 + b, 1, 4, "C"); });
    // 屋根
    part(() => {
      for (let x = 4; x <= 17; x++) {
        const red = Math.floor(x / 2) % 2;
        put(x, 3 + b, red ? "d" : "v");
        put(x, 4 + b, red ? "d" : "v");
        if (x % 2 === 0) put(x, 5 + b, red ? "c" : "u");
      }
      rect(6, 2 + b, 10, 1, "e");
    });
    // 乗客
    [[5, "h", "o"], [9, "n", "4"], [13, "g", "Q"]].forEach(([x, hair, shirt]) => {
      part(() => art(x, 6 + b, ["." + hair + hair + ".", hair + "III", "KIKI", shirt + shirt + shirt + shirt]));
    });
    // 船体と透明な窓
    part(() => {
      rect(2, 10 + b, 18, 1, "W");
      rect(2, 11 + b, 18, 1, "c");
      for (let y = 12; y <= 18; y++) {
        const inset = y < 15 ? 0 : y - 14;
        rect(2 + inset, y + b, 18 - inset * 2, 1, "7");
        if (y < 18) rect(3 + inset, y + b, 16 - inset * 2, 1, y === 12 ? "9" : y > 16 ? "7" : "8");
      }
    });
    // サンゴと砂
    rect(7, 17 + b, 8, 1, "j");
    art(4, 14 + b, ["Q.Q", ".Q.", ".Q."]);
    art(15, 14 + b, ["w.w", ".k.", ".k."]);
    put(10, 16 + b, "3"); put(10, 15 + b, "4"); put(11, 17 + b, "M"); put(12, 17 + b, "V");
    // 魚
    const fish = (off, y, dir, c, tail) => {
      const t = (f * 18 / 48 + off) % 18;
      const x = Math.round(dir > 0 ? 2 + t : 19 - t);
      const inWin = (px, py, col) => { if (px >= 4 && px <= 17) put(px, py + b, col); };
      inWin(x, y, "K"); inWin(x, y + 1, c);
      inWin(x - dir, y, c); inWin(x - dir, y + 1, c);
      inWin(x - 2 * dir, y, c);
      inWin(x - 3 * dir, y - 0, tail); inWin(x - 3 * dir, y + 1, tail);
    };
    fish(3, 13, 1, "o", "k");
    fish(11, 15, -1, "R", "Q");
    // 波
    over(() => {
      const wave = Math.floor(f / 6) % 2;
      for (const x of [2, 3, 18, 19]) put(x, 13 + ((x + wave) % 2), "0");
      put(1, 14 - wave, "9"); put(20, 13 + wave, "9");
    });
    if (f % 24 < 8) spark(18, 7 + b, f % 24 < 4 ? 1 : 0, "o");
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return glass_bottom_boat_8bit;
},
function(){
const bowling_hall_8bit = (() => {
  // 巨大ピンのボウリング場　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#c4ecff", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", K: "#251728", b: "#a3162a",
    d: "#ec3d3c", o: "#ffcb3d", p: "#fff09a", t: "#d8cbc6", u: "#f3e9da", W: "#ffffff",
    B: "#636b85", C: "#939db5", E: "#e9eff8", V: "#7d52b8", M: "#b792e8"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    part(() => { rect(3, 14, 16, 5, "u"); rect(17, 14, 2, 5, "t"); });
    part(() => { rect(2, 12, 18, 1, "9"); rect(2, 13, 18, 1, "7"); });
    part(() => rect(2, 19, 18, 1, "C"));
    // 入口と窓
    rect(8, 15, 6, 4, "B"); rect(9, 16, 2, 3, "9"); rect(11, 16, 2, 3, "9"); put(9, 16, "0"); put(11, 16, "0");
    for (const x of [4, 15]) { rect(x, 15, 3, 1, "p"); rect(x, 16, 3, 1, "o"); rect(x, 17, 3, 1, "C"); }
    // 巨大ピン看板
    part(() => art(8, 2, [
      "..WW..",
      ".WWWE.",
      ".WWWE.",
      "..dd..",
      "..WE..",
      "..dd..",
      ".WWWE.",
      "WWWWEE",
      "WWWWEE",
      ".WWEE."
    ]));
    // 順番に点滅する球の灯り
    const head = Math.floor(f / 4) % 6;
    [3, 6, 9, 12, 15, 18].forEach((x, n) => {
      const on = (head - n + 6) % 6 < 2;
      rect(x, 12, 1, 2, on ? "o" : "V");
      put(x, 12, on ? "p" : "M");
    });
    // 両脇の球
    [[3, 7, "d", "b"], [16, 7, "8", "7"]].forEach(([x, y, c, c2], n) => {
      part(() => art(x, y, ["." + c + c + ".", c + c + c + c, c + c + c + c2, "." + c2 + c2 + "."]));
      const a = (f + n * 24) * Math.PI / 12;
      put(x + 1.5 + Math.cos(a), y + 1.5 + Math.sin(a), "K");
    });
    const k = f % 24;
    if (k < 8) spark(17, 3, k < 4 ? 1 : 0, "o", "p");
    else if (k > 11 && k < 20) spark(4, 4, k < 16 ? 0 : 1, "o", "p");
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bowling_hall_8bit;
},
function(){
const tuatara_8bit = (() => {
  // 第三の目をもつムカシトカゲ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#163f33", "2": "#23674a", "3": "#379a52", "4": "#6cc656", "5": "#b4ea72", K: "#251728",
    j: "#e8ab68", o: "#ffcb3d", t: "#d8cbc6", v: "#fffaf0", W: "#ffffff", A: "#3b3f55",
    B: "#636b85", C: "#939db5", X: "#147c80", Y: "#35c0b4", Z: "#a2f4dc"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const lift = ease(f, 8, 22) - ease(f, 32, 46);
    const hx = 11, hy = Math.round(8 - lift * 4);
    // 岩
    part(() => { rect(5, 17, 12, 1, "C"); rect(3, 18, 16, 1, "B"); rect(2, 19, 18, 1, "A"); });
    // 尾
    const wag = Math.round(Math.sin(f * Math.PI / 24));
    part(() => {
      rect(3, 14, 3, 2, "3"); rect(2, 13 + wag, 2, 2, "3"); put(2, 12 + wag, "4"); put(2, 11 + wag, "4");
    });
    // 胴と首
    part(() => {
      rect(6, 12, 8, 1, "4"); rect(5, 13, 10, 2, "3"); rect(6, 15, 8, 1, "2"); rect(11, 14, 4, 2, "t");
      for (let y = hy + 4; y < 13; y++) { rect(11, y, 3, 1, "3"); put(14, y, "t"); }
    });
    // とげ
    for (const x of [5, 7, 9]) { put(x, 11, "j"); put(x, 10, "j"); }
    // 頭
    part(() => art(hx, hy, [
      ".44444...",
      "444oo444.",
      "333oK3333",
      "333333333",
      "331111111",
      ".33v.v.v."
    ]));
    if (f === 40 || f === 41) { put(hx + 3, hy + 1, "3"); put(hx + 4, hy + 1, "3"); put(hx + 3, hy + 2, "1"); put(hx + 4, hy + 2, "1"); }
    // 第三の目
    const gl = f % 24 < 12;
    put(hx + 2, hy, gl ? "Z" : "X");
    if (gl) spark(hx + 2, hy - 1, f % 24 > 2 && f % 24 < 9 ? 1 : 0, "Y", "Z");
    // 脚
    part(() => { rect(6, 15, 2, 2, "4"); rect(5, 16, 2, 1, "4"); rect(12, 15, 2, 2, "4"); rect(13, 16, 3, 1, "4"); });
    put(8, 14, "5"); put(10, 13, "5");
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tuatara_8bit;
},
function(){
const underwater_drone_8bit = (() => {
  // 水中探査ドローン　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "6": "#1d2a5e", "7": "#2a52a0", "8": "#3d86d6", "9": "#72bdf2", K: "#251728", m: "#8a5412",
    n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", W: "#ffffff", A: "#3b3f55", B: "#636b85",
    C: "#939db5", D: "#c3ccdc"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function spark(x, y, r, c, c2 = "W") {
    over(() => {
      put(x, y, c2);
      if (r > 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
    });
  }

  function scene(f) {
    const b = Math.round(Math.sin(f * Math.PI / 24));
    // ケーブル
    part(() => {
      for (let y = 2; y <= 7 + b; y++) put(10 - Math.round((7 - y) * 0.3) + (y < 5 ? Math.round(Math.sin(y - f * Math.PI / 12) * 0.7) : 0), y, "B");
    });
    // 奥の推進器
    part(() => { rect(4, 8 + b, 4, 1, "C"); rect(3, 9 + b, 4, 2, "B"); });
    // 機体
    part(() => {
      rect(7, 8 + b, 9, 1, "p");
      rect(6, 9 + b, 11, 4, "o"); rect(7, 7 + b, 8, 1, "o");
      rect(6, 13 + b, 11, 1, "n");
      rect(7, 14 + b, 9, 1, "m");
    });
    put(8, 10 + b, "6"); put(10, 10 + b, "6"); put(12, 10 + b, "6");
    // そり
    part(() => { put(8, 16 + b, "B"); put(15, 16 + b, "B"); rect(5, 17 + b, 13, 1, "A"); });
    // 手前の推進器
    part(() => { rect(4, 13 + b, 6, 1, "D"); rect(4, 14 + b, 6, 1, "C"); rect(4, 15 + b, 6, 1, "B"); });
    const s = Math.floor(f / 2) % 2;
    rect(4, 13 + b, 2, 3, "A");
    put(4, 13 + b + s * 2, "D"); put(5, 14 + b, "D");
    // レンズと灯り
    part(() => art(14, 8 + b, [".DDD.", "D666C", "D667C", "D677C", ".CCC."]));
    put(15, 9 + b, "W"); put(17, 11 + b, "9");
    part(() => put(15, 7 + b, "p"));
    part(() => put(15, 15 + b, "p"));
    if (f % 16 < 6) spark(15, 9 + b, f % 16 < 3 ? 1 : 0, "9");
    over(() => {
      put(19, 7 + b, "p"); put(18, 5 + b, "p"); put(19, 14 + b, "p"); put(18, 16 + b, "p");
    });
    // 泡
    for (let n = 0; n < 4; n++) {
      const k = (f + n * 6) % 24;
      const x = 4 - Math.floor(k / 12) + (n % 2), y = (n % 2 ? 12 : 8) + b - k / 3;
      over(() => { put(x, y, "9"); if (n < 2) { put(x + 1, y, "8"); put(x, y - 1, "8"); } });
    }
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return underwater_drone_8bit;
},
function(){
const lantern_alley_8bit = (() => {
  // 赤ちょうちんの横丁　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const pal = {
    "7": "#2a52a0", "8": "#3d86d6", K: "#251728", y: "#453049", z: "#6a5578", b: "#a3162a",
    c: "#d02432", d: "#ec3d3c", g: "#733828", h: "#9c5630", j: "#e8ab68", o: "#ffcb3d",
    p: "#fff09a", t: "#d8cbc6", u: "#f3e9da", v: "#fffaf0", A: "#3b3f55", B: "#636b85",
    C: "#939db5", J: "#ffe8cc", Q: "#df5c8c", R: "#ff94b4", V: "#7d52b8", k: "#f4761c",
    w: "#ffa62e"
  };
  const g = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  const back = new Array(S * S).fill("");
  let cur = g;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 下の絵との境目に輪郭を入れて重ねる
  function part(fn, oc = "K") {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = oc;
    }
  }
  // 輪郭を付けずに前面へ（光・煙・きらめき）
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }

  function scene(f) {
    // 夕空
    ["U", "U", "U", "V", "V", "Q", "Q", "R", "R", "w", "w", "o"].forEach((c, i) => rect(6, 2 + i, 10, 1, c));
    put(8, 6, "R"); put(9, 6, "R"); put(13, 8, "J");
    // 奥の屋根
    art(7, 11, ["y....y..", "yy.yyyyy", "yoyyypyy"]);
    // 道
    for (let y = 14; y <= 19; y++) {
      const inset = Math.max(0, 6 - (y - 14));
      rect(2 + inset, y, 18 - inset * 2, 1, y % 2 ? "B" : "z");
    }
    put(9, 16, "A"); put(12, 18, "A"); put(7, 19, "A");
    // 両側の建物
    const sway = Math.floor(f / 6) % 2;
    const wall = (m) => {
      const X = (x) => (m ? 21 - x : x);
      part(() => {
        for (let x = 2; x <= 6; x++) for (let y = 3 + Math.floor((x - 2) * 0.8); y <= 19 - (x - 2); y++) put(X(x), y, "g");
        for (let x = 2; x <= 7; x++) put(X(x), 2 + Math.floor((x - 2) * 0.8), "y");
        for (let x = 2; x <= 5; x++) for (let y = 13; y <= 17 - (x - 2); y++) put(X(x), y, x % 2 ? "h" : m ? "w" : "o");
      });
      for (let x = 2; x <= 6; x++) {
        put(X(x), 11, m ? "8" : "d");
        put(X(x), 12, m ? "7" : "b");
        if ((x + sway) % 2) put(X(x), 13, m ? "7" : "b");
      }
      put(X(4), 12, "v");
    };
    wall(false); wall(true);
    // 提灯（手前ほど大きい）
    const fl = (off) => [2, 2, 1, 2, 0, 1, 2, 2][Math.floor((f + off) / 3) % 8];
    const lamp = (x, off) => {
      const k = fl(off);
      part(() => art(x, 4, ["yyy", k ? "ddc" : "dcc", k === 2 ? "dpd" : "dod", "ccb", "yyy"]));
    };
    lamp(3, 0); lamp(16, 13);
    part(() => art(7, 7, ["yy", fl(9) === 2 ? "dp" : "do", "cb"]));
    part(() => art(13, 7, ["yy", fl(2) === 2 ? "pd" : "od", "bc"]));
    // 串焼き台と煙
    part(() => { rect(13, 17, 6, 1, "C"); rect(13, 18, 6, 2, "A"); });
    for (let x = 14; x <= 18; x += 2) { put(x, 16, "h"); put(x, 15, "j"); put(x, 18, (x + f) % 6 < 3 ? "k" : "o"); }
    over(() => {
      for (let n = 0; n < 3; n++) {
        const k = (f + n * 16) % 48;
        const x = 15 - k / 8 + Math.sin(k / 5 + n), y = 14 - k / 6;
        put(x, y, k < 24 ? "u" : "t");
        if (k > 8 && k < 36) { put(x + 1, y, "t"); put(x, y - 1, "u"); }
      }
    });
  }

  // 本体に暗い輪郭を付け、キャンバス端の1ドットは空ける
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = top[i] || g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : back[i]);
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(""); top.fill(""); back.fill("");
    cur = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lantern_alley_8bit;
}
]);
