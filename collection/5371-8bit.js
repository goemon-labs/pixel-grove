window.pixelBatch("5371-8bit",[
function(){
const flower_footsteps_8bit = (() => {
  // 足跡に咲く花道　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", w: "#ffffff", y: "#ffe060", o: "#f0a830", O: "#d88a2c", p: "#ff6fa8", P: "#ffb0d0", v: "#9c78f0", V: "#cdb4ff", b: "#4aa4f0", B: "#a0d8ff", r: "#ff7a4c", R: "#ffc0a0", g: "#56b447", G: "#2f7a38", c: "#ffc020" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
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
    const STEPS = [[8, 14], [13, 11], [8, 7], [12, 3]];
    const FLOWERS = [[17, 18], [5, 13], [17, 8], [6, 4]];
    const PET = [["p", "P"], ["v", "V"], ["b", "B"], ["r", "R"]];
    STEPS.forEach(([x, y], i) => {
      const age = (f - i * 12 + 48) % 48;
      if (age >= 36) return;
      const ink = age < 4 ? "c" : age < 20 ? "o" : "O";
      const rows = [".XX.", "XXXX", "XXXX", ".XX.", "....", ".XX.", ".XX."];
      rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === "." || (age >= 29 && (k + j) % 2)) continue;
          dot(x + k, y + j - 1, ink);
        }
      });
      if (age < 8) spark(x + 5, y - 1, age < 4 ? 1 : 0, "y");
    });
    FLOWERS.forEach(([x, y], i) => {
      const age = (f - i * 12 - 5 + 96) % 48;
      if (age >= 42) return;
      const col = PET[i][0], hi = PET[i][1];
      put(x, y + 2, "G");
      if (age < 3 || age >= 38) { put(x, y, col); put(x, y + 1, "g"); return; }
      if (age < 6 || age >= 34) {
        put(x, y - 1, hi); put(x - 1, y, col); put(x + 1, y, col); put(x, y, "c"); put(x, y + 1, col);
      } else {
        const sway = Math.sin(f * Math.PI / 12 + i) > 0.5 ? 1 : 0;
        art(x - 2 + sway, y - 2, [
          "." + hi + "." + col + ".",
          hi + hi + col + col + col,
          "." + col + "cc.",
          col + col + col + col + col,
          "." + col + "." + col + "."
        ]);
      }
      put(x - 1, y + 2, "g"); put(x + 1, y + 2, "g");
    });
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 13) % 48) / 48;
      const src = FLOWERS[i % 4];
      if (p > 0.85) continue;
      dot(src[0] + Math.sin(p * Math.PI * 2 + i) * 2, src[1] - 2 - p * 4, PET[i % 4][1]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return flower_footsteps_8bit;
},
function(){
const paver_machine_8bit = (() => {
  // 舗装を敷く仕上げ機　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", y: "#ffd93d", m: "#f5b81c", n: "#c98a0c", h: "#fff29a", k: "#251728", a: "#34324a", A: "#6a687e", t: "#a89274", s: "#8e97b0", S: "#59607a", w: "#eef2fa", f: "#f5b488", g: "#2e8a5a", o: "#ff7a28", v: "#c8cce0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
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
    rect(3, 18, 5, 2, "a"); rect(3, 18, 5, 1, "A");
    for (let x = 3; x <= 20; x++) put(x, 20, (x + Math.floor(f / 2)) % 4 === 0 ? "S" : "t");
    rect(7, 14, 2, 3, "S"); rect(6, 17, 4, 2, "s"); rect(6, 17, 4, 1, "w");
    const shake = f % 4 < 2 ? 0 : 1;
    rect(16, 11 + shake, 5, 5, "m"); rect(16, 11 + shake, 5, 1, "h"); rect(16, 15, 5, 2, "n");
    put(18, 13, "n"); put(18, 14, "n");
    rect(16, 10 + shake, 5, 1, "a"); rect(17, 9 + shake, 3, 1, "a"); put(18, 9 + shake, "A");
    rect(9, 12, 7, 5, "m"); rect(9, 12, 7, 1, "h");
    rect(10, 14, 4, 2, "S");
    put(14, 14, "o");
    for (let x = 9; x < 16; x++) put(x, 16, x % 3 === 0 ? "k" : "y");
    rect(9, 6, 1, 6, "S"); rect(16, 6, 1, 5, "S");
    rect(8, 5, 10, 1, "y"); rect(8, 4, 10, 1, "h");
    art(11, 7, [".yy.", "yyyy", ".fk.", "gooo", "gggg"]);
    const lamp = f % 12 < 6;
    rect(12, 2, 2, 2, lamp ? "o" : "n");
    if (lamp) { dot(10, 2, "o"); dot(15, 2, "o"); }
    rect(9, 17, 11, 3, "a");
    put(9, 17, ""); put(19, 17, "");
    for (const x of [11, 14, 17]) {
      put(x, 18, "w");
      const q = Math.floor(f / 3) % 4;
      put(x + [1, 0, -1, 0][q], 18 + [0, 1, 0, -1][q], "s");
    }
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 8) % 24) / 24;
      const x = 4 + i + Math.sin(p * Math.PI * 2 + i), y = 16 - p * 9;
      if (p < 0.6) { dot(x, y, "w"); dot(x + 1, y, "v"); dot(x, y - 1, "v"); }
      else dot(x, y, "v");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return paver_machine_8bit;
},
function(){
const tiller_8bit = (() => {
  // 歩行型の耕運機　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", r: "#d0292f", R: "#8c1420", h: "#ff7a5c", s: "#e4e8f4", S: "#a4acc4", m: "#6a728c", d: "#3c4258", k: "#251728", e: "#5a2e1c", E: "#8a5434", t: "#d0a064", T: "#a8743f", g: "#56b447", y: "#fff29a", v: "#d0d4e4", w: "#fff6e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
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
    for (let x = 3; x <= 20; x++) {
      if (x < 12) {
        const ridge = (x + Math.floor(f / 2)) % 6 < 3;
        put(x, 19, ridge ? "E" : "e"); put(x, 20, "e");
        if (ridge && x % 2) put(x, 18, "E");
      } else {
        put(x, 19, "t"); put(x, 20, "T");
      }
    }
    put(19, 18, "g"); put(20, 17, "g"); put(18, 17, "g");
    const dy = f % 4 < 2 ? 0 : 1;
    line(11, 12 + dy, 4, 6 + dy, "S");
    line(11, 13 + dy, 5, 8 + dy, "m");
    rect(3, 5 + dy, 3, 2, "k");
    const a = f * Math.PI / 6;
    for (let k = 0; k < 4; k++) {
      const b = a + k * Math.PI / 2;
      const mx = 12.5 + Math.cos(b) * 3, my = 16.5 + Math.sin(b) * 3;
      line(12.5, 16.5, mx, my, "S");
      put(12.5 + Math.cos(b + 0.6) * 3.6, 16.5 + Math.sin(b + 0.6) * 3.6, "s");
    }
    rect(12, 16, 2, 2, "d");
    rect(9, 13 + dy, 9, 2, "r"); put(9, 15 + dy, "R"); put(17, 15 + dy, "R");
    rect(10, 10 + dy, 9, 3, "S"); rect(10, 11 + dy, 9, 1, "m");
    ell(16, 11 + dy, 2, 2, "r"); put(16, 11 + dy, "s");
    art(10, 5 + dy, [
      "..hhhhh.",
      ".hrrrrrR",
      "rwwwwwrR",
      "rrrrrrrR",
      "RRRRRRRR"
    ]);
    rect(12, 3 + dy, 3, 2, "d");
    rect(19, 8 + dy, 2, 5, "m"); put(19, 7 + dy, "d");
    put(18, 12 + dy, "m");
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 12) % 24) / 24;
      const x = 18 + p * 3, y = 6 - p * 4 + dy;
      dot(x, y, "v");
      if (p < 0.5) { dot(x + 1, y, "v"); dot(x, y - 1, "v"); }
    }
    for (let i = 0; i < 5; i++) {
      const p = ((f + i * 5) % 12) / 12;
      const x = 8 - p * (2 + i % 3 * 1.5), y = 18 - Math.sin(p * Math.PI) * (2 + i % 3 * 1.5);
      dot(x, y, i % 2 ? "e" : "E");
      if (i % 3 === 0) dot(x + 1, y, "E");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return tiller_8bit;
},
function(){
const mars_helicopter_8bit = (() => {
  // 火星探査の小型回転翼機　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#1c3474", A: "#4a80d0", s: "#e4e8f4", S: "#a4acc4", m: "#6a728c", d: "#2a2838", y: "#ffd93d", Y: "#c98a0c", h: "#fff6c8", c: "#8fe4ff", g: "#5cff7a", o: "#e8804a", r: "#c45030", R: "#8c3024", q: "#f0b080" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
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
    const t = f * Math.PI / 24;
    const hov = Math.round(Math.sin(2 * t));
    for (let x = 3; x <= 20; x++) {
      put(x, 20, (x * 3) % 7 === 0 ? "o" : "r");
    }
    put(3, 19, "R"); put(20, 19, "r"); put(19, 19, "R");
    for (const [x0, x1, y1] of [[9, 5, 18], [14, 18, 18], [10, 8, 19], [13, 15, 19]]) {
      line(x0, 16 + hov, x1, y1 + hov, "S");
    }
    rect(11, 4 + hov, 2, 9, "m");
    const rotor = (y, speed) => {
      const len = 4 + Math.round(Math.abs(Math.cos(f * Math.PI / 8 * speed + (speed > 0 ? 0 : 1.2))) * 4);
      rect(12 - len - 1, y + hov, len * 2 + 2, 1, "S");
      put(12 - len - 1, y + hov, "y"); put(12 + len, y + hov, "y");
      rect(10, y + hov, 4, 1, "s");
      if (len < 7) { dot(3, y + hov, "q"); dot(20, y + hov, "q"); }
    };
    rotor(10, -1);
    rotor(7, 1);
    rect(8, 3 + hov, 9, 1, "A"); rect(7, 4 + hov, 9, 1, "a");
    put(10, 3 + hov, "c"); put(13, 3 + hov, "c");
    rect(9, 12 + hov, 6, 5, "y"); rect(9, 12 + hov, 6, 1, "h"); rect(14, 13 + hov, 1, 4, "Y");
    rect(10, 13 + hov, 3, 3, "m"); put(11, 14 + hov, "d"); put(10, 13 + hov, "c");
    put(13, 15 + hov, f % 12 < 6 ? "g" : "Y");
    for (let i = 0; i < 8; i++) {
      const p = ((f + i * 5) % 16) / 16;
      const side = i % 2 ? 1 : -1;
      const x = 11.5 + side * (3 + p * (4 + i % 3)), y = 19 - Math.sin(p * Math.PI * 0.8) * (1 + i % 4);
      dot(x, y, i % 3 ? "o" : "q");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mars_helicopter_8bit;
},
function(){
const party_status_frames_8bit = (() => {
  // 仲間の状態一覧枠　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", y: "#ffe27a", Y: "#c8901c", b: "#3a62c0", v: "#8448b0", t: "#2f9c80", f: "#ffd1a8", k: "#251728", s: "#c3cbdc", S: "#6a728c", h: "#f08a3c", j: "#ffd95a", r: "#e8323a", R: "#8c1020", g: "#52d444", G: "#218a34", l: "#c4ff8a", d: "#3a2a44", w: "#ffffff", p: "#ff9a8a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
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
    let hp = 1, hurt = false, heal = false;
    if (f >= 10 && f < 18) { hp = 1 - (f - 9) / 8 * 0.75; hurt = true; }
    else if (f >= 18 && f < 30) { hp = 0.25; hurt = true; }
    else if (f >= 30 && f < 40) { hp = 0.25 + (f - 29) / 10 * 0.75; heal = true; }
    const flash = hurt && f % 6 < 3;
    [3, 9, 15].forEach((y, i) => {
      const sel = i === 1;
      rect(3, y, 7, 5, "y"); rect(3, y + 4, 7, 1, "Y"); rect(9, y, 1, 5, "Y");
      const bg = sel && flash ? "r" : sel && heal ? "g" : ["b", "v", "t"][i];
      rect(4, y + 1, 5, 3, bg);
      if (i === 0) art(4, y + 1, [".sss.", "SfSfS", ".fff."]);
      if (i === 0) { put(5, y + 2, "k"); put(6, y + 2, "f"); put(7, y + 2, "k"); }
      if (i === 1) art(4, y + 1, ["hvvvh", "hkfkh", "hfffh"]);
      if (i === 1 && hurt) put(6, y + 3, "R");
      if (i === 2) art(4, y + 1, ["jjjjj", "jkfkj", ".fff."]);
      const v = sel ? hp : [0.9, 1, 0.75][i];
      rect(11, y + 1, 10, 3, sel && flash ? "p" : "s");
      rect(12, y + 2, 8, 1, "d");
      rect(11, y + 1, 1, 3, "S");
      const n = Math.max(1, Math.round(9 * v));
      const low = sel && hurt;
      rect(11, y + 1, n, 1, low ? (flash ? "p" : "r") : "l");
      rect(11, y + 2, n, 1, low ? "r" : "g");
      rect(11, y + 3, n, 1, low ? "R" : "G");
      if (n < 9) rect(11 + n, y + 1, 10 - n, 3, "d");
      if (f % 24 >= i * 4 && f % 24 < i * 4 + 4) put(11 + (f % 4) * 2, y + 1, "w");
    });
    if (heal || (f >= 40 && f < 43)) {
      for (let i = 0; i < 4; i++) {
        const p = ((f + i * 3) % 10) / 10;
        spark(4 + i * 5, 14 - p * 5 - (i % 2), i % 2, "l");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return party_status_frames_8bit;
},
function(){
const recipe_card_8bit = (() => {
  // 調理レシピの札　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const k = (f + 40) % N;
    rect(3, 4, 16, 14, "#eac68a");
    for (const y of [3, 18]) {
      rect(3, y, 16, 1, "#8c4c28");
      put(2, y, "#ffd858"); put(19, y, "#ffd858");
    }
    for (let n = 0; n < 3; n++) {
      const x = 4 + n * 5, on = k >= n * 8 && k < n * 8 + 8;
      rect(x - 1, 5, 5, 5, on ? "#ffd858" : "#fbe6b8");
      if (n === 0) art([".w.", "www", "wyw"], x, 6, { w: W, y: "#eeb030" });
      if (n === 1) art([".g.", "rhr", "rrr"], x, 6, { g: "#3a9a46", r: "#d93438", h: "#ff9a78" });
      if (n === 2) art(["..g", ".oo", "o.."], x, 6, { g: "#3a9a46", o: "#f08228" });
      if (on) spark(x + 3, 5, 1, "#eeb030");
    }
    const lit = k >= 24 ? "#d93438" : "#8c4c28";
    rect(10, 10, 2, 1, lit); rect(9, 11, 4, 1, lit); rect(10, 12, 2, 1, lit);
    if (k < 24) {
      for (let i = 0; i < 8; i++) {
        const q = i / 8 * TAU + f / N * TAU / 4;
        put(10.5 + Math.cos(q) * 5, 15 + Math.sin(q) * 2, "#a87848");
      }
    } else {
      const s = k === 24 ? 0.5 : k === 25 ? 0.8 : k === 26 ? 1.15 : 1;
      ell(10.5, 15.5, 6 * s, 1.6 * s, W);
      ell(10.5, 14.5, 4 * s, 2 * s, "#eeb030");
      if (s >= 1) {
        for (let x = 8; x <= 13; x++) put(x, x % 2 ? 14 : 15, "#d93438");
        put(10, 13, "#3a9a46"); put(11, 13, "#66c455");
      }
      if (k < 36) {
        const r = 4 + Math.min(4, k - 24);
        for (const q of [3.3, 3.9, 5.5, 6.1]) spark(10.5 + Math.cos(q) * r, 15 + Math.sin(q) * r * 0.7, k < 30 ? 1 : 0, "#eeb030");
      }
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return recipe_card_8bit;
},
function(){
const qte_prompt_8bit = (() => {
  // 瞬発入力の丸ボタン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function ring(r, c) {
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        if (Math.abs(Math.hypot(x - 10.5, y - 10.5) - r) < 0.5) glint(x, y, c);
      }
    }
  }
  function scene(f) {
    const k = (f + 14) % N, hit = k >= 32, h = k - 32, d = hit && h < 5 ? 1 : 0;
    ell(10.5, 11.2, 5.6, 5.4, hit ? "#b8781c" : "#24489c");
    ell(10.5, 10.2 + d, 5.4, 5, hit ? "#ffd858" : "#2f74d4");
    put(7, 9 + d, hit ? W : "#a4e0ff"); put(8, 7 + d, hit ? W : "#a4e0ff"); put(7, 8 + d, hit ? W : "#a4e0ff");
    art(["...yy", "..yy.", ".yyyy", "..yy.", ".yy..", ".y..."], 8, 7 + d, { y: hit ? W : "#ffd858" });
    if (!hit) {
      const r = 9.3 - 2.3 * (k / 32);
      ring(r, k > 26 ? "#eeb030" : "#f08228");
    } else {
      if (h < 6) ring(7 + h * 0.45, h < 3 ? "#eeb030" : "#ffd858");
      for (let i = 0; i < 6; i++) {
        const q = -Math.PI / 2 + i * TAU / 6 + 0.45, r = 7 + Math.min(h, 9) * 0.25;
        spark(10.5 + Math.cos(q) * r, 10.5 + Math.sin(q) * r, h < 9 ? 1 : 0, h < 12 ? "#eeb030" : "#b8781c");
      }
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return qte_prompt_8bit;
},
function(){
const siheyuan_8bit = (() => {
  // 中庭を囲む四合院　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
  function poly(p, c) {
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const sx = x + 0.01, sy = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU, sw = Math.round(Math.sin(a));
    const R = "#50546c", L = "#767c92", H = "#a0a8ba";
    // 中庭
    rect(6, 9, 10, 6, "#eac68a");
    // 正房
    rect(6, 7, 10, 2, "#dce0ee");
    put(7, 8, "#8c4c28"); put(14, 8, "#8c4c28"); rect(10, 7, 2, 2, "#a81c30");
    poly([[7, 2.9], [15, 2.9], [17, 7], [5, 7]], L);
    rect(7, 3, 8, 1, H);
    for (let x = 7; x <= 14; x += 2) rect(x, 4, 1, 3, R);
    // 東西の廂房
    for (const x of [2, 16]) {
      rect(x, 8, 4, 8, L);
      for (let y = 9; y < 16; y += 2) rect(x, y, 4, 1, R);
      rect(x === 2 ? 2 : 19, 8, 1, 8, H);
    }
    // 中庭の大木
    part(() => {
      rect(10, 12, 2, 3, "#8c4c28");
      ell(10.5 + sw * 0.6, 10.5, 3.4, 2.4, "#3a9a46");
      put(9 + sw, 10, "#66c455"); put(10 + sw, 9, "#b0e678"); put(12 - sw, 11, "#66c455"); put(11 + sw, 10, "#246a3a");
    }, "#173f2c");
    // 南の棟と赤い門
    rect(2, 17, 18, 3, "#a0a8ba");
    rect(2, 16, 18, 1, L); rect(2, 15, 5, 1, H); rect(15, 15, 5, 1, H);
    for (let x = 3; x < 19; x += 2) put(x, 16, R);
    put(4, 18, "#8c4c28"); put(17, 18, "#8c4c28");
    part(() => {
      rect(8, 15, 6, 1, "#767c92");
      rect(9, 16, 4, 4, "#d93438");
      rect(10, 17, 2, 3, "#a81c30");
      put(9, 18, "#ffd858"); put(12, 18, "#ffd858");
    });
    // 提灯
    for (const [x, ph] of [[6, 0], [15, 1.2]]) {
      const dx = Math.round(Math.sin(a * 2 + ph) * 0.8);
      part(() => { put(x + dx, 17, "#ff9a78"); put(x + dx, 18, "#d93438"); put(x + dx, 19, "#ffd858"); });
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return siheyuan_8bit;
},
function(){
const opera_shell_house_8bit = (() => {
  // 貝殻屋根の歌劇場　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const sx = x + 0.01, sy = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU, sweep = -4 + (f / N) * 32;
    function shell(p) {
      part(() => {
        poly(p, "#f4f4fa");
        for (let y = 2; y < 15; y++) {
          for (let x = 2; x <= 19; x++) {
            const v = x + y * 0.5 - sweep;
            if (g[y][x]) g[y][x] = v >= 0 && v < 2 ? "#ffd858" : x >= p[1][0] + (y - p[1][1]) * 0.4 ? "#b8bcd4" : "#f4f4fa";
          }
        }
      }, "#46406a");
    }
    shell([[9, 14], [16, 2], [18, 7], [18, 14]]);
    shell([[6, 14], [12, 4], [15, 9], [15, 14]]);
    shell([[3, 14], [7, 7], [10, 10], [11, 14]]);
    shell([[14, 14], [19, 8], [19.5, 14]]);
    rect(2, 14, 18, 1, "#cda066");
    rect(2, 15, 18, 1, "#8c4c28");
    for (let i = 0; i < 6; i++) {
      const on = (f + i * 5) % N > 6 && (f + i * 8) % 24 < 18;
      put(3 + i * 3, 15, on ? "#ffd858" : "#62321f");
    }
    rect(3, 16, 16, 4, "#2f74d4"); rect(2, 16, 18, 3, "#2f74d4");
    for (let x = 2; x <= 19; x++) {
      const w1 = (x + Math.floor(f / 3)) % 6, w2 = (x - Math.floor(f / 3) + 48) % 6;
      if (w1 < 2) put(x, 17, "#a4e0ff");
      if (w2 < 2) put(x, 19, "#50a8f0");
    }
    put(7 + Math.round(Math.sin(a * 2)), 18, "#ffd858"); put(14 + Math.round(Math.sin(a * 2 + 2)), 18, "#ffd858");
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return opera_shell_house_8bit;
},
function(){
const anemone_bloom_8bit = (() => {
  // 風のアネモネ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();
  const post = [];

  // 塗りは 2..19 に限定し、輪郭を足しても端に触れないようにする
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 別の層に描き、輪郭線つきで重ねる
  function part(fn, edge = K) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = edge;
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const a = f / N * TAU;
    const s1 = Math.round(Math.sin(a) * 1.2), s2 = Math.round(Math.sin(a - 1.1));
    line(10, 19, 9, 14, "#3a9a46"); line(9, 14, 7 + s1, 10, "#3a9a46");
    line(11, 19, 14 + s2, 14, "#246a3a");
    art(["gg...", ".gGg.", "..ggg"], 4, 16, { g: "#3a9a46", G: "#66c455" });
    art(["...gg", ".gGg.", "ggg.."], 12, 15, { g: "#3a9a46", G: "#66c455" });
    part(() => {
      art([
        "..rrr..",
        ".rhrhr.",
        "rrhwhrr",
        "rrwppwr",
        "rhwppwr",
        ".rrwwr.",
        "..rrr.."
      ], 4 + s1, 3, { r: "#d93438", h: "#f4604a", w: W, p: "#45245e" });
      put(7 + s1, 6, "#9460b0");
    }, "#6e0f24");
    part(() => {
      art([
        ".www.",
        "wwkww",
        "wkppw",
        "wwpww",
        ".sss."
      ], 13 + s2, 9, { w: W, k: "#ff9ebc", p: "#45245e", s: "#dce0ee" });
    }, "#8a2c58");
    const t = f / N;
    if (t < 0.92) {
      const x = 11 + t * 6 + Math.sin(a * 2), y = 4 + t * 13;
      part(() => {
        put(x, y, "#f4604a");
        if (f % 12 < 6) put(x + 1, y, "#d93438"); else put(x, y + 1, "#d93438");
      });
    }
  }

  return function(frame = 0) {
    g = blank();
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return anemone_bloom_8bit;
}
]);
