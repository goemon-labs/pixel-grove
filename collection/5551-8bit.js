window.pixelBatch("5551-8bit",[
function(){
const hichiriki_8bit = (() => {
  // 雅楽の篳篥　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5a3320", b: "#8a5b2c", c: "#c08c46", d: "#e6bb6c", r: "#7a2e2c", t: "#b85240", m: "#a8945a", p: "#f7efc0", o: "#ded08f", T: "#2f8f9a", U: "#6fd0cf" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    // ゆったりうねる音の波
    for (let k = 0; k < 2; k++) {
      const s = (Math.floor(f / 4) + k * 3) % 6;
      const col = s < 3 ? "U" : "T";
      for (let j = 0; j < 6; j++) {
        const w = (j + Math.floor(f / 3)) % 4 < 2 ? 0 : 1;
        const bend = j === 0 || j === 5 ? 1 : 0;
        fx(8 - s + w + bend, 3 + j, col);
      }
    }
    for (let j = 0; j < 5; j++) fx(20 + (Math.floor(f / 6) % 2) + (j + Math.floor(f / 3)) % 2, 8 + j, "T");
    // 斜めに構えた短い竹の管
    for (let y = 9; y <= 21; y++) {
      const x = Math.round(15 - (y - 9) * 0.5);
      const band = y === 9 || y === 10 || y === 14 || y === 18 || y === 21;
      R(x - 2, y, 5, 1, band ? "r" : "c");
      px(x - 2, y, band ? "t" : "d");
      px(x - 1, y, band ? "t" : "d");
      px(x + 2, y, band ? "a" : "b");
    }
    for (const y of [12, 16]) px(Math.round(15 - (y - 9) * 0.5), y, "a");
    // 震える幅広の葦の舌
    const v = [0, 1, 0, -1][Math.floor(f / 2) % 4];
    grp(() => {
      for (let y = 3; y <= 8; y++) {
        const t = (8 - y) / 5;
        const x = Math.round(15 + t * 2 + (y < 6 ? v * 0.6 : 0));
        const half = y >= 7 ? 1 : 2;
        R(x - half, y, half * 2 + 1, 1, "o");
        px(x - half, y, "p");
        px(x + half, y, "m");
        if (y > 3 && y < 7) px(x, y, "m");
        if (y === 3) R(x - 2, y, 5, 1, "p");
      }
    });
    if (f % 24 < 6) spark(4, 18, "d", "p");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hichiriki_8bit;
},
function(){
const sheet_glass_8bit = (() => {
  // 立てかけた板ガラス　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#59301f", b: "#8c4f28", c: "#c07a38", d: "#e7a955", e: "#ffd488", q: "#14606a", r: "#1f8f8c", s: "#5cc6bc", t: "#96dcd6", u: "#c8f0ea", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    // 後ろの支柱
    R(19, 10, 2, 9, "b");
    // 奥から手前へ3枚のガラス
    [[6, 3, "s"], [3, 4, "t"], [0, 6, "u"]].forEach(([o, top, base], i) => {
      const t = (f + 40 - i * 8) % 24;
      const s = t * 0.9 - 2;
      grp(() => {
        const bottom = 17 - (2 - i);
        for (let y = top; y <= bottom; y++) {
          const x = Math.round(3 + o + (bottom - y) * 0.18);
          for (let k = 0; k < 10; k++) {
            const w = k + (y - top) * 0.8;
            let c = Math.abs(w - s) < 1.3 || Math.abs(w - s - 4) < 0.5 ? "W" : base;
            if (y === top) c = "s";
            if (k === 0 || k === 9) c = "r";
            if (y === bottom) c = "q";
            px(x + k, y, c);
          }
        }
      });
    });
    // 木枠の台
    grp(() => {
      R(2, 18, 18, 1, "e");
      R(2, 19, 18, 1, "c");
      R(2, 20, 18, 1, "b");
      for (const x of [6, 11, 16]) px(x, 19, "a");
      R(20, 18, 1, 2, "a");
      R(2, 15, 2, 3, "d");
      px(2, 15, "e");
      R(17, 15, 2, 3, "c");
      px(17, 15, "e");
    });
    if (f % 16 < 5) spark(19, 4, "u", "W");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sheet_glass_8bit;
},
function(){
const jeepney_8bit = (() => {
  // 色鮮やかなジープニー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#56607e", b: "#8892b0", c: "#bcc6dc", d: "#e4ecf8", W: "#ffffff", R: "#e03442", O: "#ff8a26", Y: "#ffd93a", G: "#3cb85a", B: "#2f7ee0", P: "#9a4fd0", q: "#1d3558", s: "#86bbe0", t: "#3a3248", m: "#b8b2c4" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i) : c);
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const b = f % 8 < 4 ? 0 : 1;
    // 旗
    const fw = f % 12 < 6 ? 0 : 1;
    L(18, 4 + b, 18, 10 + b, "c");
    R(19, 4 + b + fw, 2, 2, "R");
    grp(() => {
      // 客室
      R(3, 8 + b, 14, 9, "c");
      for (const x of [4, 8, 12]) {
        R(x, 9 + b, 3, 3, "s");
        px(x, 9 + b, "q");
        px(x + 1, 9 + b, "q");
      }
      ["R", "Y", "G", "B"].forEach((c, i) => R(3, 13 + b + i, 14, 1, c));
      // 屋根
      R(4, 6 + b, 12, 1, "W");
      for (let x = 3; x <= 17; x++) px(x, 7 + b, "ROYGBP"[Math.floor(x / 2) % 6]);
      // 屋根の飾り
      ["R", "Y", "G", "B"].forEach((c, i) => px(5 + i * 3, 5 + b, c));
    });
    // 銀の鼻先
    grp(() => {
      R(17, 11 + b, 3, 2, "d");
      R(17, 13 + b, 4, 4, "c");
      R(17, 11 + b, 3, 1, "W");
      px(20, 12 + b, "Y");
      R(18, 14 + b, 2, 1, "R");
      R(18, 15 + b, 2, 1, "B");
      px(20, 14 + b, "a");
      px(20, 16 + b, "a");
    });
    // 揺れる房
    for (let i = 0; i < 5; i++) {
      const s = Math.round(Math.sin(f * Math.PI / 8 + i));
      const c = "YRBGP"[i];
      fx(4 + i * 3, 8 + b, c);
      fx(4 + i * 3 + s, 9 + b, c);
    }
    // 回る車輪
    for (const cx of [6, 17]) {
      grp(() => {
        T(cx - 2, 16, [".ttt.", "ttdtt", "tdYdt", "ttdtt", ".ttt."]);
        const k = Math.floor(f / 2) % 4;
        const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][k];
        px(cx + dx, 18 + dy, "a");
        px(cx - dx, 18 - dy, "a");
      });
    }
    // 排気
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 12) % 24) / 24;
      const x = 3 - p, y = 16 - p * 7;
      fx(x, y, "d");
      fx(x + 1, y, "m");
      if (p > 0.4) { fx(x, y - 1, "m"); fx(x + 1, y - 1, "d"); }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jeepney_8bit;
},
function(){
const longhouse_8bit = (() => {
  // 北の大きな長屋住居　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c3a1e", b: "#8a5a26", c: "#b98232", d: "#dcab4a", e: "#f4d272", h: "#3d2320", j: "#8c5634", k: "#b57844", R: "#c8361e", O: "#ff8a20", Y: "#ffd040", W: "#fff6c0", t: "#c9c7d6", u: "#eeeef6", g: "#3f7a32", G: "#6fae3c" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    // 地面
    R(3, 20, 18, 1, "G");
    for (let x = 4; x < 20; x += 3) px(x, 20, "g");
    // 板壁
    grp(() => {
      for (let x = 4; x <= 19; x++) R(x, 13, 1, 7, x % 3 === 0 ? "h" : "j");
      for (const x of [5, 17]) {
        R(x, 15, 2, 2, f % 12 < 6 ? "O" : "Y");
      }
    });
    // 戸口と炉明かり
    grp(() => {
      R(10, 14, 4, 6, "h");
      R(9, 15, 6, 5, "h");
      px(9, 15, "k"); px(14, 15, "k");
      const fl = [0, 1, 2, 1, 0, 2][Math.floor(f / 3) % 6];
      R(10, 18, 4, 2, "R");
      R(11, 18, 2, 2, "O");
      px(11 + (fl % 2), 19, "Y");
      if (fl > 0) px(11 + (fl === 2 ? 1 : 0), 17, "O");
      if (fl === 2) px(12, 16, "R");
    });
    // 舟を伏せた形の茅屋根
    grp(() => {
      for (let x = 3; x <= 20; x++) {
        const u = (x - 11.5) / 8.5;
        const top = Math.round(7 + 4 * u * u), bot = Math.round(12 + 2 * u * u);
        for (let y = top; y <= bot; y++) {
          let c = x < 13 ? "d" : "c";
          if ((x + y * 2) % 5 === 0) c = x < 13 ? "e" : "d";
          if (y === top) c = "e";
          if (y === bot) c = x % 2 ? "a" : "b";
          if (y === top + 3 && y < bot) c = "b";
          px(x, y, c);
        }
      }
    });
    // 両端の組み木
    for (const [x, s] of [[3, 1], [20, -1]]) {
      px(x, 8, "k"); px(x + s, 9, "k"); px(x, 10, "j");
    }
    // 煙出しと煙
    R(14, 6, 3, 2, "a");
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = 15 + p * 5, y = 4 - p * 2;
      fx(x, y, "u");
      fx(x + 1, y, "t");
      if (p > 0.2 && p < 0.8) { fx(x, y - 1, "t"); fx(x + 1, y - 1, "u"); }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return longhouse_8bit;
},
function(){
const split_bill_8bit = (() => {
  // 割り勘の計算　12fps・60コマ
  const S = 24, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", p: "#f4f2ec", l: "#8d8a9a", a: "#8a5412", c: "#ffcb30", d: "#fff09a", g: "#1c7a3c", H: "#8fe58a", r: "#a82c4c", s: "#e2506a", u: "#1f5a9c", v: "#3a8cd8", x: "#6a3a9c", y: "#9862cc", f: "#ffd9b4", P: "#ff8a8a" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }

  function scene(f) {
    const t = (f + 27) % 60;
    const split = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 56 ? 1 : (60 - t) / 4;
    const gap = Math.round(split * 2);
    // 三つに分かれる明細
    for (let i = 0; i < 3; i++) {
      const x = 6 + i * 4 + (i - 1) * gap;
      const draw = () => {
        R(x, 2, 4, 6, "p");
        R(x + 1, 3, gap ? 2 : 3, 1, "l");
        R(x + 1, 5, 2, 1, "l");
        R(x + 1, 7, 2, 1, ["s", "v", "y"][i]);
      };
      if (gap) grp(draw); else draw();
    }
    const paid = i => t >= 38 + i * 5 && t < 58;
    const cols = [["r", "s"], ["u", "v"], ["x", "y"]];
    // 三人の丸い人型
    for (let i = 0; i < 3; i++) {
      const cx = 5 + i * 7;
      const hop = paid(i) && t < 42 + i * 5 ? -1 : 0;
      grp(() => {
        R(cx - 2, 18 + hop, 5, 1, cols[i][1]);
        R(cx - 2, 19 + hop, 5, 2 - hop, cols[i][0]);
      });
      grp(() => {
        R(cx - 1, 13 + hop, 3, 1, cols[i][1]);
        R(cx - 2, 14 + hop, 5, 1, cols[i][1]);
        R(cx - 2, 15 + hop, 5, 2, "f");
        R(cx - 1, 17 + hop, 3, 1, "f");
        px(cx - 1, 15 + hop, "K");
        px(cx + 1, 15 + hop, "K");
        if (paid(i)) px(cx, 17 + hop, "r");
        else { px(cx - 2, 16 + hop, "P"); px(cx + 2, 16 + hop, "P"); }
      });
    }
    // 均等に飛ぶ硬貨
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 2; k++) {
        const u = (t - 18 - k * 7) / 13;
        if (u < 0 || u > 1) continue;
        const sx = 7 + i * 4 + (i - 1) * gap, ex = 5 + i * 7;
        const x = Math.round(sx + (ex - sx) * u), y = Math.round(9 + 4 * u - Math.sin(u * Math.PI));
        grp(() => {
          if ((t + k) % 4 === 2) R(x, y - 1, 1, 3, "c");
          else T(x - 1, y - 1, [".d.", "dac", ".c."]);
        });
      }
    }
    // 緑の支払い済み印
    for (let i = 0; i < 3; i++) {
      if (!paid(i)) continue;
      const cx = 5 + i * 7;
      grp(() => T(cx - 2, 9, ["....H", "H..Hg", "gHHg.", ".gg.."]));
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return split_bill_8bit;
},
function(){
const soap_foam_net_8bit = (() => {
  // 石けんの泡立てネット　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#143f86", b: "#1f66c0", c: "#3492e8", d: "#6cc0fa", e: "#b6e6ff", p: "#c2558a", q: "#ee82a8", r: "#ffabc4", s: "#ffd6e0", u: "#9fb8dc", v: "#d3e4f8", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) px(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const rub = Math.round(2 * Math.sin(ph * 3));
    const net = front => E(12, 16, 9, 5, (x, y, nx, ny) => {
      const d = Math.hypot(nx, ny);
      if (d < 0.55) return front ? "" : "a";
      if ((y >= 16) !== front) return "";
      if ((x + y) % 3 === 0) return "e";
      return (x - y + 24) % 3 === 0 ? "d" : ny > 0.4 ? "b" : "c";
    });
    net(false);
    // こすれる石けん
    grp(() => {
      R(9 + rub, 12, 6, 1, "r");
      R(8 + rub, 13, 8, 2, "q");
      R(9 + rub, 15, 6, 1, "p");
      R(10 + rub, 13, 3, 1, "s");
    });
    grp(() => net(true));
    // 育つ泡
    const grow = 0.75 + 0.25 * (0.5 - 0.5 * Math.cos(ph));
    [[12, 7, 3], [7, 10, 2.4], [17, 10, 2.4], [4, 14, 1.5], [20, 14, 1.5]].forEach(([x, y, r], i) => {
      const rr = r * (grow + 0.06 * Math.sin(ph * 2 + i * 2));
      grp(() => {
        E(x, y + Math.round((1 - grow) * 6), rr, rr, (px, py, nx, ny) => nx + ny > 0.5 ? "u" : nx + ny > -0.2 ? "v" : "W");
      });
    });
    // ふわりと飛ぶ泡
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = [4, 20, 18][k] + Math.sin(p * 6), y = 9 - p * 6;
      fx(x, y, "d"); fx(x + 1, y, "c"); fx(x, y + 1, "c");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return soap_foam_net_8bit;
},
function(){
const transform_ribbon_8bit = (() => {
  // 変身の光リボン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#a8245c", b: "#ee3c8c", c: "#ff7ab8", d: "#ffd0e6", p: "#1c6eb4", q: "#2cb4e8", r: "#70dcff", s: "#d0f8ff", y: "#e09018", Y: "#ffd030", Z: "#fff6b0", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const t = (f + 33) % 48;
    const head = Math.min(1, (t + 10) / 30);
    const tail = t < 38 ? 0 : (t - 38) / 10;
    const next = t < 38 ? 0 : (t - 38) / 30;
    const spin = t * Math.PI / 10;
    // 下から巻き上がる二本の帯
    const draw = front => [["a", "b", "c", "d"], ["p", "q", "r", "s"]].forEach((col, k) => {
      grp(() => {
        for (let u = 0; u < head; u += 0.015) {
          if (u < tail && u >= next) continue;
          const a = u * Math.PI * 3.6 + k * Math.PI - spin;
          const z = Math.cos(a);
          if ((z >= 0) !== front) continue;
          const x = 12 + (8 - 4.5 * u) * Math.sin(a), y = 19 - 10 * u + 1.2 * z;
          px(x, y, front ? col[2] : col[0]);
          px(x, y + 1, front ? col[1] : col[0]);
        }
      });
    });
    draw(false);
    draw(true);
    // 頂点の星
    const big = t >= 28 && t < 42;
    const mid = (t >= 24 && t < 28) || (t >= 42 && t < 46);
    if (big) {
      grp(() => T(8, 3, ["....Y....", "...YZY...", "YYYYZYYYY", ".YZZWZZY.", "..YZZZY..", "..YY.YY..", ".yy...yy."]));
    } else if (mid) {
      grp(() => T(10, 4, ["..Y..", "YYZYY", ".YZY.", ".y.y."]));
    } else if (t >= 20 && t < 24) {
      spark(12, 6, "Y", "W");
    }
    // 星の弾け
    if (t >= 30 && t < 46) {
      const r = 5 + (t - 30) * 0.25;
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.3;
        const x = 12 + Math.cos(a) * r, y = 7 + Math.sin(a) * r * 0.5;
        fx(x, y, ["Y", "c", "r", "Z"][i % 4]);
      }
    }
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 6) % 24) / 24;
      if (p < 0.5) spark([3, 20, 4, 19][k], Math.round([15, 12, 7, 18][k] - p * 4), k % 2 ? "c" : "r", "W");
    }
    // 足元の光
    for (let i = 0; i < 7; i++) if ((i + Math.floor(f / 3)) % 3) fx(6 + i * 2, 21, i % 2 ? "r" : "c");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return transform_ribbon_8bit;
},
function(){
const puffball_8bit = (() => {
  // 煙を吐くホコリタケ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#8d7c6c", b: "#b8a890", c: "#ddd0b4", d: "#f4ecd8", e: "#fffcf0", h: "#2f5e2a", i: "#4a8a32", j: "#7ab83c", m: "#8a6a3a", n: "#b09868", o: "#d8c89c", u: "#2f7ee0", v: "#8fd0ff", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) px(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const hit = f >= 14 && f < 20 ? [1, 1, 1, 0, 0, 0][f - 14] : 0;
    // 苔の土台
    grp(() => E(12, 18.5, 9, 1.7, (x, y, nx, ny) => ny < -0.3 ? "j" : ny > 0.4 ? "h" : (x + y) % 3 ? "i" : "j"));
    const shroom = (x, y, r, sq) => {
      grp(() => {
        E(x, y + sq * 0.5, r + sq * 0.6, r - sq * 0.6, (px, py, nx, ny) => {
          const v = -nx - ny;
          return v > 0.8 ? "e" : v > -0.1 ? "d" : v > -0.8 ? "c" : "b";
        });
        const top = Math.round(y - r + sq * 1.5);
        if (r > 4) { R(x - 2, top + 1, 4, 1, "m"); R(x - 1, top + 1, 2, 1, "K"); }
        else R(x - 1, top + 1, 2, 1, "m");
        px(x - 2, y + 1, "b");
        px(x + 1, y, "b");
      });
    };
    shroom(5, 16, 2.7, 0);
    shroom(19, 16, 2.7, 0);
    shroom(12, 13, 5, hit);
    // 手前の苔
    grp(() => { R(7, 19, 3, 1, "j"); R(15, 19, 3, 1, "j"); R(7, 20, 3, 1, "i"); R(15, 20, 3, 1, "i"); });
    // 落ちる雫
    if (f < 14) {
      const y = 2 + Math.round(f * f * 0.025);
      grp(() => T(11, y, [".v.", "vWv", "uvu"]));
    } else if (f < 19) {
      const s = f - 13;
      for (const d of [-1, 1]) fx(12 + d * (3 + s), 8 - s * 0.6 + s * s * 0.15, "v");
    }
    // 胞子の煙
    if (f >= 16) {
      for (let k = 0; k < 6; k++) {
        const p = (f - 16 - k * 3) / 17;
        if (p < 0 || p > 1) continue;
        const x = Math.round(11.5 + Math.sin(k * 2.4) * p * 5), y = Math.round(7 - p * 5);
        fx(x, y, "o"); fx(x + 1, y, "n");
        if (p > 0.2 && p < 0.75) { fx(x, y - 1, "n"); fx(x + 1, y - 1, "o"); fx(x - 1, y, "n"); }
      }
    }
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      fx(12 + Math.sin(k * 1.7) * (3 + p * 6), 8 - p * 6, k % 2 ? "n" : "m");
    }
    for (const x of [5, 19]) {
      const p = ((f + x) % 24) / 24;
      if (p < 0.7) { fx(x + p, 12 - p * 4, "o"); fx(x + p + 1, 12 - p * 4, "n"); }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return puffball_8bit;
},
function(){
const reload_ring_8bit = (() => {
  // 装填中の円形ゲージ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#38344e", b: "#56526e", c: "#7a7692", d: "#c9d4ea", e: "#ffffff", g: "#1c7a3c", G: "#34c45a", H: "#a8f49a", m: "#8a5412", n: "#c8841a", o: "#ffcb30", p: "#fff09a", r: "#a8381c", s: "#e86428", t: "#ffa858", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) px(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const t = (f + 20) % 48;
    const fill = Math.min(1, t / 30);
    const done = t >= 30 && t < 46;
    const flash = t === 30 || t === 31;
    // 満ちる輪
    E(11.5, 11.5, 8.6, 8.6, (x, y) => {
      const dx = x - 11.5, dy = y - 11.5, r = Math.hypot(dx, dy);
      if (r < 6) return "a";
      const a = (Math.atan2(dx, -dy) / (Math.PI * 2) + 1) % 1;
      if (done) return flash ? "W" : r > 7.6 ? "H" : "G";
      if (t < 46 && a <= fill) return r > 7.6 ? "e" : "d";
      return r > 7.6 ? "c" : "b";
    });
    // 弾
    let lift = -2;
    if (t >= 30 && t < 33) lift = -2 + (t - 29);
    else if (t >= 33 && t < 46) lift = t === 34 ? 0 : 1;
    grp(() => {
      const y = lift;
      T(10, 7 + y, [".tt.", "tsss", "tssr", "pppp", "poon", "poon", "poon", "mmmm", "poon"]);
    });
    // 受け
    grp(() => {
      R(8, 16, 8, 1, "d");
      R(8, 17, 8, 1, "c");
    });
    if (t >= 32 && t < 37) {
      for (const d of [-1, 1]) {
        fx(11.5 + d * (4 + (t - 31) * 0.3), 15 - (t - 31) * 0.5, "p");
      }
    }
    if (done && !flash) {
      if (t % 8 < 5) spark(3, 3, "G", "H");
      if (t % 8 > 2) spark(20, 20, "G", "H");
    }
    if (!done && t > 1 && t < 30) {
      const a = fill * Math.PI * 2;
      fx(11.5 + Math.sin(a) * 7.2, 11.5 - Math.cos(a) * 7.2, "o");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return reload_ring_8bit;
},
function(){
const lasso_loop_8bit = (() => {
  // 牧童の投げ縄　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#a86c28", d: "#e0ac50", e: "#ffe49c", h: "#5a3320", i: "#8a5430", j: "#b87a48", S: "#a8303a", T: "#dc4c48", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i) : c);
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 8;
    let cx = 11.8, cy = 7, rx = 7.6, ry = 3.8;
    if (f < 32) {
      cx += Math.round(0.8 * Math.cos(ph));
      cy += Math.round(0.8 * Math.sin(ph));
    } else {
      const u = f - 32;
      const fly = [[12, 8, 8, 4], [13, 9, 7, 4], [14, 10, 6, 4], [15, 11, 5, 4], [16, 12, 4, 3],
        [17, 12, 2, 2], [17, 12, 2, 2], [17, 12, 2, 2], [16, 11, 3, 2.5], [15, 10, 5, 3], [13, 9, 6.5, 3.5], [12, 8, 7.6, 4]];
      [cx, cy, rx, ry] = fly[Math.min(11, u < 8 ? u : 8 + Math.floor((u - 8) / 2))];
    }
    const twist = s => i => "eddb"[(((i - s) % 4) + 4) % 4];
    const knot = f < 32 ? ph : Math.PI * 0.8;
    const kx = cx + rx * Math.cos(knot), ky = cy + ry * Math.sin(knot);
    // 手元の束
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI / 10;
      px(7 + 3.4 * Math.cos(a), 18.3 + 1.8 * Math.sin(a), twist(Math.floor(f / 2))(i));
    }
    // 手元から輪へ
    const mx = (7 + kx) / 2, my = (15 + ky) / 2 + 1.5;
    L(7, 15, mx, my, twist(f));
    L(mx, my, kx, ky, twist(f));
    // 回る大きな輪
    grp(() => {
      for (let i = 0; i < 56; i++) {
        const a = i * Math.PI / 28;
        px(cx + rx * Math.cos(a), cy + ry * Math.sin(a), twist(f)(Math.floor(i / 2)));
      }
    });
    grp(() => R(Math.max(3, Math.round(kx) - 1), Math.round(ky) - 1, 2, 2, "b"));
    // 革手袋の手と袖
    grp(() => {
      L(11, 18, 15, 20, "S");
      L(12, 17, 16, 19, "T");
      L(10, 18, 14, 20, "S");
      R(9, 17, 3, 2, "h");
      T(5, 14, [".jj..", "jjjj.", "hhhji", "jjjii", ".iii."]);
    });
    if (f >= 37 && f < 41) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.5, r = 4 + (f - 37) * 0.3;
        fx(16 + Math.cos(a) * r, 12 + Math.sin(a) * r, i % 2 ? "e" : "W");
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lasso_loop_8bit;
}
]);
