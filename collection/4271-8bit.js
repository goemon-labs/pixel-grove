window.pixelBatch("4271-8bit",[
function(){
const ski_jump_hill_8bit = (() => {
  // スキージャンプ台　12fps・48コマ
  const S = 24;
  const PAL = {
    "4": "#ff9e30", "6": "#17131f", K: "#251728", c: "#d02432", d: "#ee4a3e", p: "#ffd447", g: "#6d3b23", h: "#9a5b31", j: "#e8bb80", C: "#369e4a", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff", V: "#3b3f52", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    for (let y = 9; y <= 19; y++) { P(3, y, "g"); P(7, y, "h"); }
    L(3, 11, 7, 16, "g"); L(7, 11, 3, 16, "g");
    const track = [[3, 5], [4, 6], [5, 8], [6, 10], [7, 11], [8, 12], [9, 13], [10, 14], [11, 14], [12, 14], [13, 13]];
    for (const [x, y] of track) { P(x, y, "W"); P(x, y + 1, "I"); P(x, y + 2, "H"); }
    R(2, 4, 3, 1, "d"); R(2, 3, 1, 2, "d");
    for (let x = 2; x <= 20; x++) {
      const top = x < 9 ? 18 - (x > 5 ? 1 : 0) : x < 14 ? 16 + Math.floor((x - 9) / 3) : 17 + Math.floor((x - 14) / 4);
      for (let y = top; y <= 20; y++) P(x, y, y === top ? "W" : "J");
    }
    for (const x of [5, 10]) { A([".C.", "CCC", ".g."], x - 1, 17); }
    R(17, 12, 1, 6, "V");
    const w = Math.round(Math.sin(ph * 4));
    R(18, 12, 2, 1, "d"); R(18, 13, 2 + w, 1, "d");
    let sx, sy, fly = false;
    if (f < 20) {
      const u = 0.1 + 0.9 * Math.pow(f / 20, 1.6);
      const i = Math.min(track.length - 1, Math.round(u * (track.length - 1)));
      sx = track[i][0]; sy = track[i][1] - 2;
    } else {
      const u = Math.min(1, (f - 20) / 22);
      sx = Math.round(13 + 5 * u); sy = Math.round(11 - 5 * Math.sin(u * Math.PI * 0.65)); fly = true;
    }
    if (f < 44) {
      R(sx - 1, sy - 1, 2, 2, "d"); P(sx + 1, sy - 1, "j"); P(sx + 1, sy, "6");
      if (fly) { L(sx - 2, sy + 2, sx + 2, sy, "p"); P(sx - 2, sy, "c"); }
      else { R(sx - 1, sy + 1, 4, 1, "p"); }
    } else {
      const s = f - 44;
      P(3, 3, s % 2 ? "4" : "d"); P(4, 3, "d");
    }
    for (let i = 0; i < 5; i++) {
      const y = 1 + ((f + i * 10) % 48 >> 3) + [1, 0, 2, 4, 6][i];
      D([9, 14, 20, 11, 19][i] + (Math.sin(ph * 2 + i) > 0 ? 1 : 0), y, "I");
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ski_jump_hill_8bit;
},
function(){
const karate_tile_break_8bit = (() => {
  // 瓦割り　12fps・48コマ
  const S = 24;
  const PAL = {
    "4": "#ff9e30", K: "#251728", c: "#d02432", p: "#ffd447", h: "#9a5b31", i: "#c4874c", j: "#e8bb80", V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    let fy = 4, crack = 0, gap = 0;
    if (f < 12) fy = 4 - Math.round(Math.sin((f / 12) * Math.PI / 2));
    else if (f < 16) fy = 3;
    else if (f < 19) fy = 3 + (f - 15) * 2;
    else if (f < 34) { fy = 8 + Math.min(3, f - 19); crack = Math.min(4, f - 18); gap = Math.min(1, (f - 18) / 6); }
    else if (f < 42) { const u = (f - 34) / 8; fy = Math.round(11 - 7 * u); crack = Math.round(4 * (1 - u)); gap = 1 - u; }
    else fy = 4;
    R(3, 19, 4, 2, "h"); R(16, 19, 4, 2, "h"); R(3, 19, 4, 1, "i"); R(16, 19, 4, 1, "i");
    for (let i = 0; i < 3; i++) {
      const y = 11 + i * 3;
      for (let x = 2; x <= 20; x++) {
        const broken = i < crack;
        const sag = broken ? Math.round(gap * 1.4 * Math.max(0, 1 - Math.abs(x - 11) / 8)) : 0;
        if (broken && x === 11) continue;
        P(x, y - 1 + sag, "K");
        P(x, y + sag, x === 2 || x === 20 ? "z" : "Z");
        P(x, y + 1 + sag, x % 4 === 0 ? "V" : "X");
      }
    }
    R(9, fy - 1, 5, 2, "v"); R(9, fy + 1, 5, 1, "c");
    R(7, fy + 2, 9, 2, "j"); R(8, fy + 2, 7, 1, "u");
    for (let k = 0; k < 4; k++) { R(7 + k * 2, fy + 4, 2, 2, "j"); P(8 + k * 2, fy + 4, "h"); P(8 + k * 2, fy + 5, "h"); }
    R(15, fy + 3, 1, 2, "i");
    if (f >= 16 && f < 19) { for (const x of [7, 15]) { D(x, fy - 1, "Y"); D(x, fy, "Y"); D(x, fy + 1, "Y"); } }
    if (f >= 19 && f < 34) {
      const t = (f - 19) / 14;
      for (const [dx, dy] of [[-7, -5], [7, -6], [-5, -8], [6, -3]]) {
        const x = Math.max(1, Math.min(21, Math.round(11 + dx * (0.5 + 0.7 * t))));
        const y = Math.round(13 + dy * Math.sin(t * Math.PI) + 3 * t * t);
        if (f < 30) { D(x, y, "Y"); D(x + (dx < 0 ? 1 : -1), y, "X"); }
      }
      if (f < 24) { for (const x of [4, 18]) { D(x, 8, "W"); D(x - 1, 8, "p"); D(x + 1, 8, "p"); D(x, 7, "p"); D(x, 9, "p"); } }
    }
    if (f >= 2 && f < 16) {
      const b = f % 4 < 2 ? 0 : 1;
      D(5, 4 + b, "4"); D(17, 6 - b, "4"); D(5, 5 + b, "p"); D(17, 7 - b, "p");
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return karate_tile_break_8bit;
},
function(){
const gateball_set_8bit = (() => {
  // ゲートボール　12fps・48コマ
  const S = 24;
  const PAL = {
    "3": "#f0741c", K: "#251728", a: "#7a0e22", c: "#d02432", e: "#ff8a6c", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", B: "#1f7040", C: "#369e4a", D: "#6cc84e", G: "#2a52a8", H: "#3b86d8", Z: "#c3cbdb", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    E(11, 18.5, 9.4, 2.2, "C"); R(4, 20, 15, 1, "B"); P(6, 18, "D"); P(14, 19, "D");
    let a = 0;
    if (f < 14) a = 0.34 * Math.sin((f / 14) * Math.PI / 2);
    else if (f < 18) a = 0.34 - (f - 13) * 0.12;
    else if (f < 26) a = -0.14;
    else if (f < 40) a = -0.14 * (1 - (f - 26) / 14);
    let rx = 11, show = true;
    if (f >= 17 && f < 34) { const u = (f - 17) / 16; rx = 11 + Math.round(8 * (1 - (1 - u) * (1 - u))); }
    else if (f >= 34 && f < 38) rx = 19;
    else if (f >= 38 && f < 42) show = false;
        R(2, 16, 3, 3, "W"); P(2, 18, "Z"); P(4, 18, "Z");
    if (show) { R(rx - 1, 15, 3, 3, "c"); P(rx - 1, 15, "e"); P(rx + 1, 17, "a"); }
    else { D(11, 15 - (f - 38), "q"); D(10, 16, "q"); D(12, 16, "q"); }
    for (let y = 10; y <= 17; y++) for (const x of [13, 20]) P(x, y, (y >> 1) & 1 ? "3" : "W");
    for (let x = 13; x <= 20; x++) P(x, 9, (x >> 1) & 1 ? "3" : "W");
    const px = 7, py = 2, len = 12;
    const hx = Math.round(px + len * Math.sin(a)), hy = Math.round(py + len * Math.cos(a));
    L(px, py, hx, hy, "h"); L(px + 1, py, hx + 1, hy, "i");
    L(px, py, Math.round(px + 4 * Math.sin(a)), Math.round(py + 4 * Math.cos(a)), "G");
    L(px + 1, py, Math.round(px + 1 + 4 * Math.sin(a)), Math.round(py + 4 * Math.cos(a)), "H");
    R(hx - 2, hy, 6, 3, "o"); R(hx - 2, hy, 6, 1, "p"); R(hx - 2, hy + 2, 6, 1, "n"); R(hx + 2, hy, 1, 3, "g");
    if (f >= 16 && f < 20) { D(10, 13, "p"); D(11, 12, "p"); D(12, 14, "p"); }
    if (f >= 27 && f < 35) { D(18, 4, "W"); D(17, 4, "p"); D(19, 4, "p"); D(18, 3, "p"); D(18, 5, "p"); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return gateball_set_8bit;
},
function(){
const stand_up_paddle_8bit = (() => {
  // SUPボード　12fps・48コマ
  const S = 24;
  const PAL = {
    "2": "#c24a14", "3": "#f0741c", K: "#251728", a: "#7a0e22", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c", p: "#ffd447", q: "#fff3a6", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff", V: "#3b3f52", X: "#61677e", Y: "#9099ad", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    for (let x = 2; x <= 20; x++) {
      const s = 13 + Math.round(0.7 * Math.sin(x * 0.6 - ph * 4));
      for (let y = s; y <= 18; y++) P(x, y, y === s ? "J" : "I");
    }
    const b = 13 + bob;
    R(4, b - 2, 15, 1, "K"); R(3, b - 1, 17, 1, "K"); R(3, b + 3, 17, 1, "K"); R(5, b + 4, 13, 1, "K");
    R(5, b - 1, 13, 1, "W"); R(3, b, 17, 1, "v"); R(2, b + 1, 19, 1, "p"); R(3, b + 2, 17, 1, "3"); R(5, b + 3, 13, 1, "2");
    P(20, b, "v"); R(5, b, 2, 1, "H"); R(8, b, 1, 1, "3"); R(15, b, 2, 1, "d");
    const st = Math.sin(ph * 2 - 0.6);
    const gx = 10 - Math.round(2 * st), gy = 4 + bob;
    const tx = 13 + Math.round(3 * st), ty = 14 + Math.round(Math.cos(ph * 2 - 0.6)) + bob;
    L(gx, gy, tx, ty, "Y"); L(gx + 1, gy, tx + 1, ty, "X");
    R(gx - 1, gy - 1, 4, 1, "V");
    R(tx - 1, ty - 2, 3, 4, "c"); P(tx - 1, ty - 2, "e"); P(tx, ty + 2, "a");
    for (let x = 2; x <= 20; x++) {
      const s = 17 + Math.round(0.9 * Math.sin(x * 0.6 + ph * 4 + 1));
      for (let y = s; y <= 20; y++) {
        if (y === 20 && (x < 4 || x > 18)) continue;
        P(x, y, y === s ? "J" : y === s + 1 ? "I" : "H");
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      const s = k === 1 ? -1 : 1;
      const x = tx + s * (2 + Math.round(t * 0.3) + k);
      const y = 16 - Math.round(Math.sin((t / 12) * Math.PI) * (4 + k));
      if (t < 10) D(Math.max(1, Math.min(21, x)), y, t < 5 ? "W" : "I");
    }
    if (f % 24 < 8) { D(19, 4, "p"); if (f % 24 > 1 && f % 24 < 6) { D(18, 4, "q"); D(20, 4, "q"); D(19, 3, "q"); D(19, 5, "q"); } }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return stand_up_paddle_8bit;
},
function(){
const semaphore_signal_8bit = (() => {
  // 腕木式信号機　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", a: "#7a0e22", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c", p: "#ffd447", B: "#1f7040", D: "#6cc84e", V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    let u = 0;
    if (f >= 14 && f < 22) u = (f - 13) / 8;
    else if (f >= 22 && f < 38) u = 1;
    else if (f >= 38 && f < 46) u = 1 - (f - 37) / 8;
    const bounce = f >= 22 && f < 26 ? [0.08, -0.05, 0.03, 0][f - 22] : 0;
    R(4, 19, 9, 2, "Y"); R(4, 19, 9, 1, "Z"); R(6, 17, 5, 2, "X");
    R(7, 3, 3, 15, "V"); R(8, 4, 1, 14, "X"); R(7, 2, 3, 1, "Y");
    for (let y = 10; y <= 16; y += 2) R(10, y, 2, 1, "Y");
    R(12, 9, 1, 9, "X");
    const go = u > 0.5;
    R(3, 4, 4, 5, "V"); R(4, 5, 3, 3, go ? "D" : "d"); P(4, 5, "W"); P(6, 7, go ? "B" : "a");
    const a = u * 0.72 + bounce;
    const cs = Math.cos(a), sn = Math.sin(a);
    for (let y = 2; y <= 18; y++) {
      for (let x = 9; x <= 21; x++) {
        const lx = (x - 9) * cs + (y - 6) * sn, ly = -(x - 9) * sn + (y - 6) * cs;
        if (lx < 0 || lx > 11.4 || Math.abs(ly) > 1.6) continue;
        P(x, y, lx > 6.5 && lx < 8.8 ? "W" : ly > 0.6 ? "a" : ly < -0.6 ? "d" : "c");
      }
    }
    R(8, 5, 2, 2, "p");
    const lever = Math.round(u);
    L(12, 17, 15, 15 + lever * 2, "Y"); R(15, 14 + lever * 2, 2, 2, "c");
    if ((f >= 22 && f < 28) || f < 6) {
      const c = go ? "D" : "e";
      D(1, 6, c); D(2, 2, c); D(2, 10, c);
      if (f % 4 < 2) { D(2, 6, c); D(3, 2, c); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return semaphore_signal_8bit;
},
function(){
const lawn_sprinkler_8bit = (() => {
  // スプリンクラー　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", q: "#17472f", s: "#3a9e42", t: "#6cca48", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", d: "#ec3d3c", y: "#5cb4ee", z: "#b4e8ff", x: "#3579cc" };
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
    // 虹
    ["d", "o", "y"].forEach((c, k) => {
      for (let a = 200; a <= 340; a += 4) {
        const an = a * Math.PI / 180;
        glint(11.5 + Math.cos(an) * (9 - k), 12 + Math.sin(an) * (9 - k), (a + f * 4 + k * 12) % 48 < 4 ? "W" : c);
      }
    });
    // 芝生
    ell(11.5, 18.5, 8.6, 2, (nx, ny) => (ny < 0 ? "s" : "q"));
    const sw = Math.floor(f / 12) % 2;
    for (const x of [4, 7, 15, 18]) { put(x + sw, 16, "t"); put(x, 17, "t"); }
    // 支柱と回る首
    const dir = [-1, -0.8, -0.5, -0.15, 0.3, 0.65, 1, 0.65, 0.3, -0.15, -0.5, -0.8][Math.floor(f / 4)];
    const hx = 11 + Math.round(dir * 2);
    grp(() => { rect(9, 17, 6, 2, "n"); rect(10, 12, 4, 5, "o"); rect(13, 12, 1, 5, "m"); put(10, 12, "p"); });
    grp(() => { rect(hx - 1, 9, 4, 3, "o"); rect(hx - 1, 11, 4, 1, "n"); put(hx, 9, "p"); put(dir < 0 ? hx - 2 : hx + 3, 10, "n"); });
    // 水の粒
    for (const side of [1, -1]) {
      for (let i = 0; i < 4; i++) {
        const t = (i + (f % 6) / 6) / 4;
        const x = 11.5 + side * (2.5 + (6 + side * dir) * t);
        const y = 9 - 9 * t + 15 * t * t;
        glint(x, y, "y");
        if (i % 2) glint(x, y + 1, "x");
      }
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
return lawn_sprinkler_8bit;
},
function(){
const coin_laundry_dryer_8bit = (() => {
  // コインランドリー機　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#4a4a63", b: "#6f7590", c: "#9aa4bd", d: "#c6d0e2", e: "#eef3fc", v: "#1c2a5e", r: "#ec3d3c", o: "#ffcb3d", g: "#6cca48", y: "#5cb4ee", p: "#c46cc0", m: "#8a5412" };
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
    rect(4, 2, 16, 18, "c");
    rect(4, 2, 16, 1, "e"); rect(4, 3, 1, 17, "d"); rect(19, 3, 1, 17, "b");
    rect(5, 10, 14, 1, "b");
    rect(5, 20, 2, 1, "a"); rect(17, 20, 2, 1, "a");
    [6, 15].forEach((cy, n) => {
      ell(10.5, cy, 4.2, 3.9, "e");
      ell(10.5, cy, 3.6, 3.1, "v");
      const cols = n ? ["g", "o", "p", "r", "y"] : ["r", "y", "o", "g", "p"];
      cols.forEach((c, i) => {
        const a = (n ? -1 : 1) * f * Math.PI / 12 + i * Math.PI * 2 / 5;
        const x = Math.round(10 + Math.cos(a) * 1.8), y = Math.round(cy - 0.5 + Math.sin(a) * 1.4);
        put(x, y, c); put(x + 1, y, c);
        if (i % 2 === 0) put(x, y + 1, c);
      });
      put(8, cy - 2, "W");
      // 操作灯
      rect(16, cy - 2, 2, 5, "a");
      const lit = (Math.floor(f / 6) + n) % 3;
      ["r", "o", "g"].forEach((c, i) => put(16, cy - 2 + i * 2, i === lit ? c : "b"));
      put(17, cy - 2 + lit * 2, "W");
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
return coin_laundry_dryer_8bit;
},
function(){
const cymbal_monkey_toy_8bit = (() => {
  // シンバル猿の玩具　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", L: "#3e2019", M: "#8a4a25", T: "#f6cda0", X: "#ff9ab0", a: "#6e0f1e", c: "#d02432", e: "#ff7a64", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a" };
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
    const t = (f + 5) % 16;
    const open = [0, 0, 0.15, 0.45, 0.75, 0.95, 1, 1, 1, 1, 0.95, 0.85, 0.65, 0.4, 0.15, 0][t];
    const bob = t < 2 ? 1 : 0;
    // ぜんまいの鍵
    const k = Math.floor(f / 3) % 4;
    line(15, 13, 19, 9, "n");
    if (k === 0) rect(18, 7, 2, 4, "o");
    else if (k === 2) rect(17, 8, 4, 2, "o");
    else rect(18, 8, 2, 2, "o");
    // 足と胴
    grp(() => { rect(6, 18, 4, 2, "T"); rect(14, 18, 4, 2, "T"); put(9, 17, "M"); put(14, 17, "M"); });
    grp(() => { rect(8, 12, 8, 6, "c"); rect(8, 12, 1, 6, "e"); rect(15, 12, 1, 6, "a"); put(11, 13, "o"); put(11, 15, "o"); });
    // 頭と帽子
    grp(() => {
      map(5, 6 + bob, ["MM..........MM", "MT..........TM", "MM..........MM"]);
      map(7, 4 + bob, [
        "..MMMMMM..",
        ".MMMMMMMM.",
        "MMTTMMTTMM",
        "MTTTTTTTTM",
        "MXTTTTTTXM",
        "MTTTTTTTTM",
        ".MTTTTTTM.",
        "..MMMMMM.."
      ]);
      if (t < 2) { rect(9, 7 + bob, 2, 1, "L"); rect(13, 7 + bob, 2, 1, "L"); }
      else { put(9, 7 + bob, "K"); put(14, 7 + bob, "K"); put(9, 6 + bob, "K"); put(14, 6 + bob, "K"); }
      if (t > 3 && t < 12) { rect(11, 9 + bob, 2, 1, "K"); rect(11, 10 + bob, 2, 1, "c"); }
      else rect(10, 9 + bob, 4, 1, "L");
    });
    grp(() => { rect(10, 2 + bob, 4, 3, "c"); put(10, 2 + bob, "e"); rect(10, 4 + bob, 4, 1, "o"); });
    // 腕とシンバル
    for (const s of [-1, 1]) {
      const cx = Math.round(11.5 + s * (1.6 + open * 6));
      grp(() => { line(11.5 + s * 4, 12 + bob, cx + s, 15, "c"); });
      grp(() => {
        ell(cx, 14, 1.2, 3.4, "o");
        put(cx, 14, "p"); put(cx, 12, "p"); put(cx, 16, "n");
        put(cx + s, 15, "T");
      });
    }
    if (t < 3) { sparkle(11, 14 - t, "o"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cymbal_monkey_toy_8bit;
},
function(){
const jumping_frog_toy_8bit = (() => {
  // ぴょんぴょんカエル玩具　12fps・36コマ
  const S = 24, N = 36;
  const pal = { K: "#251728", W: "#ffffff", q: "#17472f", r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", a: "#6e0f1e", c: "#d02432", e: "#ff7a64", w: "#c6d0e2", X: "#ff9ab0" };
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
    const h = [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 4, 4, 4, 3, 2, 1, 0][f] || 0;
    const sq = f >= 6 && f <= 13 ? 1 : 0;
    const y = 14 - h + (f >= 19 && f <= 21 ? 1 : 0);
    // 後ろ脚
    for (const s of [-1, 1]) {
      const hx = 13.5 + s * 3, kx = 13.5 + s * (6 - h / 3), fx = 13.5 + s * 5.4;
      grp(() => {
        line(hx, y, kx, y + 2 - h / 4, "s"); line(hx, y + 1, kx, y + 3 - h / 4, "s");
        line(kx, y + 2, fx, 18 - h / 3, "r");
        rect(Math.round(fx - 1), Math.round(19 - h / 3), 3, 1, "t");
      });
    }
    // 管
    line(6, 18, 9, 20, "w"); line(9, 20, 12, 19, "w"); line(12, 19, 13, y + 4, "w");
    // 胴と目
    grp(() => {
      ell(13.5, y, 4.6, 3.4, "t");
      ell(11, y - 3, 2, 2, "t"); ell(16, y - 3, 2, 2, "t");
      ell(13.5, y + 2, 2.6, 1.4, "u");
      for (const ex of [10, 15]) { rect(ex, y - 4, 2, 2, "W"); put(ex === 10 ? 11 : 15, y - 3, "K"); }
      rect(12, y, 4, 1, "q"); put(11, y - 1, "q"); put(16, y - 1, "q");
      put(10, y, "X"); put(17, y, "X");
      if (h > 2) rect(13, y + 1, 2, 1, "c");
    });
    // 前脚
    grp(() => { rect(11, y + 3, 2, 2, "s"); rect(15, y + 3, 2, 2, "s"); });
    // 握りポンプ
    grp(() => {
      ell(5, 18 + sq * 0.6, 2.4 + sq * 0.6, 2.4 - sq * 0.8, "c");
      put(4, 17 + sq, "e"); put(6, 19, "a");
    });
    if (sq) { glint(3, 14, "w"); glint(5, 13, "w"); glint(7, 14, "w"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jumping_frog_toy_8bit;
},
function(){
const rubber_band_glider_8bit = (() => {
  // ゴム動力飛行機　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", M: "#6b3620", N: "#9a5529", P: "#e8ac5c", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", a: "#6e0f1e", c: "#d02432", e: "#ff7a64", g: "#9aa4bd", d: "#4a4a63", y: "#5cb4ee" };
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
    const dy = Math.round(1.3 * Math.sin(f * Math.PI / 24));
    const y = 11 + dy;
    // 尾翼と水平尾翼
    grp(() => { map(2, y - 5, ["pp...", "ooo..", "oooo.", "nnnnn", "nnnnn"]); });
    // 脚と車輪
    line(14, y, 15, y + 4, "N"); line(6, y, 5, y + 3, "N");
    grp(() => { rect(14, y + 4, 3, 3, "d"); put(15, y + 5, f % 8 < 4 ? "e" : "g"); });
    grp(() => { rect(4, y + 3, 2, 2, "d"); });
    // ゴム
    for (let x = 6; x <= 17; x++) put(x, y + 2 + (Math.floor((x + Math.floor(f / 2)) / 2) % 2), "g");
    // 胴の木
    grp(() => { rect(3, y, 16, 1, "P"); rect(3, y + 1, 16, 1, "N"); });
    // 主翼
    line(10, y, 10, y - 4, "M"); line(15, y, 15, y - 4, "M");
    grp(() => {
      map(8, y - 7, [
        ".....ppppp.",
        ".ppppooooon",
        "poooonnnnn.",
        "nnnnn......"
      ]);
    });
    // プロペラ
    const len = 1 + Math.round(Math.abs(Math.cos((f % 8) * Math.PI / 8)) * 4);
    grp(() => { rect(20, y - len, 1, len * 2 + 1, "c"); put(20, y - len, "e"); });
    grp(() => { rect(19, y, 2, 2, "g"); put(19, y, "W"); });
    for (let i = 0; i < 2; i++) {
      const x = 9 - ((f + i * 6) % 12) * 0.5;
      const ly = 18 + i * 2 + dy;
      glint(x, ly, "y"); glint(x + 1, ly, "g"); glint(x + 2, ly, "g");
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
return rubber_band_glider_8bit;
}
]);
