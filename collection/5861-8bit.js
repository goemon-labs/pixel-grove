window.pixelBatch("5861-8bit",[
function(){
const monocle_chain_8bit = (() => {
  // 金鎖の片眼鏡　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", n: "#cf8d1e", p: "#fff09a", m: "#8a5412", o: "#ffcb3d", N: "#7cbcf6", O: "#cbe8ff", I: "#b4f2ea" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる球（ramp は暗→明）
  function B(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
        put(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))]);
      }
    }
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r = 1) {
    fx(x, y, "W");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const by = Math.round(0.6 * Math.sin(ph));
    const cx = 8.5, cy = 8.5 + by;
    const sway = Math.sin(ph * 2);
    const p0 = [12, cy + 5], p1 = [11 + sway * 2, 21], p2 = [18 + sway, 20], p3 = [17.5 + sway, 10 + by];
    for (let k = 0; k <= 11; k++) {
      const t = k / 11, u = 1 - t;
      const [x, y] = [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
      put(x, y, k % 2 ? "n" : "p");
    }
    part(() => { R(p3[0] - 1, p3[1] - 3, 3, 3, "n"); put(p3[0], p3[1] - 2, "p"); });
    part(() => {
      B(cx, cy, 6.6, 6.6, "mnnop");
      E(cx, cy, 5, 5, "m");
    });
    part(() => {
      E(cx, cy, 4.3, 4.3, "N");
      E(cx - 0.5, cy - 0.5, 2.6, 2.6, "O");
      const pos = -9 + (f % 24);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (!g[y][x]) continue;
        const d = (x - cx) + (y - cy) - pos;
        if (d > 0 && d < 3) g[y][x] = "W";
      }
      put(cx - 2.5, cy - 1.5, "W"); put(cx - 1.5, cy - 2.5, "W"); put(cx + 2, cy + 2, "I");
    }, "m");
    part(() => { R(13, cy + 3, 2, 2, "o"); });
    if (f % 24 >= 14 && f % 24 < 20) spark(3, 3, "o", f % 24 < 17 ? 2 : 1);
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return monocle_chain_8bit;
},
function(){
const flexatone_8bit = (() => {
  // ひゅるひゅるフレクサトーン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", "2": "#8b93ad", "3": "#bcc4d8", "4": "#e2e8f4", n: "#cf8d1e", p: "#fff09a", s: "#a5652f", t: "#cc8d4b", q: "#4a2416", r: "#73401f", u: "#ebbd7c", Y: "#fff8e4", o: "#ffcb3d" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 左上から光が当たる球（ramp は暗→明）
  function B(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
        put(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))]);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r = 1) {
    fx(x, y, "W");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const bend = Math.sin(ph * 4), tip = bend * 2;
    part(() => { L(9, 16, 6, 12, "2"); L(6, 12, 10, 11, "2"); L(12, 16, 15, 12, "3"); L(15, 12, 11, 11, "3"); });
    part(() => {
      for (let y = 2; y <= 12; y++) {
        const k = (12 - y) / 10;
        const x = Math.round(9.5 + tip * k * k);
        const w = k > 0.7 ? 2 : k > 0.35 ? 3 : 4;
        const x0 = x + (w === 2 ? 0 : w === 3 ? 0 : -1);
        for (let i = 0; i < w; i++) put(x0 + i, y, i === 0 ? "W" : i === w - 1 ? "2" : (y + f) % 9 < 2 ? "4" : "3");
      }
    });
    part(() => { R(7, 11, 8, 2, "n"); R(7, 11, 8, 1, "p"); });
    part(() => { R(9, 13, 4, 2, "n"); R(9, 13, 4, 1, "p"); });
    part(() => { R(9, 15, 4, 5, "s"); R(9, 15, 1, 5, "t"); R(9, 16, 4, 1, "q"); R(9, 18, 4, 1, "q"); });
    for (const s of [-1, 1]) {
      const gap = 4.5 + 1.8 * Math.max(0, -s * bend);
      const bx = 10.5 + tip * 0.3 + s * gap, by = 7 + Math.round(Math.max(0, -s * bend));
      L(10.5 + s * 3, 11, bx, by, "2");
      part(() => { B(bx, by, 1.8, 1.8, "rsstu"); put(bx - 1, by - 1, "Y"); });
      if (s * bend > 0.6) spark(10.5 + s * 3, 3, "o");
      for (let y = 11; y <= 17; y++) {
        const x = (s < 0 ? 3 : 18) + Math.round(0.9 * Math.sin(y * 1.1 + ph * 6 * s));
        fx(x, y, "o");
      }
    }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return flexatone_8bit;
},
function(){
const cpap_machine_8bit = (() => {
  // 睡眠時無呼吸の送気装置　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", "4": "#e2e8f4", "2": "#8b93ad", L: "#2a55b0", N: "#7cbcf6", W: "#ffffff", O: "#cbe8ff", M: "#3f86e0", "6": "#3b3e58", "3": "#bcc4d8", J: "#1c2f6e", H: "#4fc9c8", E: "#b9ec7a" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function P(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) L(p[j][0], p[j][1], p[i][0], p[i][1], c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const breath = Math.sin(ph * 2);
    part(() => {
      const p0 = [6, 12], p1 = [4, 0], p2 = [13, 0], p3 = [15, 7];
      for (let k = 0; k <= 24; k++) {
        const t = k / 24, u = 1 - t;
        const [x, y] = [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
        E(x, y, 1.1 + 0.2 * breath, 1.1 + 0.2 * breath, k % 4 < 2 ? "4" : "2");
      }
    });
    part(() => { L(17, 7, 19, 5, "L"); L(17, 11, 19, 13, "L"); });
    part(() => {
      P([[14, 7], [17, 7], [19, 12], [18, 13], [13, 13], [12, 11]], "N");
      L(14, 9, 13, 11, "W"); L(15, 8, 16, 11, "O"); R(13, 13, 6, 1, "M");
    });
    part(() => { E(15, 7, 1.4, 1.4, "4"); put(15, 7, "6"); });
    part(() => { R(2, 12, 11, 8, "3"); R(2, 12, 11, 2, "4"); R(2, 12, 10, 1, "W"); R(2, 19, 11, 1, "2"); });
    part(() => {
      R(3, 15, 6, 3, "J");
      for (let x = 3; x < 9; x++) put(x, 16 - Math.round(Math.sin((x - 3) * 1.1 - ph * 4)), "H");
    });
    put(10, 16, "6"); put(11, 16, "6"); put(10, 15, "6"); put(11, 17, "6"); put(10, 18, "E");
    for (let n = 0; n < 2; n++) {
      const y = 16 + n * 2 + Math.round(breath * 0.6), w = 2 + n;
      for (let x = -w; x <= w; x++) fx(16 + x, y + (Math.sin(x * 1.3 + ph * 4 + n) > 0 ? 1 : 0), n ? "M" : "N");
    }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cpap_machine_8bit;
},
function(){
const ping_marker_8bit = (() => {
  // 地点を知らせるピン合図　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", o: "#ffcb3d", n: "#cf8d1e", p: "#fff09a", h: "#f08a24", f: "#8a3a12" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r = 1) {
    fx(x, y, "W");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const hop = Math.round(3 * Math.abs(Math.sin(ph * 2)));
    for (let k = 0; k < 2; k++) {
      const t = ((f % 24) / 24 + k / 2) % 1;
      const rx = 3 + t * 6, ry = 1.2 + t * 1.6;
      for (let a = 0; a < 16; a++) {
        const an = (a + 0.5) * TAU / 16;
        fx(10.5 + Math.cos(an) * rx, 17 + Math.sin(an) * ry, t < 0.5 ? "o" : "n");
      }
    }
    const top = 4 - hop, mid = 9 - hop, bot = 17 - hop;
    part(() => {
      for (let y = top; y <= bot; y++) {
        const w = y <= mid ? Math.min(6, y - top + 1) : Math.max(1, Math.round((bot - y + 1) * 6 / (bot - mid + 1)));
        for (let i = -w; i < w; i++) put(11 + i, y, i < 0 ? (y <= mid ? "p" : "o") : y <= mid ? "o" : "n");
      }
    });
    part(() => {
      R(10, mid - 2, 2, 5, "h"); R(9, mid - 1, 4, 3, "h"); R(10, mid - 1, 2, 3, "W");
    }, "f");
    const sh = f % 24;
    if (sh < 12) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = x + y + hop - 8 - sh * 2;
      if (d >= 0 && d < 2 && y <= bot && (g[y][x] === "p" || g[y][x] === "o" || g[y][x] === "n")) g[y][x] = g[y][x] === "n" ? "o" : "p";
    }
    if (hop > 1) for (const x of [3, 18]) { for (let i = 0; i < 3; i++) fx(x, 4 - hop + i, "n"); }
    else { spark(3, 12, "o"); spark(18, 12, "o"); }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ping_marker_8bit;
},
function(){
const saihai_tassel_8bit = (() => {
  // 武将の采配　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", p: "#fff09a", n: "#cf8d1e", o: "#ffcb3d", "6": "#3b3e58", "2": "#8b93ad", c: "#d02432", d: "#ec3d3c", "3": "#bcc4d8" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太い線
  function T(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        if (Math.hypot(x0 + t * dx - x, y0 + t * dy - y) <= r) put(x, y, c);
      }
    }
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r = 1) {
    fx(x, y, "W");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const th = 0.36 * Math.sin(ph * 2), vel = Math.cos(ph * 2);
    const hx = 10.5 + Math.sin(th) * 7, hy = 17 - Math.cos(th) * 9;
    const spread = 0.82 + 0.3 * Math.abs(vel);
    const strand = (k, col, len) => {
      const a = Math.max(-1.3, Math.min(1.3, th - vel * 0.3 + k * spread));
      const cx = hx + Math.sin(a) * len, cy = hy - Math.cos(a) * len;
      const ex = cx + Math.sin(a) * len * 0.6 - vel * 0.7, ey = cy - Math.cos(a) * len * 0.4 + 5;
      let ox = hx, oy = hy;
      for (let i = 1; i <= 8; i++) {
        const t = i / 8, u = 1 - t;
        const x = u * u * hx + 2 * u * t * cx + t * t * ex, y = u * u * hy + 2 * u * t * cy + t * t * ey;
        L(ox, oy, x, y, col);
        ox = x; oy = y;
      }
      put(ox, oy, "p");
    };
    part(() => {
      [-1.3, -0.65, 0, 0.65, 1.3].forEach(k => strand(k, "n", 5.5));
      [-1, -0.33, 0.33, 1].forEach(k => strand(k, "o", 4.5));
      [-0.5, 0.5, 0].forEach(k => strand(k, "p", 2.4));
    });
    const bx = 10.5 - Math.sin(th) * 2;
    part(() => { T(bx, 19, hx, hy + 2, 1, "6"); L(bx - 1, 18, hx - 1, hy + 3, "2"); });
    part(() => { R(hx - 2, hy + 1, 5, 2, "o"); put(hx - 1, hy + 1, "p"); });
    part(() => { put(bx + 2, 18, "c"); put(bx + 3, 17, "c"); put(bx + 4, 18, "c"); put(bx + 4, 19, "d"); put(bx + 3, 19, "c"); });
    if (Math.abs(vel) > 0.75) {
      const s = vel > 0 ? -1 : 1;
      for (let i = 0; i < 4; i++) fx(10.5 + s * (8 - i * i * 0.2), 14 + i, "3");
    }
    if (f % 16 < 5) spark(hx - 5, hy - 6, "o");
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return saihai_tassel_8bit;
},
function(){
const auto_stir_cooker_8bit = (() => {
  // 自動かき混ぜ調理鍋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", "6": "#3b3e58", "3": "#bcc4d8", "2": "#8b93ad", c: "#d02432", b: "#a3162a", d: "#ec3d3c", e: "#ff7a62", "4": "#e2e8f4", H: "#4fc9c8", G: "#2a92a0", E: "#b9ec7a", C: "#3aa34a", W: "#ffffff", h: "#f08a24", u: "#ebbd7c", D: "#74cc55" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => { R(2, 12, 2, 2, "6"); R(18, 12, 2, 2, "6"); R(5, 19, 3, 1, "6"); R(14, 19, 3, 1, "6"); });
    for (let k = 0; k <= 20; k++) {
      const x = 4 + k * 0.65, y = 11 - Math.sin(k / 20 * Math.PI) * 6;
      put(x, y, "3"); put(x, y + 1, "2");
    }
    part(() => {
      R(3, 12, 16, 6, "c"); R(5, 18, 12, 1, "b");
      R(3, 12, 2, 6, "d"); put(4, 13, "e"); R(16, 12, 3, 6, "b");
    });
    part(() => { R(7, 16, 8, 2, "4"); R(8, 16, 3, 1, (f >> 3) % 3 > 0 ? "H" : "G"); put(12, 16, f % 16 < 8 ? "E" : "C"); });
    part(() => { E(10.5, 12, 8, 3.2, "4"); R(4, 10, 3, 1, "W"); });
    E(10.5, 12, 6.5, 2.3, "c");
    for (let k = 0; k < 14; k++) {
      const a = k * 0.55 + ph * 2;
      put(10.5 + Math.cos(a) * (2 + k * 0.3), 12 + Math.sin(a) * (0.8 + k * 0.1), k % 2 ? "d" : "e");
    }
    ["h", "u", "D", "h", "u"].forEach((c, k) => {
      const a = k * TAU / 5 + ph;
      put(10.5 + Math.cos(a) * 4.8, 12 + Math.sin(a) * 1.7, c);
    });
    const a = ph * 2;
    for (const off of [0, Math.PI]) {
      const x = Math.round(10.5 + Math.cos(a + off) * 3.6), y = Math.round(12 + Math.sin(a + off) * 1.4);
      L(10.5, 8, x, y - 1, "2");
      R(x - 1, y, 3, 1, "3"); put(x, y - 1, "4");
    }
    R(10, 6, 2, 3, "3");
    part(() => { R(8, 2, 6, 3, "3"); R(9, 2, 4, 1, "W"); R(10, 3, 2, 1, "c"); });
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 6) % 24) / 24;
      const x = [3, 17, 5, 15][k] + Math.sin(t * TAU + k), y = 8 - t * 5;
      fx(x, y, "2"); fx(x, y - 1, "3");
    }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return auto_stir_cooker_8bit;
},
function(){
const rotary_card_file_8bit = (() => {
  // 回転式の名刺ホルダー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", c: "#d02432", M: "#3f86e0", C: "#3aa34a", Y: "#fff8e4", W: "#ffffff", "3": "#bcc4d8", "1": "#5a5f78", "7": "#565b7e", "6": "#3b3e58", "2": "#8b93ad", "4": "#e2e8f4" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function P(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) L(p[j][0], p[j][1], p[i][0], p[i][1], c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const cx = 10.5, cy = 14, step = Math.PI / 5;
    const turn = (f % 16) / 16;
    const tabs = ["c", "M", "C"];
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI + (k + turn) * step;
      const pop = k === 2 ? Math.round(2 * Math.sin(turn * Math.PI)) : 0;
      const r = 9 + pop, id = (k - Math.floor(f / 16) + 6) % 3;
      const at = (d, da) => [cx + Math.cos(a + da) * d, cy + Math.sin(a + da) * d];
      part(() => {
        P([at(2, -0.3), at(r, -0.22), at(r, 0.22), at(2, 0.3)], k % 2 ? "Y" : "W");
        L(...at(r, -0.17), ...at(r, 0.17), tabs[id]);
        L(...at(4, 0), ...at(6.5, 0), "3");
      }, "1");
    }
    part(() => { R(4, 14, 14, 2, "3"); R(4, 14, 14, 1, "W"); });
    part(() => { R(6, 16, 10, 2, "7"); R(3, 18, 16, 2, "6"); R(4, 18, 14, 1, "2"); });
    const s = (f >> 2) % 4;
    for (const x of [3.5, 17.5]) {
      part(() => {
        E(x, 14.5, 1.5, 2.4, "7");
        put(x, [13, 14, 16, 15][s], "4"); put(x, 15, "2");
      });
    }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rotary_card_file_8bit;
},
function(){
const height_limit_gate_8bit = (() => {
  // 高さ制限のゲート　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", "6": "#3b3e58", "1": "#5a5f78", "4": "#e2e8f4", M: "#3f86e0", N: "#7cbcf6", L: "#2a55b0", o: "#ffcb3d", O: "#cbe8ff", p: "#fff09a", "5": "#262838", "3": "#bcc4d8", n: "#cf8d1e", "2": "#8b93ad", d: "#ec3d3c", a: "#6e0f1e", W: "#ffffff", b: "#a3162a", e: "#ff7a62" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => { R(2, 18, 18, 2, "6"); R(2, 18, 18, 1, "1"); R(4, 19, 3, 1, "4"); R(14, 19, 3, 1, "4"); });
    const left = ((f + 23) % 48) - 14;
    part(() => {
      R(left, 11, 7, 5, "M"); R(left, 11, 7, 1, "N"); R(left, 15, 7, 1, "L");
      R(left + 7, 12, 4, 4, "o"); R(left + 8, 13, 2, 2, "O"); put(left + 10, 15, "p");
    });
    for (const w of [1, 8]) part(() => { R(left + w, 16, 2, 2, "5"); put(left + w + (f >> 1) % 2, 16 + (f >> 2) % 2, "3"); });
    for (let k = 0; k < 3; k++) {
      const cx = 6 + k * 4.5;
      const since = (f - Math.round(cx - 3) + 96) % 48;
      const sw = since < 30 ? Math.round(Math.sin(since * 0.75) * 2.4 * Math.exp(-since / 11)) : 0;
      const by = since < 4 ? 9 : 10;
      L(cx, 7, cx + sw, by - 1, "3");
      part(() => { R(cx + sw - 1, by, 3, 2, "o"); put(cx + sw - 1, by, "p"); put(cx + sw + 1, by + 1, "n"); });
    }
    for (const x of [2, 18]) {
      part(() => { R(x, 6, 2, 13, "3"); R(x + 1, 6, 1, 13, "2"); R(x, 14, 2, 2, "o"); R(x, 18, 2, 1, "6"); });
    }
    part(() => {
      for (let y = 5; y <= 7; y++) for (let x = 2; x <= 19; x++) put(x, y, (x + y) % 6 < 3 ? (y === 5 ? "p" : "o") : "5");
    });
    const on = f % 12 < 6;
    for (const x of [5, 15]) {
      const lit = x < 10 ? on : !on;
      part(() => { R(x, 3, 2, 2, lit ? "d" : "a"); put(x, 3, lit ? "W" : "b"); });
      if (lit) { fx(x - 2, 3, "e"); fx(x + 3, 3, "e"); fx(x, 1, "d"); fx(x + 1, 1, "d"); }
    }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return height_limit_gate_8bit;
},
function(){
const redcap_goblin_8bit = (() => {
  // 赤帽子の邪妖精レッドキャップ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", s: "#a5652f", "3": "#bcc4d8", "4": "#e2e8f4", n: "#cf8d1e", r: "#73401f", "1": "#5a5f78", "6": "#3b3e58", q: "#4a2416", o: "#ffcb3d", B: "#23703c", C: "#3aa34a", Y: "#fff8e4", D: "#74cc55", p: "#fff09a", a: "#6e0f1e", c: "#d02432", e: "#ff7a62", d: "#ec3d3c", b: "#a3162a", Z: "#efe0bc", z: "#cdb694" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function P(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) L(p[j][0], p[j][1], p[i][0], p[i][1], c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r = 1) {
    fx(x, y, "W");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const t = f % 24;
    const lift = t < 10 ? 0 : t < 18 ? Math.min(3, Math.round((t - 9) * 0.6)) : t < 20 ? 1 : 0;
    const slam = t >= 20 && t < 23;
    const by = slam ? 1 : 0;
    const glow = f % 16 < 8;
    part(() => { L(18, 4, 18, 18, "s"); });
    part(() => { P([[18, 3], [15, 2], [12, 3], [11, 6], [14, 4], [16, 4], [18, 6]], "3"); L(13, 3, 16, 2, "W"); put(18, 2, "4"); put(18, 4, "n"); });
    const boot = (x, y) => part(() => { R(x + 1, y - 2, 2, 2, "r"); R(x, y, 4, 2, "1"); put(x, y, "3"); put(x + 1, y, "3"); R(x, y + 1, 4, 1, "6"); });
    boot(11, 18);
    boot(5, 18 - lift);
    part(() => {
      P([[7, 14 + by], [13, 14 + by], [14, 16 + by], [6, 16 + by]], "r");
      R(7, 15 + by, 7, 1, "q"); put(10, 15 + by, "o");
    });
    part(() => { L(13, 14 + by, 16, 14 + by, "B"); R(16, 13 + by, 3, 2, "C"); });
    put(19, 13 + by, "Y"); put(19, 15 + by, "Y");
    part(() => { L(7, 14 + by, 4, 15 + by, "B"); R(3, 14 + by, 2, 2, "C"); });
    put(2, 16 + by, "Y"); put(3, 17 + by, "Y"); put(5, 16 + by, "Y");
    part(() => {
      R(6, 8 + by, 9, 5, "D"); R(7, 13 + by, 7, 1, "C");
      P([[5, 10 + by], [2, 8 + by], [5, 12 + by]], "C");
      P([[15, 10 + by], [17, 9 + by], [15, 12 + by]], "C");
    });
    for (const x of [7, 12]) { put(x, 9 + by, "K"); put(x + 1, 10 + by, "K"); }
    put(7, 10 + by, "p"); put(12, 10 + by, "p"); put(9, 9 + by, "K"); put(11, 9 + by, "K");
    put(10, 11 + by, "B");
    R(8, 12 + by, 5, 1, "a"); put(8, 12 + by, "W"); put(12, 12 + by, "W");
    const tipx = slam ? 3 : 2;
    part(() => {
      P([[5, 7 + by], [7, 4 + by], [10, 3 + by], [13, 4 + by], [15, 7 + by]], "c");
      P([[7, 4 + by], [4, 2 + by], [tipx, 4 + by], [tipx, 6 + by], [4, 4 + by], [7, 6 + by]], "c");
      L(7, 5 + by, 9, 4 + by, glow ? "e" : "d"); L(13, 5 + by, 14, 6 + by, "b");
      L(5, 7 + by, 15, 7 + by, "a");
    });
    put(10, 7 + by, glow ? "p" : "o");
    if (glow) { spark(3, 11, "e", 1); spark(10, 1 + by, "d", 0); }
    if (t >= 20) {
      const s = t - 20;
      for (const [x, d] of [[4, -1], [10, 1], [16, 1]]) {
        fx(x + d * s * 0.7, 18 - s, "Z"); fx(x + d * (s * 0.7 + 1), 18 - s, "z");
      }
    }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return redcap_goblin_8bit;
},
function(){
const air_controller_8bit = (() => {
  // 航空管制官　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", "3": "#bcc4d8", A: "#16442e", B: "#23703c", E: "#b9ec7a", D: "#74cc55", C: "#3aa34a", p: "#fff09a", M: "#3f86e0", N: "#7cbcf6", W: "#ffffff", J: "#1c2f6e", U: "#f8c29a", r: "#73401f", s: "#a5652f", T: "#e09a70", a: "#6e0f1e", "7": "#565b7e", "6": "#3b3e58", e: "#ff7a62", c: "#d02432", V: "#ffe0c0", o: "#ffcb3d" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function P(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) L(p[j][0], p[j][1], p[i][0], p[i][1], c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      E(14, 8, 5.6, 5.6, "3"); E(14, 8, 4.6, 4.6, "A");
      for (let a = 0; a < 40; a++) put(14 + Math.cos(a * TAU / 40) * 2.6, 8 + Math.sin(a * TAU / 40) * 2.6, "B");
      const sw = ph * 2;
      for (let k = 3; k >= 0; k--) {
        const a = sw - k * 0.28;
        L(14, 8, 14 + Math.cos(a) * 4.3, 8 + Math.sin(a) * 4.3, ["E", "D", "C", "B"][k]);
      }
      const m = Math.sin(ph);
      put(12 - m, 5, "p"); put(17, 7 - m, "p"); put(15 + m, 11, "p");
    });
    const bob = f % 24 < 12 ? 0 : 1;
    part(() => {
      P([[2, 17], [3, 13], [5, 12], [9, 12], [11, 14], [11, 17]], "M");
      L(3, 13, 3, 16, "N"); R(6, 12, 3, 1, "W"); L(7, 13, 7, 15, "J");
    });
    part(() => {
      E(7, 8 + bob, 3.6, 3.6, "U");
      R(4, 4 + bob, 7, 2, "r"); R(3, 5 + bob, 3, 4, "r"); R(5, 3 + bob, 5, 1, "s"); R(6, 4 + bob, 3, 1, "s"); put(10, 6 + bob, "r");
    });
    const blink = f % 24 === 7 || f % 24 === 8;
    for (const x of [7, 10]) { put(x, 8 + bob, blink ? "T" : "K"); }
    put(9, 10 + bob, "a"); put(8, 10 + bob, "a");
    L(4, 4 + bob, 8, 2 + bob, "7");
    part(() => { R(3, 7 + bob, 2, 3, "6"); put(3, 8 + bob, f % 16 < 8 ? "e" : "c"); });
    L(4, 10 + bob, 6, 11 + bob, "7");
    const reach = f % 16 < 8 ? 0 : 1;
    part(() => { L(9, 14, 11, 15, "N"); L(11, 15, 13 + reach, 13 - reach, "M"); L(11, 14, 12 + reach, 13 - reach, "M"); });
    part(() => { R(13 + reach, 12 - reach, 2, 2, "U"); put(15 + reach, 11 - reach, "U"); put(16 + reach, 10 - reach, "V"); });
    part(() => { R(2, 16, 18, 1, "3"); R(2, 17, 18, 3, "7"); R(2, 19, 18, 1, "6"); });
    for (let k = 0; k < 4; k++) put(4 + k * 2, 18, (k + (f >> 2)) % 3 === 0 ? "E" : k % 2 ? "o" : "c");
    R(13, 18, 5, 1, "A"); R(13, 18, 1 + ((f >> 1) % 5), 1, "D");
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return air_controller_8bit;
}
]);
